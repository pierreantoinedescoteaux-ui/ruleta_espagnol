import { generateScenario } from '../js/scenario-engine.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createFlow, paceTracker, reviewFirst } from '../js/flow.js';
import { progression } from '../js/levels.js';
import { packs } from '../js/free-data.js';
import { topics } from '../js/catalog.js';
import { practicePack, scenes } from '../js/group-practice.js';
import { socialRoles, socialExchange } from '../js/social.js';
import { createExchange } from '../js/exchange.js';
import { memoryPack } from '../js/memory.js';
import { createCard } from '../js/notebook.js';
import { observe, sprintReady } from '../js/review.js';
import { load } from '../js/store.js';

const run=packs.find(p=>p.id==='run');
const gym=practicePack(topics[18],'theme-18','gym');
const select=(cards,es)=>cards.find(c=>c.es===es);

test('a pass keeps every actual target once, including assisted or missed words, without awarding recall',()=>{
  const st=load(), course=progression(run,st);
  const flow=createFlow('run',st,course.scope());
  const cards=['a tu ritmo','cerca del puente','caminar'].map(es=>select(run.items,es));
  const targets=[...cards,cards[1]];
  for(const [i,card] of targets.entries()){
    const task=flow.next('words',card);
    flow.record(task,['help','miss','right','miss'][i]);
  }
  const recall=flow.followUp('words',targets);
  assert.deepEqual(recall,{mode:'recall',cards});
  assert.deepEqual(recall.cards.map(c=>flow.next('recall',c).card),cards);
  assert.ok(cards.every(c=>!sprintReady(st,c)));
  assert.equal(course.info().stages[0].mastered,0);
  const talk=flow.followUp('recall',cards);
  assert.equal(talk.mode,'talk');
  const {focus}=flow.next('talk',talk.cards[0]);
  assert.equal(focus,'a tu ritmo');
  const scene=createExchange(run.id,{focus,level:1,sequence:2});
  scene.choose(0);
  assert.ok(scene.turn.options.some(o=>o.es.includes(focus)));
});

test('gym, its narrower selections and Mémoire share the exact reviewed pair',()=>{
  const st=load();
  const pair=gym.social.find(r=>r.key==='equipment').pool.slice(0,2);
  for(const pack of [gym,memoryPack(st,pair)]){
    const flow=createFlow(pack.id,st,{},pack);
    const plan=flow.followUp('recall',pair);
    assert.equal(plan.mode,'talk');
    assert.deepEqual(plan.role.pool,pair);
    assert.equal(flow.next('talk',plan.cards[0]).focus,pair[0].es);
  }
  // The old first non-social item (el gimnasio) now has a named Or
  // booking. Exercise both that route and a genuinely sentence-only one.
  const other=select(gym.items,'la toalla');
  const narrow=createFlow(gym.id,st,{level:1,cards:[pair[0],other]},gym);
  assert.notEqual(narrow.followUp('recall',[pair[0]])?.mode,'talk');
  const privateCopy=createCard({es:pair[0].es,fr:'autre sens',pos:'Nom'},null,[]);
  const free=createFlow(gym.id,st,{extraWords:[privateCopy]},gym);
  assert.equal(free.followUp('recall',[privateCopy]),undefined);
  assert.equal(free.followUp('recall',[select(gym.items,'el gimnasio')]).scenario.id,'theme-18-task-booking');
  const phrase=free.followUp('recall',[other]);
  assert.equal(phrase.mode,'full');
  assert.equal(free.next('full',phrase.cards[0]).card,other);
});

test('staying changes the targets, including weak words, and stops at exhaustion',()=>{
  for(const mode of ['words','recall']){
    const st=load(),cards=run.items.slice(0,5);
    observe(st,cards[4],'recalled');
    observe(st,cards[3],'miss');
    const flow=createFlow(run.id,st,{cards,level:1,later:run.items.slice(5)});
    for(const card of cards.slice(0,3))flow.next(mode,card);
    assert.deepEqual(flow.remainingWords(),[cards[3]]);
    assert.equal(flow.startBatch(mode),1);
    assert.equal(flow.next(mode).card,cards[3]);
    assert.equal(flow.startBatch(mode),0);
    assert.equal(flow.remainingWords(true)[0],run.items[5]);
    assert.equal(st.topicProgress?.run,undefined);
  }
});

test('a short recall pass gives one failed target another try before slowing intake',()=>{
  for(const recover of [true,false]){
    const st=load(),flow=createFlow('run',st,{pace:7});
    for(const [i,card] of run.items.slice(0,5).entries()){
      flow.record(flow.next('recall',card),i<2?'right':'miss');
      assert.equal(flow.suggestPace(),undefined);
    }
    const check=flow.paceCheck('recall');
    assert.ok(run.items.slice(2,5).includes(check));
    const retry=flow.next('recall',check,true);
    assert.ok(retry.retry);
    flow.record(retry,recover?'right':'miss');
    assert.equal(flow.suggestPace(),recover?undefined:4);
    assert.equal(flow.paceCheck('recall'),undefined);
  }
  const track=paceTracker();
  const turn=solved=>track({mode:'words',pace:4,solved,available:5});
  for(const solved of [false,true,true,true,true])assert.equal(turn(solved),undefined);
  assert.equal(turn(true),7);
});

