import { observeSentence } from './sentence-memory.js';
import { grammarAttempt } from './grammar-evidence.js';
import { grammarMiss } from './repair-practice.js';
import { gradeComponent } from './part-practice.js';
import { rememberChoice } from './similar.js';
import { creditVariant, recallResult } from './correction.js';
import { queueRepair } from './repairs.js';
import { roundLength } from './rounds.js';
import { countPractice } from './store.js';
// A check samples senses across the selected list. Its queue and recap are
// local to this visit. Only submitted answers enter shared review history.
import { shuffle } from './flow.js';
import { keyFor } from './stars.js';
import { metadata } from './taxonomy.js';
import { choiceDeck } from './target-kind.js';
import { checkWord, evidenceFor, memoryBand, observe, recordWord, reviewPriority, sprintReady } from './review.js';

const extension=4;
const category=card=>metadata(card).category;
const clean=text=>text.toLowerCase().normalize('NFC').trim();

function sample(cards,st,random,sampleSize) {
  const groups=new Map();
  for(const card of shuffle(cards,random)) {
    const name=category(card);
    if(!groups.has(name))groups.set(name,[]);
    groups.get(name).push(card);
  }
  const queue=[];
  // Rotate through subgroups before repeating any one. Prefer new evidence
  // over already-demonstrated answers when checking a large list again.
  const strong=c=>memoryBand(st,c)>=2;
  const buckets=[...groups.values()];
  for(const bucket of buckets)bucket.sort((a,b)=>Number(strong(a))-Number(strong(b)));
  while(queue.length<Math.min(cards.length,sampleSize)){
    for(const bucket of buckets){
      if(bucket.length)queue.push(bucket.shift());
      if(queue.length===sampleSize)break;
    }
  }
  return {queue,groups};
}

export function placementPlan(pack,st,progress,random=Math.random) {
  const source=pack.practiceItems || pack.items.concat(pack.extraWords || []);
  const cards=[...new Map(source.filter(c=>c.es?.trim() && c.fr?.trim()).map(c=>[keyFor(c),c])).values()];
  const sampleSize=roundLength(st.settings);
  const deck=choiceDeck(cards,st,list=>shuffle(list,random));
  const results=new Map(),repairs=new Set();
  let queue,groups,index;

  function restart(remaining=false){
    if(!remaining){results.clear();repairs.clear()}
    ({queue,groups}=sample(cards.filter(c=>!results.has(c)),st,random,sampleSize));
    index=0;
  }
  restart();

  function choices(){
    return deck.options(queue[index]);
  }

  function answer(card,text,{assisted=false,choice=false,spoken=false}={}){
    if(!card || queue[index]!==card)return;
    const assessment=choice ? {right:checkWord(text,card)==='exact'} : recallResult(text,card);
    const {right,amber}=assessment;
    // An unconfirmed transcript or another valid translation is ungraded.
    if(!right && (spoken || (text && cards.some(c=>clean(c.fr)===clean(card.fr) && checkWord(text,c)==='exact'))))return;
    if(text.trim())countPractice(st);
    if(!choice && !assisted)grammarAttempt(st,{type:'recall',card},assessment);
    if(!choice && !assisted && !spoken && text){
      grammarMiss(st,{type:'recall',card},assessment,repairs);
      if(gradeComponent(st,card,assessment,undefined,repairs)){
        results.set(card,'context');
        index++;
        return 'context';
      }
    }
    const other=assessment.scope==='other' && assessment;
    if(other){
      // The phrase needs work, with no new evidence for the target itself.
      queueRepair(st,other.expected,other.comparison,card.translation,repairs);
      results.set(card,'context');
      index++;
      return 'context';
    }
    const result=!right?'miss':choice?'recognized':amber?'amber':assisted?'help':'right';
    if(result==='miss' && !assisted && text)rememberChoice(st,card,text);
    results.set(card,result);
    index++;
    if(amber){
      recordWord(st,card,'corrected');
      return result;
    }
    if(assessment.equivalent)creditVariant(st,card,assessment.expected,assisted);
    else if(result==='right'){
      recordWord(st,card,'recalled');
      if(text.includes(' '))observeSentence(st,text,{kind:'context',exclude:card});
    }
    else {
      // Preserve old intervals and successful recall. Mark the current
      // difficulty separately so it still surfaces in Mémoire and practice.
      const previous=st.wordReview[keyFor(card)];
      if(!previous && !sprintReady(st,card))recordWord(st,card,'miss');
      else observe(st,card,'shown');
      if(assisted || choice)observe(st,card,'guided');
      if(result==='recognized')observe(st,card,'seen');
      evidenceFor(st,card).missed=true;
      const related=groups.get(category(card));
      if(related?.length && queue.length<sampleSize+extension)queue.push(related.shift());
    }
    progress.place?.(card,result==='right');
    return result;
  }

  function summary(){
    const known=[],weak=[],untested=[],context=[],corrected=[];
    for(const card of cards){
      const result=results.get(card);
      if(!result)untested.push(card);
      else if(result==='right')known.push(card);
      else if(result==='context')context.push(card);
      else if(result==='amber')corrected.push(card);
      else weak.push(card);
    }
    // Retaking a sample after interruption need not put previously
    // demonstrated words back into the immediate practice selection.
    const pending=weak.concat(untested.filter(c=>memoryBand(st,c)<2));
    return {known,weak,untested,context,corrected,pending,results};
  }
  return {cards,repairs,summary,restart,answer,choices,
    get current(){return queue[index]},get completed(){return index},get size(){return queue.length},
    skip(){if(queue[index])index++}};
}

// This temporary selection keeps the original topic's ID and awards. No
// sentence or dialogue outside the selection can reintroduce skipped words.
export function placementFocus(pack,cards,st) {
  return {...pack,placementOnly:true,practiceItems:cards,rows:[],social:[],
    priority:card=>reviewPriority(st,card)};
}
