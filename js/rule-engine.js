// Evidence belongs to one transfer task, independent of vocabulary and XP.
import { checkWord, evidenceFor } from './review.js';

const safe = id => /^[a-z0-9][a-z0-9-]{0,63}$/.test(id) && !Object.hasOwn(Object.prototype,id);
const record = o => !!o && typeof o==='object' && !Array.isArray(o);
export function validRules(map){
  return record(map) && Object.entries(map).every(([id,entries])=>safe(id) && record(entries) &&
    Object.entries(entries).every(([key,v])=>safe(key) && record(v) &&
      ['tries','guided','solo','written','misses'].every(k=>Number.isSafeInteger(v[k]) && v[k]>=0) &&
      typeof v.weak==='boolean' && Array.isArray(v.days) && v.days.length<=2 &&
      v.days.every(day=>typeof day==='string' && /^\d{4}-\d{2}-\d{2}$/.test(day))));
}

export function assessRule(item,input,spoken=false) {
  const solutions=[item.answer,...(item.accept||[])];
  if (item.prompt.includes('___')) solutions.push(...solutions.map(x=>item.prompt.replace('___',x)));
  const results=solutions.map(es=>checkWord(input,{es}));
  if(results.includes('exact'))return 'exact';
  if(results.includes('accent'))return spoken?'exact':'accent';
  return 'miss';
}

export function registerRule(st,{lesson,item},result,{aided=false,spoken=false,day}) {
  const rows=((st.ruleProgress??={})[lesson.id]??={});
  const v=rows[item.id]??={tries:0,guided:0,solo:0,written:0,misses:0,weak:false,days:[]};
  v.tries++;
  if(result!=='exact'){
    v.weak=true;
    v.misses++;
    return 0;
  }
  if(aided){
    v.guided++;
    return 2;
  }
  v.solo++;
  if(!spoken)v.written++;
  v.weak=false;
  if(v.days.length<2 && !v.days.includes(day))v.days.push(day);
  return 5;
}

export function ruleStats(st,lesson) {
  const rows=st.ruleProgress?.[lesson.id]||{};
  const practiced=lesson.items.filter(i=>rows[i.id]?.tries);
  const active=practiced.filter(i=>rows[i.id].solo && !rows[i.id].weak);
  const weak=practiced.filter(i=>rows[i.id].weak).length;
  const bases=new Set(active.map(i=>i.base || i.id));
  const days=new Set(active.flatMap(i=>rows[i.id].days));
  const applies=bases.size>=2 && active.some(i=>i.kind==='regular');
  const boundary=active.some(i=>i.kind==='limit');
  const level=applies && boundary && days.size>=2 ? 3 : applies ? 2 : practiced.length ? 1 : 0;
  return {level,weak,practiced:practiced.length,active:active.length,boundary};
}

export function shuffled(values,rand=Math.random){
  const copy=values.slice();
  for(let i=copy.length-1;i>0;i--){
    const j=Math.floor(rand()*(i+1));
    [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return copy;
}

// Rotate bases, avoid the ones already shown during guidance, reserve a
// boundary for independent practice and revisit prior errors without hints.
export function ruleRound(st,lesson,rand=Math.random) {
  const rows=st.ruleProgress?.[lesson.id]||{};
  const stats=ruleStats(st,lesson);
  const attempts=i=>rows[i.id]?.tries||0;
  const items=shuffled(lesson.items,rand).sort((a,b)=>attempts(a)-attempts(b));
  const regular=items.filter(i=>i.kind==='regular');
  const limit=items.filter(i=>i.kind==='limit');
  const help=stats.level>=2 ? 0 : 2;
  const order=[];
  function take(group,guided) {
    const pool=group.filter(i=>!order.some(t=>t.item===i));
    if(!guided)pool.sort((a,b)=>Number(!!rows[b.id]?.weak)-Number(!!rows[a.id]?.weak));
    else pool.sort((a,b)=>Number(!!rows[a.id]?.weak)-Number(!!rows[b.id]?.weak));
    const item=pool.find(i=>!i.base || !order.some(t=>t.item.base===i.base)) || pool[0];
    if(item)order.push({lesson,item,guided});
  }
  take(regular,help>0);
  take(regular,help>1);
  take(regular,false);
  take(limit,false);
  take(regular,false);
  return order;
}

export function mixedRound(st,lessons,rand=Math.random){
  const ready=lessons.filter(l=>ruleStats(st,l).level>=2);
  if(ready.length<2)return [];
  const queues=shuffled(ready,rand).map(l=>ruleRound(st,l,rand).sort((a,b)=>{
    const score=t=>{
      const record=st.ruleProgress[l.id][t.item.id];
      return record?.weak ? -1 : record?.solo || 0;
    };
    return score(a)-score(b);
  }));
  const out=[];
  for(let i=0;i<5;i++)out.push(queues[i%queues.length].shift());
  return out;
}

// Both forms must already be reviewed. Suggestions are scoped to the
// selected cards and never grant evidence to a related form.
export function suggestedRelative(st,lesson,links,scope){
  if(ruleStats(st,lesson).level<2)return;
  const visible=new Set(scope);
  for(const [base,target] of links){
    const known=evidenceFor(st,base);
    const next=evidenceFor(st,target);
    if(visible.has(target) && (known.recalled || known.known) && !known.missed &&
        !next.shown && !next.known)return target;
  }
}

// The two entry points are views over individual lesson records. Keep a
// light transfer check for productive patterns and more turns for contrasts.
export const ruleGroups=[
  {id:'tricks',title:'Astuces',types:['bridge','derive'],size:5},
  {id:'context',title:'Choisir en contexte',types:['construction','contrast'],size:8}
];
export function groupRound(st,lessons,group,rand=Math.random){
  const ranked=shuffled(lessons.filter(l=>group.types.includes(l.type)),rand);
  const priority=l=>{
    const s=ruleStats(st,l);
    return s.weak ? -1 : s.level*10+s.practiced;
  };
  ranked.sort((a,b)=>priority(a)-priority(b));
  const queues=ranked.map(l=>{
    const deck=ruleRound(st,l,rand);
    // Introduce each new rule only once in a group, then ask for transfer.
    const order=ruleStats(st,l).level>=2 ? [0,3,1,2,4] : [0,2,3,4,1];
    return order.map((index,i)=>({...deck[index],guided:i===0 && deck[index].guided}));
  });
  const out=[];
  while(out.length<group.size && queues.some(q=>q.length)){
    for(const q of queues)if(q.length && out.length<group.size)out.push(q.shift());
  }
  return out;
}

// A different real verb in the right construction can be a vocabulary
// confusion. Do not infer proficiency from an incorrect answer.
export function otherBase(task,input,catalog){
  const {lesson,item}=task;
  if(lesson.type!=='construction' || !item.base)return;
  const text=input.trim().toLowerCase().replace(/[.?!]+$/,'');
  return catalog.find(c=>c.base && c.base!==item.base && c.kind===item.kind && c.answer===text);
}
