import { lessonStage } from './word-lesson.js';
import { estimatedFromParts, placementMark } from './review.js';
// A cross-topic view of existing progress. It never owns a second set of grades.
import { topics, uniqueCards } from './catalog.js';
import { studyCards } from './study-cards.js';
import { shuffle } from './flow.js';
import { lookupLabels } from './lookup-index.js';
import { libraryItems, membership } from './library.js';
import { assignedCategory } from './notebook.js';
import { metadata } from './taxonomy.js';
import { practicePack } from './group-practice.js';
import { keyFor } from './stars.js';
import { observe, evidenceFor, memoryBand, reviewDate, reviewPriority, resting, sprintReady, bands } from './review.js';
import { roster, verbSense } from './verb-roster.js';
import { classify } from './target-kind.js';
import { accepts } from './filter-menu.js';
import { byFrequency } from './frequency.js';
import { wordStrength } from './sentence-memory.js';
import { estimateFor } from './transfer-evidence.js';
import { wordParts } from './word-parts.js';
import { supportingWords, awaitsPractice } from './sense-library.js';
import { genderFor } from './word-hints.js';

export { reviewableWords } from './adaptive-review.js';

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

// Units are actual book memberships. A topical tag can be broader than the
// book (e.g. Course à pied), so keep the two filters independent.
const course=new Map(uniqueCards.map(c=>[keyFor(c),c]));
const support=new Set(supportingWords.items);
const unitIndex=new Map();
for(const topic of topics)for(const card of libraryItems(topic)){
  const key=keyFor(card);
  if(!unitIndex.has(key))unitIndex.set(key,new Set());
  unitIndex.get(key).add(topic.title);
}

export const wordStates=['À revoir','Vu','Rappelé','Ancré','À voir'];
export function memorySnapshot(st,now=Date.now()){
  const {all}=roster(st);
  const graded=new Set(Object.keys(st.items).map(key=>key.split('|')[0]));
  const prior=priorEncounters(st), saved=new Set(st.saved);
  const items=[], fresh=[], verbs=new Set(), inventory=[];
  const cards=studyCards(st);
  // Include the reviewed supporting senses in the browser even before the
  // first encounter. Keep the existing study and review pools unchanged.
  for(const card of support)if(!cards.has(keyFor(card))){
    cards.set(keyFor(card),card);
  }
  for(const card of cards.values()){
    if(card.contextOnly)continue;
    const key=keyFor(card), e=evidenceFor(st,card);
    const original=course.get(key);
    const data=metadata(card);
    const shared=original && original!==card && metadata(original);
    const pos=data.pos || shared?.pos || 'Non précisé';
    const inf=pos==='Verbe' && card.es.trim().normalize().toLowerCase();
    const sense=inf && verbSense(st,all.get(inf));
    const conjugable=!!sense && keyFor(sense)===key;
    const fromForm=conjugable && graded.has(inf);
    const personal=!!card.id?.startsWith('mine-');
    const seen=!awaitsPractice(st,card) && !!((card.base && st.settings['rule:'+card.es]) || st.wordReview[key] || e.shown || e.known || e.recalled || e.assisted ||
      e.recognized || e.missed || e.context || e.sentenceRun || fromForm || ((!personal || original) && prior.has(key)));
    const favorite=saved.has(key);
    const known=!!(card.base ? st.settings['rule:'+card.es] : e.known);
    const kind=classify(card.es,pos,card.frame);
    const category=assignedCategory(data.category) || shared?.category || '';
    const family=shared?.family || data.family;
    const themes=new Set([category,family,...data.tags].filter(Boolean));
    const units=new Set(unitIndex.get(key));
    if(shared)for(const title of [shared.category,shared.family,...shared.tags])themes.add(title);
    if(personal)for(const group of membership(card)){
      if(group.field!=='type')themes.add(group.title);
      if(topics.includes(group))units.add(group.title);
    }
    const band=seen ? memoryBand(st,card,now) : 4;
    const score=seen || wordParts(card).length ? wordStrength(st,card,now) : 0;
    inventory.push({card,personal,favorite,known,pos,themes,units,kind,band,seen,unseen:!seen,
      course:!!original,conjugable,owned:seen || personal || favorite,difficult:e.difficultSince!=null,
      gender:pos==='Nom' ? genderFor(card) : '', family,category,
      score:seen || score ? score : null,estimated:estimatedFromParts(st,card,score),
      ...(!seen && estimateFor(st,card)?{expected:true}:{}),
      due:seen ? reviewDate(st,card) : undefined,last:st.wordReview[key]?.last,
      sprint:seen && sprintReady(st,card),mark:card.base ? '' : placementMark(e),
      sortable:!seen && kind!=='sentence' && !card.base});
    if(kind==='sentence')continue;
    if(!seen){
      if(['Nom','Verbe','Adjectif'].includes(pos) && !card.base && !personal && !support.has(card))fresh.push(card);
      continue;
    }
    items.push(card);
    if(conjugable)verbs.add(inf);
  }
  return {items,groups:memoryGroups(st,items,now),verbs:[...verbs],fresh,inventory};
}

const fold=text=>text.normalize('NFD').replace(/\p{M}/gu,'').trim().toLowerCase();
const sortKey=card=>card.es.replace(/^(el|la|los|las|un|una|unos|unas) /i,'');
const alphabetical=new Intl.Collator('es',{sensitivity:'base'});
const french=new Intl.Collator('fr',{sensitivity:'base'});
const values=value=>Array.isArray(value) ? value : value==null || value==='' ? [] : [value];
const sorts={
  weak:(a,b)=>(a.score ?? Infinity)-(b.score ?? Infinity),
  strong:(a,b)=>(b.score ?? -1)-(a.score ?? -1),
  due:(a,b)=>(a.due ?? Infinity)-(b.due ?? Infinity),
  recent:(a,b)=>(b.last || 0)-(a.last || 0),
  fr:(a,b)=>french.compare(a.card.fr,b.card.fr),
  es:(a,b)=>alphabetical.compare(sortKey(a.card),sortKey(b.card))
};

