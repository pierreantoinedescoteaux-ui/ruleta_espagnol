import { sentenceTarget } from './free-engine.js';
import { compareAnswer } from './correction.js';
import { recordWord } from './review.js';
import { queueRepair } from './repairs.js';
import { grade, itemKey, rollDay } from './store.js';

export function assessTurn({type,row,card},text) {
  const expected=type==='full' ? sentenceTarget(row,text) : row?.answer ?? card.es;
  const comparison=compareAnswer(text,expected);
  // A different formulation may be perfectly natural. Compare with a
  // translated model before recording a miss. Only submitted text gets here.
  const uncertain=type==='full' && !!text && comparison.kind==='mismatch' && !comparison.expectedWord;
  return {text,expected,comparison,uncertain,right:comparison.exact};
}

// A successful choice, a recalled word and a whole sentence are different
// observations. Do not infer a vocabulary miss from a partner line.
export function applyTurn(st,task,result,{assisted=false,self=false}={}) {
  const {type,card,row}=task;
  const {text,expected,comparison,right}=result;
  if(self){task.skipForm=true;return 'self'}
  const outcome=!right?'miss':assisted?'help':'right';
  if(type==='recall'){
    if(!right || !assisted)recordWord(st,card,right?'recalled':'help');
    else recordWord(st,card,'guided');
  } else if(type==='words' || (type==='gap' && !row.inf)){
    recordWord(st,card,right?(assisted?'guided':'seen'):'miss');
  }
  if(!right && text && (type==='full' || type==='recall')) queueRepair(st,expected,comparison);
  if(type==='full' && row.inf){
    // Only a verified independent production can promote the verb. A
    // spelling mistake elsewhere in the sentence is handled as a repair.
    if(outcome==='right'){
      rollDay(st);
      grade(st,itemKey(row.inf,row.tense,row.person),3);
    } else if(!right) {
      const start=expected.toLowerCase().indexOf(row.answer.toLowerCase());
      const [a,b]=comparison.expectedRange;
      task.skipForm=!comparison.expectedWord || start<0 || a<start || b>start+row.answer.length;
    }
  }
  return outcome;
}
