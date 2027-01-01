// The same inventory serves mixed practice, a single family and focused
// review. Keep authored lesson IDs so returning to a unit preserves credit.
import {exchangeFor} from './grammar-use.js';
import {lessons} from './rule-data.js';
import {contrasts,decisionFor,labels,families,decisions} from './grammar-context.js';
import {exampleId,useRecords,useScore,familyScores} from './grammar-memory.js';
import {pref,paceBounds} from './learning-policy.js';
import {today} from './goal-calendar.js';

export const familyNames={prep:'Prépositions',det:'Déterminants',pron:'Pronoms',
  verb:'Constructions verbales',link:'Liaisons',other:'Autres tournures'};
function makeItem({key,es,fr,start,end,choices,why,replies=[]}){
  const id='use-'+key+'-'+exampleId(es);
  const before=es.slice(0,start),after=es.slice(end);
  // Expand to a syntactic unit. Determiners travel with their noun,
  // governed prepositions with their verb, and time/place markers with
  // the following complement. Do not ask for arbitrary adjacent words.
  const prior=before.match(/[\p{L}]+\s+$/u)?.[0] || '';
  const next=after.match(/^\s+(?:(?:la|las|el|los|mi|una?)\s+)?[\p{L}]+/iu)?.[0] || '';
  const pairLeft=['destination-al','location','origin-del','origin','destination','personal-a',
    'pensar','sonar','contar','depender','thanks','future','obligation','duration','agreement',
    'clock','gustar-past','que','who','desire','negation','distance'];
  let a=start,b=end+next.length;
  if(prior && (pairLeft.includes(key) || !next && !es.slice(start,end).includes(' '))){a-=prior.length;b=end}
  if(key==='negation' && before==='No necesito ')a=0;
  if(key==='and'){a=start-prior.length}
  if(key==='range')a=Math.max(0,before.lastIndexOf('de '));
  if(key==='spatial' && es.slice(start,end).toLowerCase()==='entre')b=es.length-1;
  if(key==='existence')b=end+(after.match(/^\s+\p{L}+\s+\p{L}+/u)?.[0].length||0);
  const answer=es.slice(start,end).toLowerCase();
  return {key,kind:'regular',id,es,fr,why,answer,choices:choices.map(w=>w.toLowerCase()),
    cue:fr,prompt:before+'___'+after,accept:[],replies,
    transfer:{prompt:es.slice(0,a)+'___'+es.slice(b),answer:es.slice(a,b).toLowerCase(),accept:[]}};
}
export const variants={id:'situations',title:'Grammaire en contexte',type:'usage',art:'writing',
  items:contrasts.map(makeItem)};
const adaptive=lessons.filter(l=>l.type==='usage' || l.id==='para');
export const inventory=[variants,...adaptive].flatMap(lesson=>lesson.items.map(item=>
  ({lesson,item,key:decisionFor(lesson,item)})));
