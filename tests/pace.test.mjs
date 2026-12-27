import test from 'node:test';
import assert from 'node:assert/strict';
import { createFlow } from '../js/flow.js';
import { progression, paces } from '../js/levels.js';
import { load, importData, exportData } from '../js/store.js';
import { colorGroup, packs } from '../js/free-data.js';
import { timeTopic } from '../js/time-data.js';
import { memoryPack } from '../js/memory.js';
import { createCard } from '../js/notebook.js';
import { wordStrength, needsIntro, observe, recordWord } from '../js/review.js';
import { keyFor } from '../js/stars.js';

const [run]=packs;
const clock={id:'clock',items:timeTopic.items.slice(0,22)};
const colors={id:'colors',items:colorGroup.items.slice(0,4)};

// Count exactly the cues introduce() would display, independent of task type.
function ten(flow,st) {
  const fresh=[], tasks=[];
  for (let i=0;i<10;i++) {
    const task=flow.next('mix');
    tasks.push(task);
    const {card}=task;
    if(card && needsIntro(st,card)){
      fresh.push(card);
      observe(st,card,'shown');
      assert.ok(['words','recall'].includes(task.type));
      flow.record(task,'help');
    } else {
      if(card)recordWord(st,card,task.type==='recall'?'recalled':'seen');
      flow.record(task,'right');
    }
  }
  return {fresh,tasks};
}

test('presets, a legacy 6 and custom values control actual intake per ten across two checkpoints',()=>{
  assert.deepEqual(paces,[2,4,7]);
  for (const n of [...paces,1,3,5,6,8,9,10]) {
    const st=load(), p=progression(run,st);
    p.setPace(n);
    const saved=importData(exportData(st));
    const restored=progression(run,saved);
    assert.equal(restored.pace(),n);
    const flow=createFlow(run.id,saved,restored.scope());
    for (let i=1;i<=2;i++) {
      const {fresh}=ten(flow,saved);
      assert.equal(fresh.length,n,n+' per ten, checkpoint '+i);
      assert.equal(flow.supply().here,restored.scope().cards.length-n*i);
    }
    assert.equal(restored.info().level,1);
    assert.equal(restored.info().stages[0].covered,restored.scope().cards.filter(c=>wordStrength(saved,c)>=60).length);
  }
});

test('an increase or decrease affects the next available prompt without losing the open answer or a repair',()=>{
  const st=load(), p=progression(clock,st);
  p.setPace(2);
  const flow=createFlow(clock.id,st,p.scope(),clock);
  const [first,second]=[flow.next(),flow.next()];
  for(const task of [first,second]){
    observe(st,task.card,'shown');
    flow.record(task,'help');
  }
  const open=flow.next();
  assert.equal(open.card,first.card);
  assert.equal(open.type,'recall');
  p.setPace(7);
  flow.configure(p.scope());
  assert.ok(flow.record(open,'miss'));
  assert.equal(flow.record(open,'right'),false);
  const next=flow.next();
  assert.ok(needsIntro(st,next.card));
  observe(st,next.card,'shown');
  p.setPace(2);
  flow.configure(p.scope());
  flow.record(next,'help');
  const review=flow.next();
  assert.equal(review.card,second.card);
  assert.equal(review.type,'recall');
  flow.record(review,'right');
  const retry=flow.next();
  assert.ok(retry.retry);
  assert.equal(retry.card,first.card);
  assert.equal(st.flowSkills['recall|'+keyFor(first.card)].miss,1);
});

