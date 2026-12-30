// Keep ordinary practice and explicit grammar on the same decision IDs.
// This bridge receives committed attempts only. It never schedules another
// word, changes the result of an exercise, or stores learner input.
import { observeGrammar, grammarPriority, hasGrammarFocus } from './grammar-memory.js';
import { wordCue } from './word-cue.js';

const tokens=text=>text.normalize('NFC').toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];

// Even if the learner dictates the full sentence, the words already on
// screen cannot prove independent recall. Limit assessment to the hole.
export function grammarGap(st,model,gap,text){
  if(!model || !gap || !text?.trim())return;
  const [left,right,...extra]=gap.split('___');
  if(extra.length || right===undefined || !model.startsWith(left) || !model.endsWith(right))return;
  const start=left.length,end=model.length-right.length;
  if(start>=end)return;
  const words=tokens(text),prefix=tokens(left),suffix=tokens(right);
  const full=words.length>prefix.length+suffix.length &&
    prefix.every((w,i)=>words[i]===w) && suffix.every((w,i)=>words[words.length-suffix.length+i]===w);
  const actual=full ? text : left+text.trim()+right;
  observeGrammar(st,model,actual,{start,end});
}

export function grammarCorrection(st,plan,text){
  if(!plan?.aligned && !plan?.clear)return;
  // The learner may override a single correction, e.g. an accepted
  // paraphrase or a typo. A changed intention has no safe grammar grade.
  if(plan.changes.some(p=>!p.accent && p.review!=='error' && p.review!=='meaning'))return;
  observeGrammar(st,plan.es,text);
}

export function grammarAttempt(st,task,result){
  const {card,type,row,context}=task;
  const {text,expected,comparison,parts,review}=result;
  if(!text?.trim() || task.retry || task.grammarRetry || task.targetHelp || task.helped?.size ||
      card?.id?.startsWith('mine-') || card?.source?.id?.startsWith('mine-') ||
      result.issue?.kind==='order' || result.swap || review==='ignore' || review==='slip')return;
  if(type==='gap' || task.visibleGap){
    if(!task.produced && row.options?.length!==1)return;
    const gap=row.cue || row.before+'___'+row.after;
    return grammarGap(st,row.es,gap,text);
  }
  if(type==='recall' && (context?.infinitive || !card))return;
  if(type==='recall' && comparison?.kind==='article' && comparison.inputRange?.[0]===comparison.inputRange?.[1])return;
  if(type==='recall' && context?.gap)return grammarGap(st,context.example,context.gap,text);
  if(type==='recall' && !result.example){
    if(result.uncertain)return;
    const cue=wordCue(card);
    if(cue.gap)return grammarGap(st,cue.full,cue.gap,text);
    // A bare noun remains acceptable in vocabulary recall. Only an
    // explicit article or a produced expression can supply evidence.
    if(!expected?.includes(' ') || tokens(text).length<2)return;
    return observeGrammar(st,expected,text);
  }
  if(type!=='full' && !result.example)return;
  if(parts)return grammarCorrection(st,parts,text);
  if(result.uncertain || result.unknown || !expected)return;
  if(comparison?.exact || comparison?.expectedWord || comparison?.kind==='accent')
    observeGrammar(st,expected,text);
}

// Add a bounded preference after existing eligibility, difficulty, recent
// wording and vocabulary gates. A common weakness across all draws should
// not dilute an existing preference for a different supporting meaning.
export function grammarWeights(st,weights,groups){
  if(!hasGrammarFocus(st))return weights;
  const priorities=groups.map(group=>Math.max(0,...group.map(line=>grammarPriority(st,line.es))));
  const floor=Math.min(...priorities);
  return weights.map((weight,i)=>weight+priorities[i]-floor);
}
