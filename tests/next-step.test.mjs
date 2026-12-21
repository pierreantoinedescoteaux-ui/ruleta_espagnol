import test from 'node:test';
import assert from 'node:assert/strict';
import { rememberTopic, topicPlan, rulePlan, dueTarget } from '../js/next-step.js';
import { load, exportData, importData } from '../js/store.js';
import { recordWord } from '../js/review.js';
import { keyFor } from '../js/stars.js';
import { packs } from '../js/free-data.js';
import { createFlow } from '../js/flow.js';
import { progression } from '../js/levels.js';
import { practicePack } from '../js/group-practice.js';
import { topics } from '../js/catalog.js';

test('review, placement and filtered detours leave the saved topic and chosen modes intact',()=>{
  const st=load(), topic=packs[0];
  rememberTopic(st,topic,'mix',['words','recall']);
  const saved=st.settings.lastGoal;
  for(const detour of [{practiceItems:[]},{reviewOnly:true},{id:'mine:1'}])
    rememberTopic(st,{...topic,...detour},'gap',[]);
  assert.equal(st.settings.lastGoal,saved);
  const copy=importData(exportData(st));
  assert.deepEqual(topicPlan(copy,{topic,authored:true},copy.settings.lastGoal).selected,['words','recall']);
  assert.equal(topicPlan(copy,null,saved),undefined);
  assert.equal(topicPlan(copy,{topic,authored:true},{mode:'constructor'}).mode,'mix');
  assert.equal(rulePlan({kind:'rules',group:'context'}).title,'Choisir en contexte');
  assert.equal(rulePlan({kind:'rules',group:'missing'}),undefined);
});

test('resuming only reviews eligible due targets and preserves the exercise format',()=>{
  for(const mode of ['words','recall','mix']){
    const st=load(),topic=packs[0];
    const scope=progression(topic,st).scope();
    const [first,second]=scope.cards;
    const unrelated=packs[1].items.find(c=>!scope.cards.some(x=>keyFor(x)===keyFor(c)));
    for (const [item,days] of [[first,3],[second,7],[unrelated,9],[scope.later[0],11]])
      recordWord(st,item,'recalled',Date.now()-days*86400000);
    const flow=createFlow(topic.id,st,{...scope,resuming:true});
    if(mode==='mix')flow.selectModes(['words','gap']);
    const task=flow.next(mode);
    assert.ok(task.scheduled);
    assert.equal(task.type,mode==='mix'?'words':mode);
    assert.equal(task.card,second);
    assert.equal(dueTarget(st,scope.cards,new Set([second])),first);
    assert.ok(!flow.next(mode).scheduled);
    assert.ok(!createFlow(topic.id,st,{...scope,resuming:true,pace:10}).next(mode).scheduled);
  }
});

test('no blank or unsupported dialogue is invented for a resumed vocabulary set',()=>{
  const st=load();
  const topic=practicePack({items:topics[0].items.slice(0,1),title:'Une carte'},'tiny');
  assert.equal(topicPlan(st,{topic},{mode:'talk'}).mode,'mix');
  const scope=progression(topic,st).scope();
  recordWord(st,scope.cards[0],'recalled');
  assert.equal(dueTarget(st,scope.cards,new Set()),undefined);
});
