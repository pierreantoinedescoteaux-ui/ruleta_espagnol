// An extra try belongs to one authored word at one position. A correct
// repetition is guided practice, never evidence for the whole expression.
import { repairCards, recordRepair } from './repair-practice.js';
import { readingGloss } from './gloss.js';
import { queueRepair, repairModel } from './repairs.js';
import { keyFor } from './stars.js';
import { componentChange, contractionIndex, grammarWord, timeSpans } from './word-parts.js';
import { observeSentence, recordContext } from './sentence-memory.js';
import { checkWord, reviewPolicy, recordWord } from './review.js';
import { hasVoice, speak } from './audio.js';

const normalize=s=>s.normalize('NFC').toLowerCase();
const tokens=s=>Array.from(s.matchAll(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*/gu),m=>({
  word:m[0],value:normalize(m[0]),index:m.index
}));
const trailingLetter=(said,target)=>said.startsWith(target) && said.length===target.length+1;
const structural=word=>grammarWord(word) || /^(no|nunca|jamás|nadie|nada|tampoco|yo|tú|él|ella|usted|ustedes|nosotros|ellos|ellas|me|te|le|se|nos)$/.test(word);

// Require the rest of the expression to match in order. Leave ambiguous
// readings and conjugated forms to the existing sentence and verb drills.
function isolatedMeaning({expected,text,comparison}) {
  if(!comparison?.expectedWord || !['mismatch','missing'].includes(comparison.kind))return;
  const model=tokens(expected), actual=tokens(text);
  const target=normalize(comparison.expectedWord);
  if(model.length<2 || !actual.length || model.filter(t=>t.value===target).length!==1)return;
  if(!model.some(t=>t.value!==target && !structural(t.value)))return;
  const i=model.findIndex(t=>t.value===target);
  const missing=comparison.kind==='missing';
  const said=actual[i]?.value;
  // A stray final letter can be a typo even when grading conservatively
  // counts it as a mismatch. Do not create a second vocabulary exercise.
  if(!missing && (!said || structural(said) ||
    trailingLetter(said,target)))return;
  if(structural(target) || !/^\p{L}+$/u.test(target))return;
  if(missing)actual.splice(i,0,{value:target});
  if(actual.length!==model.length || model.some(({value},j)=>j!==i && actual[j].value!==value))return;
  const {word,index}=model[i];
  // « y cuarto » is one clock ending. Asking for « cuarto » in isolation
  // would lose the context that distinguishes a quarter hour from a room.
  if(timeSpans(expected).get(index)?.card.es.includes(' '))return;
  const {lines,hint}=readingGloss({word,before:expected.slice(0,index),after:expected.slice(index+word.length)});
  if(hint?.pos==='Verbe' || lines.length!==1 || /[·,;/]|\bou\b/iu.test(lines[0]))return;
  return lines[0];
}

export function trackPart(st,task,result,{assisted=false,self=false,repairs}={}) {
  if(!Array.isArray(st?.repairs) || assisted || self || result.amber || result.issue?.kind==='order')return;
  const {type,card,row}=task;
  if(type!=='recall' && type!=='full' && !(type==='gap' && (task.produced || row?.options?.length===1)))return;
  const {expected,text,comparison,parts}=result;
  // A previous queued blank must not accrue another miss for a hinted
  // component, even if the surrounding phrase was produced unaided.
  const change=parts?.changes[0];
  if(result.componentHelped || [card,change?.card,change?.affected]
    .some(c=>c && task.helped?.has(keyFor(c.source || c))))return;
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
  const french=result.example?.fr || (type==='full' ? row?.fr : result.scope==='other' ? card?.translation : card?.fr);
  // An uncertain reading must never create a translation quiz. A known
  // clock / grammar position can still be practised in a different line.
  const position=comparison?.expectedRange?.[0];
  const contextual=!meaning && (result.localized || parts?.changes[0]?.localized) &&
    ['mismatch','missing'].includes(comparison?.kind) && result.review!=='slip' &&
    (comparison.grammar || timeSpans(expected).has(position));
  if(!meaning && !contextual)return;
  if(!french)return;
  const matches=new Set();
  if(contextual && !change?.localized && !st.repairs.some(r=>repairModel(r)===expected && r.target===comparison.expectedWord))return;
  queueRepair(st,expected,comparison,french,matches);
  const [repair]=matches;
  if(!repair || repair.fr!==french.trim())return;
  repair.misses=Math.min(4,(repair.misses || 0)+1);
  if(repair.misses<reviewPolicy(st.settings).misses)return;
  repairs?.add(repair);
  const [prompt]=repairCards(st,[repair]);
  const varied=prompt && prompt.cue!==repair.cue ? prompt : undefined;
  if(!meaning && !varied)return;
  result.partPractice={repair,meaning,varied};
  return result.partPractice;
}

