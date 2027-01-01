// One record per grammatical decision. No learner text, XP, tense or word
// schedule here. The records travel with the existing validated rule backup.
import {decisions,decisionFor,labels,families,reviewedGap} from './grammar-context.js';
import {seenForm,formationWord} from './transfer-evidence.js';
import {lessons} from './rule-data.js';
import {exchangeFor} from './grammar-use.js';
import {pref} from './learning-policy.js';
import {today} from './goal-calendar.js';

const tokens=s=>Array.from(s.matchAll(/[\p{L}\p{M}0-9]+/gu),m=>({
  value:m[0].normalize('NFC').toLowerCase(),start:m.index,end:m.index+m[0].length
}));
const empty=()=>({tries:0,guided:0,solo:0,written:0,misses:0,weak:false,days:[]});
const active=l=>l.type==='usage'||l.id==='para';
// A pre-upgrade record proves specific answered examples only. Build a
// baseline on first write, never by viewing statistics or restoring a backup.
function baseline(st){
  const uses={};
  if(!st.ruleProgress)return uses;
  for(const lesson of lessons.filter(active)){
    const rows=st.ruleProgress[lesson.id];
    if(!rows)continue;
    const items=[...lesson.items,...['first','later'].map(v=>exchangeFor(lesson,v)?.item)];
    for(const item of items){
      const prior=rows[item?.id];
      if(!prior?.tries)continue;
      const key=decisionFor(lesson,item);
      if(!Object.hasOwn(labels,key))continue;
      const r=uses[key]??=empty();
      r.tries++;
      if(prior.weak){r.misses++;r.weak=true}
      else if(prior.solo){
        r.solo++;
        r.days=[...new Set(r.days.concat(prior.days))].slice(0,2);
      }else r.guided++;
    }
  }
  return uses;
}
export const useRecords=st=>st.ruleProgress?.uses || baseline(st);
export function useScore(r){
  if(!r?.solo)return 0;
  // Five recent independent decisions, with a ceiling until another day.
  const window=r.window||'';
  const accuracy=window?window.replaceAll('0','').length/window.length:1;
  return Math.min(r.weak?45:r.days.length<2?75:100,
    Math.round(100*accuracy*Math.min(1,r.solo/3)));
}
export function familyScores(st,keys){
  const uses=useRecords(st),result={};
  for(const key of new Set(keys)){
    const id=families[key],r=uses[key];
    const group=result[id]??={keys:[],seen:0,weak:0,score:0};
    group.keys.push(key);
    if(r?.tries)group.seen++;
    if(r?.weak)group.weak++;
    group.score+=useScore(r);
  }
  for(const group of Object.values(result))group.score=Math.round(group.score/group.keys.length);
  return result;
}
export function exampleId(es){
  // Deduplicate the model even when it switches between a gap and a reply.
  let n=0;
  for(const c of tokens(es).map(t=>t.value).join(' '))n=(31*n+c.charCodeAt(0))>>>0;
  return n;
}
// A displayed model is exposure, never a successful attempt. Store only
// the authored word so the same adverb cannot certify the rule a second time.
export function showAdverb(st,es){
  const form=formationWord(es);
  if(!form || seenForm(st,'mente',form))return false;
  const map=st.ruleProgress??={};
  const uses=map.uses??=baseline(st);
  const r=uses.mente??=empty();
  if((r.forms?.length||0)>=4096)return false;
  (r.forms??=[]).push(form);
  return true;
}
export function noteUse(st,key,es,right,{day=today(),aided=false,guidedOnly=false}={}){
  // Producing a familiar adverb may show recall, never another derivation.
  const form=key==='mente' && formationWord(es);
  if(key==='mente' && (!form || seenForm(st,key,form)))return;
  if(!Object.hasOwn(labels,key) || !es)return;
  const map=st.ruleProgress??={};
  const uses=map.uses??=baseline(st);
  const r=uses[key]??=empty();
  if(form && !showAdverb(st,es))return;
  const id=exampleId(es);
  if(r.date!==day || !r.recent){r.recent=[];r.date=day}
  if(aided){
    r.recent=[...r.recent.filter(n=>n!==id),id].slice(-12);
    r.scaffold=true;
    r.guided++;
    r.tries++;
    if(!right && !guidedOnly)r.weak=true;
    return;
  }
  // Repeating a success or immediately copying a corrected answer is
  // practice. Require a fresh context or a new day to confirm it.
  if(right && r.recent.includes(id))return;
  if(!right && r.weak && r.recent.at(-1)===id && r.window?.endsWith('0'))return;
  delete r.scaffold;
  r.recent=[...r.recent.filter(n=>n!==id),id].slice(-12);
  r.window=((r.window||'')+(right?'1':'0')).slice(-5);
  r.tries++;
  r.weak=!right;
  if(right){
    r.solo++;
    if(!r.days.includes(day))r.days=[...r.days,day].slice(-2);
  }else r.misses++;
}
export function noteRule(st,lesson,item,right,options){
  if(['mente','idad','cion'].includes(lesson.id) && item.kind==='regular')
    noteUse(st,lesson.id,item.es,right,{...options,guidedOnly:true});
  else if(active(lesson))noteUse(st,decisionFor(lesson,item),item.es,right,options);
}
export const hasGrammarFocus=st=>pref(st.settings,'grammarContext') &&
  Object.values(st.ruleProgress?.uses||{}).some(r=>r.weak);
