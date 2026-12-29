// Probe each unique, single-occurrence word position once per distinct
// bilingual catalogue example. Counts describe possible prompts, not misses,
// saved repairs, progress or the full set of accepted learner answers.
import { topics, uniqueCards } from '../js/catalog.js';
import { repairFamily, repairVariants, repairContrasts } from '../js/repair-variants.js';

const rows=new Map(), covered=new Set(), totals=new Map();
const filter=process.argv[2];
const tokens=text=>[...text.matchAll(/\p{L}+/gu)];
let coveredExamples=0;
for(const card of uniqueCards){
  for(const [es,fr] of [[card.example,card.translation],...card.moreExamples || []]){
    if(!es || !fr)continue;
    const key=JSON.stringify([es,fr]);
    if(!rows.has(key))rows.set(key,{es,fr,owners:new Set()});
    rows.get(key).owners.add(card);
  }
}
for(const {es,fr,owners} of rows.values()){
  const words=tokens(es);
  let any=false;
  for(const {index,0:target} of words){
    if(words.length<2 || words.filter(m=>m[0].toLowerCase()===target.toLowerCase()).length!==1)continue;
    const row={cue:es.slice(0,index)+'___'+es.slice(index+target.length),target,fr};
    const family=repairFamily(row) || 'unresolved';
    if(!totals.has(family))totals.set(family,{positions:0,oneOrMore:0,twoOrMore:0,contrast:0});
    const tally=totals.get(family);
    tally.positions++;
    const variants=repairVariants(row);
    const contrasts=repairContrasts(row);
    if(variants.length){
      any=true;
      tally.oneOrMore++;
      if(variants.length>=2)tally.twoOrMore++;
    }
    if(contrasts.length)tally.contrast++;
    if(filter && [target.toLowerCase(),family,'*'].includes(filter))
      console.log(JSON.stringify({row,family,variants,contrasts}));
  }
  if(any){
    coveredExamples++;
    for(const card of owners)covered.add(card);
  }
}
const count=field=>[...totals.values()].reduce((n,t)=>n+t[field],0);
console.table(Object.fromEntries(totals));
console.log('Distinct example pairs with a variant:',coveredExamples,'/',rows.size);
console.log('Possible unique word positions with a variant:',count('oneOrMore'),'/',count('positions'));
console.log('Positions with two or more variants:',count('twoOrMore'));
console.log('Topics containing a covered example:',topics.filter(t=>t.items.some(c=>covered.has(c))).length,'/',topics.length);
