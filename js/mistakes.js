// All projections use the existing save. Resolving a recall clears its miss
// immediately, even if the next spaced review is still due later today.
import { keyFor } from './stars.js';
import { studyCards } from './study-cards.js';
import { weakItems } from './store.js';

export function mistakes(st) {
  const forms = weakItems(st);
  const repairs = st.repairs;
  const words = [];
  const catalog = studyCards(st);
  for (const [key,review] of Object.entries(st.wordReview)) {
    if (!(st.evidence[key]?.missed ?? review.missed)) continue;
    const card = catalog.get(key);
    if (card) words.push(card);
  }
  words.sort((a,b)=>st.wordReview[keyFor(a)].due-st.wordReview[keyFor(b)].due);
  return {forms,repairs,words,total:forms.length+repairs.length+words.length};
}