test('four colors draw from the same topic only, give no later-stage award and stop at exhaustion',()=>{
  const st=load(), p=progression(colors,st);
  p.setPace(7);
  const scope=p.scope(), flow=createFlow(colors.id,st,scope,colors);
  assert.deepEqual(flow.supply(),{here:2,later:2});
  const {fresh,tasks}=ten(flow,st);
  assert.deepEqual(fresh,colors.items);
  assert.ok(tasks.every(t=>colors.items.includes(t.card)));
  for(const card of scope.later){
    assert.equal(p.record({targets:[card],type:'recall',outcome:'right',day:'2026-01-01'}),false);
  }
  assert.deepEqual(p.scope().cards,scope.cards);
  assert.ok(p.info().stages.every(s=>!s.earned && !s.days));
  assert.ok(p.info().stages.slice(1).every(s=>!s.covered));
  assert.deepEqual(flow.supply(),{here:0,later:0});
  assert.equal(ten(flow,st).fresh.length,0);
  assert.equal(flow.suggestPace(),undefined);
  for(const mode of ['words','recall'])assert.ok(scope.cards.includes(flow.next(mode).card));
});

test('prior history and a weak word leave room for new private and mixed targets with no topic award',()=>{
  const st=load();
  const mine=createCard({es:'el girasol',fr:'le tournesol',pos:'Nom',category:'Nature'},null,[]);
  const selected=[...clock.items.slice(0,5),mine,...run.items.slice(0,5)];
  const [weak,known,old,seen]=selected;
  recordWord(st,weak,'miss');
  observe(st,known,'known');
  st.wordReview[keyFor(old)]={level:2,due:0,missed:false};
  observe(st,seen,'shown');
  const pack=memoryPack(st,selected);
  const p=progression(pack,st);
  p.setPace(7);
  const flow=createFlow(pack.id,st,p.scope(),pack);
  assert.deepEqual(flow.supply(),{here:7,later:0});
  const {fresh,tasks}=ten(flow,st);
  assert.equal(tasks[0].card,weak);
  assert.deepEqual(new Set(fresh),new Set(selected.slice(4)));
  assert.ok(tasks.every(t=>selected.includes(t.card)));
  assert.equal(progression(pack,importData(exportData(st))).pace(),7);
  assert.deepEqual(st.topicProgress,{});
});

test('a faster preset requires sustained success and available words, and stays separate from mastery',()=>{
  const st=load(), p=progression(run,st);
  const flow=createFlow(run.id,st,p.scope());
  for(let i=0;i<4;i++){
    flow.record(flow.next(),'help');
    assert.equal(flow.suggestPace(),undefined);
  }
  for(let i=1;i<=5;i++){
    flow.record(flow.next('words'),'right');
    assert.equal(flow.suggestPace(),i===5?7:undefined);
  }
  assert.equal(p.pace(),4);
  assert.equal(flow.suggestPace(),undefined);
});

test('a relative can use one fresh slot per ten and never extends a selection',()=>{
  const st=load(), p=progression(clock,st);
  const calls=[];
  const flow=createFlow(clock.id,st,{...p.scope(),related:candidates=>{
    calls.push(candidates.at(-1));
    return candidates.at(-1);
  }},clock);
  for(let i=0;i<2;i++){
    const {fresh}=ten(flow,st);
    assert.equal(fresh.length,4);
    assert.equal(fresh[0],calls[i]);
    assert.equal(calls.length,i+1);
  }
  const small=createFlow(colors.id,st,{pace:7,related:()=>run.items[0]},colors);
  assert.deepEqual(new Set(ten(small,st).fresh),new Set(colors.items));
});

test('grammar and temporary word filters never borrow from outside their selection',()=>{
  const st=load(), p=progression(run,st);
  const grammar=createFlow(run.id,st,{...p.scope(),pace:7,inf:'esperar',tense:'fut'});
  const {fresh,tasks}=ten(grammar,st);
  assert.deepEqual(fresh.map(c=>c.es),['esperar']);
  assert.ok(tasks.every(task=>!task.card || task.card.es==='esperar'));
  const selected=clock.items.slice(0,3);
  const subset=createFlow(clock.id,st,{pace:7},{...clock,items:selected});
  const round=ten(subset,st);
  assert.equal(round.fresh.length,3);
  assert.ok(round.tasks.every(t=>selected.includes(t.card)));
  assert.deepEqual(subset.supply(),{here:0,later:0});
});
