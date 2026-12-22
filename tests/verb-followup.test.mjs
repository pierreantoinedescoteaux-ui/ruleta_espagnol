import test from 'node:test';
import assert from 'node:assert/strict';
import { load, grade } from '../js/store.js';
import { compareFamilies, drillDeck, regularPlan, verbPlan, reviewPlan } from '../js/drill.js';
import { endingHint, verbPage } from '../js/verb-sheet.js';
import { conjugate } from '../js/conjugate.js';
import { VERBS, TENSES } from '../js/verbs.js';

function draw(st,plan) {
  const deck=drillDeck(st,plan);
  const rows=Array.from({length:deck.len},()=>deck.next());
  assert.equal(deck.next(),null);
  return rows;
}

test('mixed practice alone offers the family comparison on the single-verb sheet',()=>{
  assert.ok(compareFamilies(regularPlan('pres')));
  assert.ok(compareFamilies(regularPlan(['pres','pret'],false,'er')));
  assert.ok(compareFamilies({skills:['-ar|pret','-ir|pret']}));
  for(const plan of [null,regularPlan('pres',true),{reviewAll:true},
    verbPlan(load(),'tener','pres'),regularPlan('pres',false,'ir')]){
    assert.equal(compareFamilies(plan),false);
  }
});

test('general shortcuts and correction clues use actual Spanish forms for every person',()=>{
  assert.match(verbPage('comer','pret').rule,/-er et -ir.+mêmes terminaisons.+-emos devient -imos/);
  assert.match(verbPage('vivir','pres').rule,/nosotros.+-emos.+-imos/);
  assert.match(endingHint('hablar','pret','yo'),/-ar par -é/);
  assert.match(endingHint('comer','pret',1),/-er par -iste.+-er et -ir/);
  assert.match(endingHint('hacer','pres',0),/yo hago/);
  assert.doesNotMatch(endingHint('hacer','pres',0),/haco/);
  assert.match(endingHint('hacer','irA',3),/vamos a hacer/);
  assert.match(endingHint('vivir','pres',{s:'nosotros',f:3}),/-mos à tous les temps/);
  for(const v of VERBS)for(const tense of Object.keys(TENSES)){
    conjugate(v,tense).forEach((form,f)=>{
      const hint=endingHint(v.inf,tense,f);
      assert.ok(hint.includes(' '+form+' »'),v.inf+' '+tense+' '+f);
      assert.doesNotMatch(hint,/undefined|null/);
    });
  }
});

test('the first lesson and early practice keep the existing lengths, then target gaps',()=>{
  const st=load(),plan=regularPlan('pres',false,'ar');
  assert.equal(draw(st,plan).length,10);
  grade(st,'hablar|pres|0',3);
  grade(st,'tomar|pres|1',3);
  grade(st,'bailar|pres|3',0);
  assert.equal(draw(st,plan).length,15);
  grade(st,'hablar|pres|2',3);
  const rows=draw(st,plan);
  assert.equal(rows.length,3);
  assert.equal(rows[0].key,'bailar|pres|3');
  assert.ok(rows.some(r=>r.subject.f===4));
  assert.equal(new Set(rows.map(r=>r.subject.f)).size,3);
  assert.equal(draw(st,verbPlan(st,'hablar','pres')).length,15);
  assert.equal(draw(st,verbPlan(st,'pasar','pres')).length,10);
  grade(st,'hablar|pres|1',3);
  const specific=draw(st,verbPlan(st,'hablar','pres'));
  assert.equal(specific.length,3);
  assert.ok(specific.every(row=>row.v.inf==='hablar'));
});

test('a familiar exception gets a distinct regular contrast, without filling the cap',()=>{
  const st=load(),plan=verbPlan(st,'hacer','pres');
  grade(st,'hacer|pres|0',3);
  grade(st,'hacer|pres|3',0);
  const rows=draw(st,plan);
  assert.deepEqual(rows.map(r=>r.key),['hacer|pres|0','hacer|pres|3']);
  assert.ok(!rows[0].contrast && rows[1].contrast);
  st.settings.contrastEvery=0;
  assert.deepEqual(draw(st,plan).map(r=>r.key),['hacer|pres|0']);
  st.settings.contrastEvery=3;
  for (const f of [0,1,2])grade(st,'tener|pres|'+f,3);
  grade(st,'tener|pres|4',0);
  const irregular=draw(st,verbPlan(st,'tener','pres'));
  assert.equal(irregular.length,3);
  assert.equal(irregular[0].key,'tener|pres|4');
  assert.equal(irregular.filter(r=>r.contrast).length,1);
  assert.equal(new Set(irregular.map(r=>r.key)).size,3);
});

test('known mixes keep misses, underused and due forms, without changing tests, review or returns',()=>{
  const st=load(),plan=regularPlan('pret');
  for(const inf of ['hablar','comer','vivir'])for(let f=0;f<5;f++){
    const record=grade(st,inf+'|pret|'+f,3);
    if(f!==2)record.n=5;
  }
  grade(st,'comer|pret|4',0);
  st.items['vivir|pret|0'].d=Date.now()-1;
  const rows=draw(st,plan);
  assert.equal(rows.length,6);
  assert.ok(rows.some(r=>r.key==='comer|pret|4'));
  assert.ok(rows.some(r=>r.key==='vivir|pret|0'));
  assert.equal(rows.filter(r=>r.subject.f===2).length,3);
  assert.equal(new Set(rows.map(r=>r.skill+r.subject.f)).size,6);
  assert.equal(draw(st,regularPlan('pret',true)).length,15);
  assert.equal(draw(st,reviewPlan(st)).length,15);
  assert.equal(draw(st,{...plan,resume:()=>{}}).length,5);
  st.settings.spins=5;
  assert.equal(draw(st,plan).length,5);
});