test('a single recalled target reaches a matching sentence or a chance to say it in a dialogue across the catalog',()=>{
  const normalized=s=>' '+s.toLowerCase().replace(/[^\p{L}]+/gu,' ').trim()+' ';
  for(const [i,group] of topics.entries()){
    const st=load();
    const authored=packs.find(p=>p.id===group.pack);
    const pack=authored || practicePack(group,'theme-'+i,scenes[i]);
    const social=pack.social || socialRoles(pack.id,pack.items);
    const p=progression(pack,st);
    for(const level of [1,2,3]){
      p.choose(level);
      const scope=p.scope();
      const flow=createFlow(pack.id,st,{...scope,social},authored?null:pack);
      for(const card of scope.cards){
        const why=[group.title,level,card.es].join(' · ');
        const plan=flow.followUp('recall',[card]);
        assert.ok(plan,why);
        assert.equal(plan.cards[0],card,why);
        const task=flow.next(plan.mode,card);
        if(task.type==='full'){
          assert.equal(task.card,card,why);
          assert.ok(task.row.es && task.row.fr,why);
          continue;
        }
        assert.equal(task.type,'talk',why);
        assert.equal(task.focus,card.es,why);
        const opts={random:()=>.37,level,sequence:0,focus:task.focus};
        const scene=plan.scenario
          ? generateScenario(plan.scenario,{random:opts.random,indices:plan.scenario.forced})
          : plan.role ? socialExchange([plan.role],{...opts,scope:scope.cards}):createExchange(pack.id,opts);
        let offered=false;
        for(let j=0;j<12 && scene.turn;j++){
          const {turn}=scene;
          for(const [k,o] of turn.options.entries()){
            if(turn.target!=null && turn.target!==k)continue;
            const cue=normalized(card.es);
            const line=normalized(o.es);
            // Reviewed article changes and inflections must match a real
            // surface form, and belong to this exact card in this topic.
            if(plan.scenario?.transfer && o.bindings?.some(({source,form,also=[]})=>
              keyFor(source)===keyFor(card) && [form,...also].some(f=>line.includes(normalized(f)))))offered=true;
            // When a el contracts to al, require the actual contraction
            // in the spoken line, and the exact sense in the binding.
            if(/^el /.test(card.es) && line.includes(cue.replace(/^ el /,' al ')) &&
              o.bindings?.some(({source,form})=>source.es===card.es && source.fr===card.fr &&
                normalized(form)===cue.replace(/^ el /,' al ')))offered=true;
            if(o.word===card.es || line.includes(cue) ||
              (line.includes(' sentí ') && line.includes(cue.replace(/^ (el|la) /,' '))))offered=true;
          }
          scene.choose(turn.target??0);
        }
        assert.ok(offered,why);
      }
    }
  }
});

import { openPass } from '../js/topic-study.js';
import { exportData, importData } from '../js/store.js';
import { keyFor } from '../js/stars.js';

test('one outing offers the recalled pace and location together in either order',()=>{
  const batch=['cerca del puente','a tu ritmo','tengo sed'].map(es=>select(run.items,es));
  const flow=createFlow(run.id,load(),progression(run,load()).scope());
  assert.equal(flow.followUp('recall',[batch[2],...batch]).cards[0],batch[0]);
  for(const focus of batch.slice(0,2)){
    const scene=createExchange('run',{focus:focus.es,batch,random:()=>.999,level:1});
    scene.choose(0);
    assert.match(scene.turn.options[scene.turn.target].es,/a tu ritmo/);
    scene.choose(scene.turn.target);
    assert.match(scene.turn.options[0].es,/cerca del puente/);
    assert.ok(!scene.turn.options.some(o=>o.es.includes('tengo sed')));
  }
});

test('restoring automatic dialogues replays decisions without grading them or saving any replies',()=>{
  for(const pack of [run,gym]){
    const st=load(), scope=progression(pack,st).scope();
    const flowFor=state=>createFlow(pack.id,state,scope,pack===gym?pack:null);
    const flow=flowFor(st);
    const targets=pack===run ? ['a tu ritmo','cerca del puente','caminar'].map(es=>select(pack.items,es))
      : pack.social.find(r=>r.key==='equipment').pool.filter(c=>scope.cards.includes(c)).slice(0,2);
    const plan=flow.followUp('recall',targets);
    assert.equal(plan.mode,'talk');
    function start(state,p){
      const generate=random=>{
        const opts={scope:scope.cards,level:1,sequence:0,random,focus:p.cards[0].es,batch:p.batch};
        return p.role?socialExchange([p.role],opts):createExchange(pack.id,opts);
      };
      return openPass(state,pack,p,1,0,generate,()=>{}).scene;
    }
    const first=start(st,plan);
    const index=first.turn.target??0;
    const result=first.choose(index);
    first.noteUse([targets[0]],result.hits||[]);
    first.checkpoint(index,{assisted:true});
    const next=importData(exportData(st));
    const draft=next.settings.sceneBookmarks[pack.id];
    assert.ok(!JSON.stringify(draft).includes(first.turn.instruction));
    assert.equal(flow.restoreBatch({...draft,batch:['missing']}),undefined);
    assert.equal(flow.restoreBatch({...draft,level:3}),undefined);
    assert.equal(flow.restoreBatch({...draft,focus:'wrong'}),undefined);
    const other=flowFor(next);
    const resumed=start(next,other.restoreBatch(draft));
    assert.deepEqual(resumed.turn,first.turn);
    assert.ok(resumed.resume.assisted);
    assert.equal(resumed.resume.index,1);
    assert.deepEqual(resumed.unused(),first.unused());
    assert.ok(other.remainingWords().every(c=>!draft.batch.includes(keyFor(c))));
    const n=first.turn.target??0;
    assert.deepEqual(resumed.choose(n),first.choose(n));
    assert.deepEqual(resumed.turn,first.turn);
    resumed.finish();
    assert.equal(next.settings.sceneBookmarks[pack.id],undefined);
    assert.deepEqual(next.items,st.items);
    assert.deepEqual(next.wordReview,st.wordReview);
  }
});

