import test from 'node:test';
import assert from 'node:assert/strict';
import { load,importData,exportData } from '../js/store.js';
import { evidenceFor,observe,wordStrength,reviewDate,dueWords,recordWord,resting,setDifficult } from '../js/review.js';
import { reviewFormat } from '../js/adaptive-review.js';
import { topicEntry } from '../js/topics.js';
import { unitPath,pathOptions } from '../js/unit-path.js';
import { progression } from '../js/levels.js';
import { topicGroups } from '../js/topic-study.js';
import { restoreTour } from '../js/tour.js';
import { rememberTopic,topicPlan } from '../js/next-step.js';
import { keyFor } from '../js/stars.js';

test('a personal reminder is reversible, rests now and requires a spaced production to move',()=>{
  let s=load();
  const c=topicEntry('theme-25',s).topic.items[0],now=Date.UTC(2026,2,18,12),day=86400000;
  observe(s,c,'mastered',now);
  const original=reviewDate(s,c);
  setDifficult(s,c,true,now);
  assert.equal(wordStrength(s,c),100);
  const first=reviewDate(s,c);
  assert.ok(first>now+day && first<original);
  assert.ok(resting(s,c,now));
  assert.deepEqual(dueWords(s,[c],now),[]);
  setDifficult(s,c,false,now);
  assert.equal(reviewDate(s,c),original);
  setDifficult(s,c,true,now);
  recordWord(s,c,'recalled',now+day);
  assert.equal(reviewDate(s,c),first);
  s=importData(exportData(s));
  assert.deepEqual(dueWords(s,[c],first),[c]);
  assert.equal(reviewFormat(s,c,true),'recall');
  recordWord(s,c,'recalled',first);
  assert.ok(reviewDate(s,c)>first);
  observe(s,c,'retired',first);
  assert.equal(reviewDate(s,c),Infinity);
  assert.ok(evidenceFor(s,c).difficultSince);
  s.settings.difficultDays=42;
  assert.equal(importData(exportData(s)).settings.difficultDays,3);
});

test('Bronze uses shared ability, not exposure alone, across map and book without creating attempts',()=>{
  let s=load();
  const pack=topicEntry('theme-27',s).topic, p=progression(pack,s);
  const {cards}=p.scope();
  assert.equal(cards.length,20);
  for(const c of cards)observe(s,c,'shown');
  assert.equal(p.info().stages[0].ready,false);
  const row=()=>unitPath(s).find(r=>r.id===pack.id);
  assert.equal(row().progress.seen,20);
  assert.equal(row().medal,0);
  for(const c of cards)observe(s,c,'known');
  const before=exportData(s);
  assert.equal(row().medal,1);
  assert.deepEqual(s.topicProgress[pack.id],undefined);
  assert.deepEqual(s.wordReview,{});
  assert.ok(p.applyFoundation());
  s=importData(exportData(s));
  assert.equal(row().medal,1);
  const q=progression(pack,s);
  assert.equal(q.info().level,2);
  const bronze=topicGroups(pack,s,q).find(g=>g.level===1);
  assert.equal(bronze.words.filter(x=>x.seen).length,20);
  assert.ok(!bronze.words.some(x=>x.mastered));
  assert.ok(!s.wordReview[keyFor(cards[0])]);
  assert.equal(importData(before).topicProgress[pack.id],undefined);
});

test('continue forward with an earlier gap available, preserve origin and old route souvenirs',()=>{
  const s=load(),entry=topicEntry('theme-26',s);
  const [gap,here,next]=[{id:'later',medal:0},{id:'here',medal:1},{id:'new',medal:0}];
  assert.deepEqual(pathOptions([gap,here,{id:'optional',extra:true,medal:0},next],here.id),{next,gap});
  assert.equal(pathOptions([gap,here],here.id).next,gap);
  assert.equal(pathOptions([here],'unknown').next,undefined);
  for(const linear of [false,true]){
    rememberTopic(s,entry.topic,'words',[],true,linear);
    assert.equal(topicPlan(importData(exportData(s)),entry).linear,linear);
  }
  const previous={quiet:false,origin:0,paint:'laguna',pin:'cartagena',read:1};
  assert.deepEqual(restoreTour(previous,260),{...previous,quiet:true});
  assert.equal(restoreTour({...previous,optIn:true},260).quiet,false);
});

import { uniqueCards } from '../js/catalog.js';
import { assessTurn,applyTurn } from '../js/flow-feedback.js';
import { memoryBand,formStrength } from '../js/review.js';
import { guidedLesson } from '../js/guided-pass.js';

test('a prompted variant clears a difficult reminder only when produced unaided',()=>{
  const st=load(),card=uniqueCards.find(c=>c.es==='el carro'),task={type:'recall',card};
  setDifficult(st,card,true,Date.now()-6*86400000);
  assert.ok(dueWords(st,[card]).length);
  assert.equal(applyTurn(st,task,assessTurn(task,'el coche')),'right');
  assert.ok(!dueWords(st,[card]).length);
  assert.ok(formStrength(st,card)<wordStrength(st,card));
  recordWord(st,card,'miss');
  assert.ok(resting(st,card));
  setDifficult(st,card,false);
  assert.ok(!resting(st,card));
  recordWord(st,card,'context',Date.now(),true);
  assert.equal(memoryBand(st,card),2);
});

test('an older active-only syllabus can advance and does not introduce its targets as new',()=>{
  const st=load(),pack=topicEntry('theme-27',st).topic,p=progression(pack,st);
  const first=p.scope().cards;
  first.forEach(c=>p.place(c,true));
  assert.equal(unitPath(st).find(r=>r.id===pack.id).medal,1);
  assert.equal(p.applyFoundation(),true);
  const {lesson}=guidedLesson(st,p.scope(),p.pace);
  assert.ok(lesson.next() && !first.includes(lesson.next()));
  assert.equal(p.info().stages[1].days,0);
});
