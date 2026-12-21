import test from 'node:test';
import assert from 'node:assert/strict';
import { uniqueCards } from '../js/catalog.js';
import { wordCue, letterHints } from '../js/word-cue.js';
import { checkRecall, recordWord, memoryBand, sprintReady } from '../js/review.js';
import { placementPlan } from '../js/placement-plan.js';
import { batchSizes } from '../js/introduce.js';
import { makeSprint } from '../js/sprint-plan.js';
import { createFlow } from '../js/flow.js';
import { progression } from '../js/levels.js';
import { memoryPack } from '../js/memory.js';
import { load } from '../js/store.js';
import { assessTurn,applyTurn } from '../js/flow-feedback.js';

const card=es=>uniqueCards.find(c=>c.es===es && !c.base);
const items=uniqueCards.filter(c=>wordCue(c).gap);
test('function words use the full bilingual pair without changing the original target',()=>{
  assert.ok(items.length>=22);
  assert.equal(wordCue(card('te')).gap,'___ encuentro en la entrada.');
  assert.equal(wordCue(card('la')).gap,'¿La maleta? ___ dejé en el hotel.');
  assert.equal(wordCue(card('por')).gap,'Llegamos tarde ___ el tráfico.');
  for(const c of items){
    const clue=wordCue(c);
    assert.equal(clue.prompt,c.translation);
    assert.equal(checkRecall(c.example,c),'exact');
    assert.equal(checkRecall(c.es,c),'exact');
    assert.ok(assessTurn({type:'recall',card:c},c.example).right);
    assert.equal(checkRecall(clue.gap.replace('___','ZZZ'),c),'miss');
    const plan=placementPlan({items:[c]},load(),{});
    assert.equal(plan.answer(c,c.example),'right');
    assert.equal(plan.summary().known[0],c);
  }
  const te=card('te');
  assert.equal(wordCue({...te,source:te,es:te.fr,fr:te.es}).gap,undefined);
  assert.equal(wordCue(card('el agua')).gap,undefined);
  assert.equal(wordCue({...te,example:'Te veo y te escucho.'}).gap,undefined);
});
test('longer hints reveal a prefix without giving away a short answer',()=>{
  assert.deepEqual(letterHints('a'),['•']);
  assert.deepEqual(letterHints('te'),['t•']);
  assert.deepEqual(letterHints('el gimnasio'),['e• g•••••••','e• gimn••••']);
});
test('choices and helped attempts cannot lift proficiency or unlock Sprint',()=>{
  const st=load(),c=card('te');
  const p=progression({id:'small',items:[c]},st);
  for(let i=0;i<25;i++){
    recordWord(st,c,'seen');
    p.record({type:'words',targets:[c],outcome:'right'});
  }
  assert.equal(p.info().stages[0].mastered,0);
  assert.equal(memoryBand(st,c),1);
  assert.equal(sprintReady(st,c),false);
  const task={card:c,type:'recall'};
  applyTurn(st,task,assessTurn(task,'te'),{assisted:true});
  assert.equal(sprintReady(st,c),false);
  applyTurn(st,task,assessTurn(task,c.example));
  assert.equal(sprintReady(st,c),true);
  assert.equal(memoryBand(st,c),2);
});
test('both batch sizes are taught, then recalled with no scope or pace changes',()=>{
  assert.deepEqual(batchSizes(0),[]);
  assert.deepEqual(batchSizes(3),[3]);
  assert.deepEqual(batchSizes(8),[5,8]);
  assert.deepEqual(batchSizes(90),[5,10]);
  for(const n of [5,10]){
    const st=load();
    st.settings.memoryPace=2;
    const sample=items.slice(0,n);
    const pack={...memoryPack(st,sample),batchSize:n};
    const p=progression(pack,st);
    const flow=createFlow(pack.id,st,p.scope(),pack);
    flow.selectModes(['words','recall']);
    const seen=new Set();
    for(let i=0;i<3*n;i++){
      const task=flow.next();
      assert.equal(task.type,i<2*n?'words':'recall');
      seen.add(task.card);
      const outcome=applyTurn(st,task,assessTurn(task,task.card.es),{assisted:i<n});
      flow.record(task,outcome);
      if(i===n-1)assert.equal(seen.size,n);
    }
    assert.equal(st.settings.memoryPace,2);
    assert.ok(sample.every(c=>sprintReady(st,c)));
  }
});
test('Sprint offers up to ten additions, starting the next round with independent recalls only',()=>{
  const st=load(),pool=items.slice(0,4);
  pool.forEach(c=>recordWord(st,c,'recalled'));
  const game=makeSprint(pool,5);
  for(let i=0;i<5;i++){const q=game.next();q.answer(q.item.es)}
  const add=game.study(st,items,10);
  assert.equal(add.length,10);
  add.forEach((c,i)=>recordWord(st,c,i?'recalled':'help'));
  assert.equal(game.unlock(st,add),9);
  assert.equal(game.summary().score,5);
  assert.ok(game.extend());
  for(let i=0;i<5;i++){
    const q=game.next();
    assert.ok(add.slice(1).includes(q.item));
    q.answer(q.item.es);
  }
});
