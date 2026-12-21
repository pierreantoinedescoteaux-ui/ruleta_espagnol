import assert from 'node:assert/strict';
import test from 'node:test';
import { allows, flowModes, practicePack } from '../js/group-practice.js';
import { createFlow } from '../js/flow.js';
import { facets } from '../js/taxonomy.js';
import { observe, recordWord } from '../js/review.js';
import { makeSprint, sprintAvailability, sprintMinimum } from '../js/sprint-plan.js';
import { memoryPack, memorySnapshot } from '../js/memory.js';
import { load } from '../js/store.js';
import { createCard } from '../js/notebook.js';
import { keyFor } from '../js/stars.js';
import { directions } from '../js/directions.js';

const words=facets.find(f=>f.id==='category-Oiseaux').items;
test('the same Sprint gate applies to an individual category, cross-topic history and private entries',()=>{
  const st=load();
  const cards=words.slice(0,sprintMinimum-1);
  const privateWord=createCard({es:'el ibis',fr:'l’ibis',pos:'Nom',category:'Oiseaux'},null,[]);
  st.notebook.cards=[privateWord];
  cards.forEach(card=>recordWord(st,card,'recalled'));
  observe(st,privateWord,'known');
  assert.equal(sprintAvailability(cards,st).available,false);
  const topic=[...cards,privateWord];
  for(const selection of [topic,memorySnapshot(st).items]){
    const before=sprintAvailability(selection,st);
    assert.equal(before.available,true);
    assert.equal(before.timed,false);
    assert.equal(before.ready.length,3);
  }
  recordWord(st,privateWord,'recalled');
  for(const selection of [topic,memorySnapshot(st).items]){
    const after=sprintAvailability(selection,st);
    assert.equal(after.timed,true);
    const round=makeSprint(after.ready,4);
    const targets=new Set();
    for(let turn; (turn=round.next()); ){
      targets.add(keyFor(turn.item));
      turn.answer(turn.item.es);
    }
    assert.deepEqual(targets,new Set(topic.map(keyFor)));
  }
  recordWord(st,privateWord,'miss');
  assert.equal(sprintAvailability(memorySnapshot(st).items,st).timed,false);
});

test('duplicate glosses cannot hide a valid Sprint or unlock a smaller one',()=>{
  const st=load();
  const subset=words.slice(0,sprintMinimum);
  subset.forEach(item=>recordWord(st,item,'recalled'));
  const duplicate={es:'otra ave',fr:subset[0].fr};
  const selection=[duplicate,...subset];
  assert.deepEqual(directions(selection),[]);
  const plan=sprintAvailability(selection,st);
  assert.equal(plan.timed,true);
  assert.deepEqual(plan.ready,subset);
  assert.deepEqual(plan.pool,subset);
  assert.equal(sprintAvailability(selection.slice(0,-1),st).available,false);
});

test('free mode selector and scheduler agree for the category, memory and a bare private entry',()=>{
  const st=load();
  const plain=createCard({es:'un ibis',fr:'un ibis',pos:'Nom',category:'Oiseaux'},null,[]);
  for(const pack of [practicePack({field:'birds',items:words},'birds'),memoryPack(st,words),memoryPack(st,[plain])]){
    const flow=createFlow(pack.id,st,{},pack);
    for(const [mode,description] of Object.entries(flowModes)){
      assert.ok(description.label && description.every>0);
      if(allows(pack,pack.items,mode)) assert.ok(flow.next(mode),mode);
      else assert.throws(()=>flow.next(mode),RangeError,mode);
    }
    assert.equal(allows(pack,pack.items,'unregistered'),false);
  }
});
