import test from 'node:test';
import assert from 'node:assert/strict';
import {load,grade} from '../js/store.js';
import {verbProgress,verbReadiness} from '../js/verb-progress.js';
import {skillBoard,drillDeck} from '../js/drill.js';
import {mountVerbFilters} from '../js/verb-filters.js';
import {tableExample} from '../js/verb-sheet.js';

const cards=deck=>Array.from({length:deck.len},()=>deck.next());

test('independent credit needs breadth and a second day, without migrating old grades',()=>{
  const st=load();
  st.items={'hablar|pret|0':{g:2},'hypothétique|cond|1':{g:3},'hablar|pres|6':{g:3}};
  const read=()=>verbReadiness(st,'tomar','pret');
  assert.equal(read().seen,true);
  assert.equal(read().score,0);
  for(let i=0;i<20;i++)grade(st,'hablar|pret|0',3);
  assert.equal(read().score,12);
  for(let i=1;i<5;i++)grade(st,'hablar|pret|'+i,3);
  assert.equal(read().score,50);
  assert.equal(read().ready,false);
  st.items['tomar|pret|1']={g:3};
  assert.equal(read().score,60);
  assert.equal(read().ready,true);
  for(let i=0;i<5;i++)st.items['hablar|pret|'+i].recallDays=['2026-05-09','2026-05-10'];
  assert.equal(read().score,100);
  assert.equal(verbReadiness(st,'tomar','pres').score,0);
  assert.equal(verbReadiness(st,'tomar','invalid'),null);
  assert.equal(verbReadiness(st,'','pres'),null);
});

test('specific irregular forms are separate, regular persons transfer and spelling stays regular',()=>{
  const st=load();
  grade(st,'hacer|pres|0',3);
  grade(st,'hacer|pres|3',3);
  grade(st,'llegar|pret|0',3);
  const read=verbProgress(st);
  assert.equal(read('hacer','pres').id,'hacer|pres');
  assert.equal(read('hacer','pres').score,60);
  assert.equal(read('hacer','pres',3).id,'-er|pres');
  assert.equal(read('comer','pres').score,12);
  assert.equal(read('tener','pres').score,0);
  assert.equal(read('llegar','pret').id,'-ar|pret');
  assert.equal(read('ir','pret').id,'ir|pret');
  assert.equal(read('vivir','pret').id,'-ir|pret');
  assert.equal(read('ir','irA').id,'-ir|irA');
});

test('all eighteen regular cells and every irregular cell keep contrasts outside the target score',()=>{
  const st=load();
  st.notebook.cards=[{es:'hervir',fr:'bouillir',pos:'Verbe'}];
  const board=skillBoard(st);
  assert.equal([...board.values()].filter(c=>!c.irregular).length,18);
  assert.ok(board.has('hervir|pres'));
  assert.ok(!board.has('hervir|cond'));
  const read=verbProgress(st);
  for(const {id,total,irregular} of board.values()){
    for(const resume of [undefined,()=>{}]){
      const deck=drillDeck(st,{skills:[id],resume});
      const rows=cards(deck);
      assert.equal(rows.length,resume ? total : 10,id);
      const targets=rows.filter(c=>!c.contrast);
      assert.equal(new Set(targets.map(c=>c.key)).size,irregular ? total : targets.length,id);
      assert.equal(deck.next(),null);
      for(const {v,tense,subject,contrast} of rows){
        const actual=read(v.inf,tense,subject.f);
        if(contrast)assert.ok(!resume && irregular && !actual.irregular);
        else assert.equal(actual.id,id);
      }
    }
  }
});

