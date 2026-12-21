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

export function memorySnapshot(st,now=Date.now()){
  const {all}=roster(st);
  const graded=new Set(Object.keys(st.items).map(key=>key.split('|')[0]));
  const items=[], fresh=[], verbs=new Set();
  for(const card of studyCards(st).values()){
    if(card.contextOnly)continue;
    const key=keyFor(card), e=evidenceFor(st,card);
    const pos=metadata(card).pos;
    const inf=pos==='Verbe' && card.es.trim().normalize().toLowerCase();
    if(classify(card.es,pos)==='sentence')continue;
    const fromForm=inf && all.has(inf) && graded.has(inf);
    if(!st.wordReview[key] && !e.shown && !e.known && !e.recalled && !fromForm){
      if(['Nom','Verbe','Adjectif'].includes(pos) && !card.base && !card.id?.startsWith('mine-'))fresh.push(card);
      continue;
    }
    items.push(card);
    if(inf && all.has(inf))verbs.add(inf);
  }
  return {items,groups:memoryGroups(st,items,now),verbs:[...verbs],fresh};
}

export function memoryPack(st,items,title='Mémoire'){
  const pack=practicePack({items,title,field:'memory'},'memory');
  // Small bands still support recognition. Extra labels never become
  // targets, add evidence or appear in the book or Sprint.
  const distractors=items.length<4 ? uniqueCards.filter(c=>!c.base && classify(c.es,metadata(c).pos)!=='sentence') : [];
  return {...pack,artId:'theme-9',practiceItems:items,reviewOnly:true,distractors,
    priority:card=>reviewPriority(st,card)};
}
