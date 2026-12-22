import assert from 'node:assert/strict';
import test from 'node:test';
import { load } from '../js/store.js';
import { packs } from '../js/free-data.js';
import { progression } from '../js/levels.js';
import { topicGroups } from '../js/topic-study.js';
import { progressRows } from '../js/topic-lobby.js';
import { observe } from '../js/review.js';
import { startScenario } from '../js/scenario-progress.js';

test('the three non-overlapping medal counts add up to the book across subjects',()=>{
  for(const pack of packs){
    const st=load(), p=progression(pack,st);
    const first=topicGroups(pack,st,p);
    observe(st,first[0].verbs[0].card,'shown');
    observe(st,first[1].words[0].card,'shown');
    startScenario(st,first[0].scenarios[0],{turn:0});
    const groups=topicGroups(pack,st,p);
    const overview=progressRows(groups);
    const tiers=[1,2,3].map(level=>progressRows(groups,level));
    assert.deepEqual(overview.map(row=>row.seen),[1,1,1]);
    assert.deepEqual(tiers[0].map(row=>row.seen),[1,0,1]);
    assert.deepEqual(tiers[1].map(row=>row.seen),[0,1,0]);
    for(const [i,row] of overview.entries()){
      for(const metric of ['seen','mastered','total'])
        assert.equal(tiers.reduce((n,t)=>n+t[i][metric],0),row[metric]);
      for(const tier of tiers.keys())assert.equal(tiers[tier][i].total,groups[tier][row.type].length);
    }
    assert.equal(p.info().level,1);
  }
});

test('a vocabulary-only list shows unavailable rows and counts extra words only in Tous',()=>{
  const groups=[{level:1,verbs:[],words:[{mastered:true}],scenarios:[]},
    {level:2,verbs:[],words:[],scenarios:[]},
    {level:3,verbs:[],words:[{seen:true}],scenarios:[]},
    {level:0,verbs:[],words:[{}],scenarios:[]}];
  const overview=progressRows(groups);
  assert.deepEqual(overview.map(r=>r.total),[0,3,0]);
  assert.equal(overview[1].seen,2);
  assert.equal(overview[1].mastered,1);
  assert.equal(progressRows(groups,1)[1].total,1);
  assert.ok(progressRows(groups,2).every(r=>!r.seen && !r.mastered && !r.total));
  assert.equal(progressRows(groups,3)[1].mastered,0);
});

import { exportData, importData } from '../js/store.js';
import { makePass, markPass, savePass, readPass } from '../js/guided-pass.js';
import { rememberTopic, topicPlan } from '../js/next-step.js';
import { dialogueList, openScenario, sampleDialogue } from '../js/topic-study.js';
import { dialogueReady } from '../js/verb-prep.js';

test('manual practice in the same or a later tier leaves both guided positions intact',()=>{
  const pack=packs[0], entry={topic:pack,authored:true};
  for(const tier of [1,2,3]){
    const st=load(), guided=progression(pack,st);
    guided.choose(2);
    const pass=makePass('words',guided.scope().cards.slice(0,5),2);
    markPass(pass,pass.cards[0],'right',true);
    savePass(st,pack.id,pass);
    rememberTopic(st,pack,'words',[],true);
    const before=structuredClone(st.settings.lastGoal);
    const manual=progression(pack,st);
    manual.explore(tier);
    assert.equal(manual.info().level,tier);
    const def=dialogueList(pack,manual).find(d=>d.level===tier);
    openScenario(st,def,1,false,()=>{},true);
    rememberTopic(st,pack,'talk',[]);
    rememberTopic(st,pack,'mix',['gap','full']);
    rememberTopic(st,packs[1],'words',[]);
    manual.record({type:'words',targets:[manual.scope().cards[0]],outcome:'right'});
    const restored=importData(exportData(st));
    const scope=progression(pack,restored).scope();
    assert.equal(scope.level,2);
    assert.equal(readPass(restored,pack.id,scope,'words').cursor,1);
    for(const goal of [restored.settings.lastGoal,restored.settings.topicBookmarks[pack.id]]){
      assert.deepEqual(goal,before);
      const plan=topicPlan(restored,entry,goal);
      assert.equal(plan.mode,'words');
      assert.equal(plan.guided,true);
    }
  }
});

test('a first current-tier dialogue can resume until an intentional guided start',()=>{
  const st=load(), pack=packs[0], entry={topic:pack,authored:true};
  const defs=dialogueList(pack,progression(pack,st));
  for(const level of [2,1]){
    const def=defs.find(d=>d.level===level);
    openScenario(st,def,0,false,()=>{},true);
    rememberTopic(st,pack,'talk',[]);
    const plan=topicPlan(st,entry,st.settings.lastGoal);
    if(level===2)assert.equal(plan,undefined);
    else {
      assert.equal(plan.mode,'talk');
      assert.equal(plan.manual,true);
    }
  }
  rememberTopic(st,pack,'words',[],true);
  assert.equal(topicPlan(st,entry,st.settings.lastGoal).mode,'words');
  rememberTopic(st,pack,'recall',[],true);
  assert.equal(topicPlan(st,entry,st.settings.lastGoal).mode,'recall');
});

test('a pre-upgrade practice pointer can still find the saved word pass or dialogue',()=>{
  const st=load(), pack=packs[0], entry={topic:pack,authored:true};
  const scope=progression(pack,st).scope();
  rememberTopic(st,pack,'gap',[]);
  savePass(st,pack.id,makePass('recall',scope.cards.slice(0,4),scope.level));
  const plan=topicPlan(st,entry,st.settings.lastGoal);
  assert.equal(plan.mode,'recall');
  assert.equal(plan.guided,true);
  savePass(st,pack.id,null);
  st.settings.sceneBookmarks={[pack.id]:{kind:'pass',level:scope.level,path:[0]}};
  const draft=topicPlan(st,entry,st.settings.lastGoal);
  assert.equal(draft.mode,'talk');
  assert.equal(draft.guided,true);
});

test('a preview never moves the draw and exploring the same conversation preserves the guided branch',()=>{
  const noop=()=>{};
  for(const pack of packs){
    const st=load();
    for(const def of dialogueList(pack,progression(pack,st))){
      const before=structuredClone(st);
      const sample=sampleDialogue(st,def,1);
      assert.deepEqual(sample.turn,sampleDialogue(st,def,1).turn);
      assert.equal(typeof dialogueReady(st,sample),'boolean');
      assert.deepEqual(st,before);
      const selected={...def,preview:{sequence:1,indices:sample.indices}};
      const first=openScenario(st,selected,1,false,noop);
      assert.deepEqual(first.turn,sample.turn,def.id);
      assert.deepEqual(first.requirements,sample.requirements,def.id);
      first.checkpoint(null,{assisted:true,prepared:true,reviewed:true,helped:true});
      const n=first.turn.target??0;
      first.choose(n);
      first.checkpoint(n,{});
      assert.ok(first.turn,def.id);
      const prior=structuredClone(st.settings.sceneBookmarks[pack.id]);
      const alternate=openScenario(st,def,2,false,noop,true);
      alternate.finish('help');
      assert.deepEqual(st.settings.sceneBookmarks[pack.id],prior);
      const restored=importData(exportData(st));
      const next=openScenario(restored,def,3,true,noop);
      assert.deepEqual(next.turn,first.turn,def.id);
      assert.equal(next.resume.index,1);
      assert.ok(next.resume.assisted && next.resume.prepared && next.resume.reviewed);
      assert.equal(next.resume.helped,false);
      assert.ok(!JSON.stringify(prior).includes(first.turn.instruction));
    }
  }
});
