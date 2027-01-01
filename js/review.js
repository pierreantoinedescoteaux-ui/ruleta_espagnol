import { pref, intervals } from './learning-policy.js';
import { practiced, evidenceFor } from './word-evidence.js';
export { evidenceFor, practiced, hasAttempt } from './word-evidence.js';
import { firstWord } from './goal-words.js';
import { validDate } from './goal-calendar.js';
import { measureComponents, wordParts, patternSources } from './word-parts.js';
import { variants } from './phrase-variants.js';
import { roundLength } from './rounds.js';
import { genderFor } from './word-hints.js';
import { wordCue } from './word-cue.js';
// Recognition schedules a first recall. Only successful, unassisted recall
// when due can lengthen the interval. A retry never erases the first miss.
import { keyFor } from './stars.js';

// Placement in a learning preview requests immediate retrieval. Spaced
// review dates and placement in the library are independent of these counts.
export function lessonRecalls(settings={}){
  return {
    recallNew:pref(settings,'recallNew'),
    recallKnown:pref(settings,'recallKnown'),
    recallMastered:pref(settings,'recallMastered')
  };
}
export const productions=e=>(e.wordRun||0)+(e.sentenceRun||0);
// JSON cannot store Infinity. Keep the existing reversible placement
// timestamp valid for earlier clients and translate at the scheduler boundary.
const indefinite=Number.MAX_SAFE_INTEGER;
export const retired=e=>!!(e?.mastered && e.knownDue===indefinite);
// A manual estimate belongs to the meaning, regardless of which book shows it.
// Never infer a placement (and its reminder policy) from a practice score.
export const placementMark=row=>!row?.known?'':retired(row)?'retired':row.mastered?'mastered':'known';
export function checksLeft(st,row){
  if(!row.known || !row.verify || retired(row))return 0;
  const {recallKnown,recallMastered}=lessonRecalls(st.settings);
  return Math.max(0,(row.mastered?recallMastered:recallKnown)-productions(row));
}
export function reviewPolicy(settings={}){
  return {
    recognition:pref(settings,'reviewChoices'),
    misses:pref(settings,'reviewMisses'),
    sentences:pref(settings,'reviewSentences'),
    fresh:pref(settings,'reviewFresh')
  };
}

const days = intervals.normal;
const tenMinutes = 600000;
export function validReviews(records) {
  return !!records && typeof records === 'object' && !Array.isArray(records) &&
    Object.values(records).every(row => row && Number.isInteger(row.level) &&
      row.level >= 0 && row.level <= days.length &&
      ['step','streak'].every(k=>row[k]==null || Number.isInteger(row[k]) && row[k]>=1 && row[k]<=intervals.double.length) &&
      Number.isSafeInteger(row.due) &&
      row.due >= 0 && (row.last==null || Number.isSafeInteger(row.last) && row.last>=0) && typeof row.missed === 'boolean' &&
      (row.produced==null || typeof row.produced==='boolean') &&
      ['choices','errors'].every(k=>row[k]==null || Number.isInteger(row[k]) && row[k]>=0 && row[k]<=10));
}

function nextDay(time, n) {
  const d = new Date(time);
  d.setDate(d.getDate() + n);
  return d.setHours(0,0,0,0);
}

