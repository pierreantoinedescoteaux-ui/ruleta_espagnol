// A cloze retains only authored text, never the learner's attempt or audio.
const limit = 40;
export function validRepairs(rows) {
  return Array.isArray(rows) && rows.length <= limit && rows.every(row =>
    row && typeof row==='object' && !Array.isArray(row) && Object.keys(row).every(k=>['target','cue','fr','misses'].includes(k)) &&
    (!Object.hasOwn(row,'misses') || (Number.isInteger(row.misses) && row.misses>=1 && row.misses<=4)) &&
    (!Object.hasOwn(row,'fr') || (typeof row.fr==='string' && row.fr.trim().length>0 && row.fr.length<=500)) &&
    typeof row.target === 'string' && /^[\p{L}\p{N}][\p{L}\p{N}\p{M}]{0,63}$/u.test(row.target) &&
    typeof row.cue === 'string' && row.cue.length <= 500 &&
    row.cue.split('___').length === 2 && /[\p{L}\p{N}]/u.test(row.cue));
}

// Both the immediate explanation and the delayed repair use the same
// authored position, even when only one letter was highlighted.
export function repairSlot(expected,result){
  if(!result?.expectedWord || result.exact)return;
  // For a spelling slip the highlighted range can be a single letter or
  // even an insertion point. Expand that range to the entire token.
  const [start,end] = result.expectedRange;
  const word = Array.from(expected.matchAll(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*/gu))
    .find(m => m.index <= start && m.index+m[0].length >= end && m[0] === result.expectedWord);
  if (!word) return;
  const target = word[0];
  const cue = expected.slice(0,word.index)+'___'+expected.slice(word.index+target.length);
  return {target,cue};
}

export function queueRepair(st, expected, result, french, batch) {
  if(!Array.isArray(st?.repairs))return false;
  const slot=repairSlot(expected,result);
  if(!slot)return false;
  const {target,cue}=slot;
  // Vocabulary review already knows the meaning and checks the article.
  // Never turn a lone noun into an impossible prompt like « la ___ ».
  if (!cue.startsWith('___') && /^(?:el|la|los|las|un|una|unos|unas)\s+[\p{L}\p{M}\p{N}]+[.!?]?$/iu.test(expected.trim()))return false;
  const fr=french?.trim();
  const row=fr ? {target,cue,fr} : {target,cue};
  if (!validRepairs([row])) return false;
  const previous=st.repairs.find(r=>r.target===target && r.cue===cue);
  batch?.add(previous || row);
  if(previous){
    if(previous.fr || !fr)return false;
    previous.fr=fr;
    return true;
  }
  st.repairs = [row,...st.repairs].slice(0,limit);
  return true;
}


export const repairModel = row=>row.cue.replace('___',row.target);

// Link only complete tokens spanning the repair position. Display only.
export function sharedExpression(es,row){
  const tokens=s=>s.normalize('NFC').toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
  const phrase=tokens(es),model=tokens(repairModel(row));
  const at=tokens(row.cue.split('___')[0]).length;
  for(let i=Math.max(0,at-phrase.length+1);i<=at;i++){
    if(phrase.every((w,j)=>model[i+j]===w))return true;
  }
  return false;
}
