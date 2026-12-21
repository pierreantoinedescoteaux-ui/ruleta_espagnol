import { roundLength } from './rounds.js';
import { wordCue } from './word-cue.js';
// Recognition schedules a first recall. Only successful, unassisted recall
// when due can lengthen the interval. A retry never erases the first miss.
import { keyFor } from './stars.js';

const days = [1, 3, 7, 14, 30];
const tenMinutes = 600000;
export function validReviews(records) {
  return !!records && typeof records === 'object' && !Array.isArray(records) &&
    Object.values(records).every(row => row && Number.isInteger(row.level) &&
      row.level >= 0 && row.level <= days.length && Number.isSafeInteger(row.due) &&
      row.due >= 0 && (row.last==null || Number.isSafeInteger(row.last) && row.last>=0) && typeof row.missed === 'boolean');
}

function nextDay(time, n) {
  const d = new Date(time);
  d.setDate(d.getDate() + n);
  return d.setHours(0,0,0,0);
}

export function recordWord(st, item, result, now = Date.now()) {
  const key = keyFor(item.source || item);
  observe(st,item,result);
  const prev = st.wordReview[key];
  // A recent attempt affects order even when it cannot extend an interval.
  if(prev)prev.last=now;
  if (result === 'seen' || result === 'guided') {
    // Having seen the choices is not evidence of independent production.
    if (prev || st.saved.includes(key)) return;
    st.wordReview[key] = { level:0, last:now, due:nextDay(now,1), missed:false };
  } else if (result === 'recalled') {
    if (prev && prev.due > now) return;
    const level = Math.min((prev?.level || 0) + 1, days.length);
    st.wordReview[key] = {level, last:now, due:nextDay(now,days[level-1]), missed:false};
  } else if (result === 'miss' || result === 'help') {
    st.wordReview[key] = {level:0, last:now, due:result === 'miss' ? now : now + tenMinutes, missed:true};
  }
}

export function dueWords(st, items, now = Date.now()) {
  const stars = new Set(st.saved);
  const waiting = [];
  for (const item of items) {
    const key = keyFor(item);
    const row = st.wordReview[key];
    if (row ? row.due > now : !stars.has(key)) continue;
    waiting.push({item, rank:row?.missed ? 0 : stars.has(key) ? 1 : 2, due:row?.due || 0});
  }
  return waiting.sort((a,b)=>a.rank-b.rank || a.due-b.due).map(x=>x.item);
}

// In a topic or Mes mots, mix in cards that haven't come up recently.
// Practice remains available even when nothing is due.
export function practiceWords(st, items, now = Date.now()) {
  const due = dueWords(st, items, now);
  const picked = new Set(due);
  const more = items.filter(card=>!picked.has(card)).map(item=>({
    item, due:st.wordReview[keyFor(item)]?.due || 0, tie:Math.random(),
    priority:sprintReady(st,item)?2:evidenceFor(st,item).shown?0:1
  })).sort((a,b)=>a.priority-b.priority || a.due-b.due || a.tie-b.tie);
  return due.concat(more.map(x=>x.item)).slice(0,roundLength(st.settings));
}

const clean = text => text.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const plain = text => text.normalize('NFD').replace(/\u0301/g,'').normalize('NFC');
const article = /^(el|la|los|las|un|una|unos|unas) /;
export const needsArticle = item => article.test(clean(item.es));
// Word-only recall accepts a well-formed noun phrase attested in this
// card's examples or explicitly reviewed. Never discard a required prefix
// from an expression, a full sentence, or an exercise testing a preposition.
export function recallText(text,item) {
  const target=clean(item.es),said=clean(text);
  if(item.example && said===clean(item.example) && wordCue(item).full)return item.es;
  if(!article.test(target) || said===target || item.base || item.contextOnly)return text;
  const candidates=new Set(item.recallPrefixes || []);
  for(const line of [item.example,...(item.moreExamples||[]).map(e=>e[0])]){
    if(!line)continue;
    const words=' '+clean(line)+' ';
    for(const prep of ['en','a','de','con','por','para','sin','sobre','desde','hasta']){
      const phrase=withPrep(prep,target);
      if(words.includes(' '+phrase+' '))candidates.add(prep);
    }
  }
  if(['el gimnasio','el parque','el café','el restaurante','el hotel','la casa','la playa','la estación','la universidad','la oficina','el colegio','la escuela'].includes(target))
    for(const prep of ['en','a','de','hasta','desde'])candidates.add(prep);
  for(const prep of candidates)if(said===withPrep(prep,target))return item.es;
  return text;
}
function withPrep(prep,noun){
  if(noun.startsWith('el ') && ['a','de'].includes(prep))return prep+'l '+noun.slice(3);
  return prep+' '+noun;
}
export const checkRecall=(text,card)=>checkWord(recallText(text,card),card);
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

export function reportChoice(item, right, number = 1, assisted=false) {
  if (number > 5) return;
  window.dispatchEvent(new CustomEvent('word-choice', {detail:{item, right, assisted}}));
}

// Keep exposure and independent production separate from the due-date schedule.
// A correct early recall may unlock speed practice without moving a due date.
export function validEvidence(records) {
  return !!records && typeof records === 'object' && !Array.isArray(records) &&
    Object.values(records).every(row => row && typeof row === 'object' && !Array.isArray(row) &&
      Object.entries(row).every(([key,value]) => ['shown','recognized','assisted','recalled','known','missed'].includes(key)
        && typeof value === 'boolean'));
}
export function evidenceFor(st, item) {
  const key = keyFor(item.source || item);
  return st.evidence?.[key] || {};
}
export function sprintReady(st, item) {
  const key = keyFor(item.source || item);
  return evidenceFor(st,item).recalled ?? (st.wordReview[key]?.level > 0);
}
export function needsIntro(st,item) {
  const row = evidenceFor(st,item);
  return !row.shown && !row.known && !st.wordReview?.[keyFor(item.source || item)];
}
export function observe(st,item,result) {
  const key = keyFor(item.source || item);
  const evidence = st.evidence ??= {};
  const row = evidence[key] ??= {};
  if (result === 'known') { row.known = !row.known; return; }
  row.shown = true;
  if (result === 'guided') row.assisted=true;
  if (result === 'seen') row.recognized = true;
  if (result === 'recalled') { row.recalled = true; row.missed = false; }
  if (result === 'help' || result === 'miss') {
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
  if((evidence.missed ?? row?.missed) || row?.due<=now)return 0;
  if(!sprintReady(st,item))return 1;
  return row?.level>=2 ? 3 : 2;
}

export function reviewPriority(st,item,now=Date.now()){
  const r=st.wordReview[keyFor(item)];
  const evidence=evidenceFor(st,item);
  // A brief cooldown lets untouched words surface on reopening a round.
  if(r?.last>now-tenMinutes)return (evidence.missed ?? r.missed) ? 6 : 0;
  const band=memoryBand(st,item,now);
  if(band===0)return (evidence.missed ?? r?.missed) ? 7 : 6;
  if(band===1)return r?.last>now-3*86400000 ? 5 : 4;
  return band===3 ? 1 : 3;
}