export function recordWord(st, item, result, now = Date.now(), sentence=false) {
  const key = keyFor(item.source || item);
  const prev = (st.wordReview??={})[key];
  // A supporting word uses the same clock and daily goal. Keep the
  // separate Sprint criterion for a directly tested word or phrase.
  const contextual=result==='context';
  const direct=contextual && sprintReady(st,item);
  if(contextual)result='recalled';
  const prior=evidenceFor(st,item);
  firstWord(st,item,result,now);
  // Check the actual schedule before a production clears knownDue or
  // starts a fluency pause. A same-day repair is not a spaced success.
  const deadline=result==='recalled'?reviewDate(st,item):undefined;
  const scheduled=deadline!=null && deadline<=now && !prev?.missed;
  const placement=prior.knownDue;
  const priorMiss=!!(prior.missed && prev?.missed);
  const produced=!!(prior.sentenceRun>=3 || prior.recalled || (prior.known && !prior.missed) || prev?.level || prev?.produced);
  const choices=prev?.choices ?? Number(!!prior.recognized);
  observe(st,item,result==='corrected'?'seen':result,now);
  if(contextual){
    const row=evidenceFor(st,item);
    row.context=Math.min(3,(row.context||0)+1);
    row.recalled=direct;
  }
  if(result==='recalled' && sentence!==null)noteProduction(st,item,sentence,now);
  // A recent attempt affects order even when it cannot extend an interval.
  if(prev)prev.last=now;
  if (result === 'seen' || result === 'guided' || result === 'corrected') {
    // Having seen the choices is not evidence of independent production.
    // A saved word can also be attempted before its first due date.
    // A typo brings the next check forward without losing the interval.
    if(prev && result==='corrected')prev.due=Math.min(prev.due,nextDay(now,1));
    if(prev && result==='seen'){
      if(prev.errors>=reviewPolicy(st.settings).misses)prev.produced=false;
      prev.choices=Math.min(10,choices+1);
      prev.errors=0;
    }
    const starred=st.saved.includes(key);
    if (prev || (result==='guided' && starred)) return;
    // Keep starred cards due while recording successive recognition attempts.
    st.wordReview[key] = { level:0, last:now, due:starred && result==='seen'?now:nextDay(now,1), missed:false, ...(result==='seen'?{choices:Math.min(10,choices+1)}:{}) };
  } else if (result === 'recalled') {
    // Only a due production of this form counts towards retiring the flag.
    // Incidental use can defer another prompt without proving direct recall.
    if(prior.difficultSince!=null && deadline<=now){
      prior.difficultSince=now;
      const goal=pref(st.settings,'difficultWins');
      if(goal && !contextual){
        const wins=(prior.difficultWins || 0)+1;
        if(wins>=goal)setDifficult(st,item,false);
        else prior.difficultWins=wins;
      }
    }
    if(placement>now)prior.knownDue=placement;
    if(prev && (prev.due>now || deadline>now)){
      // An unaided answer resolves a hint even inside its short interval.
      // Keep the due date and level until a genuinely spaced attempt.
      prev.missed=false;
      if(prev.errors)prev.errors=0;
      return;
    }
    const level = Math.min((prev?.level || 0) + 1, days.length);
    // Keep the five original evidence levels. Only a successful due
    // production grows the interval, never a quiz or an early repeat.
    const streak=Math.min(intervals.double.length,(prev?.streak || 0)+Number(scheduled));
    const mode=pref(st.settings,'spacing');
    // An upgraded learner already earned their old interval. Carry the
    // level forward for timing only, without inferring consecutive wins.
    const previousStep=prev?.missed ? 0 : prev?.step ?? prev?.level ?? 0;
    const step=Math.min(intervals.double.length,previousStep+1);
    const delay=intervals[mode][(mode==='double'?step:level)-1];
    st.wordReview[key] = {level, ...(streak?{streak}:{}), step, last:now, due:nextDay(now,delay), missed:false};
  } else if (result === 'miss' || result === 'help') {
    if(prior.difficultSince!=null && difficultDue(st,prior)<=now)prior.difficultSince=now;
    const level=result==='miss' && !prev?.missed && prev?.level>=2 ? prev.level-1 : 0;
    // A genuine lapse and a hint are different events. Retain the prior
    // ability so a single mistake does not turn recall back into guessing.
    const errors=Math.min(10,(prev?.errors ?? Number(priorMiss)) + Number(result==='miss'));
    if(result==='miss' && prior.known && errors>=reviewPolicy(st.settings).misses){
      prior.known=false;
      delete prior.knownDue;
    }
    st.wordReview[key] = {level,last:now,due:result==='miss'?now:now+tenMinutes,missed:true,
      errors,produced,choices:result==='miss'?0:choices};
  }
}

// Personal placement is reversible and separate from earned recall and Sprint.
export function knownCombination(st,card){
  if(!st)return false;
  // A private card and a deliberate reminder keep their own schedules.
  const e=evidenceFor(st,card);
  if((card.source || card).id?.startsWith('mine-') || e.difficultSince!=null)return false;
  // Producing a phrase supplies immediate evidence for all of its parts.
  // Do not let that evidence end a lesson after its first recall.
  if(e.recognized && e.wordRun && !e.known && !e.sentenceRun && productions(e)<3)return false;
  const parts=wordParts(card);
  const measurement=measureComponents((card.source||card).es);
  return !!parts.length && parts.every(c=>{
    const e=evidenceFor(st,c);
    if(e.missed && !e.knownDue)return false;
    return wordStrength(st,c)>=60 || (measurement && practiced(st,c));
  });
}

