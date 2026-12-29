import test from 'node:test';
import assert from 'node:assert/strict';
import {load,exportData,importData} from '../js/store.js';
import {wordShelves,shelfPlan} from '../js/word-home.js';
import {guidedLesson} from '../js/guided-pass.js';
import {lessonBatch,lessonStage,wordLesson} from '../js/word-lesson.js';
import {topicEntry} from '../js/topics.js';
import {progression} from '../js/levels.js';
import {keyFor} from '../js/stars.js';
import {evidenceFor,recordWord,reviewDate,dueWords} from '../js/review.js';
import {placeWords,verbVocabulary,memorySnapshot} from '../js/memory.js';
import {applyTurn,assessTurn} from '../js/flow-feedback.js';
import {replyEvidence} from '../js/exchange-ui.js';
import {goalWord} from '../js/goal-words.js';
import {uniqueCards} from '../js/catalog.js';

const day=86400000;
const reload=st=>importData(exportData(st));
const card=es=>uniqueCards.find(c=>c.es===es);
function spread(c,count){
  const st=load();
  st.settings.recallNew=count;
  // A quiz, then two independent productions on different days.
  recordWord(st,c,'seen',Date.now()-2*day);
  recordWord(st,c,'recalled',Date.now()-day);
  recordWord(st,c,'recalled');
  assert.equal(st.wordReview[keyFor(c)].level,2);
  assert.equal(evidenceFor(st,c).wordRun,2);
  return reload(st);
}

test('a three-recall preference survives a multi-day break in Mots and a guided map unit',()=>{
  for(const route of ['words','unit']){
    const shelf=wordShelves(load()).find(s=>s.id==='theme-25');
    const c=shelf.start.find(c=>c.es==='morado');
    let st=spread(c,3);
    placeWords(st,shelf.words.filter(x=>x!==c),'retired');
    const make=()=>{
      if(route==='words'){
        const row=shelfPlan(wordShelves(st),{wordThemes:[shelf.id]}).pick;
        const pool=row.pending.concat(row.start);
        return wordLesson(st,lessonBatch(st,pool),{reserve:pool});
      }
      const p=progression(topicEntry(shelf.id,st).topic,st);
      return guidedLesson(st,p.scope(),p.pace).lesson;
    };
    const due=reviewDate(st,c);
    assert.deepEqual(dueWords(st,[c]),[]);
    const first=make();
    assert.equal(first.next()?.es,c.es,route);
    assert.equal(first.stage(c),'recall');
    const t={type:'recall',card:c,helped:new Set([keyFor(c)])};
    const helped=applyTurn(st,t,assessTurn(t,c.es,st));
    assert.equal(helped,'help');
    first.answer(c,helped);
    assert.equal(first.next(),undefined);
    st=reload(st);
    assert.equal(evidenceFor(st,c).wordRun,2);
    const again=make();
    assert.equal(again.next()?.es,c.es);
    recordWord(st,c,'recalled');
    again.answer(c,'right');
    assert.equal(again.next(),undefined);
    st=reload(st);
    assert.equal(evidenceFor(st,c).wordRun,3);
    assert.equal(make().next(),undefined);
    assert.equal(reviewDate(st,c),due);
    assert.equal(st.wordReview[keyFor(c)].level,2);
  }
});

test('a delayed third verb recall stays lexical and respects personal pauses',()=>{
  const c=card('beber');
  const st=spread(c,3);
  const eligible=()=>verbVocabulary(reload(st),Date.now(),true).some(v=>keyFor(v)===keyFor(c));
  assert.ok(eligible());
  placeWords(st,[c],'retired');
  assert.ok(!eligible());
  placeWords(st,[c],'clear');
  assert.ok(eligible());
  recordWord(st,c,'recalled');
  assert.ok(!eligible());
  assert.deepEqual(st.items,{});
});

test('old, already learned and independently spaced meanings do not reopen by default',()=>{
  const c=card('azul');
  for(const n of [1,2])assert.equal(lessonStage(spread(c,n),c),undefined);
  const legacy=spread(c,3);
  delete evidenceFor(legacy,c).wordRun;
  assert.equal(lessonStage(reload(legacy),c),undefined);
  const s=load();
  s.settings.recallNew=3;
  recordWord(s,c,'recalled',Date.now()-day);
  recordWord(s,c,'recalled');
  assert.equal(lessonStage(reload(s),c),undefined);
});

test('a third independent use in dialogue resolves the same lesson, with no credit for a lookup',()=>{
  const c=card('rojo'),st=spread(c,3);
  const reply=(assisted,helped)=>replyEvidence(st,{},'Me gusta el rojo.',assisted,helped);
  reply(true);
  reply(false,new Set([keyFor(c)]));
  assert.equal(lessonStage(reload(st),c),'recall');
  reply(false);
  assert.equal(evidenceFor(st,c).sentenceRun,1);
  assert.equal(lessonStage(reload(st),c),undefined);
  assert.deepEqual(lessonBatch(st,[c]),[]);
  recordWord(st,c,'miss');
  assert.equal(lessonStage(reload(st),c),'repair');
});

test('one unresolved meaning stays recoverable without forcing another immediate prompt',()=>{
  const c=card('verde'),st=load();
  recordWord(st,c,'seen');
  recordWord(st,c,'miss');
  const l=wordLesson(st,lessonBatch(st,[c]));
  assert.equal(l.next(),c);
  assert.equal(l.stage(c),'recall');
  recordWord(st,c,'miss');
  l.answer(c,'miss');
  assert.equal(l.next(),undefined);
  const after=reload(st);
  assert.equal(lessonStage(after,c),'repair');
  assert.deepEqual(dueWords(after,[c]),[c]);
});

test('all single-word meanings use the same count after upgrading and importing',()=>{
  let st=load();
  const words=memorySnapshot(st).inventory.filter(r=>r.course && goalWord(r.card)).map(r=>r.card);
  assert.ok(words.length>=1700);
  const now=Date.now();
  for(const word of words){
    recordWord(st,word,'seen',now-2*day);
    recordWord(st,word,'recalled',now-day);
    recordWord(st,word,'recalled',now);
  }
  st=reload(st);
  for(const word of words)assert.notEqual(lessonStage(st,word),'recall',word.es);
  st.settings.recallNew=3;
  st=reload(st);
  for(const word of words){
    assert.equal(lessonStage(st,word),'recall',word.es);
    recordWord(st,word,'recalled',now+1000);
    assert.notEqual(lessonStage(st,word),'recall',word.es);
  }
});
