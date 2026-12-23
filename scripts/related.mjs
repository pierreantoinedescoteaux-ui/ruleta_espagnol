// Offline editor report. Never change a card, publish a link or inspect a learner save.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { topics, places, uniqueCards } from '../js/catalog.js';
import { metadata, collections } from '../js/taxonomy.js';
import { subjectLinks } from '../js/connections.js';
import { keyFor } from '../js/stars.js';
import { discover } from './subject.mjs';

const norm=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const distinct=xs=>[...new Set(xs)];
const compare=(a,b)=>a<b?-1:a>b?1:0;
const byId=(a,b)=>compare(a.id,b.id);
const aliasesFor=group=>typeof group?.aliases==='string'?group.aliases.split('|'):group?.aliases||[];
const labels=group=>[group.title,...aliasesFor(group)].map(norm).filter(Boolean);
const catalog=[
  ...topics.map((t,i)=>({...t,id:'theme-'+i})),
  ...collections.map(t=>({...t,id:'collection-'+t.id})),
];
const venueNames=v=>[v.label,v.slug,...v.aliases.split('|')].map(norm);

function sense(item) {
  const {es,fr}=item;
  const id=keyFor(item);
  const {pos,family,category,tags}=metadata(item);
  return {id,es,fr,pos,family,category,tags:tags.sort()};
}
const records=uniqueCards.map(sense).sort(byId);
// The same ES/FR pair can already have a named key (e.g. cafe.agua).
// Accept no unverified IDs from imported drafts.
const pair=({es,fr})=>JSON.stringify([es,fr]);
const byPair=new Map(records.map(r=>[pair(r),r]));
const index=new Map();
for (const row of records) for(const tag of row.tags) {
  if(!index.has(tag))index.set(tag,[]);
  index.get(tag).push(row);
}
function strings(values) {
  if(values==null)return [];
  if(typeof values==='string')return values.split(',').map(x=>x.trim()).filter(Boolean);
  if(!Array.isArray(values)||!values.every(x=>typeof x==='string'))throw new Error('Use strings for tags and keywords.');
  return values;
}

function report(input,source) {
  const title=source?.title || input.title.trim();
  if(!title || !norm(title))throw new Error('Supply a subject or a draft with a title.');
  const venue=places.find(v=>v.group.title===title ||
    (!source && venueNames(v).includes(norm(title))) ||
    (source && v.group.items.length===source.items.length && v.group.items.every(c=>source.items.includes(c))));
  const items=input.items ?? source?.items ?? venue?.group.items ?? [];
  if(!Array.isArray(items) || items.some(c=>typeof c?.es!=='string'||!c.es.trim()||typeof c.fr!=='string'||!c.fr.trim()))
    throw new Error('Each item needs a Spanish es and a French fr.');
  // Identify a venue's shared tags without assuming its UI label is unique.
  const shared=venue?metadata(venue.group.items[0]).tags.filter(t=>
    venue.group.items.every(item=>metadata(item).tags.includes(t))):[];
  const hints=[...strings(source?.relatedCategories),...strings(input.keywords),...strings(input.tags),
    ...(input.items||[]).flatMap(item=>[...strings(item.tags),...strings(item.category)])];
  const venues=places.filter(v=>hints.some(h=>venueNames(v).includes(norm(h))));
  const seed=distinct([title,...hints,...shared,...venues.map(v=>v.group.title)]);
  const names=new Set(seed.map(norm));
  const discovery=discover(...seed);
  const direct=new Set(discovery.cards.filter(c=>c.direct).map(c=>c.id));
  const core=new Map(), review=[];
  const rows=items.map(item=>{
    const {es,fr,en,example,translation,tip}=item;
    const known=byPair.get(pair(item));
    const id=known?.id || keyFor({es,fr});
    if(!known || core.has(id))review.push({es,fr,issue:known?'duplicate':'unverified',
      otherSenses:records.filter(r=>norm(r.es)===norm(es)).map(r=>r.id)});
    if(known)core.set(id,known);
    return {id,es,fr,en,example,translation,moreExamples:item.moreExamples,tip,meta:known,providedTags:[...strings(item.tags)].sort(),pos:item.pos,category:item.category};
  }).sort(byId);
  const seen=new Set(items.map(c=>norm(c.es)));
  const leads=new Map();
  function suggest(card,reason,confidence){
    if(core.has(card.id)||seen.has(norm(card.es)))return;
    if(!leads.has(card.id))leads.set(card.id,{...card,reasons:[],confidence});
    leads.get(card.id).reasons.push(reason);
  }
  // A match in an example alone is not evidence of a related meaning.
  for(const r of records){
    const tag=r.tags.find(t=>names.has(norm(t)));
    if(tag)suggest(r,'tag · '+tag,'high');
    else if(names.has(norm(r.category)))suggest(r,'category · '+r.category,'high');
    else if(direct.has(r.id) && [r.es,r.fr].some(word=>names.has(norm(word))))
      suggest(r,'headword · '+r.es,'medium');
  }
  // A sibling pack in the same venue is weak evidence. Require a shared noun
  // in a reviewed phrase to propose its siblings, never the whole pack.
  if(venue){
    const nouns=[...core.values()].sort(byId).filter(r=>r.pos==='Nom').map(r=>norm(r.es)
      .replace(/^(el|la|las|los|un|una) /,'')).filter(s=>s.length>=3);
    const related=records.filter(r=>r.tags.includes(venue.label));
    const sameCategory=new Map();
    for(const r of related){
      const noun=nouns.find(n=>(' '+norm(r.es)+' ').includes(' '+n+' '));
      if(noun)sameCategory.set(JSON.stringify([r.family,r.category]),noun);
    }
    for(const r of related){
      const noun=sameCategory.get(JSON.stringify([r.family,r.category]));
      if(noun)suggest(r,'context · '+venue.label+' · '+noun,'medium');
    }
  }
  // A single shared word like "water" or "tired" must not import every
  // beverage or physical state. Use only dense, repeatedly supported links.
  const anchors=new Set([...core.keys(),...[...leads.values()].filter(r=>r.confidence==='high').map(r=>r.id)]);
  // A reviewed companion book can grow without losing its existing links.
  // Still require two anchors, and never promote suggestions to a role.
  const books=new Set(source ? subjectLinks(source).categories.map(link=>link.target.title) : []);
  for(const [tag,words] of index){
    const overlap=words.filter(w=>anchors.has(w.id));
    const dense=overlap.length*2>=words.length;
    if(overlap.length<2 || !dense && !books.has(tag))continue;
    for(const word of words){
      if(!overlap.some(r=>r.family===word.family))continue;
      suggest(word,(dense?'overlap':'book')+' · '+tag+' · '+overlap.length+'/'+words.length,'medium');
    }
  }
  const categories=new Map();
  for(const term of leads.values()){
    const id=JSON.stringify([term.family,term.category]);
    if(!categories.has(id))categories.set(id,{id,title:term.category,family:term.family,terms:[]});
    term.reasons.sort();
    categories.get(id).terms.push(term);
  }
  const groups=[...categories.values()].map(group=>{
    const terms=group.terms.sort((a,b)=>compare(a.confidence,b.confidence)||byId(a,b));
    const reasons=distinct(terms.flatMap(term=>term.reasons));
    const count=terms.filter(t=>t.confidence==='high').length;
    return {...group,reasons,confidence:count?'high':'medium',score:2*count+terms.length};
  }).sort((a,b)=>b.score-a.score||byId(a,b));
  const id=source?.id || 'draft-'+norm(title).replaceAll(' ','-');
  const aliases=distinct([...aliasesFor(source),...strings(venue?.aliases?.split('|'))]).sort();
  const fingerprint=createHash('sha256').update(JSON.stringify({id,title,rows,groups,aliases,seed:seed.sort()})).digest('hex');
  return {id,title,fingerprint,reviewRequired:true,sourceCount:items.length,matched:core.size,senses:rows,review,groups};
}

