import { sentenceTarget } from './free-engine.js';
import { compareAnswer } from './correction.js';
import { checkWord, recordWord } from './review.js';
import { queueRepair } from './repairs.js';
import { grade, itemKey, rollDay } from './store.js';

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
  if (knownChoice) return {scope:'primary'};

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
  const expected=type==='full' ? sentenceTarget(row,text) : row?.answer ?? card.es;
  const comparison=compareAnswer(text,expected);
  const detail=type==='full' && text && !comparison.exact
    ? attribution(row,text,expected,comparison) : {};
  return {text,expected,comparison,right:comparison.exact,uncertain:false,...detail};
}

// A successful choice, a recalled word and a whole sentence are different
// observations. Do not infer a vocabulary miss from a partner line.
export function applyTurn(st,task,result,{assisted=false,self=false}={}) {
  const {type,card,row}=task;
  const {text,expected,comparison,right,scope,support,supportError}=result;
  if(self){
    task.skipForm=true;
    task.targetOutcome='self';
    return 'self';
  }
  const success=assisted?'help':'right';
  const outcome=right?success:'miss';
  if(type==='recall'){
    if(!right || !assisted)recordWord(st,card,right?'recalled':'help');
    else recordWord(st,card,'guided');
  } else if(type==='words' || (type==='gap' && !row.inf)){
    recordWord(st,card,right?(assisted?'guided':'seen'):'miss');
  }
  if(!right && text && (type==='full' || type==='recall')) queueRepair(st,expected,comparison);
  // A wrong inflection enters conjugation review. Keep spelling slips in
  // the isolated repair queue, and never blame the verb for unrelated words.
  if(row?.inf && !right && (type==='gap' || !text || (scope==='primary' && comparison.status!=='close'))){
    rollDay(st);
    grade(st,itemKey(row.inf,row.tense,row.person),0);
  }
  if(type==='full'){
    task.targetOutcome=scope==='other' ? success : scope==='unknown' ? 'self' : outcome;
    if (supportError) recordWord(st,support.card,supportError==='agreement'?'seen':'miss');
    if (!row.inf) {
      if (task.targetOutcome!=='self') recordWord(st,card,
        task.targetOutcome==='miss'?'miss':assisted?'guided':'recalled');
    } else if(outcome==='right'){
      rollDay(st);
      grade(st,itemKey(row.inf,row.tense,row.person),3);
    } else if(!right) {
      task.skipForm=scope!=='primary';
    }
  }
  return outcome;
}
