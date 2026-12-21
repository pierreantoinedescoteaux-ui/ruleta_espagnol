// All projections use the existing save. Resolving a recall clears its miss
// immediately, even if the next spaced review is still due later today.
import { keyFor } from './stars.js';
import { uniqueCards, places } from './catalog.js';
import { dialogueTargets } from './dialogue.js';
import { phrases, venueReview } from './situations.js';
import { TENSES } from './verbs.js';
import { weakItems } from './store.js';

const catalog = new Map();
for (const card of [...uniqueCards, ...places.flatMap(p=>p.rounds.flatMap(r=>r.items)), ...dialogueTargets]) {
  if (!catalog.has(keyFor(card))) catalog.set(keyFor(card),card);
}
for (const {slug} of places) for (const time of Object.keys(TENSES)) {
  for (const row of phrases(slug,time)) for (const full of [false,true]) {
    const item = venueReview(row,full);
    if (!catalog.has(keyFor(item))) catalog.set(keyFor(item),item);
  }
}
export function mistakes(st) {
  const forms = weakItems(st);
  const repairs = st.repairs;
  const words = [];
  const personal = new Map(st.notebook.cards.map(c=>[keyFor(c),c]));
  for (const [key,review] of Object.entries(st.wordReview)) {
    if (!(st.evidence[key]?.missed ?? review.missed)) continue;
    const card = catalog.get(key) || personal.get(key);
    if (card) words.push(card);
  }
  words.sort((a,b)=>st.wordReview[keyFor(a)].due-st.wordReview[keyFor(b)].due);
  return {forms,repairs,words,total:forms.length+repairs.length+words.length};
}
