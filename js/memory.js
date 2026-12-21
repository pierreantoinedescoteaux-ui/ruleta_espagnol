// A cross-topic view of existing progress. It never owns a second set of grades.
import { uniqueCards } from './catalog.js';
import { studyCards } from './study-cards.js';
import { metadata } from './taxonomy.js';
import { practicePack } from './group-practice.js';
import { keyFor } from './stars.js';
import { evidenceFor, memoryBand, reviewPriority, bands } from './review.js';
import { roster } from './verb-roster.js';
import { classify } from './target-kind.js';

export function memoryGroups(st,items,now=Date.now()){
  const groups=bands.map((title,band)=>({title,band,cards:[]}));
  for(const card of items)groups[memoryBand(st,card,now)].cards.push(card);
  return groups;
}

// Older builds sometimes kept just the topic result or exercise counters.
// Enrollment, unused counters and stale IDs after personal edits are not evidence.
function priorEncounters(st){
  const keys=new Set();
  for(const topic of Object.values(st.topicProgress || {})){
    for(const key of Object.keys(topic.records))keys.add(key);
  }
  for(const [id,counts] of Object.entries(st.flowSkills || {})){
    if(/^(words|recall|gap|full)\|/.test(id) && Object.values(counts).some(n=>n>0)){
      keys.add(id.slice(id.indexOf('|')+1));
    }
  }
  return keys;
}

export const wordStates=['À revoir','Vu','Rappelé','Ancré','À voir'];
export function memorySnapshot(st,now=Date.now()){
  const {all}=roster(st);
  const graded=new Set(Object.keys(st.items).map(key=>key.split('|')[0]));
  const prior=priorEncounters(st), saved=new Set(st.saved);
  const items=[], fresh=[], verbs=new Set(), inventory=[];
  for(const card of studyCards(st).values()){
    if(card.contextOnly)continue;
    const key=keyFor(card), e=evidenceFor(st,card);
    const pos=metadata(card).pos;
    const inf=pos==='Verbe' && card.es.trim().normalize().toLowerCase();
    const fromForm=inf && all.has(inf) && graded.has(inf);
    const personal=!!card.id?.startsWith('mine-');
    const seen=!!((card.base && st.settings['rule:'+card.es]) || st.wordReview[key] || e.shown || e.known || e.recalled || e.assisted ||
      e.recognized || e.missed || fromForm || (!personal && prior.has(key)));
    const favorite=saved.has(key);
    inventory.push({card,personal,favorite,owned:seen || personal || favorite,
      band:seen ? memoryBand(st,card,now) : 4});
    if(classify(card.es,pos)==='sentence')continue;
    if(!seen){
      if(['Nom','Verbe','Adjectif'].includes(pos) && !card.base && !personal)fresh.push(card);
      continue;
    }
    items.push(card);
    if(inf && all.has(inf))verbs.add(inf);
  }
  return {items,groups:memoryGroups(st,items,now),verbs:[...verbs],fresh,inventory};
}

const fold=text=>text.normalize('NFD').replace(/\p{M}/gu,'').trim().toLowerCase();
const sortKey=card=>card.es.replace(/^(el|la|los|las|un|una|unos|unas) /i,'');
const alphabetical=new Intl.Collator('es',{sensitivity:'base'});
export function listWords(inventory,scope='owned',query='',band=''){
  const q=fold(query);
  return inventory.filter(row=>(scope==='all' || row[scope]) &&
    (band==='' || row.band===Number(band)) &&
    (!q || fold(row.card.es+' '+row.card.fr).includes(q)))
    .sort((a,b)=>alphabetical.compare(sortKey(a.card),sortKey(b.card)));
}

export function memoryPack(st,items,title='Mémoire'){
  const pack=practicePack({items,title,field:'memory'},'memory');
  // Small bands still support recognition. Extra labels never become
  // targets, add evidence or appear in the book or Sprint.
  const distractors=items.length<4 ? uniqueCards.filter(c=>!c.base && classify(c.es,metadata(c).pos)!=='sentence') : [];
  return {...pack,artId:'theme-9',practiceItems:items,reviewOnly:true,distractors,
    priority:card=>reviewPriority(st,card)};
}