export function availableWord(st,item,now=Date.now()){
  return !knownCombination(st,item) && !resting(st,item,now);
}

// Keep a personal reminder separate from the grade and the original due date.
// Only a delayed retrieval can postpone it. Removing it restores normal spacing.
export function setDifficult(st,item,enabled,now=Date.now()){
  const key=keyFor(item.source || item);
  const e=(st.evidence??={})[key]??={};
  delete e.difficultWins;
  if(enabled)e.difficultSince=now;
  else delete e.difficultSince;
}
export function difficultDue(st,e){
  if(e.difficultSince!=null)return nextDay(e.difficultSince,pref(st.settings,'difficultDays'));
}

export function reviewDate(st,item){
  // A stale miss or favourite on a transparent phrase must not create
  // a second schedule. Keep the underlying record for reversible placement.
  if(knownCombination(st,item))return;
  const e=evidenceFor(st,item), r=st.wordReview?.[keyFor(item.source || item)];
  if(e.known && e.mastered && (retired(e) || st.settings?.pauseMastered===true))return Infinity;
  if(e.difficultSince!=null)return difficultDue(st,e);
  if(e.missed && !e.knownDue)return r?.due;
  if(solvedByVariant(item,e))return Infinity;
  const stop=pref(st.settings,'autoRest');
  if(stop && !e.knownDue && r?.streak>=stop && !r.missed && !e.missed)return Infinity;
  const until=Math.max(e.known && e.knownDue || 0,e.restUntil || 0);
  return until ? Math.max(until,r?.due || 0) : r?.due;
}
export function resting(st,item,now=Date.now()){
  const e=evidenceFor(st,item);
  if(e.difficultSince!=null)return reviewDate(st,item)>now;
  if(e.missed && !e.knownDue)return false;
  if(!e.known && !e.restUntil && !e.synonym && !pref(st.settings,'autoRest'))return false;
  const due=reviewDate(st,item);
  return due===Infinity || !!((e.known || e.restUntil) && due>now);
}

const fluent=e=>productions(e)>=3;

// Short-term fluency is separate from spaced recall. Incidental exposure,
// hints and choices cannot increment either streak or create a review date.
export function noteProduction(st,item,sentence,now=Date.now()){
  const row=evidenceFor(st,item);
  const k=sentence?'sentenceRun':'wordRun';
  row[k]=Math.min(3,(row[k]||0)+1);
  if(row.verify && !checksLeft(st,row))delete row.verify;
  // Recalling a meaning alone and producing it in an utterance both
  // count toward fluency. Each graded reply can contribute at most one.
  // Keep the longer break and actual spaced trials separate.
  if(row.missed && row.sentenceRun===3){
    row.missed=false;
    const r=st.wordReview?.[keyFor(item.source||item)];
    if(r){r.missed=false;r.errors=0;}
  }
  if(fluent(row) && st.confusions?.length){
    const key=keyFor(item.source || item);
    st.confusions=st.confusions.filter(([id])=>id!==key);
  }
  const both=row.wordRun===3 && row.sentenceRun===3;
  if(!row.missed && fluent(row) && (both || !(row.restUntil>now)))
    row.restUntil=Math.max(row.restUntil||0,nextDay(now,both?7:pref(st.settings,'fluentDays')));
}

export function dueWords(st, items, now = Date.now()) {
  const stars = new Set(st.saved);
  const waiting = [], seen=new Set();
  for (const item of items) {
    const key = keyFor(item.source || item);
    if(seen.has(key) || knownCombination(st,item))continue;
    seen.add(key);
    const row = st.wordReview[key];
    const due=reviewDate(st,item);
    if (due!=null ? due>now : !stars.has(key)) continue;
    waiting.push({item, rank:row?.missed ? 0 : stars.has(key) ? 1 : 2, due:due || 0});
  }
  const oldest=pref(st.settings,'reviewOrder')==='due';
  return waiting.sort((a,b)=>oldest ? a.due-b.due || a.rank-b.rank : a.rank-b.rank || a.due-b.due).map(x=>x.item);
}

