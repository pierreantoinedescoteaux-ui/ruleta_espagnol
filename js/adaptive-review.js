// A guided pass owns an ordered list and a stage. A review instead asks
// for the next useful effort on each sense in a caller-supplied pool.
import { pairIntroductions } from './word-links.js';
import { keyFor } from './stars.js';
import { reviewPolicy, evidenceFor, needsMeaning, availableWord as available, reviewDate, reviewPriority, sprintReady } from './review.js';
import { pref } from './learning-policy.js';
import { reviewMix } from './practice-plan.js';


const key=c=>keyFor(c.source || c);
export { reviewPolicy } from './review.js';


export const reviewableWords=(st,items,now=Date.now())=>items.filter(c=>available(st,c,now));

export function reviewFormat(st,card,sentence=false){
  const policy=reviewPolicy(st.settings), record=st.wordReview?.[key(card)];
  const e=evidenceFor(st,card);
  if(e.mastered || e.difficultSince!=null)return 'recall';
  const errors=record?.errors ?? (e.missed || record?.missed ? 1 : 0);
  if(errors>=policy.misses)return 'words';
  // Produced in context, but never yet tested on its own.
  if(!e.recalled && (e.sentenceRun>=1 || e.context>=1))return 'recall';
  // One lapse cannot drop a previously recalled word to recognition.
  if(record?.produced || sprintReady(st,card) || (e.known && !errors && !e.missed)){
    return sentence && policy.sentences && !errors && !e.missed && record?.level>=policy.sentences
      ? 'full' : 'recall';
  }
  const successes=record?.choices ?? Number(!!e.recognized);
  return successes>=policy.recognition ? 'recall':'words';
}

// The target rate is a ceiling when there is a review backlog. The last
// word in a small pool need not reach permanent mastery to unlock more.
export function freshCount(st,cards,pace,capacity=10){
  const {fresh}=reviewPolicy(st.settings);
  if(!fresh || capacity<1)return 0;
  if(!cards.length)return capacity;
  let ready=0,missed=0;
  for(const card of cards){
    if(reviewFormat(st,card)!=='words')ready++;
    if(evidenceFor(st,card).missed ?? st.wordReview?.[key(card)]?.missed)missed++;
  }
  if(ready*100<fresh*cards.length || missed*2>=cards.length)return 0;
  const intake=missed*4>=cards.length ? Math.ceil(pace/2) : pace;
  return Math.min(capacity-1,Math.max(1,Math.round(intake*capacity/10)));
}

export function adaptivePlanner(st,random=Math.random){
  let order=[],retry=[],previous,turn=0,lastRetry=0,manual=false;
  const count=new Map(), introduced=new Set();
  function reset(){
    order=[];retry=[];manual=false;previous=null;turn=lastRetry=0;count.clear();introduced.clear();
  }
  function draw(list,reserve,pace,canUseSentence){
    turn++;
    // A different card's sentence, a dialogue or a manual placement
    // can retire a queued meaning between two draws.
    const now=Date.now();
    if(!manual){
      order=reviewableWords(st,order,now);
      retry=retry.filter(r=>available(st,r.card,now));
    }
    // Keep at least every other turn for the batch. Otherwise three
    // consecutive failures can keep each other due indefinitely.
    // A target already next in the batch needs no extra prompt.
    const retryIndex=turn>lastRetry+1
      ? retry.findIndex(r=>r.at<=turn && r.card!==previous && r.card!==order[0]) : -1;
    let card,again=false;
    if(retryIndex>=0){
      lastRetry=turn;
      card=retry.splice(retryIndex,1)[0].card;
      again=true;
    }
    if(!card && !order.length){
      const active=[...new Map([...list,...introduced].map(c=>[key(c),c])).values()];
      const seen=[],fresh=[];
      for(const c of reviewableWords(st,active,now))(needsMeaning(st,c) ? fresh : seen).push(c);
      const used=new Set(active.map(key));
      // An incidental mention still needs teaching. Start with the actual
      // collection until familiar words qualify it for new vocabulary.
      const extra=(seen.length || !fresh.length) && reviewPolicy(st.settings).fresh
        ? reserve.filter(c=>!used.has(key(c)) && needsMeaning(st,c) && available(st,c,now)) : [];
      const candidates=[...fresh,...extra];
      manual=!seen.length && !candidates.length;
      if(manual)seen.push(...active);
      // In review-only collections the spare vocabulary must never replace
      // the cards a learner actually selected. Keep a familiar card first.
      const size=Math.min(10,seen.length+fresh.length+extra.length);
      const desired=freshCount(st,seen,pace,size);
      // A large unstudied unit is not a request to fill every empty slot
      // with new material. With no familiar target yet, start a small set.
      const n=Math.min(candidates.length,seen.length?desired:Math.min(size,pace));
      // A just-recalled word should not immediately fill the stronger
      // retention slot when enough alternatives remain. Recognition is
      // still eligible for its first recall, as is any actual miss.
      const other=seen.filter(c=>!evidenceFor(st,c).recalled || reviewPriority(st,c,now)>0);
      const old=reviewMix(other.length>=size-n ? other : seen,{settings:st.settings,
        size:size-n,random,
        weak:c=>!!(evidenceFor(st,c).missed ?? st.wordReview?.[key(c)]?.missed),
        due:c=>reviewDate(st,c)<=now,dueAt:c=>reviewDate(st,c),
        strength:c=>Math.min(100,85-reviewPriority(st,c,now)*10+15*(count.get(c)||0))
      });
      const freshRows=pairIntroductions(candidates.map(c=>({c,tie:random()})).sort((a,b)=>a.tie-b.tie).map(r=>r.c)).slice(0,n);
      // Spread introductions throughout the batch instead of showing the
      // same items in a block before any of the scheduled reviews.
      order=old.slice();
      for(const [i,c] of freshRows.entries()){
        const at=Math.ceil((i+1)*old.length/(freshRows.length+1))+i;
        order.splice(at,0,c);
      }
      if(!order.length)order=[...list];
      if(order.length>1 && order[0]===previous)order.push(order.shift());
    }
    card??=order.shift();
    previous=card;
    if(!list.includes(card))introduced.add(card);
    count.set(card,(count.get(card)||0)+1);
    const type=reviewFormat(st,card,canUseSentence(card) && !again);
    return {type,card,due:again?turn:undefined};
  }
  function record(card,outcome){
    if(!card)return;
    retry=retry.filter(r=>r.card!==card);
    if(outcome==='miss')retry.push({card,at:turn+1+pref(st.settings,'retryGap')});
  }
  // Count each eligible meaning once, including any introduced from
  // the reserve. Stop early when checking for an exhausted round.
  function size(list,reserve,limit=Infinity){
    const now=Date.now(), ids=new Set();
    for(const source of [list,introduced,reserve]){
      if(source===reserve && !reviewPolicy(st.settings).fresh)break;
      for(const c of source){
        if(source===reserve && !needsMeaning(st,c))continue;
        if(available(st,c,now))ids.add(key(c));
        if(ids.size>=limit)return limit;
      }
    }
    return ids.size;
  }
  return {draw,record,reset,size};
}
