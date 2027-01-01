import { grammarAttempt } from './grammar-evidence.js';
import { recordSwap, swapNote, verbSwap } from './verb-attribution.js';
import { rememberChoice } from './similar.js';
import { keyFor } from './stars.js';
import { generalShoes, shoesNote, sentenceAlternatives } from './accepted-answers.js';
import { conjugate } from './conjugate.js';
import { resolveVerb } from './verb-roster.js';
import { TENSES } from './verbs.js';
import { wordCue, slot } from './word-cue.js';
import { answerParts, applyParts, habitModel, observeMatches } from './answer-parts.js';
import { measureComponents } from './measures.js';
import { observeSentence } from './sentence-memory.js';
import { sentenceIssue, verbIssue } from './coach.js';
import { sentenceTarget } from './free-engine.js';
import { sentenceVariant, creditVariant, compareAnswer, acceptedAccent, recallResult } from './correction.js';
import { checkWord, recordWord } from './review.js';
import { gradeComponent, trackPart } from './part-practice.js';
import { grammarMiss } from './repair-practice.js';
import { queueRepair } from './repairs.js';
import { grade, itemKey, countPractice, today } from './store.js';

const words = text => Array.from(text.matchAll(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*/gu));
const lower = text => text.normalize('NFC').toLowerCase();
const phrase = text=>' '+words(lower(text)).map(m=>m[0]).join(' ')+' ';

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
  const person=/^(yo|tú|él|ella|usted|nosotros|nosotras|ustedes|ellos|ellas|me|te|se|nos)$/;
  if (negation.test(wanted) || negation.test(actual) || person.test(wanted) || person.test(actual)) return unknown;
  // For a verb prompt only, an isolated noun following a determiner can be
  // corrected without rejecting the requested, correctly produced form.
  // Do not turn a changed subject, number or preposition into a word miss.
  const determiner=/^(el|la|los|las|un|una|unos|unas|al|del|mi|tu|su|mis|tus|sus|otr[oa]s?)$/;
  const noun=token.index>=end && determiner.test(lower(model[index-1]?.[0] || '')) &&
    !determiner.test(actual) && !/^(de|a|en|por|para|con|o|y|que)$/.test(actual) &&
    (!actual || /^\p{L}+$/u.test(actual)) && /^\p{L}+$/u.test(wanted);
  const article=/^(el|la|los|las|un|una|unos|unas)$/;
  const agreement=token.index>=end && article.test(wanted) && article.test(actual);
  if(row.inf && comparison.kind!=='accent' && (noun || agreement))return {scope:'other',supportingNoun:true};
  // An unlisted substitution may be a synonym. Let the learner compare it
  // before applying a repair. Accents, typos and omissions remain specific.
  if (comparison.kind==='mismatch') return unknown;
  return {scope:primary?'primary':'other'};
}

// A variant belongs to the reviewed sense and construction, never to
// every occurrence of a spelling. Preserve the learner's actual noun.
function footwear(row,text){
  if(!generalShoes(row.es,row.fr) || !/^Llevo los tenis \p{L}+[.!]?$/iu.test(row.es))return;
  const match=phrase(text).trim().match(/^(yo )?llevo (los zapatos|zapatos) \p{L}+$/u);
  if(match)return (match[1]?'Yo ':'')+row.es.replace('los tenis',match[2]);
}

export function unknownAnswer(result){
  // Grade only the proposed differences. A correctly produced target stays
  // correct even if the learner explicitly declines the rest of the line.
  const plan=result.parts;
  // A broad admission cannot turn shifted tokens into independent errors.
  // Keep a single target miss possible when no aligned plan exists.
  if(plan && !plan.clear && !plan.aligned)delete result.parts;
  else for(const p of plan?.changes || [])if(!p.accent && p.review!=='meaning')p.review='error';
  return Object.assign(result,{unknown:true});
}

