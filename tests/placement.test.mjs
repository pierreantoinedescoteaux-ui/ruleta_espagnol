import test from 'node:test';
import assert from 'node:assert/strict';
import { colorGroup, packs } from '../js/free-data.js';
import { timeTopic } from '../js/time-data.js';
import { placementPlan, placementFocus } from '../js/placement-plan.js';
import { progression } from '../js/levels.js';
import { evidenceFor, memoryBand, needsIntro, recordWord, sprintReady } from '../js/review.js';
import { memoryPack } from '../js/memory.js';
import { createFlow } from '../js/flow.js';
import { keyFor } from '../js/stars.js';
import { metadata } from '../js/taxonomy.js';
import { load, exportData, importData } from '../js/store.js';

const colors={id:'colors',items:colorGroup.items.slice(0,4)};
const setup=(pack=colors,st=load())=>{
  const progress=progression(pack,st);
  const plan=placementPlan(pack,st,progress,()=>.99);
  return {plan,progress,st};
};

test('four colors, no dialogue, interruption, recognition, partial skip and targeted Mix',()=>{
  const {plan,progress,st}=setup();
  assert.equal(plan.size,4);
  const [red,blue,black,white]=colors.items;
  assert.equal(plan.answer(red,'oops',{spoken:true}),undefined);
  assert.equal(plan.current,red);
  assert.equal(needsIntro(st,red),true);
  assert.equal(plan.answer(red,red.es,{spoken:true}),'right');
  assert.equal(plan.answer(red,red.es),undefined);
  assert.equal(sprintReady(st,red),true);
  assert.equal(plan.answer(blue,blue.es,{assisted:true}),'help');
  assert.equal(evidenceFor(st,blue).assisted,true);
  assert.equal(sprintReady(st,blue),false);
  const restored=importData(exportData(st));
  assert.equal(sprintReady(restored,red),true);
  assert.equal(memoryBand(restored,blue),0);
  assert.equal(needsIntro(restored,white),true);
  assert.deepEqual(setup(colors,restored).plan.summary().pending,[blue,black,white]);
  assert.equal(plan.choices().length,4);
  assert.equal(plan.answer(black,black.es,{choice:true}),'recognized');
  assert.equal(evidenceFor(st,black).recognized,true);
  assert.equal(sprintReady(st,black),false);
  plan.skip();
  assert.equal(plan.current,undefined);
  const {known,weak,untested}=plan.summary();
  assert.deepEqual(known,[red]);
  assert.deepEqual(weak,[blue,black]);
  assert.deepEqual(untested,[white]);
  assert.equal(needsIntro(st,white),true);
  const subset=placementFocus(colors,weak.concat(untested),st);
  const flow=createFlow(colors.id,st,{}, {...subset,items:subset.practiceItems});
  for(let i=0;i<12;i++){
    const task=flow.next('mix');
    assert.ok(subset.practiceItems.includes(task.card));
    flow.record(task,'right');
  }
  plan.restart(true);
  assert.equal(plan.current,white);
  assert.equal(plan.size,1);
  plan.answer(white,white.es);
  assert.equal(plan.summary().known.length,2);
  plan.restart();
  assert.equal(plan.size,4);
  while(plan.current)plan.answer(plan.current,plan.current.es);
  assert.equal(plan.summary().known.length,4);
  assert.ok(progress.info().stages.every(s=>!s.earned && !s.days && !s.samples.words));
});

test('a miss on retry keeps earned levels, old recall and review interval',()=>{
  const {plan,progress,st}=setup();
  const card=plan.current;
  for(const c of progress.scope().cards)progress.record({type:'recall',targets:[c],outcome:'right',day:'2025-06-20'});
  assert.equal(progress.info().stages[0].earned,true);
  recordWord(st,card,'recalled',1);
  recordWord(st,card,'recalled');
  const before={...st.wordReview[keyFor(card)]};
  plan.answer(card,'oops');
  assert.deepEqual(st.wordReview[keyFor(card)],before);
  assert.equal(evidenceFor(st,card).recalled,true);
  assert.equal(memoryBand(st,card),0);
  assert.equal(progress.info().stages[0].earned,true);
  assert.equal(progress.info().stages[0].mastered,2);
  assert.equal(progress.scope().priority(card),3);
  plan.restart();
  plan.answer(card,card.es);
  assert.equal(memoryBand(st,card),3);
  assert.equal(st.wordReview[keyFor(card)].level,before.level);
});

test('22 time cards and larger packs sample across categories then extend uncertainty',()=>{
  const fourGroups=new Map();
  for(const card of timeTopic.items){
    const name=metadata(card).category;
    if(!fourGroups.has(name))fourGroups.set(name,[]);
    fourGroups.get(name).push(card);
  }
  const time=[...fourGroups.values()].flatMap(group=>group.slice(0,6));
  const timeCards=time.concat(timeTopic.items.filter(c=>!time.includes(c))).slice(0,22);
  const state=load();
  state.settings.spins=10;
  const {plan,st}=setup({id:'hours',items:timeCards},state);
  assert.equal(plan.size,10);
  const first=plan.current;
  plan.answer(first,'');
  assert.equal(plan.size,11);
  const tested=[first];
  while(plan.current){
    tested.push(plan.current);
    plan.answer(plan.current,plan.current.es);
  }
  assert.equal(metadata(tested.at(-1)).category,metadata(first).category);
  assert.equal(new Set(tested.map(c=>metadata(c).category)).size,new Set(timeCards.map(c=>metadata(c).category)).size);
  // Only the sampled cards receive direct placement results. Words
  // inside independently produced expressions retain separate context.
  const direct=new Set(tested.map(keyFor));
  assert.equal(direct.size,11);
  for(const key of direct)assert.ok(st.evidence[key]);
  const parts=Object.entries(st.evidence).filter(([key])=>!direct.has(key));
  assert.ok(parts.length && parts.every(([,e])=>e.context && !e.recalled));
  assert.equal(plan.summary().untested.length,11);
  const larger=load();
  larger.settings.spins=10;
  const large=setup(packs[0],larger).plan;
  while(large.current)large.answer(large.current,'');
  assert.ok(large.completed>10 && large.completed<=14);
  assert.equal(large.summary().known.length,0);
});

test('filtered private words, mixed review, no invented alternatives or course credit',()=>{
  const mine={id:'mine-x',es:'el avión',fr:'l’avion',tags:'',category:'Trajets',pos:'Nom'};
  const {plan,progress,st}=setup({...colors,extraWords:[mine],practiceItems:[mine]});
  assert.equal(plan.size,1);
  assert.deepEqual(plan.choices(),[]);
  assert.equal(plan.answer(mine,'el avion'),'amber');
  assert.deepEqual(plan.summary().corrected,[mine]);
  assert.equal(evidenceFor(st,mine).recognized,true);
  assert.equal(st.wordReview[keyFor(mine)].missed,false);
  assert.equal(sprintReady(st,mine),false);
  assert.equal(progress.info().stages[2].covered,0);
  const mixed=setup(memoryPack(st,[mine,colors.items[0]]),st).plan;
  while(mixed.current)mixed.answer(mixed.current,mixed.current.es);
  assert.equal(sprintReady(st,mine),true);
  assert.equal(st.topicProgress?.memory,undefined);
  assert.equal(progress.info().stages[2].covered,0);
});
