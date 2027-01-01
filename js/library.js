// One read-only view of the catalog and the learner's current notebook.
// Keep course membership, item links and the original review IDs intact.
import {enrichedGroups,senseCount,hints} from './metadata-enrichment.js';
import {topics,places} from './catalog.js';
import {collections,facets,facetAliases,subjectAliases,extraLabels,metadata,wordClass} from './taxonomy.js';
import {wordGroups} from './word-building.js';
import {relatedLists,exampleLines,scenes} from './group-practice.js';
import {personalResults} from './notebook.js';
import {keyFor} from './stars.js';
import {supportingWords} from './sense-library.js';

const clean=s=>(s || '').trim().toLowerCase().normalize('NFD').replace(/n\u0303/g,'ñ')
  .replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const withoutArticle=s=>(s || '').trim().toLowerCase().normalize().replace(/^(?:(?:el|la|los|las|le|les|un|une|una|des) |l[’'])/,'');
const identity=c=>[c.es,c.fr].map(s=>s.trim().toLowerCase().normalize()).join('\n');
export const verbList=topics[7];
const verbCards=facets.find(f=>f.id==='type-Verbe').items;
const additionalVerbs=verbCards.filter(c=>!verbList.items.includes(c));
const groups=[...topics,...collections,...facets];
const labels=new Map();
const parents=new Map();
// A venue may have a composite practice group. Keep its authored cards
// (e.g. the three bus questions) and share additions with its topic.
const venueGroups=new Map();
for (const group of groups) {
  const i=topics.indexOf(group);
  if (wordGroups.includes(group) || group.field==='type' || group===verbList) continue;
  const names=[group.title,...(group.aliases||[]),facetAliases[group.title],subjectAliases[i],extraLabels[i]];
  const place=places.find(p=>p.slug===scenes[i]);
  if(place){
    venueGroups.set(group,place.group);
    // A broad search hint like "sport" cannot identify a gym card.
    names.push(place.slug,place.title,place.label,place.group.title);
  }
  for (const raw of names.filter(Boolean).flatMap(n=>n.split('|'))) {
    const key=clean(raw);
    if(!labels.has(key)) labels.set(key,new Set());
    labels.get(key).add(group);
  }
  // Only explicit subtheme links roll up. Never infer that an arbitrary
  // grammatical type belongs to every topic containing that type.
  if (group.field==='category') {
    const parent=relatedLists(group)[0];
    if(parent && parent!==group && !wordGroups.includes(parent) && parent!==verbList) parents.set(group,parent);
  }
}

// Conservative bilingual hints. A single spelling (e.g. gato = jack or
// cat) cannot identify a sense. Expand only after reviewing both labels.
// The suggestions dictionary stays lazy. Persist only the selected category
// on the card, so its parent groups work even before the next lookup.
const meanings=new Map(), ancestors=new Map();
const lookupKey=({es,fr,pos})=>JSON.stringify([es,fr,pos].map(s=>s?.trim().normalize()));
for(const [path] of enrichedGroups)if(path.length===3 && ['Animaux','Parties du corps'].includes(path[1])){
  const leaf=clean(path[2]);
  if(!ancestors.has(leaf))ancestors.set(leaf,new Set());
  ancestors.get(leaf).add(path[1]);
}
export function registerEnrichment(entries,classes){
  meanings.clear();
  if(entries.length!==senseCount)return;
  for(const [path,slots,contexts,rows] of enrichedGroups)for(const index of rows){
    const [es,fr,code]=entries[index];
    const key=lookupKey({es,fr,pos:classes[code]});
    meanings.set(key,{path,slots,contexts});
  }
}
export function enrichmentFor(card){
  const info=meanings.get(lookupKey(card));
  if(info)return {path:[...info.path],slots:[...info.slots],contexts:[...info.contexts]};
}

export function categoryHint(card) {
  const hint=card.pos==='Nom' && hints[withoutArticle(card.es)+' '+withoutArticle(card.fr)];
  return enrichmentFor(card)?.path.at(-1) || hint || '';
}

export function membership(card) {
  const set=new Set();
  for(const f of facets) if(f.field==='type' && f.title===card.pos) set.add(f);
  if(card.pos==='Verbe') set.add(verbList);
  const category=clean(card.category);
  const hint=!category || category==='a classer' ? categoryHint(card) : '';
  for(const label of [card.category,hint,...(card.tags||'').split(',')]){
    const key=clean(label);
    const parentsForLabel=ancestors.get(key);
    const keys=parentsForLabel?.size===1 ? [key,clean([...parentsForLabel][0])] : [key];
    for(const name of keys)for(const group of labels.get(name) || []){
      set.add(group);
      if(parents.has(group))set.add(parents.get(group));
    }
  }
  for(const group of set) if(venueGroups.has(group))set.add(venueGroups.get(group));
  return set;
}

// The application replaces the cards array on save/edit/delete. Cache by
// that array so a later edit or another learner cannot reuse stale matches.
const cache=new WeakMap();
function additions(cards) {
  if(cache.has(cards))return cache.get(cards);
  const byGroup=new Map([[verbList,[...additionalVerbs]]]);
  for(const card of cards) for(const group of membership(card)) {
    if(!byGroup.has(group))byGroup.set(group,[]);
    byGroup.get(group).push(card);
  }
  cache.set(cards,byGroup);
  return byGroup;
}

export function libraryItems(group,cards=[]) {
  const extra=additions(cards).get(group);
  if(!extra?.length)return group.items;
  // A previously imported sense may later ship (e.g. beber). Show one
  // editable row, at the same position, and preserve the learner's ID.
  const items=group.items.slice();
  const positions=new Map(items.map((c,i)=>[identity(c),i]));
  const senses=new Map(items.map((c,i)=>[keyFor(c),i]));
  for(const card of extra){
    const key=identity(card);
    const index=senses.get(keyFor(card)) ?? positions.get(key);
    if(index===undefined){
      positions.set(key,items.length);
      senses.set(keyFor(card),items.length);
      items.push(card);
    } else if(card.id?.startsWith('mine-'))items[index]=card;
  }
  return items;
}

// Extra vocabulary is usable in Libre. It cannot silently change a level's
// requirements or displace a reviewed dialogue sense.
export function withLibrary(pack,group,cards) {
  const items=libraryItems(group,cards);
  const extraWords=items.slice(group.items.length);
  if(!extraWords.length)return pack;
  // Examples entered by the learner can be used only when the exact
  // target can be hidden in its own ES/FR pair. No substitution by tag.
  const privateKeys=new Set(extraWords.filter(c=>c.id?.startsWith('mine-')).map(keyFor));
  const extraRows=exampleLines(extraWords).filter(r=>privateKeys.has(r.sense));
  return {...pack,extraWords,extraRows};
}

const extraIndex=new Map();
for(const card of supportingWords.items)for(const value of [card.es,card.fr,withoutArticle(card.es),withoutArticle(card.fr)]){
  const key=clean(value);
  if(!extraIndex.has(key))extraIndex.set(key,card);
}
export function libraryResults(cards,query,results) {
  const q=clean(query);
  // Keep established shortcuts in first place. A literal lookup that
  // also has a supporting sense can open the complete grouped result.
  if(q===clean(supportingWords.title)){
    return [{kind:'collection',collection:supportingWords.id,title:supportingWords.title,
      subtitle:'Lexique · '+supportingWords.items.length+' fiches',icon:'books'}];
  }
  if(q.length>=3){
    const match=extraIndex.get(q);
    if(match){
      const hit={kind:'collection',title:match.es,query:query.trim(),subtitle:'Lexique · Mots des expressions',icon:'books'};
      results=[...results.slice(0,1),hit,...results.slice(1,3)];
    }
  }
  const type=wordClass(q);
  const facet=type && facets.find(g=>g.field==='type' && g.title===type);
  // An Expressions section is a collection of lessons. The word-class
  // destination is where all expressions, including private ones, rotate.
  if(facet && type!=='Verbe'){
    const destination={kind:'collection',collection:facet.id,title:type,subtitle:facet.intro};
    results=[destination,...results.filter(r=>r.collection!==facet.id)].slice(0,4);
  }
  const shared=results.map(hit=>{
    const group=topics[hit.group] || groups.find(g=>g.id && g.id===hit.collection);
    if(!group)return hit;
    const items=libraryItems(group,cards);
    if(items===group.items)return hit;
    const n=hit.pos?items.filter(c=>metadata(c).pos===hit.pos).length:items.length;
    return {...hit,subtitle:hit.subtitle.replace(/\d+ fiches?$/,n+(n===1?' fiche':' fiches'))};
  });
  const unique=shared.some(h=>h.group===7 && !h.pos)
    ? shared.filter(h=>h.collection!=='type-Verbe') : shared;
  const personal=personalResults(cards,query,unique);
  // An alias like "Animaux" should lead to the combined list once, not a
  // second, smaller shelf. A direct word lookup still opens its editable card.
  return personal.filter(hit=>{
    if(!hit.collection?.startsWith('mine:') || hit.cardId || clean(hit.title)!==q)return true;
    return !shared.some(other=>{
      const group=topics[other.group] || groups.find(g=>g.id && g.id===other.collection);
      return group && labels.get(q)?.has(group);
    });
  });
}
