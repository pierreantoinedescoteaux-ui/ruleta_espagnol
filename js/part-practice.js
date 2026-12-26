// An extra try belongs to one authored word at one position. A correct
// repetition is guided practice, never evidence for the whole expression.
import { readingGloss } from './gloss.js';
import { queueRepair, repairModel } from './repairs.js';
import { keyFor } from './stars.js';
import { phraseSpans, timeDifference } from './word-parts.js';
import { recordContext } from './sentence-memory.js';
import { checkWord, reviewPolicy, recordWord } from './review.js';
import { hasVoice, speak } from './audio.js';

const normalize=s=>s.normalize('NFC').toLowerCase();
const tokens=s=>Array.from(s.matchAll(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*/gu),m=>({
  word:m[0],value:normalize(m[0]),index:m.index
}));
const structural=/^(el|la|los|las|un|una|unos|unas|de|del|al|a|por|para|en|con|o|y|que|no|nunca|jamás|sin|nadie|nada|tampoco|yo|tú|él|ella|usted|ustedes|nosotros|ellos|ellas|me|te|le|se|nos)$/;

// Require the rest of the expression to match in order. Leave ambiguous
// readings and conjugated forms to the existing sentence and verb drills.
function isolatedMeaning({expected,text,comparison}) {
  if(!comparison?.expectedWord || !['mismatch','missing'].includes(comparison.kind))return;
  const model=tokens(expected), actual=tokens(text);
  const target=normalize(comparison.expectedWord);
  if(model.length<2 || !actual.length || model.filter(t=>t.value===target).length!==1)return;
  if(!model.some(t=>t.value!==target && !structural.test(t.value)))return;
  const i=model.findIndex(t=>t.value===target);
  const missing=comparison.kind==='missing';
  const said=actual[i]?.value;
  // A stray final letter can be a typo even when grading conservatively
  // counts it as a mismatch. Do not create a second vocabulary exercise.
  if(!missing && (!said || structural.test(said) ||
    (said.startsWith(target) && said.length===target.length+1)))return;
  if(structural.test(target) || !/^\p{L}+$/u.test(target))return;
  if(missing)actual.splice(i,0,{value:target});
  if(actual.length!==model.length || model.some(({value},j)=>j!==i && actual[j].value!==value))return;
  const {word,index}=model[i];
  const {lines,hint}=readingGloss({word,before:expected.slice(0,index),after:expected.slice(index+word.length)});
  if(hint?.pos==='Verbe' || lines.length!==1 || /[·,;/]|\bou\b/iu.test(lines[0]))return;
  return lines[0];
}

export function trackPart(st,task,result,{assisted=false,self=false,repairs}={}) {
  if(!Array.isArray(st?.repairs) || assisted || self || result.amber || result.issue?.kind==='order')return;
  const {type,card,row}=task;
  if(type!=='recall' && type!=='full' && !(type==='gap' && (task.produced || row?.options?.length===1)))return;
  const {expected,text,comparison,parts}=result;
  if(!text?.trim() || !expected?.includes(' ') || row?.measure || expected.length>500 || text.length>600)return;
  if(result.right){
    for(const repair of st.repairs){
      if(repair.misses && repairModel(repair)===expected)delete repair.misses;
    }
    return;
  }
  // A proposed paraphrase is not a miss. In a manual comparison the
  // default is "ignore" until the learner explicitly selects "À revoir".
  if(result.uncertain && !parts)return;
  if(parts && (parts.changes.length!==1 || parts.changes[0].review!=='error' ||
    parts.changes[0].repair?.expectedWord!==comparison.expectedWord))return;
  const meaning=isolatedMeaning(result);
  if(!meaning)return;
  const french=type==='full' ? row?.fr : result.scope==='other' ? card?.translation : card?.fr;
  if(!french)return;
  const matches=new Set();
  queueRepair(st,expected,comparison,french,matches);
  const [repair]=matches;
  if(!repair || repair.fr!==french.trim())return;
  repair.misses=Math.min(4,(repair.misses || 0)+1);
  if(repair.misses<reviewPolicy(st.settings).misses)return;
  repairs?.add(repair);
  result.partPractice={repair,meaning};
  return result.partPractice;
}

export function showPartPractice(parent,st,result,persist) {
  if(!result.partPractice)return false;
  const {repair,meaning}=result.partPractice;
  const form=document.createElement('form');
  form.className='part-practice';
  form.setAttribute('aria-label','Réessayer le mot');
  const label=document.createElement('label');
  label.textContent='Un seul mot · '+meaning;
  const field=document.createElement('input');
  field.lang='es';
  field.autocomplete='off';
  field.spellcheck=false;
  field.autocapitalize='off';
  field.setAttribute('autocorrect','off');
  field.placeholder='Écris le mot en espagnol';
  field.required=true;
  label.append(field);
  form.append(label);
  if(hasVoice()){
    const listen=document.createElement('button');
    listen.type='button';
    listen.textContent='Écouter le mot';
    listen.onclick=()=>speak(repair.target,st.settings.rate);
    form.append(listen);
  }
  const submit=document.createElement('button');
  submit.type='submit';
  submit.textContent='Vérifier';
  const message=document.createElement('p');
  message.setAttribute('role','status');
  form.append(submit,message);
  form.onsubmit=event=>{
    event.preventDefault();
    if(!field.value.trim() || field.disabled)return;
    const correct=checkWord(field.value,{es:repair.target})==='exact';
    message.textContent=(correct?'¡Muy bien! · ':'À réessayer · ')+repair.target+' · '+meaning;
    if(correct){
      delete repair.misses;
      persist();
      field.disabled=true;
      submit.disabled=true;
    }else field.select();
  };
  parent.append(form);
  // This is an optional, separate attempt. Keep the drill visible when
  // the surrounding feedback is longer than a phone viewport.
  requestAnimationFrame(()=>{
    if(!form.isConnected)return;
    field.focus({preventScroll:true});
    form.scrollIntoView({block:'nearest'});
  });
  return true;
}

// A reviewed composition can attribute one precise substitution or omission
// to a constituent. Keep the surrounding words as evidence, never a second
// incorrect answer on the entire phrase. Ambiguous rewrites stay unassigned.
export function gradeComponent(st,card,result,helped){
  const {expected,text,comparison}=result;
  if(!card || expected!==card.es || !text || result.right || result.uncertain || result.amber ||
     !['mismatch','missing'].includes(comparison?.kind))return;
  const spans=phraseSpans(card);
  if(!spans.length)return;
  const [from,to]=comparison.expectedRange || [];
  const model=tokens(expected),actual=tokens(text);
  const i=model.findIndex(t=>t.index===from);
  const changed=timeDifference(card,text);
  const target=spans.find(p=>changed?p.card===changed:p.start<=from && p.end>=to);
  if(!target)return;
  if(!changed){
    if(i<0 || !actual.length || model.filter(t=>t.value===model[i].value).length!==1)return;
    if(comparison.kind==='missing')actual.splice(i,0,{value:''});
    if(model.length!==actual.length || model.some((t,j)=>j!==i && t.value!==actual[j].value))return;
  }
  if(helped?.has(keyFor(target.card)))return;
  recordWord(st,target.card,'miss');
  for(const part of spans){
    if(part===target || helped?.has(keyFor(part.card)))continue;
    recordContext(st,part.card);
  }
  return target.card;
}
