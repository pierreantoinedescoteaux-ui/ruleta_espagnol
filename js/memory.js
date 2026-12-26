// A cross-topic view of existing progress. It never owns a second set of grades.
import { uniqueCards } from './catalog.js';
import { studyCards } from './study-cards.js';
import { shuffle } from './flow.js';
import { lookupLabels } from './lookup-index.js';
import { membership } from './library.js';
import { metadata } from './taxonomy.js';
import { practicePack } from './group-practice.js';
import { keyFor } from './stars.js';
import { observe, evidenceFor, memoryBand, reviewPriority, bands } from './review.js';
import { roster, verbSense } from './verb-roster.js';
import { classify } from './target-kind.js';
import { byFrequency } from './frequency.js';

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
    const {pos,category,family,tags}=metadata(card);
    const inf=pos==='Verbe' && card.es.trim().normalize().toLowerCase();
    const fromForm=inf && graded.has(inf) && verbSense(st,all.get(inf))===card;
    const personal=!!card.id?.startsWith('mine-');
    const seen=!!((card.base && st.settings['rule:'+card.es]) || st.wordReview[key] || e.shown || e.known || e.recalled || e.assisted ||
      e.recognized || e.missed || fromForm || (!personal && prior.has(key)));
    const favorite=saved.has(key);
    const known=!!(card.base ? st.settings['rule:'+card.es] : e.known);
    const sentence=classify(card.es,pos)==='sentence';
    const themes=new Set([category,family,...tags]);
    if(personal)for(const group of membership(card))if(group.field!=='type')themes.add(group.title);
    inventory.push({card,personal,favorite,known,pos,themes,owned:seen || personal || favorite,
      sortable:!seen && !sentence && !card.base,
      band:seen ? memoryBand(st,card,now) : 4});
    if(sentence)continue;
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
export function listWords(inventory,scope='owned',query='',band='',{pos='',theme='',frequency=''}={}){
  const q=fold(query);
  const values=value=>Array.isArray(value) ? value : value==='' ? [] : [value];
  const scopes=values(scope),bands=values(band),types=values(pos),themes=values(theme);
  // Union within a filter, intersection across filters. Inventory order and
  // identities are preserved when two collections share a word.
  const rows=inventory.filter(row=>scopes.some(s=>s==='all' || row[s]) &&
    (!bands.length || bands.some(b=>b==='known' ? row.known : row.band===Number(b))) &&
    (!types.length || types.includes(row.pos)) && (!themes.length || themes.some(t=>row.themes.has(t))) &&
    (!q || lookupLabels(row.card).some(label=>fold(label).includes(q))))
    .sort((a,b)=>alphabetical.compare(sortKey(a.card),sortKey(b.card)));
  return byFrequency(rows,frequency);
}

export function memoryPack(st,items,title='Mémoire'){
  const pack=practicePack({items,title,field:'memory'},'memory');
  // Small bands still support recognition. Extra labels never become
  // targets, add evidence or appear in the book or Sprint.
  const distractors=items.length<4 ? uniqueCards.filter(c=>!c.base && classify(c.es,metadata(c).pos)!=='sentence') : [];
  return {...pack,artId:'theme-9',practiceItems:items,reviewOnly:true,distractors,
    priority:card=>reviewPriority(st,card)};
}

// Triage changes only familiarity. Passing a card never changes the schedule.
// Hold the shuffled order for one visit so skipped cards don't cycle immediately.
export function sortDeck(st,rows,random=Math.random){
  const queue=shuffle(rows.filter(r=>r.sortable).map(r=>r.card),random);
  const past=[];
  return {
    get size(){return queue.length},
    get position(){return past.length},
    get current(){return queue[past.length]},
    get added(){return past.filter(entry=>entry.choice!=='skip').map(entry=>entry.card)},
    choose(choice){
      const card=this.current;
      if(!card || !['skip','shown','known'].includes(choice))return;
      const before=st.evidence[keyFor(card)];
      past.push({card,choice,before:before && {...before}});
      if(choice==='shown' || (choice==='known' && !before?.known))observe(st,card,choice);
    },
    undo(){
      const entry=past.pop();
      if(!entry || entry.choice==='skip')return;
      const key=keyFor(entry.card);
      if(entry.before)st.evidence[key]=entry.before;
      else delete st.evidence[key];
    }
  };
}
