// Link a roulette form to the same sense used by Mes mots. The short
// translation on a verb table can differ from its reviewed card (llevar).
import { roster, verbSense } from './verb-roster.js';
import { conjugate, regular } from './conjugate.js';
import { acceptedWords } from './accepted-answers.js';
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
export function frenchMiss(st,turn,result){
  const {v,tense,subject,prompt}=turn;
  if(!prompt.french || turn.hinted || result?.ok || result?.wrongSubject)return;
  const text=result?.typed?.normalize().toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  if(!text)return 'ask';
  if(text===v.inf || regular(v,tense).includes(text) ||
      Object.keys(TENSES).some(t=>conjugate(v,t).includes(text)))return;
  for(const other of roster(st).all.values()){
    if(other.inf===v.inf || conjugate(other,tense)[subject.f]!==text)continue;
    if(acceptedWords(v.inf,prompt.card.fr).includes(other.inf))return 'alternative';
    return 'word';
  }
  const stem=v.inf.slice(0,-2);
  if(stem.length>=2 && text.startsWith(stem))return;
  return 'ask';
}

// Result dots still reflect the submitted answer. Only an attempt at the
// requested form belongs in the family score, retry queue and rule hints.
export const attemptsForm=turn=>!turn.wordOnly && !turn.alternative;

export function scoreRoulette(st,turn,g){
  if(!attemptsForm(turn)){
    if(turn.wordOnly)recordWord(st,turn.prompt.card,'miss');
    if(turn.attempted)countPractice(st);
    return;
  }
  grade(st,turn.key,g,{count:turn.attempted,assisted:!!turn.support || turn.amber});
  if(g===3)creditInfinitive(st,turn);
}
