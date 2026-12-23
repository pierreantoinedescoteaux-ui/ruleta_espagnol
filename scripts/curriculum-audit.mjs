// Editorial dry run. Never writes to the app, a profile or an approval ledger.
import {compile,source,trial} from './content-batch.mjs';
import {pathToFileURL} from 'node:url';
import {audit} from './metadata.mjs';
import {topics,baseTopics} from '../js/catalog.js';
import {facets} from '../js/taxonomy.js';
import {keyFor} from '../js/stars.js';
import {sentenceTerms} from '../js/sentence-terms.js';
import {senseFor} from '../js/connections.js';
import {levelSizes} from '../js/levels.js';

export {trial};
const distinct=cards=>new Set(cards.map(keyFor)).size;
const target=20;
const gap=n=>Math.max(0,target-n);
const spec=[
  ['C01','theme-27'],['C02','theme-26'],['C03','theme-19'],['C04','category-Famille et amis'],
  ['C05','theme-34'],['C06','family-Repas et boissons'],['C07','feel'],['C08','theme-20'],
  ['C09','theme-21'],['C10','family-Musique et danse'],['C11','theme-15'],
  ['C12','theme-4'],['C13','theme-35']
];
const groups=new Map([...topics.map((t,i)=>[t.pack || 'theme-'+i,t]),...facets.map(f=>[f.id,f])]);
export function inventory(){
  // A filter may be an action, a finite grammar set or a subcategory.
  // Show the cost of a blanket rule, but never use that as a content target.
  const breakdown={};
  for(const layer of ['topic','family','category']){
    const rows=layer==='topic'?topics:facets.filter(f=>f.field===layer);
    const sizes=rows.map(g=>distinct(g.items));
    breakdown[layer]={lists:rows.length,short:sizes.filter(n=>n<target).length,
      placements:sizes.reduce((n,v)=>n+gap(v),0)};
  }
  const anchors=spec.map(([queue,id])=>{
    if(!id)return {queue,id:null,count:null,gap:null};
    const group=groups.get(id);
    if(!group)throw Error('Check queue link '+queue);
    const count=distinct(group.items);
    return {queue,id,title:group.title,count,gap:gap(count)};
  });
  return {target,breakdown,anchors};
}

// Rebuild the approved selection using the importer itself, then check the
// installed catalogue and its exact dictionary joins against that selection.
export function rehearse(drafts=trial(),dictionary=audit().dictionary){
  const bySense=new Map(dictionary.map(r=>[JSON.stringify([r.es,r.fr,r.code]),r]));
  if(bySense.size!==dictionary.length)throw Error('Duplicate dictionary sense');
  const selected=source().filter(b=>b.foundation);
  const expected=compile(selected,drafts);
  const prior=new Set(sentenceTerms.map(keyFor));
  const used=new Set();
  return selected.map(({unit,title,foundation:queue,cards},i)=>{
    const current=groups.get(unit);
    const original=baseTopics[Number(unit.slice(6))];
    if(!spec.some(([q,id])=>q===queue && id===unit) ||
       original.items.some((card,j)=>current.items[j]!==card))throw Error('Moved existing meaning in '+title);
    const terms=expected[i].cards.map((card,j)=>{
      const [lemma,gloss]=cards[j], sourceKey=JSON.stringify([lemma,gloss,'n']);
      const row=bySense.get(sourceKey);
      const id=keyFor(card);
      if(used.has(sourceKey) || !row || row.origin==='conflict' || row.card!==id ||
          row.gender!==(card.es.startsWith('la ')?'f':'m'))throw Error('Check exact noun meaning '+sourceKey);
      used.add(sourceKey);
      const live=current.items[original.items.length+j];
      const proposedPath=expected[i].paths.find(p=>p.at(-1)===card.domain);
      if(JSON.stringify(live)!==JSON.stringify(card) ||
          JSON.stringify(senseFor(live)?.paths[0])!==JSON.stringify(proposedPath))
        throw Error('Stale foundation card '+lemma);
      return {id,sourceKey,card,seenInSentence:prior.has(id),sourcePath:row.path??null,proposedPath};
    });
    const before=distinct(original.items),after=distinct(current.items);
    return {queue,unit,title,before,after,short:gap(after),freshTierSizes:levelSizes(after),terms};
  });
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const {target,breakdown,anchors}=inventory();
  const active=rehearse();
  if(process.argv.includes('--json'))console.log(JSON.stringify({target,breakdown,anchors,active},null,2));
  else{
    console.table(breakdown);
    console.table(anchors);
    for(const s of active)console.log(s.queue,s.title,s.before,'→',s.after,'·',s.terms.filter(t=>t.seenInSentence).length,'existing sentence keys · active in trial');
  }
}
