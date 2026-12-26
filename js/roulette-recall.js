import { recordSwap, targetForm, verbSwap } from './verb-attribution.js';
// Link a roulette form to the same sense used by Mes mots. The short
// translation on a verb table can differ from its reviewed card (llevar).
import { verbSense } from './verb-roster.js';
import { evidenceFor, observe, recordWord, sprintReady } from './review.js';
import { countPractice, grade, itemKey } from './store.js';
import { TENSES } from './verbs.js';
import { verbReadiness } from './verb-progress.js';

// Transfer of a family alone says nothing about this particular verb.
// Require two different independent forms, or one plus lexical recall.
function practiced(st,inf,card) {
  let needed=sprintReady(st,card) ? 1 : 2;
  for (const tense of Object.keys(TENSES)) for (let f=0;f<5;f++) {
    if (st.items[itemKey(inf,tense,f)]?.g===3 && --needed===0) return true;
  }
  return false;
}

export function readyForFrench(st,v,card=verbSense(st,v)) {
  return !!(card?.fr && !card.fr.toLowerCase().split(/[^\p{L}]+/u).includes(v.inf) &&
    (evidenceFor(st,card).shown || sprintReady(st,card)) && practiced(st,v.inf,card));
}

export function roulettePrompt(st,{v,tense,subject,key,supplied},game={}) {
  const card=verbSense(st,v);
  // A single-verb path can revisit its own regular form from French before
  // two different verbs establish transfer to the rest of the family.
  const exact=game.drill?.focusInf===v.inf && !game.drill.irregular && st.items[key]?.g===3;
  const french=!!(!supplied && !game.course && !game.trip && !game.review && !game.drill?.assessment &&
    !(st.items[key]?.g<3) && readyForFrench(st,v,card) &&
    (exact || verbReadiness(st,v.inf,tense,subject.f)?.ready));
  return {card,french};
}

// A reel that actually landed counts even if the learner immediately quits.
// Merely dealing a card, reading a tip or conjugating in Spanish earns no recall.
export function showInfinitive(st,{card}) {
  if (!card || evidenceFor(st,card).shown) return false;
  observe(st,card,'shown');
  return true;
}

export function creditInfinitive(st,{prompt,correct,hinted,amber}) {
  if (prompt.french && correct && !hinted && !amber) recordWord(st,prompt.card,'recalled');
}

// An explicit request supplies only the infinitive, just like a Spanish
// reel. The learner can still produce the conjugation independently.
export function supplyInfinitive(st,turn) {
  if(!turn.prompt.french || turn.hinted || turn.supplied || turn.graded)return false;
  recordWord(st,turn.prompt.card,'miss');
  turn.supplied=true;
  turn.prompt.french=false;
  return true;
}

// Look for a different *known verb* at the requested tense and person.
// A shared suffix alone is not enough. An incorrect form of the target
// (including a regularized exception) remains a conjugation problem.
export function rouletteSwap(st,turn,result){
  if(!result?.typed || result.ok || result.wrongSubject)return;
  const {v,tense,subject,prompt}=turn;
  const form={v,tense,person:subject.f,card:prompt.card};
  const match=verbSwap(st,form,result.typed);
  if(match || !turn.cue)return match;
  const {before='',after}=turn.cue;
  const prefix=before.trim().toLowerCase()===subject.s?'':before;
  return verbSwap(st,form,result.typed,{before:prefix,after});
}

export function frenchMiss(st,turn,result){
  const {v,tense,subject,prompt}=turn;
  if(!prompt.french || turn.hinted || result?.ok || result?.wrongSubject)return;
  const text=result?.typed?.normalize().toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  if(!text)return 'ask';
  if(targetForm(v,tense,text))return;
  const swap=rouletteSwap(st,turn,result);
  if(swap)return ['overlap','uncertain'].includes(swap.kind)?'ask':swap.kind;
  const stem=v.inf.slice(0,-2);
  if(stem.length>=2 && text.startsWith(stem))return;
  return 'ask';
}

// Result dots still reflect the submitted answer. Only an attempt at the
// requested form belongs in the family score, retry queue and rule hints.
export const attemptsForm=turn=>!turn.wordOnly && !turn.alternative && !turn.otherVerb;

export function scoreRoulette(st,turn,g){
  if(!attemptsForm(turn)){
    if(turn.swap?.kind==='word')recordSwap(st,turn.swap,{visible:!turn.prompt.french,assisted:!!turn.support || !!turn.hinted});
    else if(turn.wordOnly)recordWord(st,turn.prompt.card,'miss');
    if(turn.attempted)countPractice(st);
    return;
  }
  grade(st,turn.key,g,{count:turn.attempted,assisted:!!turn.support || turn.amber});
  if(g===3)creditInfinitive(st,turn);
}
