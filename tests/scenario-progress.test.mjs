import test from 'node:test';
import assert from 'node:assert/strict';
import { load, exportData, importData } from '../js/store.js';
import { observe, recordWord } from '../js/review.js';
import { sentenceCards } from '../js/sentence-memory.js';
import { afterDialogue, scenarioStatus, previousDraw, startScenario, finishScenario, suggestScenario, scenarioWeight } from '../js/scenario-progress.js';

const run={id:'run-plan',title:'Prévoir une sortie',level:1};
const newGoal={id:'run-pace',title:'Négocier l’allure',level:2};
const day='2026-07-01';
const attempt=(st,i,outcome='right',when=day)=>{
  startScenario(st,run,{time:i,spot:1});
  return finishScenario(st,run,outcome,when);
};

test('seen on entry, independent credit only on completion, no farm by tapping twice',()=>{
  const st=load();
  assert.deepEqual(scenarioStatus(st,run),{...run,seen:false,score:0,mastered:false});
  assert.deepEqual(previousDraw(st,run),{});
  startScenario(st,run,{time:2});
  assert.deepEqual(scenarioStatus(st,run),{...run,seen:true,score:0,mastered:false});
  for(const result of ['miss','help','self','abort'])assert.equal(attempt(st,1,result).score,0);
  assert.equal(attempt(st,2).score,33);
  assert.equal(finishScenario(st,run,'right','2026-07-02').score,33);
  assert.equal(attempt(st,2).score,33);
  startScenario(st,run,{spot:1,time:2});
  assert.equal(finishScenario(st,run,'right',day).score,33);
  assert.equal(attempt(st,1).score,100);
  assert.equal(scenarioStatus(st,newGoal).seen,false);
  assert.deepEqual(st.evidence,{});
  assert.deepEqual(st.items,{});
});

test('a new phrasing around identical facts does not qualify for fast mastery',()=>{
  const st=load(),def={...run,slots:{time:[],spot:[]}};
  for(const q0 of [0,1]){
    startScenario(st,def,{time:1,spot:1,q0});
    assert.equal(finishScenario(st,def,'right',day).score,33);
  }
  startScenario(st,def,{time:1,spot:2,q0:1});
  assert.equal(finishScenario(st,def,'right',day).score,100);
});

test('a break or help interrupts consecutive independent successes, three distinct days also work',()=>{
  const st=load();
  attempt(st,0);
  startScenario(st,run,{time:1});
  // Leaving an exchange advances its draw without granting a completed run.
  assert.equal(previousDraw(st,run).time,1);
  assert.equal(attempt(st,2).score,33);
  assert.equal(attempt(st,1,'help').score,33);
  assert.equal(attempt(st,0,'right','2026-07-02').score,67);
  assert.equal(attempt(st,0,'right','2026-07-02').score,67);
  assert.equal(attempt(st,0,'right','2026-07-03').score,100);
  assert.equal(attempt(st,2,'miss','2026-07-04').score,67);
  assert.equal(attempt(st,1,'right','2026-07-04').mastered,true);
});

test('backups retain only progress and slot indices, and prefer less practised goals',()=>{
  const st=load();
  assert.equal(suggestScenario(st,[]),undefined);
  assert.equal(suggestScenario(st,[run,newGoal]),run);
  const draw={time:1};
  startScenario(st,run,draw);
  draw.time=3;
  finishScenario(st,run,'right',day);
  const restored=importData(exportData(st));
  previousDraw(restored,run).time=2;
  assert.deepEqual(previousDraw(restored,run),{time:1});
  assert.equal(scenarioStatus(restored,run).score,33);
  assert.equal(suggestScenario(restored,[run,newGoal]),newGoal);
  assert.equal(attempt(restored,2).mastered,true);
  assert.equal(attempt(restored,2,'miss').mastered,false);
  assert.equal(JSON.stringify(restored.settings.scenarioProgress).includes(run.title),false);
});

test('malformed progress, transcripts and prototype keys are never used as draws',()=>{
  const st=load();
  for(const bad of [null,3,[],{indices:{text:'untrusted'}},{indices:{},days:['2026-02-30']}]) {
    st.settings.scenarioProgress={[run.id]:bad};
    assert.equal(scenarioStatus(st,run).seen,false);
    assert.deepEqual(previousDraw(st,run),{});
  }
  startScenario(st,run,{message:'no transcript'});
  startScenario(st,{...run,id:'__proto__'},{time:1});
  assert.equal(scenarioStatus(st,run).seen,false);
  assert.equal(attempt(st,1,'right','2026-02-30').score,0);
  assert.equal(attempt(st,2).score,33);
});

test('Mes mots history biases new draws without adding vocabulary or storing sentences',()=>{
  const st=load();
  const [target]=sentenceCards(st,'el puente');
  const unseen=scenarioWeight(st,'correr');
  observe(st,target,'shown');
  const weak=scenarioWeight(st,'cerca del puente');
  recordWord(st,target,'recalled');
  const recalled=scenarioWeight(st,'frente al puente');
  assert.ok(unseen<recalled && recalled<weak);
  const [inf]=sentenceCards(st,'correr');
  observe(st,inf,'mention');
  assert.equal(scenarioWeight(st,'correr'),unseen);
  recordWord(st,target,'miss');
  const before=exportData(st);
  const missed=scenarioWeight(st,'el puente');
  assert.ok(missed>weak && missed<=5 && recalled>=1);
  assert.deepEqual(importData(exportData(st)),importData(before));
  assert.equal(scenarioWeight(st,null),2);
});

test('the next action links word and scene progress without crediting a skipped level',()=>{
  const st=load(),other={id:'coffee',level:1};
  const info={level:1,stages:[{earned:false},{earned:false},{earned:false}]};
  const once=attempt(st,1);
  assert.deepEqual(afterDialogue(st,[run,other,newGoal],1,once,info),{scene:other});
  const result=attempt(st,2);
  const before=exportData(st);
  assert.deepEqual(afterDialogue(st,[run,newGoal],1,result,info),{words:1});
  assert.deepEqual(afterDialogue(st,[run,other],1,result,info),{scene:other});
  info.stages[0].earned=true;
  assert.deepEqual(afterDialogue(st,[run,newGoal],1,result,info),{words:2});
  assert.deepEqual(afterDialogue(st,[],1,null,info),{});
  assert.deepEqual(JSON.parse(exportData(st)).data,JSON.parse(before).data);
});

test('repeated misses offer an easier dialogue or vocabulary without demoting progress',()=>{
  let st=load();
  const info={level:2,stages:[{earned:true},{earned:false}]};
  function play(outcome,defs=[run,newGoal]){
    startScenario(st,newGoal,{time:1});
    return afterDialogue(st,defs,2,finishScenario(st,newGoal,outcome,day),info);
  }
  assert.deepEqual(play('miss'),{});
  st=importData(exportData(st));
  assert.deepEqual(play('miss'),{scene:run,easier:true});
  assert.deepEqual(play('miss',[newGoal]),{words:1,easier:true});
  assert.deepEqual(play('help'),{});
  assert.deepEqual(play('miss'),{});
  assert.equal(info.stages[0].earned,true);
});


test('a failed scenario has priority before an untried one, then yields after a success',()=>{
  const st=load();
  attempt(st,1,'miss');
  assert.equal(suggestScenario(st,[newGoal,run]),run);
  attempt(st,2,'right');
  assert.equal(suggestScenario(st,[newGoal,run]),newGoal);
});