test('pace boundaries, manual preference, increased intake after slowing and assistance',()=>{
  for(const n of [3,4]){
    const track=paceTracker();
    for(let i=0;i<5;i++)assert.equal(track({mode:'words',pace:4,solved:i<n,available:8}),undefined);
    assert.equal(track.needsRetry,false);
  }
  for(const band of ['50-70','60-80','60-90','off']){
    const track=paceTracker();
    const answers=Array.from({length:5},(_,i)=>track({mode:'recall',pace:4,solved:i>0,available:7,band}));
    assert.deepEqual(answers.filter(Boolean),band==='50-70'?[7]:[]);
  }
  for(const key of ['assisted','retry','exhausted']){
    const track=paceTracker();
    for(let i=0;i<10;i++)assert.equal(track({mode:'full',pace:4,solved:true,available:key==='exhausted'?0:4,
      assisted:key==='assisted',retry:key==='retry'}),undefined);
  }
  const st=load(),flow=createFlow(run.id,st,{pace:4});
  const series=()=>{
    for(const c of run.items.slice(0,5))flow.record(flow.next('words',c),'right');
    return flow.suggestPace();
  };
  assert.equal(series(),7);
  flow.configure({pace:7});
  flow.configure({pace:4});
  assert.equal(series(),7);
});

test('two short conversations share a pace window, without awarding a word or scenario',()=>{
  const st=load(),p=progression(run,st);
  const tryReply=track=>track({mode:'talk',pace:4,solved:true,available:20});
  const first=paceTracker(p.talkWindow());
  for(let i=0;i<3;i++)assert.equal(tryReply(first),undefined);
  const again=progression(run,JSON.parse(JSON.stringify(st)));
  const next=paceTracker(again.talkWindow());
  assert.equal(tryReply(next),undefined);
  assert.equal(tryReply(next),7);
  assert.ok(again.info().stages.every(s=>!s.earned && !s.covered));
  assert.equal(st.settings.scenarioProgress,undefined);
});

test('a two-word scope has a finite handoff and new batches keep earlier cards out of reinforcement',()=>{
  const st=load(),cards=run.items.slice(0,2);
  const flow=createFlow('run',st,{level:1,cards});
  assert.equal(flow.wordCount(),2);
  const practiced=cards.map(()=>flow.next('words').card);
  assert.equal(new Set(practiced).size,2);
  assert.deepEqual(flow.followUp('words',practiced).cards,practiced);
  assert.equal(flow.startBatch('words'),0);
  const next=createFlow('run',st,{level:1,cards:run.items,pace:2});
  for(const c of cards)next.next('words',c);
  next.startBatch('words');
  const batch=Array.from({length:8},()=>next.next('words').card);
  assert.ok(batch.every(c=>!cards.includes(c)));
  assert.equal(new Set(batch).size,2);
});

test('skipping an offered word keeps it for a sentence and cannot produce infinite dialogue',()=>{
  const st=load(),scope=progression(run,st).scope();
  const flow=createFlow(run.id,st,scope);
  const cards=['a tu ritmo','cerca del puente','caminar'].map(es=>select(scope.cards,es));
  const tried=[];
  let next=flow.followUp('recall',cards);
  while(next?.mode==='talk'){
    assert.ok(!tried.includes(next.cards[0]));
    tried.push(next.cards[0]);
    assert.deepEqual(next.batch,cards);
    next=flow.continueBatch(cards,tried);
  }
  assert.ok(tried.length>1);
  assert.equal(next.mode,'full');
  assert.deepEqual(next.cards,cards);
});

test('a low result recommends review even with manual intake and respects the selected boundary',()=>{
  assert.equal(reviewFirst(5,14),true);
  assert.equal(reviewFirst(5,14,'off'),true);
  assert.equal(reviewFirst(3,5),false);
  assert.equal(reviewFirst(1,2,'50-70'),false);
  assert.equal(reviewFirst(0,0),false);
});
