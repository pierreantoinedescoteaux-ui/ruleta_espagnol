// Spelling neighbours are an exercise filter, never accepted translations.
// Use the original bilingual cards (including local additions) throughout.
import { uniqueCards } from './catalog.js';
import { choiceDeck } from './target-kind.js';
import { keyFor } from './stars.js';
import { evidenceFor, resting, reviewPriority } from './review.js';
import { variants } from './phrase-variants.js';

const clean=text=>text.trim().toLowerCase().normalize('NFC').replace(/^(?:el|la|los|las|un|una|unos|unas) /u,'');
const bare=text=>clean(text).normalize('NFD').replace(/\u0301/g,'').normalize('NFC');
const valid=s=>s.length>=3 && s.length<=32 && /^[a-zñü]+$/u.test(s);
// A three-letter difference is useful on a long word, nonsense on "sol".
// Ordinary spelling tolerance already handles a missing acute accent.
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

export function similarGroup(st,inventory,skip=new Set(),now=Date.now()){
  const pool=[];
  for(const {card,kind,pos,seen} of inventory){
    if(kind!=='word' || pos==='Verbe conjugué' || card.base || !card.fr || card.contextOnly || skip.has(keyFor(card)))continue;
    const text=bare(card.es);
    if(!valid(text))continue;
    const e=evidenceFor(st,card);
    pool.push({card,text,seen,pos,eligible:!resting(st,card,now) && (!e.known || e.missed),priority:seen?reviewPriority(st,card,now):0});
  }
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
export function contrastNote(input,expected,cards){
  const a=clean(input),b=clean(expected);
  if(!Number.isFinite(distance(bare(a),bare(b))))return;
  if(!index){
    index=new Map();
    for(const c of uniqueCards){
      if(!c.fr || c.base || c.contextOnly || !valid(bare(c.es)))continue;
      for(const k of new Set([clean(c.es),c.es.trim().toLowerCase().normalize('NFC')])){
        const other=index.get(k);
        if(!index.has(k))index.set(k,c);
        else if(other?.fr!==c.fr)index.set(k,null);
      }
    }
  }
  const find=(s,raw)=>cards?.find(c=>c.es===raw) || index.get(raw.trim().toLowerCase().normalize('NFC')) || index.get(s);
  const left=find(a,input),right=find(b,expected);
  if(!left || !right || !comparable(left,right) || !choiceDeck([left],{},x=>x).alternatives(right).length)return;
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
