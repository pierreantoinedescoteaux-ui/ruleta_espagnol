// One row per tier. Count playable book entries separately from sampled
// conversations. Overlapping categories are another route to the same roles.
import {load} from '../js/store.js';
import {topics} from '../js/catalog.js';
import {collections,facets} from '../js/taxonomy.js';
import {packs} from '../js/free-data.js';
import {practicePack,scenes,allows} from '../js/group-practice.js';
import {progression} from '../js/levels.js';
import {dialogueList,sampleDialogue,metals} from '../js/topic-study.js';

const samples=24;
function measure(list){
  const lengths=[],words=[];
  let nonPresent=0;
  for(const def of list){
    const st=load();
    for(let n=0;n<samples;n++){
      const scene=sampleDialogue(st,def,n);
      let turns=0;
      while(scene.turn){
        const {options,target,grammar}=scene.turn;
        const pick=target??(n%2?options.length-1:0);
        words.push(options[pick].es.match(/[\p{L}\p{N}]+/gu).length);
        if(grammar && grammar.tense!=='pres')nonPresent++;
        if(!scene.choose(pick) || ++turns>24)throw Error('Invalid turn in '+def.id);
      }
      if(!turns)throw Error('No opening in '+def.id);
      lengths.push(turns);
    }
  }
  const mean=values=>(values.reduce((total,n)=>total+n,0)/values.length).toFixed(1);
  return {samples:lengths.length,min:Math.min(...lengths),max:Math.max(...lengths),
    replies:mean(lengths),wordsPerReply:mean(words),nonPresent,turns:words.length};
}
function audit(kind,groups){
  const definitions=[];
  const st=load();
  for(const pack of groups){
    const p=progression(pack,st);
    const list=dialogueList(pack,p);
    for(const tier of [1,2,3]){
      p.explore(tier);
      const offered=packs.includes(pack) || allows(pack,p.scope().cards,'talk',tier);
      if(offered!==list.some(d=>d.level===tier))throw Error('Inconsistent availability '+pack.id+' '+tier);
    }
    definitions.push(...list);
  }
  const count=rows=>new Set(rows.map(d=>d.pack)).size;
  console.log(kind,count(definitions),'of',groups.length);
  if(!definitions.length)return;
  const tiers=[1,2,3].map(level=>{
    const list=definitions.filter(d=>d.level===level);
    return {tier:metals[level],books:count(list),entries:list.length,
      shared:list.filter(d=>d.role).length,...measure(list)};
  });
  console.table(tiers);
  if(kind==='Topics')for(const pack of groups){
    const list=definitions.filter(d=>d.pack===pack.id);
    if(!list.length)continue;
    console.log(pack.id,pack.title,[1,2,3].map(n=>list.filter(d=>d.level===n).length).join('/'));
    if(pack.id==='theme-26')console.table(list.map(d=>({tier:metals[d.level],...measure([d])})));
  }
}
audit('Topics',topics.map((g,i)=>packs.find(p=>p.id===g.pack) || practicePack(g,'theme-'+i,scenes[i])));
audit('Collections',collections.map(g=>practicePack(g,'collection-'+g.id)));
audit('Facets',facets.map(g=>practicePack(g,'facet-'+g.id)));
