import test from 'node:test';
import assert from 'node:assert/strict';
import { journeys,newJourney,journeyFor,sessionPlan,selectedJourney,scoreScene,
  sceneDone,complete,nextScene,selectScene,queueReturn,returnTasks,finishReturn } from '../js/journey.js';
import { suggestions } from '../js/search-index.js';
import { packs } from '../js/free-data.js';
import { load,exportData,importData } from '../js/store.js';
import { createFlow } from '../js/flow.js';
import { assessTurn,applyTurn } from '../js/flow-feedback.js';
import { readingGloss } from '../js/gloss.js';
import { evidenceFor,recordWord,sprintReady } from '../js/review.js';
import { keyFor } from '../js/stars.js';

test('every pairing builds two different answers from the same vocabulary, with bilingual prompts and local lookup',()=>{
  const st=load(),lines=new Set();
  for(const route of journeys){
    const pack=packs.find(p=>p.id===route.id),state=newJourney(st,route.id);
    for(const [i,scene] of route.stages.entries()){
      const [first,second]=scene.groups.map(name=>pack.groups.find(g=>g.aim===name).words.map(w=>w[1]));
      const seen=new Set();
      for(const a of first)for(const b of second)for(const cycle of [0,1]){
        state.chosen[i]=[a,first.find(w=>w!==a),second.find(w=>w!==b),b];
        state.cycle=cycle;
        const {tasks,cards}=sessionPlan(st,state).stages[i];
        assert.equal(tasks.length,10);
        assert.deepEqual(tasks.slice(0,4).map(t=>t.card),cards);
        for(const task of tasks.slice(4)){
          const {row,card}=task;
          assert.equal(row.es,row.before+row.answer+row.after);
          assert.equal(card.es,row.headword);
          assert.doesNotMatch(row.fr,/\bde (?:un|aller|écouter)|on peut t’échauffer|[{}#@]/i);
          for(const es of [row.es,...row.alternatives||[]]){
            assert.ok(assessTurn(task,es).right,es);
            lines.add(es);
          }
          lines.add(row.reply);
          if(row.cue){
            assert.ok(row.pattern[1] && row.cue[1] && row.replyFr);
            lines.add(row.cue[0]);
            assert.ok(cards.includes(row.support[0].card));
            assert.ok(cards.includes(card));
          }
        }
        assert.notDeepEqual(tasks[8].row.cue,tasks[9].row.cue);
        seen.add(tasks[8].row.es);
      }
      assert.equal(seen.size,first.length*second.length*2);
    }
  }
  for(const line of lines){
    assert.doesNotMatch(line,/[{}#@]/);
    for(const m of line.matchAll(/\p{L}+/gu)){
      const context={word:m[0],before:line.slice(0,m.index),after:line.slice(m.index+m[0].length)};
      assert.ok(readingGloss(context).lines.length,m[0]+' · '+line);
    }
  }
});

test('reviews are distinct, bounded, due and outside the theme. A deleted review cannot shift the cursor',()=>{
  const st=load(),other=packs.find(p=>p.id==='feel');
  for(const card of other.items.slice(0,12))recordWord(st,card,'miss');
  const current=newJourney(st,'coffee');
  assert.equal(new Set(current.reviews).size,6);
  const plan=sessionPlan(st,current);
  const tasks=plan.stages[0].tasks;
  assert.ok(tasks.slice(0,2).every(t=>t.scheduled && !t.missing));
  assert.equal(tasks.length,12);
  current.cursor=3;
  current.results=['mrs'];
  current.reviews[0]='removed';
  st.settings.sessions={coffee:current};
  st.settings.sessionId='coffee';
  const back=importData(exportData(st));
  const restored=journeyFor(back,selectedJourney(back).id);
  assert.deepEqual(restored.stages[0].tasks[3],tasks[3]);
  assert.ok(restored.stages[0].tasks[0].missing);
  assert.equal(scoreScene(restored,0).missed.length,0);
  assert.equal(scoreScene(restored,0).skipped,1);
  for(const invalid of [{cursor:4},{results:['xrr']},{stage:3},{stage:-1},{chosen:[]},{reviews:[{},3]}]){
    assert.equal(sessionPlan(st,{...current,...invalid}),undefined);
  }
});

test('one-off sessions reuse free practice evidence, preserve detours and rotate replay material',()=>{
  const st=load();
  st.settings.lastGoal={kind:'topic',id:'feel'};
  assert.equal(selectedJourney(st).id,'feel');
  const flow=createFlow('feel',st),state=newJourney(st,'feel');
  const {tasks}=sessionPlan(st,state).stages[0];
  const task=flow.scheduled(tasks[0]);
  const outcome=applyTurn(st,task,assessTurn(task,task.card.es),{assisted:true});
  assert.equal(outcome,'help');
  flow.record(task,outcome);
  assert.equal(flow.record(task,outcome),false);
  assert.equal(st.flowSkills['recall|'+keyFor(task.card)].help,1);
  assert.equal(sprintReady(st,task.card),false);
  assert.ok(evidenceFor(st,task.card).assisted);
  const full=flow.scheduled(tasks[4]);
  assert.ok(assessTurn(full,'¡Qué alivio!').right);
  assert.ok(!assessTurn(full,'¡Qué sorpresa!').right);
  assert.equal(applyTurn(st,full,assessTurn(full,'¡Qué alivio!')),'right');
  flow.record(full,'right');
  assert.ok(sprintReady(st,task.card));
  assert.notDeepEqual(newJourney(st,'feel',1).chosen,state.chosen);
  st.settings.sessions={feel:state};
  st.settings.sessionId='run';
  assert.equal(selectedJourney(st).id,'run');
  assert.equal(st.settings.lastGoal.id,'feel');
  assert.equal(journeyFor(st,'run'),undefined);
  assert.deepEqual(journeyFor(importData(exportData(st)),'feel').state,state);
});


test('find sessions and jump straight to a verb at the requested tense',()=>{
  assert.deepEqual(suggestions('ma séance').map(h=>h.id),journeys.map(j=>j.id));
  for(const j of journeys)assert.equal(suggestions(j.title)[0].id,j.id);
  for(const [query,inf,tense] of [
    ['tener au passé','tener','pret'],['futur proche de hablar','hablar','irA'],
    ['comer futur simple','comer','fut'],['ser presente','ser','pres'],['ir conditional','ir','cond']
  ]){
    const [result]=suggestions(query);
    assert.deepEqual([result.kind,result.inf,result.tense],['verb',inf,tense]);
  }
  assert.ok(!suggestions('tener imparfait').some(r=>r.kind==='verb'));
});


test('jumping to any scene preserves other bookmarks, even before the first answer, without invented skips',()=>{
  const st=load();
  for(const route of journeys){
    const state=newJourney(st,route.id);
    const plan=sessionPlan(st,state);
    st.settings.sessions={[route.id]:state};
    for(const [index,scene] of route.stages.entries()){
      const [hit]=suggestions(scene.title);
      assert.deepEqual([hit.kind,hit.id,hit.stage],['session',route.id,index]);
    }
    assert.equal(suggestions(route.title)[0].stage,undefined);
    selectScene(plan,2);
    state.aided=true;
    state.previewed=true;
    selectScene(plan,0);
    assert.equal(state.aided,false);
    state.results[0]='rrm';
    state.cursor=3;
    selectScene(plan,2);
    assert.equal(state.aided,true);
    assert.ok(state.previewed);
    const restored=journeyFor(importData(exportData(st)),route.id);
    assert.equal(restored.state.cursor,0);
    assert.equal(complete(restored),false);
    restored.state.results[2]='rrrrrrrrrr';
    restored.state.cursor=10;
    assert.ok(sceneDone(restored,2));
    assert.equal(nextScene(restored),0);
    selectScene(restored,0);
    assert.equal(restored.state.cursor,3);
    assert.equal(restored.state.aided,false);
    assert.equal(scoreScene(restored,1).skipped,0);
    restored.state.results[0]='rrrrrrrrrr';
    restored.state.cursor=10;
    assert.equal(nextScene(restored),1);
    selectScene(restored,1);
    restored.state.results[1]='rrrrrrrrrr';
    restored.state.cursor=10;
    assert.ok(complete(restored));
    assert.equal(nextScene(restored),undefined);
  }
});

test('return rounds recombine known details, retain the weaker target, and resolve only on a later independent answer',()=>{
  const st=load();
  for(const route of journeys)for(const cycle of [0,1])for(const miss of [0,1]){
    const state=newJourney(st,route.id,cycle);
    const plan=sessionPlan(st,state);
    state.results=plan.stages.map(()=>'rrrrrrrr'+(miss?'rm':'mr'));
    state.cursor=10;
    for(const i of [0,1,2])queueReturn(plan,i,'2026-01-01');
    assert.deepEqual(returnTasks(plan,'2026-01-01'),[]);
    const tasks=returnTasks(plan,'2026-01-01',true);
    assert.equal(tasks.length,3);
    for(const [i,t] of tasks.entries()){
      const originals=plan.stages[i].tasks.slice(-2);
      assert.equal(t.card,originals[miss].card);
      assert.equal(t.row.slots.first.es,originals[1-miss].row.slots.first.es);
      assert.ok(t.intent.includes(t.row.slots.first.fr) && t.intent.includes(t.row.slots.second.fr));
      assert.ok(originals.every(o=>o.row.es!==t.row.es));
      assert.ok(assessTurn(t,t.row.es).right);
      finishReturn(t.item,'right','2026-01-01');
    }
    const tomorrow=returnTasks(plan,'2026-01-02');
    assert.equal(tomorrow.length,3);
    assert.notEqual(tomorrow[0].row.es,tasks[0].row.es);
    finishReturn(tomorrow[0].item,'right','2026-01-02');
    finishReturn(tomorrow[1].item,'help','2026-01-02');
    finishReturn(tomorrow[2].item,'skip','2026-01-02');
    assert.equal(returnTasks(plan,'2026-01-02').length,1);
    assert.equal(returnTasks(plan,'2026-01-03').length,2);
    assert.equal(state.cursor,10);
  }
});

test('legacy return plans ignore all-skip scenes, partial exchanges and invalid return slots',()=>{
  const st=load();
  const plan=sessionPlan(st,newJourney(st,'run'));
  const {state}=plan;
  state.results=['rrrrrrrrss','ssssssssr','sssssssssr'];
  const [eligible]=returnTasks(plan,'2026-01-01');
  assert.equal(eligible.item,state.returns[2]);
  eligible.item.first='not in the course';
  assert.deepEqual(returnTasks(plan,'2026-01-01'),[]);
});

test('the same invitation can use a proposal or a question, but the activity and day still matter',()=>{
  const st=load(), state=newJourney(st,'coffee');
  const p=sessionPlan(st,state);
  state.results=['','','ssssssssrr'];
  const [task]=returnTasks(p,'2026-01-02');
  const text='¿Hacemos una caminata la próxima semana?';
  assert.ok(assessTurn(task,text).right);
  assert.ok(!assessTurn(task,'¿Hacemos una caminata esta noche?').right);
  assert.ok(!assessTurn(task,'¿Visitamos el museo la próxima semana?').right);
  assert.ok(!assessTurn(task,'¿No hacemos una caminata la próxima semana?').right);
  applyTurn(st,task,assessTurn(task,text));
  assert.equal(task.targetOutcome,'self');
  assert.equal(sprintReady(st,task.card),false);
});

test('all situation alternatives resolve both slots, stay translatable and are accepted',()=>{
  const st=load();
  for(const route of journeys){
    const p=sessionPlan(st,newJourney(st,route.id));
    const pack=p.pack;
    for(const [index,scene] of route.stages.entries()){
      const [a,b]=scene.groups.map(name=>pack.groups.find(g=>g.aim===name).words.map(w=>w[1]));
      for(const first of a)for(const second of b)for(const line of [0,1]){
        p.state.returns={[index]:{first,second,line,day:''}};
        const [task]=returnTasks(p,'2026-01-02');
        for(const es of task.row.alternatives){
          assert.doesNotMatch(es,/undefined|[{}#@]/u);
          assert.ok(es.toLowerCase().includes(first),es);
          assert.ok(es.toLowerCase().includes(second.toLowerCase()) ||
            (scene.actions?.[second] && es.toLowerCase().includes(scene.actions[second])),es);
          assert.ok(assessTurn(task,es).right,es);
          for(const m of es.matchAll(/\p{L}+/gu)){
            const context={word:m[0],before:es.slice(0,m.index),after:es.slice(m.index+m[0].length)};
            assert.ok(readingGloss(context).lines.length,m[0]+' · '+es);
          }
        }
      }
    }
  }
});
