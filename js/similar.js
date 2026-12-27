// Spelling neighbours are an exercise filter, never accepted translations.
// Use the original bilingual cards (including local additions) throughout.
import { pairLimit } from './word-evidence.js';
import { uniqueCards } from './catalog.js';
import { metadata } from './taxonomy.js';
import { choiceDeck } from './target-kind.js';
import { keyFor } from './stars.js';
import { evidenceFor, resting, reviewPriority } from './review.js';
import { variants } from './phrase-variants.js';

const clean=text=>text.trim().toLowerCase().normalize('NFC').replace(/^(?:el|la|los|las|un|una|unos|unas) /u,'');
const bare=text=>clean(text).normalize('NFD').replace(/\u0301/g,'').normalize('NFC');
const valid=s=>s.length>=3 && s.length<=32 && /^[a-zñü]+$/u.test(s);
// A three-letter difference is useful on a long word, nonsense on "sol".
// Ordinary spelling tolerance already handles a missing acute accent.
const comparableWord=s=>s==='ir' || valid(s);
const budget=n=>n>=9 ? 3 : n>=6 ? 2 : 1;
export function distance(a,b){
  const n=a.length,m=b.length;
  const limit=budget(Math.min(n,m));
  if(a===b || Math.abs(n-m)>limit || !valid(a) || !valid(b))return Infinity;
  const costs=[0];
  for(let j=1;j<=m;j++)costs.push(j);
  for(let i=1;i<=n;i++){
    let diagonal=i-1,best=i;
    costs[0]=i;
    for(let j=1;j<=m;j++){
      const old=costs[j];
      costs[j]=Math.min(old+1,costs[j-1]+1,diagonal+Number(a[i-1]!==b[j-1]));
      best=Math.min(best,costs[j]);
      diagonal=old;
    }
    if(best>limit)return Infinity;
  }
  return costs[m]<=limit ? costs[m] : Infinity;
}

function comparable(a,b){
  if(a.fr===b.fr || variants(a.es,a.fr).includes(b.es) || variants(b.es,b.fr).includes(a.es))return false;
  const x=bare(a.es),y=bare(b.es);
  // Don't contrast a plural, gender variant or reflexive with its base.
  return ![x+'s',x+'es',x+'se'].includes(y) && ![y+'s',y+'es',y+'se'].includes(x) &&
    !(/[ao]$/.test(x) && /[ao]$/.test(y) && x.slice(0,-1)===y.slice(0,-1));
}

function groupPool(st,inventory,skip,now){
  const pool=[];
  for(const {card,kind,pos,seen} of inventory){
    if(kind!=='word' || pos==='Verbe conjugué' || card.base || !card.fr || card.contextOnly || skip.has(keyFor(card)))continue;
    const text=bare(card.es);
    if(!comparableWord(text))continue;
    const e=evidenceFor(st,card);
    pool.push({card,text,seen,pos,eligible:!resting(st,card,now) && (!e.known || e.missed),priority:seen?reviewPriority(st,card,now):0});
  }
  return pool;
}
export function personalPair(st,inventory,skip=new Set(),now=Date.now()){
  if(!st.confusions?.length)return;
  return findPair(st,groupPool(st,inventory,skip,now));
}
function findPair(st,pool){
  // Real substitutions beat generic neighbours. Use only current, safe
  // meanings in this scope. A resting peer may illustrate the difference,
  // but never make it a target before it is due.
  if(!st.confusions?.length)return;
  const lookup=new Map(pool.map(row=>[keyFor(row.card),row]));
  for(const [expected,actual] of st.confusions){
    const anchor=lookup.get(expected),peer=lookup.get(actual);
    if(!anchor?.seen || !anchor.eligible || !peer || !safePair(anchor.card,peer.card,true))continue;
    const cards=[anchor.card,peer.card];
    return {personal:true,seen:1+Number(peer.seen),cards,targets:peer.eligible?cards:[anchor.card]};
  }
}
export function similarGroup(st,inventory,skip=new Set(),now=Date.now()){
  const pool=groupPool(st,inventory,skip,now);
  const pair=findPair(st,pool);
  if(pair)return pair;
  // One of k+1 non-overlapping pieces must survive k edits. Index the
  // first two letters of each possible piece, plus single letters for
  // short words. No full dictionary scan for each familiar anchor.
  const buckets=new Map();
  for(const row of pool){
    const {text}=row;
    for(let i=0;i<text.length;i++){
      for(let n=1;n<=2 && i+n<=text.length;n++){
        if(n===1 && text.length>4)continue;
        const k=text.slice(i,i+n);
        if(!buckets.has(k))buckets.set(k,[]);
        buckets.get(k).push(row);
      }
    }
  }
  function candidates(text){
    const group=new Set(),parts=budget(text.length)+1;
    for(let i=0;i<parts;i++){
      const start=Math.floor(text.length*i/parts);
      const end=Math.min(start+2,Math.floor(text.length*(i+1)/parts));
      for(const r of buckets.get(text.slice(start,end)) || [])group.add(r);
    }
    return group;
  }
  const deck=choiceDeck([],st,x=>x);
  const anchors=pool.filter(r=>r.seen);
  const groups=[];
  for(const anchor of anchors){
    const matches=[];
    for(const row of candidates(anchor.text)){
      // A new word may join an existing family. Avoid filling the round
      // with incidental two-letter matches when there's a closer spelling.
      const d=distance(anchor.text,row.text);
      if(!Number.isFinite(d) || !comparable(anchor.card,row.card))continue;
      matches.push({...row,d});
    }
    if(!matches.length)continue;
    matches.sort((a,b)=>Number(b.seen)-Number(a.seen) || a.d-b.d ||
      Number(b.pos===anchor.pos)-Number(a.pos===anchor.pos) || b.priority-a.priority);
    // Use the quiz's collision guards (synonyms, alternative forms, glosses).
    const choices=matches.map(r=>r.card);
    const safe=new Set(deck.alternatives(anchor.card,undefined,choices));
    const rows=[anchor];
    for(const r of matches){
      if(!safe.has(r.card) || !rows.every(other=>comparable(r.card,other.card) &&
        Number.isFinite(distance(r.text,other.text))))continue;
      rows.push(r);
      if(rows.length===4 || !r.seen && rows.length>=3)break;
    }
    const targets=rows.filter(r=>r.eligible);
    if(rows.length<2 || !targets.length)continue;
    const seen=rows.filter(r=>r.seen).length;
    groups.push({seen,cards:rows.map(r=>r.card),targets:targets.map(r=>r.card),
      score:seen*100+Math.max(...targets.map(r=>r.priority))*2-rows[1].d*4+rows.length+
        rows.filter(r=>r.pos===anchor.pos).length-(targets.every(r=>r.seen && !r.priority)?400:0)});
  }
  groups.sort((a,b)=>b.score-a.score);
  if(groups.length)return groups[0];
  // A labelled demonstration for a new profile, never a silent global fallback.
  if(!skip.size && !anchors.length){
    const cards=['llegar','llevar'].map(es=>pool.find(r=>r.card.es===es)?.card);
    if(cards.every(Boolean))return {demo:true,seen:0,cards,targets:cards};
  }
}

