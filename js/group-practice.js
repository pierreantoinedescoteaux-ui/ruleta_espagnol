// The catalog owns cards. Search lists are views over the same bilingual
// senses, with their own syllabus and no separate generator or saved copies.
import { topics } from './catalog.js';
import { resolveVerb } from './verb-roster.js';
import { conjugate } from './conjugate.js';
import { facets,metadata } from './taxonomy.js';
import { keyFor } from './stars.js';
import { socialRoles, socialLines } from './social.js';
import { examples, variations } from './free-engine.js';
import { venueLines } from './venue-lines.js';

const sources=topics.map((group,i)=>({
  group,id:group.pack || 'theme-'+i,keys:new Set(group.items.map(keyFor))
}));
const parents=new Map();
for(const facet of facets){
  const keys=facet.items.map(keyFor);
  const owner=sources.filter(s=>keys.every(k=>s.keys.has(k)))
    .sort((a,b)=>a.keys.size-b.keys.size)[0];
  if(owner) parents.set(facet,owner);
}

// Never offer a chip whose destination silently adds unrelated words.
export function relatedLists(group){
  const parent=parents.get(group)?.group;
  const root=parent || group;
  const children=facets.filter(f=>f.field==='category' && parents.get(f)?.group===root &&
    f.items.length<root.items.length && f.title!==root.title);
  return parent || children.length ? [root,...children] : [];
}

const normalized=text=>text.toLowerCase().normalize('NFC');
const keys=text=>[...text.matchAll(/[\p{L}\p{M}\p{N}]+/gu)];
const withoutArticle=text=>text.replace(/^(el|la|las|los|un|una) /u,'');
const plural=text=>text.endsWith('ón')?text.slice(0,-2)+'ones':text==='cóndor'?'cóndores':
  text+(/[aeiou]$/u.test(text)?'s':'es');
function slot(card){
  const {es,example}=card;
  if(!example || !card.translation)return;
  const tokens=keys(example);
  const pos=metadata(card).pos;
  const verb=pos==='Verbe' && resolveVerb(es,card);
  const forms=[es,withoutArticle(es)];
  if(verb)forms.push(conjugate(verb,'pres')[0]);
  if(['Nom','Adjectif'].includes(pos))forms.push(plural(withoutArticle(es)));
  for(const form of new Set(forms)){
    const target=keys(normalized(form)).map(m=>m[0]);
    if(!target.length || target.length>=tokens.length)continue;
    const hits=[];
    for(let i=0;i<=tokens.length-target.length;i++){
      if(target.every((w,j)=>normalized(tokens[i+j][0])===w))hits.push(i);
    }
    if(!hits.length)continue;
    // Distinguish the object pronoun in « ¿La maleta? La dejé… ».
    if(hits.length>1 && !(['la','las','los'].includes(es) && hits.length===2 &&
      example[tokens[hits[1]].index-2]==='?'))continue;
    const first=hits.at(-1),last=tokens[first+target.length-1];
    const start=tokens[first].index,end=last.index+last[0].length;
    return {before:example.slice(0,start),answer:example.slice(start,end),after:example.slice(end),pos};
  }
}

// Cloze only the observed form in its original translated example. Choices
// come from other examples in the same group, with like word classes first.
export function exampleLines(items,rows=[]){
  const covered=new Set(rows.map(row=>row.sense || row.headword));
  // Keep one full example in the book. Additional reviewed pairs are
  // practice-only and follow the same bilingual sense into narrower views.
  const observed=items.flatMap(source=>{
    const alternatives=(source.moreExamples || []).map(([example,translation])=>
      ({...source,example,translation}));
    return [source,...alternatives].map(card=>({card,...slot(card)}));
  }).filter(row=>row.answer);
  return observed.flatMap(({card,before,answer,after,pos})=>{
    const {es:headword,example:es,translation:fr}=card;
    if(!card.moreExamples && (covered.has(headword) || covered.has(keyFor(card))))return [];
    const options=[answer];
    for(const other of observed){
      if(other.pos!==pos || other.card.fr===card.fr)continue;
      const option=other.answer;
      if(!options.some(x=>normalized(x)===normalized(option)))options.push(option);
      if(options.length===4)break;
    }
    return [{aim:'En contexte',sense:keyFor(card),headword,es,fr,answer,before,after,frame:before+'@'+after,options}];
  });
}

// Build once, on demand. An authored sentence can be used anywhere its
// exact target occurs. Supporting words never become targets of the view.
let bySense;
function inheritedRows(items){
  if(!bySense){
    bySense=new Map();
    for(const [i,topic] of topics.entries()){
      const rows=topic.pack ? [...examples(topic.pack),...variations(topic.pack)] : venueLines(scenes[i]);
      for(const row of rows){
        const card=topic.items.find(c=>c.es===row.headword);
        if(!card)continue;
        const sense=keyFor(card);
        if(!bySense.has(sense))bySense.set(sense,[]);
        bySense.get(sense).push({...row,sense});
      }
    }
  }
  return items.flatMap(item=>bySense.get(keyFor(item)) || []);
}

export const scenes={15:'bus',16:'salsa',17:'cafe',18:'gym'};
export function practicePack(group,id,scene){
  const owner=parents.get(group);
  const social=socialRoles(owner?.id || id,group.items);
  const base=group.field ? inheritedRows(group.items) : venueLines(scene);
  const rows=base.concat(socialLines(social));
  rows.push(...exampleLines(group.items,rows));
  const artId=owner?.id || (group.field ? 'theme-0' : id);
  const byWord=new Map(group.items.map(item=>[item.es,item]));
  for(const row of rows){
    const card=row.sense ? null : byWord.get(row.headword);
    if(card)row.sense=keyFor(card);
  }
  return {...group,id,artId,rows,social,senseKeys:true};
}

// Eligibility follows the active level, including when switching levels in
// the middle of a conversation. No out-of-scope target as a fallback.
export function allows(pack,cards,mode){
  if(mode==='talk')return pack.social?.some(r=>r.pool.filter(c=>cards.includes(c)).length>=2);
  if(mode==='gap'||mode==='full')return pack.rows?.some(row=>cards.some(c=>row.sense ? keyFor(c)===row.sense : c.es===row.headword));
  return true;
}
