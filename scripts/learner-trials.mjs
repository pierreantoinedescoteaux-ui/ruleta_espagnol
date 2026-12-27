// Offline deterministic response policies. Run in a dedicated Node process.
// Freeze a public corpus once, then pass it back to compare different revisions.
import { readFileSync, writeFileSync } from 'node:fs';
import { load,importData,exportData } from '../js/store.js';
import { wordShelves,shelfPlan } from '../js/word-home.js';
import { wordLesson,lessonBatch,wordContext } from '../js/word-lesson.js';
import { applyTurn,assessTurn } from '../js/flow-feedback.js';
import { keyFor } from '../js/stars.js';
import { createFlow } from '../js/flow.js';
import { memoryPack,placeWords } from '../js/memory.js';
import { recordWord,reviewDate,needsMeaning,observe,evidenceFor,availableWord } from '../js/review.js';
import { verbSense,resolveVerb } from '../js/verb-roster.js';
import { conjugate } from '../js/conjugate.js';
import { frenchMiss,rouletteSwap,scoreRoulette } from '../js/roulette-recall.js';
import assert from 'node:assert/strict';

const day=86400000, epoch=Date.UTC(2026,1,1,12);
process.env.TZ='UTC';
let now=epoch,seed=1;
Date.now=()=>now;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const key=c=>keyFor(c.source || c);
const stock=new Map(wordShelves(load()).flatMap(r=>r.words.map(c=>[key(c),c])));
const flag=name=>process.argv.includes(name)?process.argv[process.argv.indexOf(name)+1]:undefined;
const offset=Number(flag('--offset')||0);
const keys=flag('--deck')?JSON.parse(readFileSync(flag('--deck'))):[...stock.keys()].slice(offset,offset+256);
if(flag('--save-deck'))writeFileSync(flag('--save-deck'),JSON.stringify(keys));
const cards=keys.map(k=>{assert.ok(stock.has(k),k);return stock.get(k)});
assert.equal(new Set(keys).size,256,'Expected 256 distinct meanings');
const sessions=Number(flag('--sessions')||60);
const stats=[];
function setup(profile){
  seed=Number(flag('--seed')||47);
  now=epoch;
  const st=load();
  st.settings.spins=15;
  const r={profile,sessions:0,turns:0,new:0,choices:0,production:0,errors:0};
  stats.push(r);
  return {st,r};
}
function answer(st,task,r,miss){
  const {card,type}=task;
  if(needsMeaning(st,card)){observe(st,card,'shown');r.new++}
  if(type==='words')r.choices++;
  else r.production++;
  const text=miss?'respuesta equivocada':type==='full'?task.row.es:card.es;
  const result=assessTurn(task,text,st);
  const outcome=applyTurn(st,task,result);
  if(outcome==='miss')r.errors++;
  now+=6000;r.turns++;
  return outcome;
}
// Re-enter a fixed selection, like practising a filtered set of words.
function learn(profile){
  let {st,r}=setup(profile);
  const path=profile==='pronounPath';
  const first=path && wordShelves(st)[0];
  const hard=path ? first.start.filter(c=>c.es==='yo') : cards.slice(0,4);
  const placed=path ? first.start.filter(c=>c.es!=='yo') : profile==='returning'?cards.slice(0,90):[];
  placeWords(st,placed,'mastered');
  st.settings.pauseMastered=true;
  if(path || profile==='stubborn')for(const c of hard)recordWord(st,c,'miss');
  let block=0;
  const reached=new Set();
  for(let i=0;i<sessions;i++){
    if(path && i>=6)break;
    now=epoch+i*(path?90000:day);
    const shelf=path && shelfPlan(wordShelves(st),st.settings).pick;
    const batch=lessonBatch(st,path?[...shelf.pending,...shelf.start]:cards);
    if(!batch.length)break;
    const lesson=wordLesson(st,batch);
    for(let c;c=lesson.next();){
      assert.ok(!placed.includes(c));
      const stage=lesson.stage(c);
      const t={card:c,type:['new','quiz'].includes(stage)?'words':'recall',
        context:stage==='context'?wordContext(c):undefined};
      const miss=(path || profile==='stubborn') && hard.includes(c) && t.type==='recall';
      const outcome=answer(st,t,r,miss);
      lesson.answer(c,t.targetOutcome||outcome);
      if(t.type==='recall' && outcome==='right')reached.add(key(c));
      if(hard.includes(c))block++;
    }
    r.sessions++;
    st=importData(exportData(st));
  }
  r.produced=reached.size;
  if(path || profile==='stubborn')r.hardTurns=block;
}
function review(profile){
  let {st,r}=setup(profile);
  const intermittent=profile==='intermittent';
  const pool=cards.slice(0,120);
  for(const c of pool.slice(0,80))recordWord(st,c,'recalled',now-day);
  const firstDue=new Map();
  let worst=0,early=0,missedOpportunity=0,served=0,waiting=0;
  for(let i=0;i<sessions;i++){
    now=epoch+i*(intermittent?4:1)*day;
    const pack=memoryPack(st,pool);
    const flow=createFlow(pack.id,st,{pace:4,random:Math.random},pack);
    const due=new Set(pool.filter(c=>reviewDate(st,c)<=now && availableWord(st,c)));
    for(const c of due)if(!firstDue.has(c))firstDue.set(c,i);
    const n=Math.min(15,flow.reviewCount());
    for(let j=0;j<n && flow.reviewCount(1);j++){
      const task=flow.next('mix',null,false,true);
      const c=task.card;
      if(due.delete(c)){firstDue.delete(c);served++}
      const ev=evidenceFor(st,c);
      if(ev.recalled && !ev.missed && reviewDate(st,c)>now){
        early++;
        if(due.size)missedOpportunity++;
      }
      const outcome=answer(st,task,r,intermittent && (i*15+j)%7===2);
      flow.record(task,outcome);
    }
    // A sentence can retire other words incidentally. Count only
    // consecutive sessions for which a prompt is still owed at the end.
    for(const [c,from] of firstDue){
      if(!availableWord(st,c) || !(reviewDate(st,c)<=now)){
        firstDue.delete(c);
        continue;
      }
      waiting++;worst=Math.max(worst,i+1-from);
    }
    st=importData(exportData(st));
    r.sessions++;
  }
  Object.assign(r,{early,earlyWhileDue:missedOpportunity,dueServed:served,maxWaitSessions:worst,waiting});
}
function contrast(profile){
  const {st,r}=setup(profile);
  const v=resolveVerb('llegar'),card=verbSense(st,v);
  const lexical=profile==='similarVerbs';
  for(let i=0;i<sessions;i++){
    now=epoch+i*day;
    const tense=i%2?'pret':'pres',f=i%5;
    const turn={attempted:true,v,tense,subject:{f},prompt:{french:true,card},key:['llegar',tense,f].join('|')};
    const typed=conjugate(lexical?resolveVerb('llevar'):v,tense)[lexical?f:(f+1)%5];
    turn.swap=rouletteSwap(st,turn,{typed});
    turn.wordOnly=frenchMiss(st,turn,{typed})==='word';
    assert.equal(turn.wordOnly,lexical);
    scoreRoulette(st,turn,0);
    r.sessions++;r.errors++;r.turns++;r.production++;
  }
  r.formsFlagged=Object.keys(st.items).length;
  r.meaningsFlagged=Object.keys(st.wordReview).length;
  assert.equal(lexical?r.formsFlagged:r.meaningsFlagged,0);
}
for(const p of ['fast','returning','stubborn','pronounPath'])learn(p);
for(const p of ['daily','intermittent'])review(p);
for(const p of ['similarVerbs','wrongPerson'])contrast(p);
console.log(JSON.stringify(stats,null,2));