// In a topic or Mes mots, mix in cards that haven't come up recently.
// Practice remains available even when nothing is due.
export function practiceWords(st, items, now = Date.now()) {
  const due = dueWords(st, items, now);
  const id=c=>keyFor(c.source||c);
  const picked = new Set(due.map(id));
  const unique=[...new Map(items.map(c=>[id(c),c])).values()];
  const available=unique.filter(c=>availableWord(st,c,now));
  // This is a manual recall button. Only a deliberately exhausted deck
  // may replay resting cards, and a live meaning still beats a composition.
  const simple=available.length ? available : unique.filter(c=>!knownCombination(st,c));
  const more = (simple.length?simple:unique).filter(card=>!picked.has(id(card))).map(item=>({
    item, due:reviewDate(st,item) || 0, tie:Math.random(),
    priority:sprintReady(st,item)?2:evidenceFor(st,item).shown?0:1
  })).sort((a,b)=>a.priority-b.priority || a.due-b.due || a.tie-b.tie);
  return due.concat(more.map(x=>x.item)).slice(0,roundLength(st.settings));
}

const clean = text => text.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const plain = text => text.normalize('NFD').replace(/\u0301/g,'').normalize('NFC');
const article = /^(el|la|los|las|un|una|unos|unas) /;
export const needsArticle = item => article.test(clean(item.es));
// A bare dictionary noun may legitimately be said with an article. Use
// attested gender rather than guessing from the last letter of the word.
// The small fallback also works before the lazy dictionary is registered.
const reviewedArticles=new Map([['castillo','el'],['agua','el'],['águila','el'],['aula','el']]);
export function recallModel(text,item) {
  const target=clean(item.es),said=clean(text);
  if(item.base || item.contextOnly || item.cue)return item.es;
  const equivalent=variants(item.es,item.fr).find(v=>clean(v)===said);
  if(equivalent)return equivalent;
  // Static location and route are both plausible for this standalone cue.
  // Never substitute these prepositions in a sentence about a route.
  if(/^au bord (de |du |des )/.test(clean(item.fr || '')) && /^por la orilla de(l| la)? /.test(target)){
    const variant=target.replace(/^por /,said.startsWith('en ')?'en ':'a ');
    if(plain(said)===plain(variant))return variant;
  }
  // A reviewed noun wrapper may include a contraction or an article
  // correction. Use the same model for placement, recall and topic practice.
  const wrapper=said.match(/^(al|del|a|en|de|con|por|para|sin|sobre|desde|hasta) (.+)$/u);
  if(wrapper && (item.pos==='Nom' || !item.pos && article.test(target))){
    const prep=wrapper[1]==='al'?'a':wrapper[1]==='del'?'de':wrapper[1];
    if(prep!==wrapper[1] && article.test(wrapper[2]))return item.es;
    const bare=wrapper[2].replace(article,'');
    if(plain(bare)===plain(target.replace(article,''))){
      const noun=article.test(target) ? target : recallModel('el '+bare,item);
      if(article.test(noun) && allowedPrefixes(item,noun).has(prep))return withPrep(prep,noun);
    }
  }
  if(!article.test(said) || target.includes(' ') || (item.pos && item.pos!=='Nom'))return item.es;
  if(plain(said.replace(article,''))!==plain(target))return item.es;
  const sample=clean(item.example || '').split(' ');
  const prefixInExample=sample[sample.indexOf(target)-1];
  const demonstrated=/^(el|un)$/.test(prefixInExample)?'el':/^(la|una)$/.test(prefixInExample)?'la':'';
  const gender=item.gender || genderFor(item);
  const prefix=reviewedArticles.get(target) || demonstrated || (gender==='m'?'el':gender==='f'?'la':'');
  if(!prefix)return item.es;
  return (/^un(a)? /.test(said)?prefix==='el'?'un':'una':prefix)+' '+target;
}
// Word-only recall accepts a well-formed noun phrase attested in this
// card's examples or explicitly reviewed. Never discard a required prefix
// from an expression, a full sentence, or an exercise testing a preposition.
export function recallText(text,item) {
  const target=clean(item.es),said=clean(text);
  if(said!==target && said===clean(recallModel(text,item)))return item.es;
  if(item.example && said===clean(item.example) && wordCue(item).full)return item.es;
  return text;
}
function allowedPrefixes(item,target){
  const candidates=new Set(item.recallPrefixes || []);
  for(const line of [item.example,...(item.moreExamples||[]).map(e=>e[0])]){
    if(!line)continue;
    const words=' '+clean(line)+' ';
    for(const prep of ['en','a','de','con','por','para','sin','sobre','desde','hasta']){
      const phrase=withPrep(prep,target);
      if(words.includes(' '+phrase+' '))candidates.add(prep);
    }
  }
  if(['el castillo','el gimnasio','el parque','el café','el restaurante','el hotel','la casa','la playa','la estación','la universidad','la oficina','el colegio','la escuela'].includes(target))
    for(const prep of ['en','a','de','hasta','desde'])candidates.add(prep);
  return candidates;
}
function withPrep(prep,noun){
  if(noun.startsWith('el ') && ['a','de'].includes(prep))return prep+'l '+noun.slice(3);
  return prep+' '+noun;
}
export const checkRecall=(text,card)=>checkWord(recallText(text,card),card)==='exact'
  ? 'exact' : checkWord(text,{es:recallModel(text,card)});