export function grammarPriority(st,es){
  if(!es || !pref(st.settings,'grammarContext') || !st.ruleProgress?.uses)return 0;
  let weight=0;
  for(const {key} of decisions(es)){
    const r=st.ruleProgress.uses[key];
    if(r?.weak)weight=Math.max(weight,Math.min(5,3+r.misses));
  }
  return weight;
}

// Only one local substitution, omission or contraction is unambiguous.
// If the answer is a cloze, the printed words provide no evidence at all.
export function observeGrammar(st,es,actual,slot){
  if(!pref(st.settings,'grammarContext') || !es || !actual?.trim())return;
  const model=tokens(es),said=tokens(actual);
  if(!said.length || model.length<2)return;
  const authored=slot && reviewedGap(es,slot);
  if(authored){
    const before=es.slice(0,slot.start),after=es.slice(slot.end);
    const same=words=>words.length===said.length && words.every((t,i)=>t.value===said[i].value);
    if(authored.choices.some(choice=>same(tokens(before+choice+after)))){
      noteUse(st,authored.key,es,same(model));
      return;
    }
  }
  let left=0,right=0;
  while(left<model.length && model[left].value===said[left]?.value)left++;
  while(left+right<model.length && left+right<said.length &&
    model.at(-1-right).value===said.at(-1-right).value)right++;
  const missing=model.length-left-right,added=said.length-left-right;
  if(!left && !right || missing>2 || added>2 || !missing && added)return;
  const first=model[left]?.start,last=model[model.length-right-1]?.end;
  const evidence=new Map();
  for(const {key,start,end} of decisions(es)){
    if(slot && (start<slot.start || end>slot.end))continue;
    const miss=missing && start===first && end===last;
    // A missing acute accent is feedback on spelling only. Ñ stays distinct.
    if(miss && added===missing){
      const fold=s=>s.normalize('NFD').replaceAll('\u0301','');
      if(model.slice(left,left+missing).every((t,i)=>fold(t.value)===fold(said[left+i].value)))continue;
    }
    // An article cannot prove agreement if the learner changed its noun.
    if(missing && !miss && families[key]==='det' && model[left-1]?.end===end)continue;
    if(missing && !miss && start<last && end>first)continue;
    if(miss && added===2 && !/^(a el|de el)$/.test(said.slice(left,left+added).map(t=>t.value).join(' ')))continue;
    if(miss && !slot && !added && model.filter(t=>t.value===model[left].value).length>1)continue;
    evidence.set(key,evidence.get(key)!==false && !miss);
  }
  for(const [key,ok] of evidence)noteUse(st,key,es,ok);
}
