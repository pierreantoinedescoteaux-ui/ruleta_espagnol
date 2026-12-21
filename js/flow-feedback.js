import { sentenceIssue } from './coach.js';
import { sentenceTarget } from './free-engine.js';
import { compareAnswer, supportingError } from './correction.js';
import { recallText, checkWord, recordWord } from './review.js';
import { queueRepair } from './repairs.js';
import { grade, itemKey, countPractice } from './store.js';

const words = text => Array.from(text.matchAll(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*/gu));
const lower = text => text.normalize('NFC').toLowerCase();

// Corrections can point to a single letter. Recover its entire token and
// locate it relative to the authored slot, even after dropping a subject.
function attribution(row,text,expected,comparison) {
  const unknown={scope:'unknown',uncertain:comparison.kind==='mismatch'};
  const tail=row.answer+row.after;
  if (!lower(expected).endsWith(lower(tail))) return unknown;
  const start=expected.length-tail.length, end=start+row.answer.length;
  const knownChoice=row.options?.some(option=>option!==row.answer &&
    checkWord(text,{es:expected.slice(0,start)+option+row.after})==='exact');
  if (knownChoice) return {scope:'primary',formContrast:true};

  // Require a whole reviewed substitution in context. A body-part contrast
  // can change both article and noun, e.g. « la rodilla » to « el pie ».
  for (const support of row.support || []) {
    const parts=lower(expected).split(lower(support.surface));
    if (parts.length!==2) continue;
    const offset=parts[0].length;
    if (offset<end && offset+support.surface.length>start) continue;
    const matches=surface=>checkWord(text,{es:parts.join(surface)})==='exact';
    if (support.forms?.some(matches)) return {scope:'other',support,supportError:'agreement'};
    if (support.contrasts?.some(matches)) return {scope:'other',support,supportError:'word'};
    if (comparison.kind==='missing' && matches('')) return {scope:'other',support,supportError:'word'};
  }
  if (!comparison.expectedWord) return unknown;

  const model=words(expected);
  const [a,b]=comparison.expectedRange;
  const index=model.findIndex(m=>m[0]===comparison.expectedWord && m.index<=a && m.index+m[0].length>=b);
  if (index<0) return unknown;
  const token=model[index];
  const wanted=lower(token[0]);
  const actual=comparison.kind==='missing' ? '' : lower(words(text)[index]?.[0] || '');
  const primary=token.index>=start && token.index<end;
  if (primary && row.inf) return {scope:'primary'};

  // An omitted negation can reverse the entire plan. Keep the correction,
  // but it cannot prove the target was used with the requested meaning.
  const negation=/^(no|nunca|jamás|tampoco|sin|nada|nadie)$/u;
  if (negation.test(wanted) || negation.test(actual)) return unknown;
  // An unlisted substitution may be a synonym. Let the learner compare it
  // before applying a repair. Accents, typos and omissions remain specific.
  if (comparison.kind==='mismatch') return unknown;
  return {scope:primary?'primary':'other'};
}

export function assessTurn({type,row,card},text) {
  const other=type==='recall' && supportingError(text,card);
  if(other)return {text,...other,right:false,uncertain:false};
  const expected=type==='full' ? sentenceTarget(row,text) : row?.answer ?? card.es;
  const comparison=compareAnswer(type==='recall' ? recallText(text,card) : text,expected);
  const detail=type==='full' && text && !comparison.exact
    ? attribution(row,text,expected,comparison) : {};
  const result={text,expected,comparison,right:comparison.exact,uncertain:false,...detail};
  if(type==='full' && !result.right && text){
    const issue=sentenceIssue({es:expected,fr:row.fr,forms:row.inf?[row]:[],
      cards:detail.support?.card?[detail.support.card]:card?[card]:[]},text);
    if(issue)result.issue=issue;
  }
  return result;
}

// A successful choice, a recalled word and a whole sentence are different
// observations. Do not infer a vocabulary miss from a partner line.
export function applyTurn(st,task,result,{assisted=false,self=false,repairs}={}) {
  const {type,card,row}=task;
  const {text,expected,comparison,right,scope,support,supportError}=result;
  if(text?.trim())countPractice(st);
  if(self || result.issue?.kind==='order'){
    task.skipForm=true;
    task.targetOutcome='self';
    return 'self';
  }
  const success=assisted?'help':'right';
  const outcome=right?success:'miss';
  if(type==='recall' && scope==='other'){
    queueRepair(st,expected,comparison,card.translation,repairs);
    task.targetOutcome='self';
    return 'miss';
  }
  if(type==='recall'){
    if(!right || !assisted)recordWord(st,card,right?'recalled':'help');
    else recordWord(st,card,'guided');
  } else if(type==='words' || (type==='gap' && !row.inf)){
    recordWord(st,card,right?(assisted?'guided':'seen'):'miss');
  }
  // Accept a reviewed paraphrase for the sentence. Credit a specific word
  // or form only if it occurred as a complete span in the learner's answer.
  if(type==='full' && right && expected!==row.es){
    const tokens=s=>' '+words(lower(s)).map(m=>m[0]).join(' ')+' ';
    if(!tokens(text).includes(tokens(row.answer))){
      task.targetOutcome='self';
      task.skipForm=true;
      return outcome;
    }
  }
  let wrongForm=false;
  // Only a produced form advances the verb schedule. Correct choices and
  // lookups do not. A miss elsewhere in a sentence cannot penalize the verb.
  if(row?.inf){
    const produced=type==='full' || task.produced || row.options?.length===1;
    const contrast=result.formContrast || result.issue?.kind==='verb' || (type==='gap' && row.options?.some(option=>
      option!==row.answer && checkWord(text,{es:option})==='exact'));
    wrongForm=!right && (!text || contrast ||
      ((type==='gap' || scope==='primary') && comparison.status!=='close'));
    if((produced && outcome==='right') || wrongForm){
      grade(st,itemKey(row.inf,row.tense,row.person),right?3:0,{count:false});
    }
  }
  // Word recall already schedules its original bilingual card. Only a
  // sentence can yield a second, focused prompt. Keep its original meaning.
  if(!right && !wrongForm && text && type==='full')queueRepair(st,expected,comparison,row.fr,repairs);
  if(type==='full'){
    task.targetOutcome=scope==='other' ? success : scope==='unknown' ? 'self' : outcome;
    if (supportError) recordWord(st,support.card,supportError==='agreement'?'seen':'miss');
    if (!row.inf) {
      if (task.targetOutcome!=='self') recordWord(st,card,
        task.targetOutcome==='miss'?'miss':assisted?'guided':'recalled');
    } else if(!right) {
      task.skipForm=scope!=='primary';
    }
  }
  return outcome;
}
