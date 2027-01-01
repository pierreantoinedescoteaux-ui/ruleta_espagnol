// Estimates choose a shorter route. They never seed an earned vocabulary grade.
import {uniqueCards} from './catalog.js';
import {lessons} from './rule-data.js';
import {keyFor} from './stars.js';

const formation=new Map(lessons.filter(l=>['mente','cion','idad'].includes(l.id)).map(l=>[l.id,l]));
const paired=new Map();
const byKey=new Map(uniqueCards.map(c=>[keyFor(c),c]));
const byForm=new Map();
for(const c of uniqueCards){
  if(!byForm.has(c.es))byForm.set(c.es,[]);
  byForm.get(c.es).push(c);
}
for(const [skill,lesson] of formation){
  for(const item of lesson.items.filter(i=>i.kind==='regular')){
    for(const c of [...(byForm.get(item.answer)||[]),...(byForm.get('la '+item.answer)||[])]){
      if(c.base && c.base!==item.base)continue;
      const bases=(byForm.get(item.base)||[]).filter(b=>!b.base);
      const from=skill==='mente'?bases.length===1 && [bases[0].es,bases[0].fr]:item.base;
      if(from)paired.set(keyFor(c),{skill,from,lang:skill==='mente'?'es':'fr',to:[c.es,c.fr]});
    }
  }
}
export function linksFor(skill,word){
  return (byForm.get(word)||[]).map(c=>paired.get(keyFor(c))).filter(l=>l?.skill===skill);
}
function catalog(ref){
  return byKey.get(Array.isArray(ref)?JSON.stringify(ref):ref);
}
function experienced(st,c){
  const key=keyFor(c),e=st.evidence?.[key];
  return !!(st.wordReview?.[key] || e?.shown || e?.known || e?.recognized ||
    e?.recalled || e?.missed || e?.assisted || e?.context || e?.sentenceRun);
}
export function seenForm(st,skill,word){
  if(!word)return true;
  const form=word.normalize('NFC').toLowerCase();
  const lesson=formation.get(skill);
  return !!(st.settings?.['rule:'+form] || st.ruleProgress?.uses?.[skill]?.forms?.includes(form) ||
    lesson?.items.some(i=>i.answer===form && st.ruleProgress?.[skill]?.[i.id]?.tries) ||
    (byForm.get(form)||[]).some(c=>experienced(st,c)) ||
    (skill==='idad'||skill==='cion') && (byForm.get('la '+form)||[]).some(c=>experienced(st,c)));
}
export function knownBase(st,ref){
  const c=catalog(ref);
  if(!c)return false;
  const key=keyFor(c), e=st.evidence?.[key];
  return !!((e?.known || e?.recalled) && !e?.missed && !st.wordReview?.[key]?.missed);
}
export const familiarLanguage=(st,lang)=>['en','fr'].includes(lang) &&
  [lang,'both'].includes(st.settings?.transferFrom);
export function targetFor(task){
  // Only credit the exact vocabulary sense tested by a word-building gap.
  if(!task.item || !formation.has(task.key))return;
  const matches=[...(byForm.get(task.focus)||[]),...(byForm.get('la '+task.focus)||[])]
    .filter(c=>!c.base);
  if(matches.length===1)return matches[0];
}
export function expectedTransfer(st,link){
  if(!link || link.trap || !link.skill || link.skill.startsWith('trap-'))return;
  const {skill,lang,from,to}=link, target=catalog(to);
  if(!target || seenForm(st,skill,target.es.replace(/^la /u,'')))return;
  const lesson=formation.get(skill),rows=st.ruleProgress?.[skill];
  const prior=st.ruleProgress?.uses?.[skill];
  if(prior?.weak)return;
  if(lang==='es'){
    if(!knownBase(st,from))return;
    const examples=lesson?.items.filter(i=>i.kind==='regular' && rows?.[i.id]?.solo && !rows[i.id].weak);
    if(!prior?.solo && !examples?.length)return;
  }else if(!familiarLanguage(st,lang))return;
  return {skill,lang,from,to};
}
export const estimateFor=(st,card)=>expectedTransfer(st,paired.get(keyFor(card)));
export function formationWord(es){
  const words=es?.normalize('NFC').toLowerCase().match(/\p{L}+/gu)?.filter(w=>/^[a-záéíóúüñ]{1,56}mente$/u.test(w));
  return words?.length===1?words[0]:undefined;
}