export function checkWord(text, item) {
  const said = clean(text);
  const target = clean(item.es);
  if (!said) return 'miss';
  if (said === target || (target === 'adónde' && said === 'a dónde') ||
      (target === 'podría usted' && said === 'podría')) return 'exact';
  if (plain(said) === plain(target)) return 'accent';
  if (needsArticle(item) && target.replace(article,'') === said.replace(article,'')) return 'article';
  return 'miss';
}

export function reportChoice(item, right, number = 1, assisted=false, answer) {
  if (number > 5) return;
  window.dispatchEvent(new CustomEvent('word-choice', {detail:{item, right, assisted, ...(answer && !right ? {answer} : {})}}));
}

// Keep exposure and independent production separate from the due-date schedule.
// A correct early recall may unlock speed practice without moving a due date.
export function validEvidence(records) {
  return !!records && typeof records === 'object' && !Array.isArray(records) &&
    Object.values(records).every(row => row && typeof row === 'object' && !Array.isArray(row) &&
      Object.entries(row).every(([key,value]) => key==='synonym'
        ? typeof value==='string' && value.length>0 && value.length<=500 && !/[\p{Cc}]/u.test(value)
        : key==='difficultWins' ? row.difficultSince!=null && Number.isInteger(value) && value>=1 && value<=4
        : key==='difficultSince' ? Number.isSafeInteger(value) && value>=0 && value<8640000000000000-8*86400000
        : key==='firstWin' ? validDate(value) : ['knownDue','restUntil'].includes(key) ? Number.isSafeInteger(value) && value>=0 : ['context','sentenceRun','wordRun'].includes(key)
        ? Number.isInteger(value) && value>=0 && value<=3
        : ['shown','incidental','recognized','assisted','recalled','known','mastered','missed','verify'].includes(key) && typeof value === 'boolean'));
}
export function sprintReady(st, item) {
  const key = keyFor(item.source || item);
  return evidenceFor(st,item).recalled ?? (st.wordReview[key]?.level > 0);
}
export function needsIntro(st,item) {
  const row = evidenceFor(st,item);
  return !row.shown && !row.known && !st.wordReview?.[keyFor(item.source || item)];
}
export function needsMeaning(st,item) {
  const e=evidenceFor(st,item);
  return needsIntro(st,item) || !!(e.incidental && !e.known && !e.recalled && !e.recognized && !e.context && !st.wordReview?.[keyFor(item.source || item)]);
}
export function observe(st,item,result,now=Date.now()) {
  const key = keyFor(item.source || item);
  const evidence = st.evidence ??= {};
  const row = evidence[key] ??= {};
  if(result==='known' || result==='mastered' || result==='retired'){
    delete row.verify;
    const high=result!=='known';
    row.known=result==='retired' || !(row.known && !!row.mastered===high);
    if(row.known && high)row.mastered=true;
    else delete row.mastered;
    if(result==='retired')row.knownDue=indefinite;
    else if(row.known)row.knownDue=nextDay(now,pref(st.settings,high?'masteredDays':'knownDays'));
    else delete row.knownDue;
    return;
  }
  if(result==='recalled' || result==='miss' || result==='help'){
    if(row.verify && result!=='recalled')row.known=false;
    if(!row.verify || result!=='recalled')delete row.knownDue;
    if(result!=='recalled')delete row.verify;
  }
  // Exposure is useful for introductions but earns no score or production.
  if(result==='mention'){
    if(!row.shown)row.incidental=true;
    row.shown=true;
    return;
  }
  if(result!=='guided')delete row.incidental;
  row.shown = true;
  if (result === 'guided') row.assisted=true;
  if (result === 'seen') row.recognized = true;
  if (result === 'recalled') { row.recalled = true; row.missed = false; }
  if (result === 'help' || result === 'miss') {
    delete row.mastered;
    delete row.difficultWins;
    delete row.synonym;
    delete row.wordRun;
    delete row.sentenceRun;
    delete row.context;
    delete row.restUntil;
    row.recalled = false;
    row.missed = true;
    if (result === 'help') row.assisted = true;
  }
}