export function assessTurn({type,row,card,produced,context},text,st) {
  if(type==='recall'){
    // Saying the exact displayed sentence also fills its lexical gap.
    if(context?.gap && phrase(context.example)===phrase(text))return recallResult(card.es,card);
    const recall=recallResult(text,card);
    // A learner can answer a word prompt with its complete example. Retain
    // the existing stricter policy for cloze pronouns and prepositions.
    if(recall.right || !card.example || wordCue(card).full)return recall;
    // A single omission in a longer example can be exactly as long as
    // the requested phrase. Require the remaining context to match.
    const compact=words(text).length<=words(card.es).length;
    if(compact && (words(card.example).length!==words(text).length+1 ||
        compareAnswer(text,card.example).kind!=='missing'))return recall;
    const focus=slot(card,0);
    // Verbs can surface as a verified inflection in their own example.
    // Only the full, aligned example can exercise that extra form.
    if(!focus || (focus.pos!=='Verbe' && phrase(focus.answer)!==phrase(card.es)))return recall;
    row={...focus,es:card.example,fr:card.translation};
    const answer=assessTurn({type:'full',row,card},text,st);
    if(answer.parts?.aligned && answer.parts.target?.localized)return {...answer,example:row};
    if(compact)return recall;
    if(answer.comparison.exact || answer.parts?.clear || (answer.parts?.aligned && answer.parts.target?.kind==='exact'))return {...answer,example:row};
    if(!phrase(text).includes(phrase(card.es)))return recall;
    return {...answer,example:row,uncertain:true,scope:'unknown'};
  }
  if(type==='gap' && card && row.answer===card.es && (produced || row.options?.length===1)){
    const answer=recallResult(text,card);
    if(answer.equivalent)return answer;
  }
  const shoes=type==='full' && footwear(row,text);
  const expected=type==='full' ? shoes || habitModel(row,text) || sentenceTarget(row,text) : row?.answer ?? card.es;
  const comparison=compareAnswer(text,expected);
  const detail=type==='full' && text && !comparison.exact
    ? attribution(row,text,expected,comparison) : {};
  if(row?.measure && text && !comparison.exact){
    const span=type==='full' && lower(text).startsWith(lower(row.before)) && lower(text).endsWith(lower(row.after))
      ? text.slice(row.before.length,text.length-row.after.length) : type==='gap' ? text : '';
    const submitted=measureComponents(phrase(span).trim());
    if(submitted)Object.assign(detail,{submitted,scope:'primary',uncertain:false});
  }
  const production=type==='full' || (type==='gap' && (produced || row.options?.length===1));
  const accent=comparison.kind==='accent' && acceptedAccent(text,expected);
  const amber=!!(production && (accent || detail.supportError || detail.supportingNoun));
  if(amber && accent)return {text,expected,comparison,right:true,amber,uncertain:false,scope:detail.scope==='other'?'other':'primary'};
  const result={text,expected,comparison,right:comparison.exact || amber,amber,uncertain:false,...detail};
  if(type==='gap' && row?.inf && text && !result.right){
    const swap=verbSwap(st,row,text);
    if(swap)Object.assign(result,{swap,note:swapNote(swap)});
  }
  if(shoes)result.note=shoesNote;
  else if(type==='full' && comparison.exact && expected!==row.es && sentenceAlternatives(row.es,row.fr).includes(expected)){
    result.note=generalShoes(row.es,row.fr)?shoesNote:'Aussi possible · '+row.es;
  }
  if(type==='full' && !comparison.exact && text){
    const issue=sentenceIssue({es:expected,fr:row.fr,forms:row.inf?[row]:[],
      cards:detail.support?.card?[detail.support.card]:card?[card]:[]},text);
    if(issue)result.issue=issue;
    if(issue?.kind!=='order' && !row.measure){
      const parts=answerParts(row,text,card,expected,st);
      if(parts?.clear && parts.target && parts.changes.length &&
        (parts.changes.length>1 || parts.changes.some(p=>p.form || p.kind==='slip' || p.card || p.localized))){
        result.parts=parts;
        result.uncertain=false;
        const focus=parts.target.kind;
        result.scope=focus==='exact'?'other':'primary';
        result.right=result.amber=focus==='exact' || focus==='agreement' ||
          (focus==='slip' && acceptedAccent(parts.target.actual,parts.target.surface));
        const swap=parts.changes.find(p=>p.swap)?.swap;
        if(swap && result.amber)result.note=swapNote(swap);
        const verb=parts.changes.find(p=>p.form && !p.swap && p.kind==='error');
        if(verb){
          result.issue=verbIssue(verb.form,verb.surface);
          if(verb.meaning)result.issue.reference=true;
          // A conjugation error can spare the focus word while requiring
          // correction of the sentence. Keep imperfect speech editable.
          if(!row.inf)result.right=result.amber=false;
        }
      } else if(parts && !amber && (result.uncertain || parts.aligned && (parts.target?.kind==='exact' || parts.target?.localized))){
        result.parts=parts;
        result.uncertain=true;
      }
    }
  }
  return result;
}

