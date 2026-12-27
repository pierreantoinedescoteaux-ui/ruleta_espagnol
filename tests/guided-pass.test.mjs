import assert from 'node:assert/strict';
import test from 'node:test';
import { load, importData, exportData } from '../js/store.js';
import { keyFor } from '../js/stars.js';
import { observe, recordWord, needsMeaning } from '../js/review.js';
import { packs } from '../js/free-data.js';
import { translateQuiz } from '../js/directions.js';
import { reviewMix } from '../js/practice-plan.js';
import { wordLesson, wordContext } from '../js/word-lesson.js';
import { progression } from '../js/levels.js';
import { createFlow } from '../js/flow.js';
import { uniqueCards } from '../js/catalog.js';
import { guidedLesson, sizeFor, threshold, selectBatch, makePass, savePass, readPass, markPass, passResult } from '../js/guided-pass.js';

const now=new Date(2026,6,1,12).getTime();
const day=86400000;
const fixed={now,random:()=>.999};
const cards=packs.find(p=>p.id==='run').items.slice(0,24);
const scope={cards,level:1};
function example(weak=0){
  const st=load();
  for(const [i,card] of cards.slice(0,8).entries())recordWord(st,card,i<weak?'miss':'seen',now-day);
  return st;
}
const fresh=(st,picked)=>picked.filter(c=>needsMeaning(st,c)).length;
const batch=(st,options={},pool=scope)=>selectBatch(st,pool,{...fixed,...options});

test('an older saved length still sizes the starting review mix independently of total turns',()=>{
  assert.deepEqual([5,10,15,20,30].map(spins=>sizeFor({spins})),[4,6,8,10,15]);
  assert.equal(sizeFor({}),8);
  assert.equal(sizeFor({spins:17}),8);
  const st=example();
  st.settings={spins:10};
  const restored=importData(exportData(st));
  assert.equal(batch(restored).length,6);
  assert.equal(threshold(restored.settings,'words'),80);
  assert.equal(threshold(restored.settings,'recall'),75);
  assert.equal(threshold({choiceGoal:1},'words'),80);
  assert.equal(threshold({recallGoal:101},'recall'),75);
});

test('default six fresh and two reviews adapts to the share and recent score without changing progress',()=>{
  const st=example();
  for(const [reviewShare,expected] of [[25,6],[50,4],[75,2],[99,6]]){
    st.settings.reviewShare=reviewShare;
    const before=structuredClone(st);
    const picked=batch(st);
    assert.equal(picked.length,8);
    assert.equal(fresh(st,picked),expected);
    assert.equal(new Set(picked.map(keyFor)).size,8);
    assert.deepEqual(st,before);
  }
  st.settings.reviewShare=25;
  for(const [lastScore,count] of [[80,6],[79,4],[60,4],[59,2],[0,2],[null,6],[-1,6]]){
    assert.equal(fresh(st,batch(st,{lastScore})),count,String(lastScore));
  }
  st.settings.reviewShare=75;
  assert.equal(fresh(st,batch(st,{lastScore:100})),2);
});

test('adaptation considers weak words among seen meanings, including legacy records',()=>{
  for(const [n,count] of [[1,6],[2,4],[3,4],[4,2],[8,2]]){
    const st=example(n);
    if(n===2)st.evidence={};
    const picked=batch(st);
    assert.equal(fresh(st,picked),count);
    assert.equal(picked.filter(c=>cards.slice(0,n).includes(c)).length,Math.min(8-count,n));
  }
  const st=example(1);
  st.settings.spins=5;
  const fast=batch(st,{}, {...scope,pace:10});
  assert.equal(fast.length,4);
  assert.ok(fast.includes(cards[0]));
});

test('a due review outranks an early one, and a recent answer cools down across translation directions',()=>{
  const st=load();
  const [recent,older,due]=cards;
  recordWord(st,recent,'seen',now-1000);
  recordWord(st,older,'seen',now-3600000);
  recordWord(st,due,'seen',now-2*day);
  const reversed=translateQuiz({items:cards},'es','fr').items;
  const selected=batch(st,{}, {cards:reversed}).map(c=>c.source);
  assert.ok(selected.includes(due) && selected.includes(older));
  assert.ok(!selected.includes(recent));
  const later=batch(st,{now:now+2*day}, {cards:reversed}).map(c=>c.source);
  assert.ok(later.includes(recent));
});

