// A scenario remembers the last slot indices, never the exchange or the
// learner's replies. Its score is independent of vocabulary and tense credit.
import { sentenceCards, wordStrength } from './sentence-memory.js';
import { needsMeaning, evidenceFor } from './review.js';
import { reviewMix } from './practice-plan.js';
import { today } from './store.js';

const plain=value=>!!value && typeof value==='object' && !Array.isArray(value);
const safe=key=>typeof key==='string' && /^[a-zA-Z0-9_.:-]{1,100}$/.test(key) && !Object.hasOwn(Object.prototype,key);
const validDay=day=>typeof day==='string' && /^\d{4}-\d\d-\d\d$/.test(day) &&
  Number.isFinite(Date.parse(day)) && new Date(day).toISOString().slice(0,10)===day;
const results=['right','miss','help','self'];
function validDraw(indices){
  return plain(indices) && Object.keys(indices).length<=100 &&
    Object.entries(indices).every(([key,i])=>safe(key) && Number.isSafeInteger(i) && i>=0);
}

function read(st,{id}){
  const log=st.settings?.scenarioProgress;
  const row=plain(log) && safe(id) && Object.hasOwn(log,id) && log[id];
  if(!plain(row) || !validDraw(row.indices) || !Array.isArray(row.days) || row.days.length>3 ||
     !row.days.every(validDay) || new Set(row.days).size!==row.days.length ||
     ![null,...results].includes(row.last) || typeof row.fast!=='boolean' ||
     typeof row.pending!=='boolean' || typeof row.varied!=='boolean')return;
  return row;
}

export function scenarioStatus(st,def){
  const {id,title,level}=def;
  const row=read(st,def);
  const days=row?.days.length || 0;
  const mastered=days===3 || (days>0 && row.fast);
  return {id,title,level,seen:!!row,mastered,score:mastered ? 100 : Math.round(100*days/3)};
}

export function previousDraw(st,def){
  return {...read(st,def)?.indices};
}

export function startScenario(st,def,indices){
  if(!safe(def.id) || !validDraw(indices))return;
  const prev=read(st,def);
  if(!plain(st.settings))st.settings={};
  if(!plain(st.settings.scenarioProgress))st.settings.scenarioProgress={};
  // Require a different fact. Rephrasing the same question, reordering
  // fields or adding a new slot in a later app version is insufficient.
  const varied=!!prev && !prev.pending && prev.last==='right' &&
    Object.keys(def.slots || indices).some(k=>Object.hasOwn(prev.indices,k) &&
      Object.hasOwn(indices,k) && prev.indices[k]!==indices[k]);
  st.settings.scenarioProgress[def.id]={indices:{...indices},days:prev?.days || [],
    last:prev?.last || null,fast:prev?.fast || false,pending:true,varied,
    missedTwice:prev?.missedTwice===true};
}

export function finishScenario(st,def,outcome,day=today()){
  const row=read(st,def);
  if(!row?.pending)return scenarioStatus(st,def);
  row.pending=false;
  row.missedTwice=outcome==='miss' && row.last==='miss' && validDay(day);
  row.last=results.includes(outcome) && validDay(day) ? outcome : null;
  if(row.last==='right'){
    if(!row.days.includes(day) && row.days.length<3)row.days.push(day);
    if(row.varied)row.fast=true;
  }else if(row.last==='miss'){
    // Reopen a mastered scene without throwing away all earlier practice.
    row.fast=false;
    if(row.days.length===3)row.days.shift();
  }
  return scenarioStatus(st,def);
}

export function suggestScenario(st,defs){
  // One suggestion at a time. A failed goal precedes new material.
  // Leave the authored order intact within equally ready goals.
  const status=new Map(defs.map(def=>[def,scenarioStatus(st,def)]));
  return reviewMix(defs,{size:1,random:()=>0,weak:def=>read(st,def)?.last==='miss',
    due:def=>!status.get(def).seen,strength:def=>status.get(def).score})[0];
}

// A recommendation never awards a level. The word pass and each scene
// retain their own evidence. Missing scenes must never block word practice.
export function afterDialogue(st,defs,level,completed,info){
  if(!level || !info.stages)return {};
  const here=defs.filter(d=>d.level===level);
  const result=completed && read(st,completed);
  if(result?.missedTwice && level>1){
    const easier=suggestScenario(st,defs.filter(d=>d.level===level-1));
    if(easier)return {scene:easier,easier:true};
    return {words:level-1,easier:true};
  }
  if(result?.last==='miss')return {}; // allow another attempt first
  const unfinished=here.filter(d=>!scenarioStatus(st,d).mastered);
  const other=unfinished.filter(d=>d.id!==completed?.id);
  if(other.length && (completed?.mastered || result?.last==='right' || info.level!==level))
    return {scene:suggestScenario(st,other)};
  if(unfinished.length || !here.length)return {};
  // Following a manual revisit, restart with the next tier's vocabulary
  // only if the current word award has actually been earned.
  const earned=info.stages[level-1]?.earned;
  if(earned && level===3)return {moreTopics:true};
  return {words:earned ? level+1 : level};
}

export function scenarioWeight(st,es,translation){
  // The same sentence resolver and strength estimate used in Mes mots.
  // A weak landmark can surface in several different location expressions.
  const state=st.wordReview ? st : {...st,wordReview:{}};
  const meanings=sentenceCards(state,es,{translation});
  if(!meanings.length)return 2;
  const seen=meanings.filter(card=>!needsMeaning(state,card));
  // An optional unfamiliar slot remains possible after forcing a change
  // from the last dialogue. Even retained material outranks it.
  if(!seen.length)return .5;
  // The priority of a fresh miss can jump immediately even when the
  // displayed ability retains credit for earlier successes.
  if(seen.some(c=>{const e=evidenceFor(state,c);return e.missed && !e.knownDue}))return 5;
  const weakest=Math.min(...seen.map(card=>wordStrength(state,card)));
  return Number.isFinite(weakest) ? Math.max(1,Math.min(5,5-weakest/20)) : 2;
}
