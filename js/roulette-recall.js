// Link a roulette form to the same sense used by Mes mots. The short
// translation on a verb table can differ from its reviewed card (llevar).
import { verbSense } from './verb-roster.js';
import { evidenceFor, observe, recordWord, sprintReady } from './review.js';
import { itemKey } from './store.js';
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

export function roulettePrompt(st,{v,tense,subject,key},game={}) {
  const card=verbSense(st,v);
  // A single-verb path can revisit its own regular form from French before
  // two different verbs establish transfer to the rest of the family.
  const exact=game.drill?.focusInf===v.inf && !game.drill.irregular && st.items[key]?.g===3;
  const french=!!(!game.course && !game.trip && !game.review && !game.drill?.assessment &&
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