test('only genuine retention earns the fifth review slot, even with just-seen alternatives',()=>{
  const st=example(8);
  const [recent,strong]=cards.slice(8);
  recordWord(st,recent,'seen',now);
  recordWord(st,strong,'recalled',now-2*day);
  recordWord(st,strong,'recalled',now);
  const selected=batch(st,{onlyReview:true});
  assert.equal(selected.length,8);
  assert.ok(selected.includes(strong));
  assert.ok(!selected.includes(recent));
  assert.equal(fresh(st,selected),0);
  const mix=reviewMix([...cards,cards[0]],{
    weak:c=>cards.indexOf(c)<10,due:c=>c===cards[1],
    strength:c=>cards.indexOf(c)>=10?90:20,size:10,random:fixed.random
  });
  assert.equal(mix[0],cards[1]);
  assert.deepEqual([mix[4],mix[9]],cards.slice(10,12));
  assert.equal(new Set(mix).size,10);
});

test('partner mentions still need teaching, while a previously taught sense transfers to a new topic',()=>{
  const st=load();
  const thirst=packs[0].items.find(c=>c.es==='tengo sed');
  const reused={...thirst,tags:['Au café']};
  const privateCard={...reused,id:'mine-thirst'};
  const pool={cards:[thirst,reused,privateCard]};
  observe(st,thirst,'mention');
  assert.equal(batch(st,{},pool).length,2);
  assert.deepEqual(batch(st,{onlyReview:true},pool),[]);
  observe(st,thirst,'shown');
  assert.deepEqual(batch(st,{onlyReview:true},pool).map(keyFor),[keyFor(thirst)]);
  assert.deepEqual(batch(st,{recent:[thirst]},pool),[privateCard]);
  assert.deepEqual(batch(st,{recent:[thirst,privateCard]},pool),[]);
});

test('small or exhausted scopes shorten naturally without adding new items to recall',()=>{
  const st=load();
  assert.deepEqual(batch(st,{}, {cards:[]}),[]);
  assert.equal(batch(st).length,8);
  assert.deepEqual(batch(st,{onlyReview:true}),[]);
  for(const c of cards.slice(0,3))recordWord(st,c,'seen',now);
  assert.equal(batch(st,{onlyReview:true}).length,3);
  assert.equal(batch(st,{}, {cards:cards.slice(0,4)}).length,4);
  assert.equal(batch(st,{lastScore:0}).length,8);
  assert.equal(fresh(st,batch(st,{lastScore:0})),5);
});

function graded(mode,total,correct,repair=false){
  const pass=makePass(mode,cards.slice(0,total),1,cards.slice(0,total),repair);
  for(const [i,c] of pass.cards.entries())markPass(pass,c,i<correct?'right':'miss',i<correct);
  return pass;
}
test('80% choice and 75% unassisted recall thresholds are inclusive, with just one automatic repair',()=>{
  for(const [mode,n,ok] of [['words',5,4],['recall',8,6]]){
    const success=passResult(graded(mode,n,ok),{});
    assert.equal(success.score,threshold({},mode));
    assert.ok(success.passed && !success.autoRetry);
    const failure=passResult(graded(mode,n,ok-1),{});
    assert.ok(!failure.passed && failure.autoRetry);
    assert.deepEqual(failure.retry,cards.slice(ok-1,n));
    assert.equal(passResult(graded(mode,n,ok-1,true),{}).autoRetry,false);
    assert.ok(!passResult(graded(mode,n,ok),{choiceGoal:90,recallGoal:90}).passed);
  }
  assert.ok(passResult(graded('words',10,7),{choiceGoal:70}).passed);
  assert.ok(passResult(graded('recall',5,3),{recallGoal:60}).passed);
  for(const mode of ['words','recall']){
    const pass=makePass(mode,[cards[0]],1);
    markPass(pass,cards[0],'help',true);
    assert.equal(passResult(pass,{}).passed,mode==='words');
  }
});

