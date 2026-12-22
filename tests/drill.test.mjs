import test from 'node:test';
import assert from 'node:assert/strict';
import { conjugate, family, regular } from '../js/conjugate.js';
import { verbPage } from '../js/verb-sheet.js';
import { catalogVerbs } from '../js/verb-roster.js';
import { VERBS } from '../js/verbs.js';
import { focus, focusPool, practiceDeck } from '../js/drill.js';
import { load } from '../js/store.js';

test('each tense deck varies verbs and subjects, including genuinely irregular forms',()=>{
  for(const tense of Object.keys(focus)) for(const irregular of [false,true]){
    if(irregular && tense==='irA')continue;
    for(let n=0;n<25;n++){
      const deck=practiceDeck(tense,irregular);
      const cards=Array.from({length:5},()=>deck.next());
      assert.equal(new Set(cards.map(c=>c.v.inf)).size,irregular && tense==='impf' ? 3 : 5);
      assert.equal(new Set(cards.map(c=>c.subject.f)).size,5);
      for(const {v,subject:{f}} of cards) assert.equal(conjugate(v,tense)[f]!==regular(v,tense)[f],irregular);
      assert.equal(deck.next(),null);
    }
  }
});

test('recommended missed irregular form occurs in this round',()=>{
  const deck=practiceDeck('pres',true,{inf:'tener',f:0});
  assert.ok(Array.from({length:5},()=>deck.next().key).includes('tener|pres|0'));
});

test('ending and regularity agree with the verb sheet for every tense and infinitive',()=>{
  for(const tense of Object.keys(focus)) for(const ending of ['ar','er','ir']) {
    for(const irregular of [true,false]) {
      const pool=focusPool(tense,irregular,ending);
      assert.deepEqual(pool,catalogVerbs.filter(v=>family(v)===ending &&
        (verbPage(v.inf,tense).pattern==='Irrégulier')===irregular));
      for(let n=0;n<12;n++){
        const deck=practiceDeck(tense,irregular,undefined,ending);
        assert.equal(deck.len,pool.length ? 5 : 0);
        const cards=Array.from({length:deck.len},()=>deck.next());
        assert.equal(deck.next(),null);
        assert.equal(new Set(cards.map(c=>c.key)).size,deck.len);
        assert.equal(new Set(cards.map(c=>c.v)).size,Math.min(pool.length,5));
        for(const {v,subject:{f}} of cards) {
          assert.ok(pool.includes(v));
          if(irregular)assert.equal(verbPage(v.inf,tense).rows[f].kind,'variant');
        }
      }
    }
  }
});

test('narrow families retain compatible misses, including -IR accents and regular -AR spelling changes',()=>{
  for(const [inf,tense,f,irregular,ending] of [
    ['llegar','pret',0,false,'ar'], ['buscar','pret',0,false,'all'],
    ['oír','pres',3,true,'ir'], ['dar','pret',2,true,'ar'], ['salir','pret',4,false,'ir']
  ]) {
    const deck=practiceDeck(tense,irregular,{inf,f},ending);
    const keys=Array.from({length:deck.len},()=>deck.next().key);
    assert.ok(keys.includes([inf,tense,f].join('|')));
  }
  const deck=practiceDeck('pres',true,{inf:'tener',f:0},'ar');
  const cards=Array.from({length:deck.len},()=>deck.next());
  assert.ok(cards.every(c=>family(c.v)==='ar' && c.subject.f!==3));
  assert.equal(new Set(cards.map(c=>c.subject.f)).size,4);
});

test('a previous save preserves learning data and honours saved microphone preferences',t=>{
  const data={course:19,xp:244,saved:['hola'],cafeBest:3,settings:{tenses:{pres:false}},items:{'dar|pret|3':{g:1}}};
  globalThis.localStorage={getItem:key=>key==='ruleta.v1'?JSON.stringify(data):null};
  t.after(()=>delete globalThis.localStorage);
  const state=load();
  for(const k of ['course','xp','saved','cafeBest','items'])assert.deepEqual(state[k],data[k]);
  assert.equal(state.settings.autoMic,true);
  data.settings.autoMic=false;
  assert.equal(load().settings.autoMic,false);
  assert.equal(state.settings.worldMusic,false);
  assert.equal(state.settings.tenses.cond,false);
  assert.equal(state.settings.tenses.pres,false);
});

test('focused practice includes supported notebook verbs, independent of roulette limits',()=>{
  const st=load();
  st.notebook.cards=[
    {es:'Hervir',fr:'bouillir',pos:'Verbe'},
    {es:'hervir',fr:'bouillir de rage',pos:'Verbe'},
    {es:'organizar',fr:'organiser',pos:'Verbe'},
    {es:'ir de compras',fr:'faire les courses',pos:'Verbe'},
    {es:'beber',fr:'boire',pos:'Verbe'}
  ];
  for(const mode of [20,40,'mine',VERBS.length]){
    st.settings.pool=mode;
    const all=[...focusPool('pres',true,'all',st),...focusPool('pres',false,'all',st)];
    assert.equal(all.length,catalogVerbs.length+1);
    assert.equal(new Set(all.map(v=>v.inf)).size,all.length);
    assert.ok(!all.some(v=>v.inf==='ir de compras'));
    for(const [tense,irregular,ending,inf,f,form,fr] of [
      ['pres',true,'ir','hervir',0,'hiervo','bouillir'],
      ['pret',true,'ir','hervir',2,'hirvió','bouillir'],
      ['pres',false,'ar','organizar',0,'organizo','organiser']
    ]){
      const deck=practiceDeck(tense,irregular,{inf,f},ending,st);
      const cards=Array.from({length:deck.len},()=>deck.next());
      const target=cards.find(c=>c.key===[inf,tense,f].join('|'));
      assert.equal(target.v.imported,true);
      assert.equal(target.v.fr,fr);
      assert.equal(conjugate(target.v,tense)[f],form);
      assert.equal(new Set(cards.map(c=>c.key)).size,5);
    }
  }
  st.notebook.cards=[];
  assert.ok(!focusPool('pres',true,'ir',st).some(v=>v.inf==='hervir'));
});