export const skillKeys=[...new Set(inventory.map(t=>t.key))];
export const scores=st=>familyScores(st,skillKeys);
export const drillGroups=[['all','Toutes les familles'],['duo','Déterminants et prépositions'],...Object.entries(familyNames),
  ...skillKeys.map(k=>[k,labels[k]])].map(([scope,title])=>({
  id:'uses-'+scope,title,scope,types:['usage','contrast']
}));
export const drillGroup=id=>drillGroups.find(g=>g.id===id);
export function eligible(key,scope){
  return scope==='all'||scope===families[key]||scope===key||
    scope==='duo' && simple(key) || Object.hasOwn(labels,scope) &&
    (partner(key,scope) || families[key]===families[scope]);
}
const simple=k=>['det','prep'].includes(families[k]);
const neighbors=[
  ['location','destination-al','destination','origin-del','origin','personal-a','article','transport'],
  ['article','plural','indefinite','indefinite-plural','stressed','demonstrative','possessive'],
  ['clock','appointment','day','until','range','since','duration','ago'],
  ['cause','purpose','recipient','route','deadline','payment','thanks'],
  ['pensar','sonar','contar','depender','verb-a','company'],
  ['object','indirect','double','reflexive','gustar','infinitive']
];
const partner=(a,b)=>a!==b && neighbors.some(group=>group.includes(a)&&group.includes(b));
function recent(r,item){
  return r?.date===today() && r.recent?.includes(exampleId(item.es));
}
export function drillRound(st,scope,rand=Math.random){
  const uses=useRecords(st);
  // A chosen use alternates with confusable neighbors, keeping the
  // required answer unpredictable even for a very narrow skill.
  const pool=inventory.filter(t=>eligible(t.key,scope)).map(t=>({...t,dice:rand()}));
  const order=[],keys=new Set(),used=new Set();
  const focused=Object.hasOwn(labels,scope);
  const size=Math.min(focused?5:8,pool.length);
  const seenFamily=new Set();
  while(order.length<size){
    const prior=order.at(-1);
    const rank=({key,item,dice})=>{
      const r=uses[key];
      const contrast=order.length%2 && partner(key,prior.key);
      // Compare matching nouns when both intentions use them naturally,
      // e.g. Voy al hotel / Estoy en el hotel.
      const tail=s=>s.toLowerCase().match(/\p{L}+/gu)?.at(-1);
      const paired=contrast && tail(item.es)===tail(prior.item.es);
      const focus=focused?(key===scope && !(order.length%2)?-150:partner(key,scope)?-20:0):0;
      // Both families should appear even after many misses on one side.
      const balance=scope==='duo' && !seenFamily.has(families[key])?-110:0;
      return balance+focus+dice+(recent(r,item)?80:0)+(r?.weak?-18:useScore(r)/10)+(keys.has(key)?24:0)
        +(prior?.item.answer===item.answer?12:0)+(paired?-15:contrast?-10:0)
        +(scope==='all' && !(order.length%2) && seenFamily.has(families[key])?12:0)
        +Math.min(6,r?.tries||0);
    };
    const pick=pool.filter(t=>!used.has(t.item.es)).map(t=>[rank(t),t]).sort(([a],[b])=>a-b)[0]?.[1];
    if(!pick)break;
    used.add(pick.item.es);keys.add(pick.key);seenFamily.add(families[pick.key]);
    const guided=!order.length && !uses[pick.key]?.tries && pref(st.settings,'grammarSupport')!=='recall';
    order.push({...pick,guided,drill:true});
  }
  return order;
}
// No compulsory ladder. A single unaided decision can widen a simple
// gap. Keep manual practice and a request for help authoritative.
export function drillTurn(st,task){
  const {lesson,item,retry,guided,mode}=task;
  const support=mode && mode!=='auto'?mode:pref(st.settings,'grammarSupport');
  const key=decisionFor(lesson,item),r=useRecords(st)[key];
  const band=pref(st.settings,'paceBand'),[low,high]=paceBounds(band);
  const w=r?.window||'';
  const pct=100*w.replaceAll('0','').length/(w.length||1);
  const auto=band!=='off' && support==='auto' && !retry;
  const help=auto && (task.needsHelp || w.length>=2 && pct<low && w.endsWith('00') && !r?.scaffold);
  if(!retry && (support==='guided'||support==='auto' && (guided||help)))return {stage:'choice',item};
  if(auto && r && !r.weak && pct>high){
    const fast=simple(key) && pref(st.settings,'grammarFast');
    if(r.solo>=(fast?2:4) && item.replies && !recent(r,item)){
      return {stage:'sentence',item:{...item,answer:item.es,accept:item.replies}};
    }
    if(r.solo>=(fast?1:3) && item.transfer?.answer.includes(' '))return {stage:'phrase',item:{...item,...item.transfer}};
  }
  return {stage:'recall',item};
}

// An optional challenge in a guided lesson must fit the words in the
// current batch. Use a checked target and never transplant a translation.
export function embeddedItem(st,cards,avoid=new Set()){
  const uses=useRecords(st),pool=[];
  for(const c of cards){
    if(c.personal || c.private || c.id?.startsWith('mine-') || c.source?.id?.startsWith('mine-'))continue;
    for(const [es,fr] of [[c.example,c.translation],...(c.moreExamples||[])]){
      if(!es || !fr || es.length>100)continue;
      for(const {key,start,end} of decisions(es)){
        const r=uses[key];
        if(!simple(key)||avoid.has(key)||!r?.weak||recent(r,{es}))continue;
        const answer=es.slice(start,end).toLowerCase();
        const sample=inventory.find(t=>t.key===key && t.item.answer===answer);
        if(!sample)continue;
        // The example's own feedback may name a different noun or place.
        const why=labels[key]+'. '+sample.item.es+' · '+sample.item.fr;
        const item=makeItem({key,es,fr,start,end,choices:sample.item.choices,why});
        pool.push({item,key,score:r.misses||0});
      }
    }
  }
  return pool.sort((a,b)=>b.score-a.score)[0]?.item;
}

// Count actual independent answers, including added examples. First look
// for the same decision, then a meaningful contrast in the selected family.
// Keep the second situation for another day except a deliberate focus on
// a use that exists only in that second conversation.
export function drillExchange(st,round,scope,day){
  const targets=new Set(round.filter(t=>!t.incorrect).map(t=>decisionFor(t.lesson,t.item)));
  const options=[];
  for(const lesson of adaptive){
    const first=exchangeFor(lesson);
    const previous=st.ruleProgress?.[lesson.id]?.[first.item.id];
    for(const task of [first,exchangeFor(lesson,'later')]){
      const {item}=task,key=decisionFor(lesson,item);
      if(!eligible(key,scope))continue;
      if(task!==first && key!==scope && (!previous?.solo || previous.weak || !previous.days.some(d=>d<day)))continue;
      const row=st.ruleProgress?.[lesson.id]?.[item.id];
      if(row?.solo && !row.weak || round.some(t=>t.item.es===item.es))continue;
      const rank=(key===scope?0:targets.has(key)?2:4)+(row?.weak?-1:0);
      options.push({task,rank});
    }
  }
  return options.sort((a,b)=>a.rank-b.rank)[0]?.task;
}