export function recommend(input) {
  const data=typeof input==='string'?{title:input}:input;
  if(typeof data?.title!=='string')throw new Error('Supply a subject title.');
  const name=norm(data.title);
  if(!name)throw new Error('Supply a subject title.');
  const venue=places.find(v=>venueNames(v).includes(name));
  const source=data.items?null:catalog.find(g=>norm(g.title)===name)
    || catalog.find(g=>g.title===venue?.group.title || (venue?.group.items.length===g.items.length &&
      venue.group.items.every(c=>g.items.includes(c)))) || catalog.find(g=>labels(g).includes(name));
  return report(data,source);
}
export function reviewCatalog(){
  return catalog.map(group=>report({title:group.title},group));
}
export function changed(reports,baseline){
  const hashes=Array.isArray(baseline)?Object.fromEntries(baseline.map(r=>[r.id,r.fingerprint])):baseline;
  return reports.filter(r=>hashes[r.id]!==r.fingerprint);
}
function summary(r) {
  const lines=r.groups.map(g=>'  '+g.family+' / '+g.title+' ['+g.confidence+'] '+g.terms.map(t=>t.es).join(', '));
  return [r.id+' · '+r.title+' · '+r.matched+'/'+r.sourceCount+' matched · '+r.review.length+' flags',...lines].join('\n');
}
const json=path=>JSON.parse(readFileSync(path==='-'?0:path,'utf8'));
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const {values,positionals}=parseArgs({allowPositionals:true,options:{
    all:{type:'boolean'},summary:{type:'boolean'},since:{type:'string'},input:{type:'string'},
  }});
  const [title,...keywords]=positionals;
  if([values.all,values.input,title].filter(Boolean).length!==1)
    throw new Error('Choose a subject title, --input file.json or --all.');
  if(values.since && !values.all)throw new Error('--since requires --all');
  const reports=values.all ? reviewCatalog() : [recommend(values.input?json(values.input):{title,keywords})];
  const rows=values.since?changed(reports,json(values.since)):reports;
  console.log(values.summary?rows.map(summary).join('\n'):JSON.stringify(values.all?rows:rows[0],null,2));
}
