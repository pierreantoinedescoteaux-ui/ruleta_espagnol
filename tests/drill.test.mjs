import test from 'node:test';
import assert from 'node:assert/strict';
import { conjugate, regular } from '../js/conjugate.js';
import { focus, practiceDeck } from '../js/drill.js';
import { load } from '../js/store.js';

test('each tense deck varies verbs and subjects, including genuinely irregular forms',()=>{
  for(const tense of Object.keys(focus)) for(const irregular of [false,true]){
    if(irregular && tense==='irA')continue;
    for(let n=0;n<25;n++){
      const deck=practiceDeck(tense,irregular);
      const cards=Array.from({length:5},()=>deck.next());
      assert.equal(new Set(cards.map(c=>c.v.inf)).size,5);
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
