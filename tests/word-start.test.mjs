import test from 'node:test';
import assert from 'node:assert/strict';
import {load,exportData,importData} from '../js/store.js';
import {placement} from '../js/word-start.js';
import {lessonStage} from '../js/word-lesson.js';
import {dueWords,recordWord,reviewDate,availableWord,needsMeaning,sprintReady} from '../js/review.js';
import {memorySnapshot} from '../js/memory.js';
import {createCard} from '../js/notebook.js';
import {keyFor} from '../js/stars.js';

const get=(draft,id)=>draft.groups.find(g=>g.id===id);
const reload=st=>importData(exportData(st));
const saved=()=>true;
test('an explicit exception survives another overlapping estimate, and can be released',()=>{
  const st=load(),d=placement(st),colors=get(d,'quick|Les couleurs');
  const purple=colors.rows.find(r=>r.card.es==='morado');
  const red=colors.rows.find(r=>r.card.es==='rojo');
  d.bulk(colors,'mastered');
  d.set(purple,'');
  d.set(red,'known');
  d.bulk(get(d,'type|Adjectif'),'mastered');
  assert.equal(d.mark(purple),'');
  assert.equal(d.mark(red),'known');
  assert.deepEqual(st.evidence,{});
  d.reset(colors.rows);
  assert.equal(d.mark(red),'');
  d.bulk(colors,'mastered');
  assert.equal(d.mark(purple),'mastered');
});
test('all eligible bilingual meanings reachable, with no conjugation or answer credit',()=>{
  const st=load();
  const own=createCard({es:'mi palabrita',fr:'mon petit mot',pos:'Expression'},null,[]);
  st.notebook.cards=[own];
  const d=placement(st);
  const eligible=memorySnapshot(st).inventory.filter(r=>r.kind!=='sentence' && !r.card.base && !r.card.contextOnly);
  assert.equal(d.entries.size,eligible.length);
  assert.ok(get(d,'unit|Mes ajouts').rows.some(r=>r.key===keyFor(own)));
  assert.equal(get(d,'quick|De 0 à 10').rows.length,11);
  assert.ok(get(d,'quick|Tous les nombres').rows.some(r=>r.card.es==='cien'));
  assert.ok(get(d,'type|Nom').rows.length>1000);
  for(const group of d.groups){
    assert.equal(group.rows.length,new Set(group.rows).size,group.id);
    d.bulk(group,'mastered');
  }
  assert.equal(d.pending.size,d.entries.size);
  const undo=d.apply(saved);
  const after=reload(st);
  assert.equal(Object.keys(after.evidence).length,d.entries.size);
  assert.deepEqual(after.items,{});
  assert.deepEqual(after.wordReview,{});
  assert.equal(after.xp,st.xp);
  assert.equal(after.dayCount,0);
  for(const {card,key} of d.entries.values()){
    assert.equal(lessonStage(after,card),undefined,key);
    assert.equal(sprintReady(after,card),false,key);
  }
  assert.equal(undo(),d.entries.size);
  assert.deepEqual(st.evidence,{});
});
test('failed save rolls back all marks, retry, reload, shared lessons and later lapse',()=>{
  const st=load(),d=placement(st),colors=get(d,'quick|Les couleurs');
  const [a,b,c]=colors.rows;
  d.bulk(colors,'mastered');
  d.set(b,'known');
  d.set(c,'');
  assert.equal(d.apply(()=>false),undefined);
  assert.deepEqual(st.evidence,{});
  const undo=d.apply(saved);
  const after=reload(st);
  assert.ok(needsMeaning(after,c.card));
  assert.equal(lessonStage(after,c.card),'new');
  assert.equal(lessonStage(after,b.card),undefined);
  assert.equal(lessonStage(after,a.card),undefined);
  assert.ok(reviewDate(after,a.card)>reviewDate(after,b.card));
  const later=Date.now()+45*86400000;
  assert.equal(dueWords(after,[a.card,b.card],later).length,2);
  after.settings.pauseMastered=true;
  const copy=reload(after);
  assert.deepEqual(dueWords(copy,[a.card,b.card],later),[b.card]);
  assert.equal(availableWord(copy,a.card,later),false);
  copy.settings.pauseMastered=false;
  assert.ok(availableWord(copy,a.card,later));
  copy.settings.pauseMastered=true;
  recordWord(copy,a.card,'miss',later);
  assert.equal(lessonStage(copy,a.card,later),'repair');
  assert.deepEqual(dueWords(copy,[a.card],later),[a.card]);
  recordWord(st,b.card,'recalled');
  assert.equal(undo(),colors.rows.length-2);
  assert.ok(st.evidence[b.key].recalled);
});

test('a failed undo is atomic and remains retryable after a mixed placement',()=>{
  const st=load(),d=placement(st),group=get(d,'quick|Les couleurs');
  d.bulk(group,'mastered');
  d.set(group.rows[0],'known');
  const undo=d.apply(saved);
  const snapshot=structuredClone(st.evidence);
  assert.equal(undo(()=>false),false);
  assert.deepEqual(st.evidence,snapshot);
  assert.equal(undo(saved),group.rows.length);
  assert.deepEqual(st.evidence,{});
});
test('Home skips completed guided word selections and preserves a genuine remaining target',async()=>{
  const {homeTopicPlan}=await import('../js/next-step.js');
  const {topicEntry}=await import('../js/topics.js');
  const st=load(),d=placement(st),group=get(d,'quick|Les pronoms sujets');
  const goal={kind:'topic',id:'theme-11',guided:true,mode:'words'};
  const entry=topicEntry(goal.id,st);
  d.bulk(group,'mastered');
  d.apply(saved);
  st.settings.lastGoal=goal;
  assert.equal(homeTopicPlan(st,entry,goal),undefined);
  assert.deepEqual(st.topicProgress,{});
  recordWord(st,group.rows[0].card,'miss');
  assert.ok(homeTopicPlan(st,entry,goal));
});

test('a filtered group cannot mark other members of the unit or a larger type',()=>{
  const st=load(),all=placement(st);
  const colors=get(all,'quick|Les couleurs');
  const subset=colors.rows.slice(0,3);
  const keys=new Set(subset.map(r=>r.key));
  const draft=placement(st,keys);
  assert.deepEqual(new Set(draft.entries.keys()),keys);
  const group=get(draft,'quick|Les couleurs');
  assert.equal(group.rows.length,3);
  draft.bulk(group,'known');
  draft.set(group.rows[0],'');
  draft.bulk(get(draft,'type|Adjectif'),'mastered');
  const undo=draft.apply(saved);
  assert.deepEqual(new Set(Object.keys(st.evidence)),new Set(subset.slice(1).map(r=>r.key)));
  undo(saved);
  assert.deepEqual(st.evidence,{});
});
