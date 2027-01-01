import test from 'node:test';
import assert from 'node:assert/strict';
import { observeRecall } from '../js/recall.js';
import { sentenceCards } from '../js/sentence-memory.js';
import { checkWord, dueWords, practiceWords, recordWord, validEvidence, evidenceFor } from '../js/review.js';
import { uniqueCards } from '../js/catalog.js';
import { load, exportData, importData } from '../js/store.js';
import { keyFor } from '../js/stars.js';
import { translateQuiz } from '../js/directions.js';
import { cafe } from '../js/cafe-data.js';

const now = new Date(2026,2,7,18).getTime();
const midnight = days => new Date(2026,2,7+days).getTime();
const [a,b,c] = uniqueCards;

test('misses, stars and scheduled words can be studied even with fewer than four cards',()=>{
  const st=load();
  st.saved.push(keyFor(b));
  recordWord(st,c,'seen',now);
  recordWord(st,b,'seen',now);
  recordWord(st,a,'miss',now);
  recordWord(st,a,'seen',now);
  assert.deepEqual(dueWords(st,uniqueCards,now),[a,b]);
  assert.deepEqual(dueWords(st,uniqueCards,midnight(1)),[a,b,c]);
  assert.deepEqual(practiceWords(st,[b],now),[b]);
  assert.deepEqual(practiceWords(st,uniqueCards,now).slice(0,2),[a,b]);
  assert.equal(practiceWords(st,uniqueCards,now).length,15);
  st.settings.spins=10;
  assert.equal(practiceWords(st,uniqueCards,now).length,10);
  assert.equal(st.course,0);
  assert.deepEqual(st.items,{});
});

test('only a due, independent recall lengthens an interval and a second attempt cannot bury a miss',()=>{
  const st=load();
  const due=()=>st.wordReview[keyFor(a)].due;
  recordWord(st,a,'seen',now);
  assert.equal(due(),midnight(1));
  recordWord(st,a,'recalled',now+5);
  assert.equal(due(),midnight(1));
  for (const [day,next] of [[1,2],[2,5],[5,12],[12,26],[26,56],[56,86]]) {
    recordWord(st,a,'recalled',midnight(day));
    assert.equal(due(),midnight(next));
  }
  recordWord(st,a,'help',midnight(58));
  assert.equal(due(),midnight(58)+600000);
  recordWord(st,a,'recalled',midnight(58)+600001);
  assert.equal(due(),midnight(59));
});

test('original key stays consistent across languages, including backup migration',()=>{
  const st=load();
  for(const [from,to] of [['en','es'],['es','fr'],['es','en']]){
    const translated=translateQuiz(cafe,from,to).items[0];
    recordWord(st,translated,'miss',now);
  }
  assert.deepEqual(Object.keys(st.wordReview),['cafe.tinto']);
  assert.deepEqual(dueWords(st,uniqueCards,now),[cafe.items[0]]);
  assert.deepEqual(importData(exportData(st)),st);
  assert.deepEqual(importData(exportData({items:{}})).wordReview,{});
  for(const bad of [[],1,{x:null},{x:{due:-1,level:1,missed:false}}]){
    assert.throws(()=>importData(exportData({...st,wordReview:bad})));
  }
});

test('all cards can be answered and learners get distinct article and accent feedback',()=>{
  for (const card of uniqueCards) assert.equal(checkWord(card.es,card),'exact',card.es);
  assert.equal(checkWord('  QUE\u0301? ',{es:'qué'}),'exact');
  assert.equal(checkWord('a dónde',{es:'adónde'}),'exact');
  assert.equal(checkWord('tu',{es:'tú'}),'accent');
  assert.equal(checkWord('ano',{es:'año'}),'miss');
  assert.equal(checkWord('la agua',{es:'el agua'}),'article');
  assert.equal(checkWord('máquina',{es:'la máquina'}),'article');
  assert.equal(checkWord('tinto y pan',{es:'un tinto'}),'miss');
});

test('context evidence is optional and bounded',()=>{
  for(const context of [0,1,2,3])assert.ok(validEvidence({word:{shown:true,context}}));
  for(const context of [-1,4,true,'1',1.5,null])assert.equal(validEvidence({word:{context}}),false);
});

test('a recalled gap, model, or hint cannot promote visible words as independently produced',()=>{
  const st=load(), model='Estamos cerca del puente.';
  const cards=sentenceCards(st,model);
  const target=cards.find(c=>c.es==='cerca del puente');
  const bridge=cards.find(c=>c.es==='el puente');
  assert.ok(target && bridge);
  observeRecall(st,target,model,'','');
  assert.deepEqual(evidenceFor(st,bridge),{shown:true,incidental:true});
  observeRecall(st,target,model,'',target.es);
  assert.equal(evidenceFor(st,bridge).context,1);
  assert.equal(evidenceFor(st,cards.find(c=>c.es==='estar')).context,undefined);
  observeRecall(st,target,model,'',model);
  const {firstWin,...e}=evidenceFor(st,bridge);
  assert.ok(firstWin);
  assert.deepEqual(e,{shown:true,context:2,sentenceRun:2,recalled:false,missed:false});
  assert.deepEqual(evidenceFor(st,target),{});
  assert.equal(st.wordReview[keyFor(bridge)].level,1);
  assert.equal(st.wordReview[keyFor(target)],undefined);
  assert.deepEqual(importData(exportData(st)).evidence,st.evidence);
});
