import { supportingError } from './correction.js';
import { queueRepair } from './repairs.js';
import { roundLength } from './rounds.js';
import { countPractice } from './store.js';
// A check samples senses across the selected list. Its queue and recap are
// local to this visit. Only submitted answers enter shared review history.
import { shuffle } from './flow.js';
import { keyFor } from './stars.js';
import { metadata } from './taxonomy.js';
import { choicePool } from './target-kind.js';
import { checkRecall, checkWord, evidenceFor, memoryBand, observe, recordWord, reviewPriority, sprintReady } from './review.js';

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
  const peers=choicePool(cards);
  const results=new Map(),repairs=new Set();
  let queue,groups,index;

  function restart(remaining=false){
    if(!remaining){results.clear();repairs.clear()}
    ({queue,groups}=sample(cards.filter(c=>!results.has(c)),st,random,sampleSize));
    index=0;
  }
  restart();

  function choices(){
    const card=queue[index];
    const alternatives=shuffle(peers(card),random)
      .filter(c=>clean(c.fr)!==clean(card.fr) && checkWord(c.es,card)!=='exact');
    const labels=[...new Map(alternatives.map(c=>[clean(c.es),c.es])).values()];
    return labels.length ? shuffle([card.es,...labels.slice(0,3)],random) : [];
  }

  function answer(card,text,{assisted=false,choice=false,spoken=false}={}){
    if(!card || queue[index]!==card)return;
    const right=checkRecall(text,card)==='exact';
    // An unconfirmed transcript or another valid translation is ungraded.
    if(!right && (spoken || (text && cards.some(c=>clean(c.fr)===clean(card.fr) && checkWord(text,c)==='exact'))))return;
    if(text.trim())countPractice(st);
    const other=!right && !choice && supportingError(text,card);
    if(other){
      // The phrase needs work, with no new evidence for the target itself.
      queueRepair(st,other.expected,other.comparison,card.translation,repairs);
      results.set(card,'context');
      index++;
      return 'context';
    }
    const result=!right?'miss':choice?'recognized':assisted?'help':'right';
    results.set(card,result);
    index++;
    if(result==='right')recordWord(st,card,'recalled');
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
    const known=[],weak=[],untested=[],context=[];
    for(const card of cards){
      const result=results.get(card);
      if(!result)untested.push(card);
      else if(result==='right')known.push(card);
      else if(result==='context')context.push(card);
      else weak.push(card);
    }
    // Retaking a sample after interruption need not put previously
    // demonstrated words back into the immediate practice selection.
    const pending=weak.concat(untested.filter(c=>memoryBand(st,c)<2));
    return {known,weak,untested,context,pending,results};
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
