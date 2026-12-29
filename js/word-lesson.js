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

// Older profiles can retain a successful production without a wordReview
// row. Respect that exact meaning unless newer lexical evidence says otherwise.
export function priorProduction(st,card){
  const id=key(card);
  if(id.startsWith('mine-'))return false; // Private card IDs can survive edits.
  return !!(st.flowSkills?.['recall|'+id]?.right || st.flowSkills?.['full|'+id]?.right ||
    Object.values(st.topicProgress || {}).some(p=>p.records?.[id]==='active'));
}

export function lessonStage(st,card,now=Date.now()){
  if(!card?.fr || card.base || card.contextOnly)return;
  const e=evidenceFor(st,card);
  if(checksLeft(st,e))return 'check';
  if(!availableWord(st,card,now))return;
  if(needsMeaning(st,card))return priorProduction(st,card)?undefined:'new';
  const r=st.wordReview?.[key(card)];
  if(e.missed || r?.missed && !e.recalled)return 'repair';
  const hits=productions(e);
  if(e.known || hits>=3)return;
  // Prior spaced records without per-attempt counters are not new lessons.
  if((e.recalled || r?.level) && !hits)return;
  // A first quiz and two recalls on separate days can already yield level 2.
  // Finish the requested third recall in that case. Keep old or stronger
  // histories, incidental answers and completed goals out of discovery.
  if(r?.level>=2){
    if(e.recognized && hits>=r.level && hits<lessonRecalls(st.settings).recallNew)return 'recall';
    return;
  }
  if(!e.recognized && !hits && !r?.choices)return 'quiz';
  if(hits<lessonRecalls(st.settings).recallNew)return 'recall';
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
  const fresh=[],started=[],missed=[],checks=[];
  for(const c of byKey.values()){
    const stage=lessonStage(st,c);
    if(!stage)continue;
    (stage==='new'?fresh:stage==='repair'?missed:stage==='check'?checks:started).push(c);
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
  batch.push(...checks.concat(started.sort(latest)).slice(0,4-batch.length));
  if(batch.length<4)batch.push(...pairIntroductions(shuffle(fresh)).slice(0,4-batch.length));
  // Small or explicitly filtered groups may consist entirely of repairs.
  if(batch.length<4)batch.push(...repairs.slice(0,4-batch.length));
  return batch;
}

// Keep only the live meanings in the rotation. The reserve is scoped by
// the caller and has no effect on evidence until a preview is displayed.
export function wordLesson(st,initial,{reserve=[],pace=()=>4,history={}}={}){
  const cards=initial.slice();
  const cap=history.cap ?? roundLength(st.settings);
  const active=new Set(cards.map(key));
  const waiting=[...new Map(reserve.map(c=>[key(c),c])).values()].filter(c=>!active.has(key(c)));
  const parked=new Set(history.parked),failures=new Map(history.failures);
  const last=new Map(history.last);
  const introduced=new Set(history.introduced || cards.filter(c=>needsMeaning(st,c)));
  let turns=history.turns || 0;
  function stage(card){
    if(parked.has(card))return;
    const which=lessonStage(st,card);
    if(which==='repair'){
      const r=st.wordReview?.[key(card)];
      // Space the next attempt. A single miss still needs production.
      if(!evidenceFor(st,card).recognized && !r?.produced ||
        !last.has(card) && r?.errors>=reviewPolicy(st.settings).misses)return 'quiz';
      return 'recall';
    }
    return which;
  }
  function refill(){
    if(!waiting.length || turns>=cap)return;
    const open=cards.filter(stage);
    if(open.some(c=>stage(c)==='new'))return;
    const fresh=[...introduced].filter(c=>!evidenceFor(st,c).known && !parked.has(c)).length;
    const checks=open.filter(c=>stage(c)==='check').length;
    const room=cap-turns;
    // Replace marked or skipped introductions together. Keep already
    // requested checks, but never let them crowd out all new vocabulary.
    const seats=Math.min(4,room)-open.length+checks;
    const shortage=open.length<2 || open.length===checks || (turns===0 && seats>=2);
    const gap=pref(st.settings,'retryGap');
    const ready=open.filter(c=>!last.has(c) || turns-last.get(c)>=gap);
    // Re-evaluate intake with the live pace. Keep turns for a second
    // retrieval and a first sentence even at the highest speed.
    const target=Math.ceil(Math.min(cap,turns+3)*pace()/10);
    const expand=turns>=5 && !open.some(c=>stage(c)==='quiz') && room>=3 && target>=fresh+2;
    if(!shortage && ready.length && !expand)return;
    const count=Math.min(room,shortage?Math.max(2,seats):expand?Math.min(4,target-fresh):2);
    const eligible=waiting.filter(stage);
    const pool=expand || checks || seats>0 ? eligible.filter(c=>stage(c)==='new') : [];
    const next=pool.length?pool:eligible;
    for(const c of next.slice(0,count)){
      waiting.splice(waiting.indexOf(c),1);
      cards.push(c);
      if(stage(c)==='new')introduced.add(c);
    }
  }
  function next(){
    if(turns>=cap)return;
    refill();
    // Never ask the same isolated meaning twice in succession. A single
    // remaining task can resume on another visit with its evidence intact.
    const options=cards.filter(c=>stage(c) && last.get(c)!==turns);
    const cost=c=>{
      const type=stage(c);
      if(last.has(c) && turns-last.get(c)<pref(st.settings,'retryGap'))return 50;
      if(last.has(c) && evidenceFor(st,c).missed)return -1;
      if(type==='new' || type==='quiz')return turns>=5 && turns%2===0 ? 5 : 0;
      if(type==='check')return 1;
      if(evidenceFor(st,c).missed)return 1;
      // With a steady influx of words let a ready early target graduate
      // while its new neighbours still receive choices.
      if(introduced.size>4 && last.has(c))return type==='context'?1:3-productions(evidenceFor(st,c));
      if(type==='context')return last.has(c)?30:1;
      return 2+productions(evidenceFor(st,c));
    };
    return options.sort((a,b)=>cost(a)-cost(b) || (last.get(a)||0)-(last.get(b)||0))[0];
  }
  function answer(card,outcome){
    last.set(card,++turns);
    if(outcome!=='right'){
      const n=(failures.get(card)||0)+1;
      failures.set(card,n);
      if(n>=pref(st.settings,'parkAfter'))parked.add(card);
    }
  }
  function length(){
    let n=turns;
    for(const card of [...cards,...waiting]){
      if(n>=cap)return cap;
      const type=stage(card);
      if(!type)continue;
      const e=evidenceFor(st,card);
      if(type==='check'){n+=checksLeft(st,e);continue}
      if(type==='new'||type==='quiz')n++;
      const {recallNew}=lessonRecalls(st.settings);
      n+=Math.max(0,recallNew-productions(e));
      if(recallNew<3 && !e.sentenceRun && wordContext(card))n++;
    }
    return Math.min(cap,n);
  }
  const snapshot=()=>({cap,turns,last,failures,parked,introduced});
  return {next,stage,answer,length,snapshot,skip:c=>parked.add(c),
    pending:()=>cards.filter(c=>lessonStage(st,c)),cards};
}