test('with short first rounds off all practice selections use the configured length',()=>{
  const st=load();
  st.settings.shortFirst=false;
  for (const spins of [5,10,15,20,30]) {
    st.settings.spins=spins;
    for (const plan of [
      {skills:['-ar|pres']},
      {skills:['-ar|pres','-ar|pret']},
      {skills:['-ar|pres','-er|pres','-ir|pres']},
      {tense:'pres',ending:'ar',irregular:false}
    ]) {
      const deck=drillDeck(st,plan);
      const rows=cards(deck);
      assert.equal(rows.length,spins);
      assert.equal(deck.next(),null);
      assert.equal(new Set(rows.map(c=>c.key)).size,spins);
      for(let i=0;i<spins;i+=5)assert.equal(new Set(rows.slice(i,i+5).map(c=>c.subject.f)).size,5);
      assert.equal(drillDeck(st,{...plan,resume:()=>{}}).len,5);
    }
  }
});

test('a shorter exception set cycles only after all its persons and keeps topic detours brief',()=>{
  const st=load(), plan={skills:['tener|pres']};
  st.settings.spins=15;
  grade(st,'tener|pres|2',0);
  const rows=cards(drillDeck(st,plan));
  assert.equal(rows.length,15);
  assert.equal(rows[0].key,'tener|pres|2');
  assert.ok(rows.every(c=>c.v.inf==='tener' && c.tense==='pres' && !!c.contrast===(c.subject.f===3)));
  const targets=rows.filter(c=>!c.contrast);
  assert.equal(targets.length,10);
  for (let i=0;i<targets.length;i+=4) {
    const pass=targets.slice(i,i+4);
    assert.equal(new Set(pass.map(c=>c.key)).size,pass.length);
    if(i)assert.notEqual(targets[i].key,targets[i-1].key);
  }
  assert.equal(drillDeck(st,{...plan,resume:()=>{}}).len,4);
  assert.equal(drillDeck(st,{skills:['conocer|pres']}).len,10);
});

test('a mixed round covers selected skills and revisits misses including regular persons of exceptions',()=>{
  const st=load(),skills=['-ar|pret','tener|pres','ir|pret','-er|pres'];
  grade(st,'llegar|pret|0',0);
  const target={inf:'hacer',tense:'pres',f:3};
  const rows=cards(drillDeck(st,{skills:[...skills,'obsolete','ir|pret'],target}));
  assert.equal(rows.length,st.settings.spins);
  assert.ok(rows.some(c=>c.key==='hacer|pres|3'));
  assert.ok(rows.some(c=>c.key==='llegar|pret|0'));
  const read=verbProgress(st);
  assert.deepEqual(new Set(rows.map(c=>read(c.v.inf,c.tense,c.subject.f).id)),new Set(skills));
  assert.ok(drillDeck(st,{skills:['removed|pres']}).next());
});

test('multi-select unions within each filter, intersects across filters and keeps deep links stable',()=>{
  const items=['leer','llegar','tener','vivir','salir','hablar'].map(es=>({es}));
  const filters=mountVerbFilters(null,items,null,{endings:['-ER','-IR','-IR'],pattern:'irregular',tenses:['fut','pret']});
  assert.deepEqual(filters.filter().map(c=>c.es),['leer','tener','salir']);
  assert.equal(filters.tenseFor(items[0]),'pret');
  assert.equal(filters.tenseFor(items[4]),'fut');
  assert.deepEqual(filters.values('ending'),['-ER','-IR']);
  const restored=mountVerbFilters(null,items,null,filters.state());
  assert.deepEqual(restored.filter(),filters.filter());
  filters.state().tenses.pop();
  assert.equal(filters.values('tense').length,2);
  const both=mountVerbFilters(null,items,null,{pattern:['regular','irregular'],tense:'pres'});
  assert.deepEqual(both.filter(),items);
});

test('topic verbs get short bilingual examples and unreviewed imports keep the safe form cue',()=>{
  assert.deepEqual(tableExample('correr','pres',0),{es:'Corro por el parque.',fr:'Je cours dans le parc.'});
  assert.deepEqual(tableExample('calentar','pret',0),{es:'Calenté antes de correr.',fr:'Je me suis échauffé avant de courir.'});
  assert.equal(tableExample('hervir','pres',0,{pos:'Verbe',fr:'bouillir'}).es,'yo hiervo');
});