export function listWords(inventory,scope='owned',query='',band='',filters={}){
  const q=fold(query);
  const {view='all',frequency='',sort='',exclude={}}=filters;
  const included={...filters,scope,band};
  const facets=['scope','band','pos','kind','gender','family','theme','unit','score','mark']
    .map(key=>[key,values(included[key]),values(exclude[key])])
    .filter(([,yes,no])=>yes.length || no.length);
  function matches(row,key,value){
    if(key==='scope')return value==='all' || row[value];
    if(key==='band')return value==='known' || value==='sprint' ? row[value] : row.band===Number(value);
    if(key==='theme' || key==='unit')return row[key+'s'].has(value);
    if(key==='score')return row.score!=null && Number(value)===Math.floor(row.score/25)*25;
    if(key==='mark')return !row.card.base && value===(row.mark || 'none');
    return row[key]===value;
  }
  // A private copy may omit English, the article, or catalog aliases.
  // Search both labels for that same key without creating a duplicate.
  // Match at word boundaries so French 'nager' cannot bulk-mark 'teenager'.
  const contains=card=>lookupLabels(card).some(label=>{
    const text=fold(label);
    for(let i=text.indexOf(q);i>=0;i=text.indexOf(q,i+1)){
      if(!i || !/[\p{L}\p{N}]/u.test(text[i-1]))return true;
    }
    return false;
  });
  const rows=inventory.filter(row=>(view==='all' || row[view]) &&
    (!filters.shelf || filters.shelf.has(keyFor(row.card))) &&
    facets.every(([key,yes,no])=>accepts(value=>matches(row,key,value),yes,no)) &&
    (!q || contains(row.card) || row.card.catalogKey && course.has(row.card.catalogKey) && contains(course.get(row.card.catalogKey))))
    .sort(sorts.es);
  const ordered=byFrequency(rows,frequency);
  if(q && !frequency && !sort){
    const exact=row=>lookupLabels(row.card).some(label=>fold(label)===q);
    ordered.sort((a,b)=>Number(exact(b))-Number(exact(a)));
  }
  return Object.hasOwn(sorts,sort) ? ordered.sort(sorts[sort]) : ordered;
}

// A French vocabulary cue never implies that a particular conjugation
// needs work. Keep active lexical misses, and respect intentional breaks.
export function verbVocabulary(st,now=Date.now(),learning=false){
  const {inventory}=memorySnapshot(st,now);
  return listWords(inventory,'all','','',{pos:'Verbe',kind:'word'})
    // A mention or a conjugated form makes a word visible in Mes mots.
    // Sens des verbes follows its actual lexical stage across both routes.
    .filter(({card,unseen,band})=>learning ? !!lessonStage(st,card,now) :
      unseen || band===0 && !resting(st,card,now) &&
        (evidenceFor(st,card).missed ?? st.wordReview[keyFor(card)]?.missed))
    .map(row=>row.card);
}

// Apply an absolute level using the same reversible command as a single
// check. Undo owns only the placement fields. Preserve intervening study,
// and never reinstate a mark that a newer answer or manual change removed.
export function placeWords(st,cards,level,now=Date.now()){
  if(!['known','mastered','retired','clear'].includes(level))throw new RangeError('Niveau inconnu');
  return placeLevels(st,Array.from(cards,c=>[c,level]),now);
}

export function placeLevels(st,pairs,now=Date.now()){
  if(pairs.some(([,level])=>!['known','mastered','retired','clear'].includes(level)))throw new RangeError('Niveau inconnu');
  const changes=new Map();
  const fields=['known','mastered','knownDue','verify'];
  const read=row=>fields.map(k=>row[k]);
  for(const [card,level] of pairs){
    const source=card.source || card;
    if(card.base || card.contextOnly || source.base || source.contextOnly)continue;
    const key=keyFor(source), row=st.evidence[key];
    const old=placementMark(row) || 'clear';
    if(old===level)continue;
    const before=row && read(row);
    if(old==='retired')observe(st,card,'mastered',now);
    if(level!=='clear')observe(st,card,level,now);
    else if(old!=='retired')observe(st,card,old,now);
    changes.set(key,{before,after:read(st.evidence[key]),last:st.wordReview[key]?.last});
  }
  return {count:changes.size,undo(save){
    const restored=new Map();
    for(const [key,{before,after,last}] of changes){
      const row=st.evidence[key];
      if(!row || st.wordReview[key]?.last!==last || !fields.every((k,i)=>row[k]===after[i]))continue;
      restored.set(key,{...row});
      fields.forEach((k,i)=>{
        if(before?.[i]===undefined)delete row[k];
        else row[k]=before[i];
      });
      if(!before && !Object.keys(row).length)delete st.evidence[key];
    }
    if(save && save({staged:true})===false){
      for(const [key,row] of restored)st.evidence[key]=row;
      return false;
    }
    changes.clear();
    return restored.size;
  }};
}

export function memoryPack(st,items,title='Mémoire'){
  const pack=practicePack({items,title,field:'memory'},'memory');
  // Small bands still support recognition. Extra labels never become
  // targets, add evidence or appear in the book or Sprint.
  const distractors=items.length<4 ? uniqueCards.filter(c=>!c.base && classify(c.es,metadata(c).pos,c.frame)!=='sentence') : [];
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
