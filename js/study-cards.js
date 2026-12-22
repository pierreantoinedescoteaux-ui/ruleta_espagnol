import { sentenceTerms } from "./sentence-terms.js";
import { supplemental } from './rule-words.js';
// Resolve a stable review key exactly once. Venue answers belong in due review
// and errors, but a whole scripted reply is not a flashcard for a single word.
import { uniqueCards, places } from './catalog.js';
import { dialogueTargets } from './dialogue.js';
import { phrases, venueReview } from './situations.js';
import { TENSES } from './verbs.js';
import { keyFor } from './stars.js';

const catalog = new Map();
function register(card) {
  const key=keyFor(card);
  if(!catalog.has(key))catalog.set(key,card);
}
for(const card of uniqueCards)register(card);
for(const card of supplemental)register(card);
for(const place of places)for(const round of place.rounds)round.items.forEach(register);
dialogueTargets.forEach(register);
for(const {slug} of places)for(const time of Object.keys(TENSES)){
  for(const row of phrases(slug,time))for(const full of [false,true])register(venueReview(row,full));
}

export function studyCards(st){
  const cards=new Map(catalog);
  for(const card of sentenceTerms)if(st.evidence?.[keyFor(card)] || st.wordReview?.[keyFor(card)] || st.saved?.includes(keyFor(card)))cards.set(keyFor(card),card);
  for(const card of st.notebook.cards)cards.set(keyFor(card),card);
  return cards;
}
