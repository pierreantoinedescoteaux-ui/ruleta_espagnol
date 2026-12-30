// Read-only coverage study. No profiles, transcripts, network or raw exports.
// Run from the repository root with node scripts/audit-grammar-context.mjs.
import {uniqueCards,topics} from '../js/catalog.js';
import {inventory,variants,skillKeys,scores,drillRound,embeddedItem} from '../js/grammar-drills.js';
import {noteUse,observeGrammar,useRecords} from '../js/grammar-memory.js';
import {finalExchange} from '../js/rule-engine.js';
import {decisions,families} from '../js/grammar-context.js';

const contexts=new Set(uniqueCards.flatMap(c=>[c.example,...(c.moreExamples||[]).map(([es])=>es)]).filter(Boolean));
const recognized=new Set(),allWeak={};
for(const key of skillKeys)noteUse(allWeak,key,'Autre phrase.',false);
let found=0,spans=0;
for(const es of contexts){
  const hits=decisions(es);
  if(hits.length)found++;
  spans+=hits.length;
  for(const h of hits)recognized.add(h.key);
}
const cardIds=new Set(uniqueCards.filter(c=>embeddedItem(allWeak,[c])).map(c=>c.es+'|'+c.fr));
console.log({topics:topics.length,examples:contexts.size,found,spans,recognized:recognized.size,
  eligibleBonus:cardIds.size,cards:uniqueCards.length,
  eligibleTopics:topics.filter(t=>t.items.some(c=>cardIds.has(c.es+'|'+c.fr))).length});
console.table(Object.fromEntries(Object.entries(scores({})).map(([key,v])=>[key,{
  uses:v.keys.length,examples:inventory.filter(t=>families[t.key]===key).length
}])));
console.log({additional:variants.items.length,total:inventory.length});
let tried=0,errors=0;
for(const {item,key} of inventory){
  const start=item.prompt.indexOf('___'),end=start+item.answer.length;
  for(const choice of item.choices){
    const st={};
    observeGrammar(st,item.es,item.prompt.replace('___',choice),{start,end});
    tried++;
    if(useRecords(st)[key]?.weak!==(choice!==item.answer)){
      errors++;
      console.error('Unresolved gap',item.id,choice);
    }
  }
}
console.log({tried,errors});
if(errors)process.exitCode=1;
// Synthetic high performance, no conversation yet mastered. Repeated
// eligibility on new profiles does not mean the same exchange repeats.
for(const scope of ['det','prep','duo','all']){
  let replies=0,combined=0,seed=100;
  const random=()=>((seed=(seed*16807)%2147483647)/2147483647);
  for(let i=0;i<100;i++){
    const round=drillRound({},scope,random);
    if(finalExchange({},round,round.slice(1).map(t=>t.lesson),'2026-12-30',scope))replies++;
    const types=new Set(round.map(t=>families[t.key]));
    if(types.has('prep')&&types.has('det'))combined++;
  }
  console.log({scope,samples:100,replies,combined});
}
