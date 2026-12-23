import { roundLength } from '../js/rounds.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeSprint, sprintAvailability } from '../js/sprint-plan.js';
import { uniqueCards } from '../js/catalog.js';
import { exportData, importData, load } from '../js/store.js';
import { keyFor } from '../js/stars.js';
import { recordWord, observe, sprintReady } from '../js/review.js';
import { memoryPack } from '../js/memory.js';
import { createFlow } from '../js/flow.js';

function run(st,pool,n,limit=n){
  const game=makeSprint(pool,n,st);
  const used=[];
  for(let i=0;i<limit;i++){
    const q=game.next();
    used.push(keyFor(q.item));
    assert.equal(q.answer(q.item.es),true);
  }
  return used;
}
const cards=uniqueCards.filter(c=>!c.base).slice(0,45);
test('15 + 15 after reloading and restarting visit 30 different recalled meanings',()=>{
  const st=load();
  for(const card of cards)recordWord(st,card,'recalled');
  const {ready}=sprintAvailability(cards,st);
  const first=run(st,ready,15);
  const copy=importData(exportData(st));
  const second=run(copy,[...ready].reverse(),15);
  assert.equal(new Set([...first,...second]).size,30);
  const third=run(copy,ready,15,ready.length-30);
  assert.equal(new Set([...first,...second,...third]).size,ready.length);
});
test('partial rounds, short decks, filters and new recalls preserve the rotation',()=>{
  const st=load(), pool=cards.slice(0,10);
  const first=run(st,pool,5,3);
  const next=run(st,pool,5);
  assert.equal(new Set([...first,...next]).size,8);
  const end=run(st,pool,5);
  assert.equal(new Set([...first,...next,...end.slice(0,2)]).size,10);
  const added=run(st,[...pool,cards[10]],5);
  assert.equal(added[0],keyFor(cards[10]));
  const small=run(st,pool.slice(0,4),15);
  assert.equal(new Set(small).size,4);
  assert.ok(small.every((k,i)=>!i || k!==small[i-1]));
  assert.equal(new Set(st.sprintRecent).size,11);
});
test('new history can be absent in old backups and invalid rows are rejected',()=>{
  const st=load();
  delete st.sprintRecent;
  delete st.exampleHistory;
  assert.deepEqual(importData(exportData(st)).sprintRecent,[]);
  for(const key of ['sprintRecent','exampleHistory'])
    assert.throws(()=>importData(exportData({...st,[key]:[{}]})));
  for(const spins of [5,10,15,20,30])assert.equal(roundLength({spins}),spins);
  for(const spins of [0,12,-1,null])assert.equal(roundLength({spins}),15);
});
test('cross-topic adaptive rounds make the missed item easier and require recall for known words',()=>{
  const st=load();
  const group=cards.slice(0,8);
  for(const card of group)observe(st,card,'known');
  recordWord(st,group[0],'miss');
  recordWord(st,group[0],'miss');
  const pack=memoryPack(st,group);
  const flow=createFlow(pack.id,st,{},pack);
  flow.selectModes(['words','recall']);
  const first=flow.next('mix');
  assert.equal(first.type,'words');
  assert.equal(first.card,group[0]);
  flow.record(first,'right');
  assert.equal(flow.next('mix').type,'recall');
  assert.ok(group.every(c=>!sprintReady(st,c)));
});

test('placement uses the chosen sample and respects short lists',async()=>{
  const { placementPlan }=await import('../js/placement-plan.js');
  const st=load();
  st.settings.spins=15;
  assert.equal(placementPlan({items:cards},st,{}).size,15);
  assert.equal(placementPlan({items:cards.slice(0,6)},st,{}).size,6);
});
