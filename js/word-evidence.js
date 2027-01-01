import { keyFor } from './stars.js';

export const pairLimit=32;
export function evidenceFor(st, item) {
  const key = keyFor(item.source || item);
  return st.evidence?.[key] || {};
}
// Participation includes unsuccessful retrieval. Opening an entry, hearing
// it in an example and manual placement cannot manufacture an attempt.
export function hasAttempt(st,item){
  if(!st)return false;
  const e=evidenceFor(st,item);
  return !!(st.wordReview?.[keyFor(item.source || item)] || e.missed || e.recalled ||
    e.recognized || e.context || e.wordRun || e.sentenceRun);
}
// A successful choice suffices to tighten the next set of choices or to
// reuse a known counting word. A mention or self-mark alone does not.
export function practiced(st,item) {
  if(!st)return false;
  const evidence=evidenceFor(st,item);
  const review=st.wordReview?.[keyFor(item.source || item)];
  return !(evidence.missed ?? review?.missed) &&
    !!(evidence.recognized || evidence.recalled || review?.level>0);
}