test('a saved repair restores the same meanings and assistance on new objects, never answer text',()=>{
  const st=load(),all=cards.slice(0,8);
  const pass=makePass('recall',all.slice(1,4),1,all,true);
  markPass(pass,all[2],'right',true);
  assert.equal(pass.cursor,0);
  markPass(pass,all[1],'miss',false);
  markPass(pass,all[2],'help',true);
  savePass(st,'run',pass);
  const copy=importData(exportData(st));
  const reloaded=structuredClone(scope);
  const resumed=readPass(copy,'run',reloaded,'recall');
  assert.equal(resumed.cursor,2);
  assert.equal(resumed.repair,true);
  assert.equal(resumed.cards[2],reloaded.cards[3]);
  assert.deepEqual(resumed.all,all);
  assert.ok(resumed.red.has(resumed.cards[0]) && resumed.assisted.has(resumed.cards[1]));
  assert.deepEqual(copy.settings.activePasses.run.cards,pass.cards.map(keyFor));
  assert.equal(readPass(copy,'run',reloaded,'words'),undefined);
  assert.equal(readPass(copy,'run',{...reloaded,level:2},'recall'),undefined);
  assert.equal(readPass(copy,'run',{...reloaded,cards:all.slice(1)},'recall'),undefined);
  savePass(copy,'run',null);
  assert.equal(readPass(copy,'run',reloaded,'recall'),undefined);
});

test('a finished pass restores the checkpoint with earned XP and cannot import an impossible score',()=>{
  const st=load(),pass=graded('recall',8,6);
  pass.xp=30;
  savePass(st,'run',pass);
  const copy=importData(exportData(st));
  const resumed=readPass(copy,'run',scope,'recall');
  assert.equal(resumed.cursor,resumed.cards.length);
  assert.equal(resumed.xp,30);
  assert.deepEqual(passResult(resumed,copy.settings),passResult(pass,st.settings));
  const saved=copy.settings.activePasses.run;
  for(const bad of [undefined,-1,41,1.5,'30']){
    saved.xp=bad;
    assert.equal(readPass(copy,'run',scope,'recall').xp,0);
  }
  for(const bad of [{cards:[],cursor:0},{cursor:9},{cursor:-1},{cursor:1.5},
    {all:[]},{red:[keyFor(cards[15])]},{cards:[...saved.cards,saved.cards[0]]},
    {assisted:['missing']},{red:'invalid'},{cursor:4,red:[saved.cards[5]]}]){
    copy.settings.activePasses.run={...saved,...bad};
    assert.equal(readPass(copy,'run',scope,'recall'),undefined);
  }
});

test('a rolling guided lesson raises intake across formats and graduates words separately',()=>{
  const pack=packs.find(p=>p.id==='run');
  for(const spins of [5,10,15,20,30]){
    const st=load();
    st.settings.spins=spins;
    const p=progression(pack,st),scope=p.scope();
    const flow=createFlow(pack.id,st,scope);
    const {lesson}=guidedLesson(st,scope,p.pace);
    const attempts=new Map(),pages=[];
    let previous,n=0;
    while(lesson.next()){
      const show=lesson.cards.filter(c=>needsMeaning(st,c));
      if(show.length)pages.push([n,show.length]);
      for(const c of show)observe(st,c,'shown');
      const c=lesson.next(),stage=lesson.stage(c);
      assert.notEqual(c,previous);
      const t=flow.next(stage==='quiz'?'words':'recall',c,false,false,true);
      assert.equal(t.card,c);
      const seq=attempts.get(c)||[];
      assert.equal(stage,['quiz','recall','recall','context'][seq.length]);
      if(stage==='context')assert.ok(wordContext(c));
      attempts.set(c,seq.concat(stage));
      recordWord(st,c,stage==='quiz'?'seen':'recalled',Date.now(),stage==='context');
      assert.ok(flow.record(t,'right'));
      const pace=flow.suggestPace();
      if(pace){p.setPace(pace);flow.configure(p.scope())}
      lesson.answer(c,'right');
      previous=c;
      assert.ok(++n<=spins);
    }
    assert.equal(n,spins);
    assert.deepEqual(pages[0],[0,4]);
    if(spins>=10){
      assert.ok(pages.some(([turn,count])=>turn>=5 && count>=2));
      assert.equal(p.pace(),10);
    }
    if(spins>=15){
      assert.ok(attempts.size>=8);
      assert.ok([...attempts.values()].some(seq=>seq.includes('context')));
    }
  }
});