// Only the actual, accepted utterance can prove a dialogue's verb cue.
// Short alternatives, looking at the answers or echoing the partner do not.
export function creditDialogueForm(st,grammar,text,assisted=false){
  if(!grammar || !text || assisted)return false;
  const {inf,tense,person}=grammar;
  const verb=resolveVerb(inf);
  if(!verb || !Object.hasOwn(TENSES,tense) || !Number.isInteger(person))return false;
  const form=conjugate(verb,tense)[person];
  if(!form || !(' '+words(lower(text)).map(m=>m[0]).join(' ')+' ').includes(' '+form+' '))return false;
  const key=itemKey(inf,tense,person);
  if(st.items[key]?.recallDays?.includes(today()))return false;
  grade(st,key,3,{count:false});
  return true;
}

// A successful choice, a recalled word and a whole sentence are different
// observations. Do not infer a vocabulary miss from a partner line.
export function applyTurn(st,task,result,{assisted=false,self=false,repairs}={}) {
  const {type,card}=task;
  const row=result.example || task.row;
  const helped=task.helped;
  if(task.retry && (type==='full' || result.example || result.equivalent))assisted=true;
  const independent=!assisted && !task.retry;
  if(task.targetHelp || card && helped?.has(keyFor(card.source || card)))assisted=true;
  if(result.review==='ignore')self=true;
  if(result.review==='error' && result.uncertain)unknownAnswer(result);
  const context={kind:'context',exclude:card,helped,support:row?.support};
  const confirmedTarget=result.parts?.aligned && result.parts.target?.kind==='exact' && result.parts.changes[0]?.form;
  const sentenceRecall=()=>recordWord(st,card,assisted?'guided':'recalled',Date.now(),true);
  const {text,expected,comparison,right,scope,support,supportError}=result;
  if(text?.trim())countPractice(st);
  if(!assisted && !self)grammarAttempt(st,task,result);
  if(independent && !self && (type==='full' || result.example) && row?.es!==expected)
    context.helped=sentenceVariant(st,row,expected,card,helped);
  const producedSlot=type==='recall' || type==='gap' && (task.produced || row?.options?.length===1);
  if(!self && !assisted && producedSlot && !row?.measure && !result.example){
    grammarMiss(st,task,result,repairs);
    if(gradeComponent(st,card,result,helped,repairs)){
      trackPart(st,task,result,{assisted,self,repairs});
      task.localized=true;
      task.targetOutcome='self';
      return result.review==='slip' || (comparison.kind==='typo' && result.review!=='error')?'self':'miss';
    }
  }
  if(result.review==='slip'){
    task.skipForm=true;
    task.targetOutcome='self';
    if(card && !row?.inf && !assisted && scope!=='other')recordWord(st,card,'corrected');
    if(type==='full')queueRepair(st,expected,comparison,row.fr,repairs);
    return 'self';
  }
  if(!right && !self && !assisted && !result.uncertain && scope!=='other' && !row?.inf && !result.example &&
      ['words','recall','gap'].includes(type))rememberChoice(st,card,text);
  if(result.swap){
    task.skipForm=true;
    task.targetOutcome='self';
    if(!self)recordSwap(st,result.swap,{assisted,helped});
    return self?'self':'miss';
  }
  trackPart(st,task,result,{assisted,self,repairs});
  const model=result.parts?.es || row?.es || (card && wordCue(card).full) || card?.es || '';
  if(model.includes(' '))observeSentence(st,model,{exclude:card,support:row?.support});
  if(result.equivalent){
    task.targetOutcome='self';
    if(!self)creditVariant(st,card,expected,assisted,helped);
    return self?'self':assisted?'help':'right';
  }
  if(row?.measure){
    // A varied distance is tested as two independent meanings. Never apply
    // the result to the original fixed phrase in the source frame.
    task.targetOutcome='self';
    if(self || result.uncertain)return 'self';
    const answer=phrase(text);
    const parts=words(row.answer);
    const produced=type==='full' || task.produced || row.options?.length===1;
    for(const [i,component] of row.measure.entries()){
      const found=result.submitted ? result.submitted[i]===component : answer.includes(phrase(parts[i][0]));
      if(found)recordWord(st,component,assisted?'guided':produced?'recalled':'seen');
      else if(scope==='primary' || type==='gap')recordWord(st,component,result.amber?'corrected':'miss');
    }
    return right?assisted?'help':'right':'miss';
  }
  if(result.parts?.target && !self && (!result.uncertain || confirmedTarget || result.unknown || result.parts.reviewed)){
    if(independent && !task.context?.gap)observeMatches(st,result.parts,text,context);
    const target=result.parts.target || {};
    applyParts(st,result.parts,{repairs,assisted,helped});
    const success=assisted?'help':'right';
    const meaningMiss=target.lexical && (target.review==='meaning' ||
      target.review==='error' && target.swap?.kind==='word');
    const miss=target.lexical ? meaningMiss : target.review==='error' && !target.localized && !target.component && !target.swap;
    if(target.localized)task.localized=result.localized=true;
    task.targetOutcome=target.kind==='exact'?success:miss?'miss':'self';
    if(target.kind==='exact' && !row.inf && card)sentenceRecall();
    if(row.inf)task.skipForm=task.targetOutcome==='self';
    const failed=result.unknown || result.uncertain && !result.parts.reviewed ||
      result.parts.changes.some(p=>p.review==='error' || p.review==='meaning');
    return right?success:failed?'miss':'self';
  }
  if(result.unknown && !self){
    // No safe alignment. Save one failed turn without guessing a form,
    // except when the whole target really is absent.
    if(card && !row?.inf && !phrase(text).includes(phrase(row?.answer || card.es))){
      recordWord(st,card,'miss');
      task.targetOutcome='miss';
    }else task.targetOutcome='self';
    task.skipForm=true;
    return 'miss';
  }
  if(producedSlot && independent && !self && right && !result.amber && text &&
      (task.context?.gap || type==='gap') && text.includes(' ') && !row?.inf)
    observeSentence(st,text,context);
  else if(type==='recall' && !task.context?.gap && independent && !self && text && model!==expected && checkWord(text,{es:model})==='exact')
    observeSentence(st,text,context);
  else if((type==='full' || type==='recall' && !task.context?.gap) && independent && !self && text && expected?.includes(' ')){
    // The answer, never the whole displayed example, supplies credit.
    // Exclude the unmatched span entirely, even when it is just one letter.
    const [a,b]=comparison.expectedRange || [];
    const matched=comparison.exact ? text : comparison.expectedWord && b>a
      ? expected.slice(0,a).replace(/\p{L}+$/u,'')+'. '+expected.slice(b).replace(/^\p{L}+/u,'') : '';
    if(matched)observeSentence(st,matched,context);
  }
  if(self || result.issue?.kind==='order' || result.uncertain){
    if(!self && result.repairOnly)queueRepair(st,expected,comparison,row.fr,repairs);
    else if(!self && result.uncertain && result.parts)applyParts(st,result.parts,{repairs,assisted,helped});
    task.skipForm=true;
    task.targetOutcome='self';
    return !self && result.uncertain && result.issue?.kind!=='order'?'miss':'self';
  }
  const success=assisted?'help':'right';
  const outcome=right?success:'miss';
  if(type==='recall' && !result.example && scope==='other'){
    queueRepair(st,expected,comparison,card.translation,repairs);
    task.targetOutcome='self';
    return 'miss';
  }
  if(type==='recall' && comparison.kind==='typo' && result.review!=='error'){
    recordWord(st,card,'corrected');
    task.targetOutcome='self';
    return 'self';
  }
  // Keep a passing spelling correction distinct from independent recall.
  // An exact target with an error *elsewhere* still earns its own credit.
  if(result.amber && scope!=='other'){
    task.skipForm=true;
    task.targetOutcome='self';
    if(card && !row?.inf)recordWord(st,card,'corrected');
    if(type==='full')queueRepair(st,expected,comparison,row.fr,repairs);
    return outcome;
  }
  if(type==='recall' && result.example && right && !phrase(text).includes(phrase(row.answer))){
    // A valid alternative in a full reply satisfies the prompt. The
    // original word wasn't produced, so don't schedule its next recall.
    task.targetOutcome='self';
    return outcome;
  }
  if(type==='recall'){
    recordWord(st,card,right ? (assisted?'guided':'recalled') :
      text?.trim() && !assisted ? 'miss' : 'help',Date.now(),!!task.context || !!result.example || !!(wordCue(card).full && phrase(text)===phrase(model)));
  } else if(type==='words' || (type==='gap' && !row.inf)){
    recordWord(st,card,right?(assisted?'guided':'seen'):'miss');
  }
  // Accept a reviewed paraphrase for the sentence. Credit a specific word
  // or form only if it occurred as a complete span in the learner's answer.
  if(type==='full' && right && expected!==row.es){
    if(!phrase(text).includes(phrase(row.answer))){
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
  if(!comparison.exact && !wrongForm && text && type==='full')queueRepair(st,expected,comparison,row.fr,repairs);
  if(type==='full'){
    task.targetOutcome=scope==='other' ? success : scope==='unknown' ? 'self' : outcome;
    if (supportError) recordWord(st,support.card,supportError==='agreement'?'seen':'miss');
    if (!row.inf) {
      if (task.targetOutcome!=='self') recordWord(st,card,
        task.targetOutcome==='miss'?'miss':assisted?'guided':'recalled',Date.now(),true);
    } else if(!right) {
      task.skipForm=scope!=='primary';
    }
  }
  return outcome;
}
