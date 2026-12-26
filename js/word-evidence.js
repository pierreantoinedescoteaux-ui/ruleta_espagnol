import { keyFor } from './stars.js';

export const pairLimit=32;
export function evidenceFor(st, item) {
  const key = keyFor(item.source || item);
  return st.evidence?.[key] || {};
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
