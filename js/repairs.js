// A cloze retains only authored text, never the learner's attempt or audio.
const limit = 40;
export function validRepairs(rows) {
  return Array.isArray(rows) && rows.length <= limit && rows.every(row =>
    row && Object.keys(row).length === 2 &&
    typeof row.target === 'string' && /^[\p{L}\p{N}][\p{L}\p{N}\p{M}]{0,63}$/u.test(row.target) &&
    typeof row.cue === 'string' && row.cue.length <= 500 &&
    row.cue.split('___').length === 2 && /[\p{L}\p{N}]/u.test(row.cue));
}

export function queueRepair(st, expected, result) {
  if (!result?.expectedWord || result.exact) return false;
  // For a spelling slip the highlighted range can be a single letter or
  // even an insertion point. Expand that range to the entire token.
  const [start,end] = result.expectedRange;
  const word = Array.from(expected.matchAll(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*/gu))
    .find(m => m.index <= start && m.index+m[0].length >= end && m[0] === result.expectedWord);
  if (!word) return false;
  const target = word[0];
  const cue = expected.slice(0,word.index)+'___'+expected.slice(word.index+target.length);
  if (!validRepairs([{target,cue}]) || st.repairs.some(r=>r.target===target && r.cue===cue)) return false;
  st.repairs = [{target,cue},...st.repairs].slice(0,limit);
  return true;
}