// The same four bands appear in the book, memory overview and scheduler.
// A successful multiple choice or a self-mark never counts as delayed recall.
export const bands=['À revoir','Découverts','Rappelés','Ancrés'];
export function memoryBand(st,item,now=Date.now()){
  const row=st.wordReview[keyFor(item.source || item)];
  const evidence=evidenceFor(st,item);
  if(knownCombination(st,item))return wordStrength(st,item)>=85?3:2;
  const due=reviewDate(st,item);
  if(due===Infinity || evidence.mastered && due>now)return 3;
  if(evidence.missed && evidence.knownDue>now)return 1;
  if((evidence.missed ?? row?.missed) || due<=now)return 0;
  if(wordStrength(st,item)>=85)return 3;
  if(!sprintReady(st,item) && !evidence.context)return 1;
  return row?.level>=2 ? 3 : 2;
}

export function reviewPriority(st,item,now=Date.now()){
  const r=st.wordReview[keyFor(item.source || item)];
  const evidence=evidenceFor(st,item);
  if(!availableWord(st,item,now))return 0;
  // A brief cooldown lets untouched words surface on reopening a round.
  if(r?.last>now-tenMinutes)return (evidence.missed ?? r.missed) ? 6 : 0;
  const band=memoryBand(st,item,now);
  if(band===0)return (evidence.missed ?? r?.missed) ? 7 : 6;
  if(band===1)return r?.last>now-3*86400000 ? 5 : 4;
  return band===3 ? 1 : 3;
}

// Ability is independent of the next review date. Old profiles already
// contain capped context counts, so existing evidence needs no migration.
// A stored answer is useful only while this exact bilingual prompt admits
// it. Never join synonym groups by spelling, even after a backup import.
function solvedByVariant(item,e){
  const c=item.source || item;
  return !!(e.synonym && !e.missed && variants(c.es,c.fr).includes(e.synonym));
}
export function formStrength(st,item){
  const e=evidenceFor(st,item), r=st.wordReview?.[keyFor(item.source||item)];
  if(e.mastered)return 100;
  if(e.missed ?? r?.missed){
    if(e.knownDue)return 60;
    if(r?.produced && r.errors===1 && (r.level || !e.known))return 65;
    if(e.known)return 40;
    return r?.level ? 55 : 5;
  }
  const context=Math.max(e.context||0,e.sentenceRun||0);
  const recall=e.recalled ?? (r?.level>0);
  // Existing successful recalls of a reviewed time expression can establish
  // its reusable pattern. Keep the number, Sprint and due records separate.
  const familiar=patternSources(item.source||item)?.some(c=>{
    const old=evidenceFor(st,c),review=st.wordReview?.[keyFor(c)];
    return !(old.missed ?? review?.missed) && (old.recalled || review?.level>0);
  });
  const earned=recall ? Math.min(100,Math.max(
    70+10*Math.max(0,(e.wordRun||1)-1),65+10*(r?.level||0),
    context ? 70+context*10 : 0)) : 0;
  return Math.max(earned,fluent(e)?85:0,[0,70,80,90][context]||0,e.known || familiar?60:0,
    e.recognized?30:e.assisted?20:0);
}
// An accepted alternative can retire a redundant prompt (reviewDate), but
// only the form the learner actually produced may contribute to a score.
// An exposure alone must never turn borrowed strength into a claimed recall.
export function estimatedFromParts(st,item,score){
  return score>0 && wordParts(item).length>0 && score>formStrength(st,item);
}
export function wordStrength(st,item){
  const own=formStrength(st,item);
  if(own===100)return own;
  const parts=wordParts(item);
  if(!parts.length)return own;
  // A phrase can be known in its own right. Its score does not write
  // evidence in reverse or cross a private card / different meaning.
  return Math.max(own,Math.min(...parts.map(c=>formStrength(st,c))));
}
