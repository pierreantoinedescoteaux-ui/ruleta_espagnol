// Advice is derived on demand. Only catalog cards and the existing answer
// models go to the UI. No attempts, transcripts or inferred labels are saved.
import { keyFor } from './stars.js';
import { verbPage } from './verb-sheet.js';
import { TENSES } from './verbs.js';
import { resolveVerb } from './verb-roster.js';
import { conjugate } from './conjugate.js';
import { compareAnswer } from './correction.js';

const tokens=value=>value.normalize('NFC').toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) || [];
const same=(a,b)=>a.join(' ')===b.join(' ');
const functionWords=new Set('a al de del el la los las por para con en un una unos unas y que'.split(' '));

export function verbIssue({inf,tense,person},surface){
  const page=verbPage(inf,tense);
  return {kind:'verb',inf,tense,person,surface,label:inf+' · '+TENSES[tense].fr+' · '+page.rows[person].subject};
}

export function sentenceIssue({es,fr,forms=[],cards=[]},text){
  const target=tokens(es),attempt=tokens(text);
  if(!attempt.length || same(target,attempt))return;
  // Spanish has more than one possible order. Offer the model as an
  // exercise, without treating the permutation as proof of a word miss.
  if(target.length>=3 && same([...target].sort(),[...attempt].sort()))
    return {kind:'order',es,fr,label:'Mêmes mots · ordre du modèle'};
  const diff=compareAnswer(text,es);
  if(diff.kind==='accent')return {kind:'spelling',label:'Accent à vérifier'};
  for(const {inf,tense,person} of forms){
    const verb=resolveVerb(inf);
    if(!verb || !Object.hasOwn(TENSES,tense))continue;
    const wanted=conjugate(verb,tense)[person];
    if(!wanted)continue;
    const slot=tokens(wanted);
    const hits=target.flatMap((_,i)=>same(target.slice(i,i+slot.length),slot)?[i]:[]);
    if(hits.length!==1)continue;
    const i=hits[0];
    const matches=form=>same([...target.slice(0,i),...tokens(form),...target.slice(i+slot.length)],attempt);
    // Only a known form of this exact verb is a useful contrast. Test it
    // before treating a single changed letter as a typo.
    if(matches(inf) || Object.keys(TENSES).some(t=>conjugate(verb,t).some(matches))){
      return verbIssue({inf,tense,person},wanted);
    }
  }
  if(diff.kind==='typo')return {kind:'spelling',label:'Orthographe à vérifier'};
  if(!diff.expectedWord)return;
  const word=diff.expectedWord.toLowerCase();
  if(functionWords.has(word))return;
  const candidates=cards.filter(c=>tokens(c.es).includes(word));
  if(candidates.length===1){
    const card=candidates[0];
    return {kind:'word',card,label:card.es+' · '+card.fr};
  }
}

// Keep the complete scene visible while retrieving one reviewed phrase.
// Ambiguous or repeated slots use the ordinary assembly exercise instead.
export function retryGap(es,issue){
  const surface=issue?.surface || issue?.card?.es;
  if(!surface)return;
  const lower=es.toLowerCase(),needle=surface.toLowerCase();
  const start=lower.indexOf(needle),end=start+surface.length;
  if(start<0 || lower.lastIndexOf(needle)!==start ||
    /[\p{L}\p{M}]/u.test((es[start-1] || '')+(es[end] || '')))return;
  return {prompt:es.slice(0,start)+'___'+es.slice(end),es:es.slice(start,end)};
}

// Restrict checkpoint advice to the current round. On the errors page
// use all unresolved evidence. Longer-term review stays available below.
export function priority(st,{words=[],forms=[],repairs=[]},scope,now=Date.now()){
  const recent=stamp=>Number.isFinite(stamp) && stamp>=now-14*86400000 && stamp<=now;
  const groups=new Map();
  function include(id,kind,title,item,time){
    if(!groups.has(id))groups.set(id,{kind,title,rows:[]});
    groups.get(id).rows.push({item,time});
  }
  for(const card of words){
    const key=keyFor(card),time=st.wordReview[key]?.last;
    if(!recent(time) || (scope && !scope.has(key)) || card.contextOnly)continue;
    include('words','words','Vocabulaire',card,time);
  }
  for(const form of forms){
    if(form.g!==0 || !recent(form.s) || (scope && !scope.has(form.key)))continue;
    const page=verbPage(form.inf,form.tense);
    const family=page.pattern==='Irrégulier'?form.inf:form.tense==='irA'?'ir a':page.group;
    include(form.tense+'|'+family,'forms',family+' · '+TENSES[form.tense].fr,form,form.s);
  }
  const eligible=[...groups.values()].filter(g=>g.rows.length>=2);
  for(const group of eligible)group.rows.sort((a,b)=>b.time-a.time);
  // Recent work comes first, even when another queue is much larger.
  const best=eligible.sort((a,b)=>b.rows[0].time-a.rows[0].time || b.rows.length-a.rows.length)[0];
  if(best){
    const items=best.rows.slice(0,5).map(row=>row.item);
    return {kind:best.kind,title:best.title,items,reason:items.length+(best.kind==='words'?' mots à retrouver':' formes à conjuguer')};
  }
  const paired=repairs.filter(row=>row.fr);
  if(!scope && paired.length>=2)return {kind:'repairs',title:'Mots en contexte',
    items:paired.slice(0,5),reason:Math.min(5,paired.length)+' phrases à compléter'};
}