// Only show the second meaning when we have an unambiguous bilingual
// entry. Don't change the grade or turn an approximate guess into a fact.
let index;
function lookup(raw,local=[]){
  const text=raw.trim().toLowerCase().normalize('NFC');
  if(!comparableWord(bare(text)))return;
  if(!index){
    index=new Map();
    for(const c of uniqueCards){
      if(!c.fr || c.base || c.contextOnly || !comparableWord(bare(c.es)))continue;
      for(const k of new Set([clean(c.es),c.es.trim().toLowerCase().normalize('NFC')])){
        if(!index.has(k))index.set(k,new Map());
        index.get(k).set(keyFor(c),c);
      }
    }
  }
  const exact=new Map(index.get(text)),bareRows=new Map(index.get(clean(text)));
  for(const c of local){
    if(!c.fr || c.base || c.contextOnly || clean(c.es)!==clean(text))continue;
    if(text===c.es.trim().toLowerCase().normalize('NFC'))exact.set(keyFor(c),c);
    bareRows.set(keyFor(c),c);
  }
  const choices=exact.size?exact:bareRows;
  if(choices.size===1)return [...choices.values()][0];
}
// An observed substitution is stronger evidence than visual resemblance.
// Keep automatic lookalikes and arbitrary guesses spelling-based. A real
// pair can also contrast two verbs, or peers in a single vocabulary class.
function related(a,b){
  const x=metadata(a),y=metadata(b);
  return x.pos===y.pos && (['Verbe','Numéral'].includes(x.pos) ||
    (x.category && x.category!=='Autres mots' && x.category===y.category &&
    ['Nom','Adjectif','Adverbe'].includes(x.pos)));
}
function safePair(a,b,observed=false){
  return !!(a && b && a.fr && b.fr && !a.base && !b.base && !a.contextOnly && !b.contextOnly &&
    comparableWord(bare(a.es)) && comparableWord(bare(b.es)) && bare(a.es)!==bare(b.es) &&
    (Number.isFinite(distance(bare(a.es),bare(b.es))) || observed && related(a,b)) &&
    comparable(a,b) &&
    choiceDeck([a],{},x=>x).alternatives(b).length);
}

// Remember only validated card identities. No transcript, timestamps, or
// invented recall for the other word. Rechecked against current data on use.
export function rememberPair(st,target,actual){
  const a=target?.source || target, b=actual?.source || actual;
  if(!safePair(a,b,true))return;
  const pair=[keyFor(a),keyFor(b)];
  if(pair[0]===pair[1] || !pair.every(id=>typeof id==='string' && id.length>0 && id.length<=512))return;
  const rest=(st.confusions || []).filter(([x,y])=>x!==pair[0] || y!==pair[1]);
  st.confusions=[pair,...rest].slice(0,pairLimit);
  return b;
}
export function rememberChoice(st,target,text){
  const card=target?.source || target;
  if(!text || !card || !comparableWord(bare(text)))return;
  return rememberPair(st,card,lookup(text,st.notebook?.cards));
}
export function contrastNote(input,expected,cards){
  if(!Number.isFinite(distance(bare(input),bare(expected))))return;
  const left=lookup(input,cards),right=lookup(expected,cards);
  if(!safePair(left,right))return;
  return left.es+' = '+left.fr+' · '+right.es+' = '+right.fr;
}
export function showContrast(parent,input,expected,cards){
  const text=contrastNote(input,expected,cards);
  if(!text)return;
  const box=document.createElement('div');
  box.className='word-contrast';
  const label=document.createElement('b');
  label.textContent='À ne pas confondre';
  box.append(label,document.createTextNode(text));
  parent.append(box);
  return true;
}