export function showPartPractice(parent,st,result,persist) {
  if(!result.partPractice)return false;
  const {repair,meaning,varied}=result.partPractice;
  const form=document.createElement('form');
  form.className='part-practice';
  form.setAttribute('aria-label','Réessayer le mot');
  const label=document.createElement('label');
  if(varied){
    label.textContent=varied.translation;
    const example=document.createElement('strong');
    example.lang='es';
    example.textContent=varied.cue;
    label.append(example);
  }else label.textContent='Un seul mot · '+meaning;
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
    message.textContent=(correct?'¡Muy bien! · ':'À réessayer · ')+(varied?.example || repair.target+' · '+meaning);
    if(correct){
      delete repair.misses;
      // Just shown in feedback. Rotate the example but leave independent
      // retrieval pending in Erreurs.
      if(varied)recordRepair(st,varied,false);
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
export function gradeComponent(st,card,result,helped,repairs){
  const {expected,text,comparison}=result;
  if(!card || expected!==card.es || !text || result.right || result.uncertain || result.amber ||
     result.review==='ignore' || result.issue?.kind==='order' ||
     !['mismatch','missing','article','typo'].includes(comparison?.kind))return;
  const [from,to]=comparison.expectedRange || [];
  const model=tokens(expected),actual=tokens(text);
  if(model.length<2 || !actual.length)return;
  const i=model.findIndex(t=>t.word===comparison.expectedWord && t.index<=from && t.index+t.word.length>=to);
  if(i>=0 && contractionIndex(actual,model)===i)actual.splice(i,2,{value:actual[i].value+' el'});
  if(i>=0 && model.length===actual.length+1)actual.splice(i,0,{value:''});
  const isolated=i>=0 && model.filter(t=>t.value===model[i].value).length===1 &&
    model.length===actual.length && model.every((t,j)=>j===i || t.value===actual[j].value);
  const focus=card.source?.es===expected?card.source:card;
  const change=componentChange(focus,text,isolated?i:undefined);
  if(!change)return;
  result.localized=true;
  const {component,affected,intact}=change;
  if(helped?.has(keyFor(focus)) || affected && helped?.has(keyFor(affected)))result.componentHelped=true;
  else{
    const slip=result.review==='slip' || comparison.kind==='typo' && result.review!=='error';
    if(component)recordWord(st,component,slip?'corrected':'miss');
    if(isolated && !slip && (grammarWord(actual[i].value) || !trailingLetter(actual[i].value,model[i].value)))
      queueRepair(st,expected,comparison,card.fr,repairs);
  }
  // Without a recipe, use only senses independently recognized in both
  // lines. Never infer new words by splitting the model around the error.
  if(!affected)observeSentence(st,expected,{kind:'context',exclude:card,matched:text,helped});
  const credited=new Set(helped);
  if(affected)credited.add(keyFor(affected));
  for(const part of intact){
    const id=keyFor(part);
    if(credited.has(id))continue;
    recordContext(st,part);
    credited.add(id);
  }
  return component || true;
}