test('retiring a preview refills it from the selected unit. Legacy earned numbers never fill the denominator',()=>{
  const [one,four]=['uno','cuatro'].map(es=>uniqueCards.find(c=>c.es===es));
  for(const guided of [true,false]){
    const st=load();
    recordWord(st,one,'recalled');
    recordWord(st,four,'recalled');
    delete st.evidence[keyFor(four)].wordRun; // Legacy save without per-attempt counters.
    const here=[one,four,...cards.slice(0,4)],later=cards.slice(4);
    const lesson=guided ? guidedLesson(st,{level:1,cards:here,later},()=>7).lesson :
      wordLesson(st,here,{reserve:later,pace:()=>7});
    const shown=lesson.cards.filter(c=>needsMeaning(st,c));
    assert.equal(shown.length,lesson.cards.length-Number(lesson.cards.includes(one))-Number(lesson.cards.includes(four)));
    assert.ok(shown.length>=3);
    for(const c of shown){observe(st,c,'shown');observe(st,c,'mastered')}
    const sequence=[];
    while(lesson.next()){
      const page=lesson.cards.filter(c=>needsMeaning(st,c));
      for(const c of page)observe(st,c,'shown');
      const c=lesson.next(),stage=lesson.stage(c);
      if(!sequence.length)assert.ok(page.length>=2);
      assert.notEqual(c,four);
      assert.ok(!shown.includes(c));
      if(c===one)assert.notEqual(stage,'quiz');
      assert.notEqual(sequence.at(-1),c);
      recordWord(st,c,stage==='quiz'?'seen':'recalled',Date.now(),stage==='context');
      lesson.answer(c,'right');
      sequence.push(c);
    }
    assert.equal(sequence.length,15);
    assert.ok(sequence.filter(c=>c===one).length<=2);
    assert.ok(new Set(sequence).size>=5);
  }
});

test('a rolling bookmark restores the next target, errors and XP without replay or transcript',()=>{
  const st=load(),{lesson,group}=guidedLesson(st,scope,()=>4);
  for(const c of lesson.cards)observe(st,c,'shown');
  for(let n=0;n<5;n++){
    const c=lesson.next();
    const missed=n===1;
    recordWord(st,c,missed?'miss':lesson.stage(c)==='quiz'?'seen':'recalled');
    lesson.answer(c,missed?'miss':'right');
    if(missed)group.errors=[{card:c,es:c.es,fr:c.fr,answer:'private answer'}];
  }
  Object.assign(group,{cursor:5,right:4,xp:20,history:lesson.snapshot()});
  savePass(st,'run',group);
  const data=exportData(st);
  assert.ok(!JSON.stringify(data).includes('private answer'));
  const copy=importData(data),freshScope=structuredClone(scope);
  const before=structuredClone(copy);
  const restored=readPass(copy,'run',freshScope,'words');
  const resumed=guidedLesson(copy,freshScope,()=>4,restored);
  assert.equal(resumed.group.xp,20);
  assert.equal(resumed.group.right,4);
  assert.equal(resumed.group.errors[0].es,group.errors[0].es);
  assert.equal(keyFor(resumed.lesson.next()),keyFor(lesson.next()));
  assert.deepEqual(copy,before);
  const saved=copy.settings.activePasses.run;
  for(const bad of [{cursor:31},{right:6},{errors:[['missing',false]]},{history:{...saved.history,last:[['invalid',1]]}}]){
    copy.settings.activePasses.run={...saved,...bad};
    assert.equal(readPass(copy,'run',freshScope,'words'),undefined);
  }
});

test('a saved round keeps its question limit, including at the final score',()=>{
  for(const [from,to] of [[5,30],[30,5]]){
    const st=load();
    st.settings.spins=from;
    const {lesson,group}=guidedLesson(st,scope,()=>4);
    for(const c of lesson.cards)observe(st,c,'shown');
    for(let n=0;n<5;n++){
      const c=lesson.next();
      recordWord(st,c,lesson.stage(c)==='quiz'?'seen':'recalled');
      lesson.answer(c,'right');
    }
    Object.assign(group,{cursor:5,right:5,xp:25,history:lesson.snapshot()});
    savePass(st,'run',group);
    st.settings.spins=to;
    const copy=importData(exportData(st));
    const saved=readPass(copy,'run',scope,'words');
    assert.ok(saved);
    const {lesson:resumed}=guidedLesson(copy,scope,()=>4,saved);
    assert.equal(resumed.snapshot().cap,from);
    assert.equal(!!resumed.next(),from===30);
    copy.settings.activePasses.run.history.cap=999;
    assert.equal(readPass(copy,'run',scope,'words'),undefined);
  }
});
