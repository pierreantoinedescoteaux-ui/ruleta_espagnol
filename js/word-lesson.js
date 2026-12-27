// Learning is derived from the existing bilingual evidence. A preview or
// quiz can leave a meaning pending even when its next spaced test is later.
import { pref } from './learning-policy.js';
import { keyFor } from './stars.js';
import { availableWord, evidenceFor, needsMeaning, lessonRecalls, checksLeft, productions, reviewPolicy } from './review.js';
import { slot, normalized, wordCue } from './word-cue.js';
import { resolveVerb } from './verb-roster.js';
import { conjugate } from './conjugate.js';
import { roundLength } from './rounds.js';
import { pairIntroductions } from './word-links.js';

const key=c=>keyFor(c.source || c);

// Only a verified occurrence of this sense can become a contextual cue.
// For inflected verbs, ask for the infinitive rather than testing its ending.
export function wordContext(card){
  if(card.contextOnly || card.base || wordCue(card).full)return;
  let fallback;
  const examples=[card,...(card.moreExamples || []).map(([example,translation])=>({...card,example,translation}))];
  for(const [i,c] of examples.entries()){
    const match=slot(c,i);
    if(!match || !c.translation?.trim())continue;
    const {before,after,answer,pos}=match;
    const frame={example:c.example,translation:c.translation};
    if(normalized(answer)===normalized(card.es))
      return {...frame,gap:before+'___'+after};
    if(pos==='Verbe')fallback??={...frame,infinitive:true};
  }
  if(!fallback && card.pos==='Verbe' && card.example && card.translation){
    const v=resolveVerb(card.es,card);
    const tokens=normalized(card.example).match(/[\p{L}\p{M}]+/gu) || [];
    if(v && tokens.length>1 && conjugate(v,'pres').some(form=>tokens.includes(form)))
      fallback={example:card.example,translation:card.translation,infinitive:true};
  }
  return fallback;
}

export function lessonStage(st,card,now=Date.now()){
  if(!card?.fr || card.base || card.contextOnly)return;
  const e=evidenceFor(st,card);
  if(checksLeft(st,e))return 'check';
  if(!availableWord(st,card,now))return;
  if(needsMeaning(st,card))return 'new';
  const r=st.wordReview?.[key(card)];
  if(e.missed || r?.missed && !e.recalled)return 'repair';
  if(e.known || r?.level>=2 || productions(e)>=3)return;
  // Prior spaced records without per-attempt counters are not new lessons.
  if((e.recalled || r?.level) && !productions(e))return;
  if(!e.recognized && !productions(e) && !r?.choices)return 'quiz';
  if(productions(e)<lessonRecalls(st.settings).recallNew)return 'recall';
  if(!e.sentenceRun && wordContext(card))return 'context';
}

// After repeated failed attempts, give the learner a break on the automatic
// path. The word stays available in review and explicit repair.
export function recentRepair(st,c,now=Date.now()){
  const row=st.wordReview?.[key(c)];
  return !!(row?.missed && row.errors>=pref(st.settings,'parkAfter') &&
    pref(st.settings,'parkMinutes')>0 && row.last>now-pref(st.settings,'parkMinutes')*60000);
}

// A wave never crosses the caller's scope. Start interrupted rounds first,
// interleave misses with other words and reserve room for fresh vocabulary.
export function lessonBatch(st,items,shuffle=xs=>xs){
  const byKey=new Map(items.map(c=>[key(c),c]));
  const fresh=[],started=[],missed=[];
  for(const c of byKey.values()){
    const stage=lessonStage(st,c);
    if(!stage)continue;
    (stage==='new'?fresh:stage==='repair'?missed:started).push(c);
  }
  const latest=(a,b)=>(st.wordReview?.[key(b)]?.last||0)-(st.wordReview?.[key(a)]?.last||0);
  // Repeated misses deserve a slot, not the entire next lesson. Rotate
  // by last actual attempt, including after leaving and reopening Mots.
  const persistent=[],recent=[];
  const parkAfter=pref(st.settings,'parkAfter');
  for(const c of missed){
    const row=st.wordReview?.[key(c)];
    (row?.errors>=parkAfter?persistent:recent).push(c);
  }
  const oldest=(a,b)=>latest(b,a);
  recent.sort(oldest);
  persistent.sort(oldest);
  const slots=pref(st.settings,'repairSlots');
  const batch=recent.splice(0,Math.min(1,2-slots)).concat(persistent.splice(0,slots));
  batch.push(...recent.splice(0,2-batch.length));
  const repairs=recent.concat(persistent);
  batch.push(...started.sort(latest).slice(0,4-batch.length));
  if(batch.length<4)batch.push(...pairIntroductions(shuffle(fresh)).slice(0,4-batch.length));
  // Small or explicitly filtered groups may consist entirely of repairs.
  if(batch.length<4)batch.push(...repairs.slice(0,4-batch.length));
  return batch;
}

export function wordLesson(st,cards){
  const cap=roundLength(st.settings);
  const parked=new Set(),failures=new Map(),last=new Map(),tried=new Set();
  let turns=0,previous;
  function stage(card){
    if(parked.has(card))return;
    const which=lessonStage(st,card);
    if(which==='repair'){
      const r=st.wordReview?.[key(card)];
      // Space the next attempt. A single miss still needs production.
      if(!tried.has(card) && (!evidenceFor(st,card).recognized || r?.errors>=reviewPolicy(st.settings).misses))return 'quiz';
      return 'recall';
    }
    return which;
  }
  function next(){
    if(turns>=cap)return;
    const options=cards.filter(c=>stage(c));
    const cost=c=>{
      const type=stage(c);
      if(c===previous)return 100;
      if(last.has(c) && turns-last.get(c)<pref(st.settings,'retryGap'))return 50;
      if(tried.has(c) && evidenceFor(st,c).missed)return -1;
      if(type==='new' || type==='quiz')return 0;
      if(type==='context')return tried.has(c)?30:1;
      if(evidenceFor(st,c).missed)return 1;
      return 2+productions(evidenceFor(st,c));
    };
    return options.sort((a,b)=>cost(a)-cost(b) || (last.get(a)||0)-(last.get(b)||0))[0];
  }
  function answer(card,outcome){
    previous=card;
    last.set(card,++turns);
    tried.add(card);
    if(outcome!=='right'){
      const n=(failures.get(card)||0)+1;
      failures.set(card,n);
      if(n>=pref(st.settings,'parkAfter'))parked.add(card);
    }
  }
  function length(){
    let n=turns;
    for(const card of cards){
      const type=stage(card);
      if(!type)continue;
      const e=evidenceFor(st,card);
      if(type==='check'){n+=checksLeft(st,e);continue}
      if(type==='new'||type==='quiz')n++;
      const {recallNew}=lessonRecalls(st.settings);
      n+=Math.max(0,recallNew-productions(e));
      // At three productions the shared fluency break already applies.
      if(recallNew<3 && !e.sentenceRun && wordContext(card))n++;
    }
    return Math.min(cap,n);
  }
  return {next,stage,answer,length,skip:c=>parked.add(c),
    pending:()=>cards.filter(c=>lessonStage(st,c)),cards};
}
