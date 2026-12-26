import { knownCombination } from './review.js';
import { distances } from './word-parts.js';
export { knownCombination } from './review.js';
export { measureComponents } from './word-parts.js';

// Reuse only the distance slot of the running frames. The answer, cue,
// component references and available gap choices change together. The
// authored card and shared sentence bank remain unchanged.
export function varyDistance(st,row,count=0){
  if(row.aim!=='Distance' && !row.slots?.distance)return row;
  const current=distances.find(pair=>row.slots?.distance ? row.slots.distance.es===pair.es :
    row.answer===pair.es || row.inf && row.after.includes(pair.es));
  if(!current || !row.es.includes(current.es) || !row.fr.includes(current.fr) ||
      !knownCombination(st,current))return row;
  const candidates=distances.filter(pair=>knownCombination(st,pair));
  const next=candidates[(candidates.indexOf(current)+count)%candidates.length];
  const primary=row.answer===current.es;
  const replace=text=>text.replace(current.es,next.es);
  const result={...row,es:replace(row.es),fr:row.fr.replace(current.fr,next.fr),
    before:replace(row.before),after:replace(row.after)};
  if(primary){
    result.answer=next.es;
    result.options=row.options.map(option=>option===current.es ? next.es : option);
    result.measure=next.components;
  }
  if(row.slots)result.slots={...row.slots,distance:{es:next.es,fr:next.fr}};
  return result;
}
