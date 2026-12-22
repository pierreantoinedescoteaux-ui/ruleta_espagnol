// Editorial dry run. Never writes to the app, a profile or an approval ledger.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {audit} from './metadata.mjs';
import {topics,uniqueCards} from '../js/catalog.js';
import {facets} from '../js/taxonomy.js';
import {keyFor} from '../js/stars.js';
import {sentenceTerms} from '../js/sentence-terms.js';
import {appendBatches} from '../js/batch-registry.js';
import {levelSizes} from '../js/levels.js';

export const trial=()=>JSON.parse(readFileSync(new URL('../data/foundation-trial.json',import.meta.url)));
const distinct=cards=>new Set(cards.map(keyFor)).size;
const target=20;
const gap=n=>Math.max(0,target-n);
const spec=[
  ['C01','theme-27'],['C02','theme-26'],['C03','theme-19'],['C04','category-Famille et amis'],
  ['C05',null],['C06','family-Repas et boissons'],['C07','feel'],['C08','theme-20'],
  ['C09','theme-21'],['C10','family-Musique et danse'],['C11','theme-15'],
  ['C12','theme-4'],['C13',null]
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

const clean=s=>typeof s==='string' && s.length && s===s.trim() && s===s.normalize() && !/[{}<>\n]/u.test(s);
const has=(s,token)=>s.toLowerCase().match(/[\p{L}]+/gu)?.includes(token.toLowerCase());
export function rehearse(drafts=trial(),dictionary=audit().dictionary){
  const bySense=new Map(dictionary.map(r=>[JSON.stringify([r.es,r.fr,r.code]),r]));
  if(bySense.size!==dictionary.length)throw Error('Duplicate dictionary sense');
  const used=new Set(uniqueCards.map(keyFor)), visited=new Set(), results=[];
  const prior=new Map(sentenceTerms.map(c=>[keyFor(c),c]));
  const groupsWithDrafts=drafts.map(({queue,unit,title,parent,sections})=>{
    const current=groups.get(unit);
    if(!current || current.title!==title || !spec.some(([q,id])=>q===queue && id===unit) ||
        visited.has(unit) || !parent?.length || !parent.every(clean))throw Error('Check topic '+unit);
    visited.add(unit);
    const terms=[];
    for(const {category,rows} of sections){
      if(!clean(category) || !rows.length)throw Error('Missing category or senses');
      for(const fields of rows){
        if(fields.length!==5 || !fields.every(clean))throw Error('Missing example or gloss');
        const [lemma,gloss,fr,example,translation]=fields;
        const sourceKey=JSON.stringify([lemma,gloss,'n']);
        const row=bySense.get(sourceKey);
        if(!row || row.origin==='conflict' || row.card || !['f','m'].includes(row.gender))
          throw Error('Check exact noun meaning '+sourceKey);
        // Limit automatic articles to these reviewed singular nouns.
        if(row.gender==='f' && /^h?[aá]/u.test(lemma))throw Error('Review stressed initial a '+lemma);
        const es=(row.gender==='f'?'la ':'el ')+lemma;
        const head=gloss.toLowerCase().split(' ')[0];
        if(!has(example,lemma) || !has(fr,head) || !has(translation,head))throw Error('Check bilingual example '+lemma);
        const card={es,fr,example,translation,pos:row.pos,domain:category};
        const id=keyFor(card);
        if(used.has(id) || used.has(sourceKey))throw Error('Repeated meaning '+sourceKey);
        used.add(id);
        used.add(sourceKey);
        terms.push({id,sourceKey,card,seenInSentence:prior.has(id),sourcePath:row.path??null,
          proposedPath:[...parent,category]});
      }
    }
    const before=distinct(current.items);
    const after=distinct(current.items.concat(terms.map(t=>t.card)));
    results.push({queue,unit,title,before,after,short:gap(after),freshTierSizes:levelSizes(after),terms});
    return {unit,title,kind:'extend',reuse:[],cards:terms.map(t=>t.card)};
  });
  const preview=appendBatches(topics,groupsWithDrafts);
  for(const [i,t] of topics.entries()){
    if(t.items.some((card,j)=>card!==preview[i].items[j]))throw Error('Moved existing meaning in '+t.title);
  }
  return results;
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const {target,breakdown,anchors}=inventory();
  const staged=rehearse();
  if(process.argv.includes('--json'))console.log(JSON.stringify({target,breakdown,anchors,staged},null,2));
  else{
    console.table(breakdown);
    console.table(anchors);
    for(const s of staged)console.log(s.queue,s.title,s.before,'→',s.after,'·',s.terms.filter(t=>t.seenInSentence).length,'existing sentence keys · draft only');
  }
}
