import { sections } from './trip-sections.js';
// Goal days are local calendar days. UTC is used only to count the dates
// between two labels without a 23/25-hour clock change affecting the pace.
export function today(d=new Date()){
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
export function validDate(day){
  return typeof day==='string' && /^\d{4}-\d\d-\d\d$/.test(day) &&
    today(new Date(day+'T12:00:00'))===day;
}
export function daysLeft(day,by){
  if(!validDate(day)||!validDate(by))return 0;
  return Math.max(0,1+(Date.parse(by)-Date.parse(day))/86400000);
}
const pairs=sections.flatMap(s=>s.goals);
const tasks=new Map(pairs.flatMap(({first,other})=>[[first.id,first],[other.id,other]]));
export const taskById=id=>tasks.get(id);
const obj=v=>v && typeof v==='object' && !Array.isArray(v);
export function validSlots(slots){
  return Array.isArray(slots) && slots.length<=tasks.size &&
    slots.every(x=>obj(x) && validDate(x.day) && tasks.has(x.id) && typeof x.review==='boolean' && (x.original===undefined || tasks.has(x.original)) &&
      (x.done===undefined || validDate(x.done) && tasks.has(x.via)));
}
export function validActivity(log){
  return obj(log) && Object.entries(log).every(([d,row])=>validDate(d) && obj(row) &&
    (row.answers===undefined || Number.isSafeInteger(row.answers) && row.answers>0) &&
    (row.archive===undefined || validSlots(row.archive) && row.archive.every(x=>x.day===d)) &&
    (row.units===undefined || obj(row.units) && Object.entries(row.units).every(([id,v])=>tasks.has(id) && v===true)) &&
    (row.tasks===undefined || obj(row.tasks) && Object.entries(row.tasks).every(([id,n])=>
      tasks.has(id) && Number.isSafeInteger(n) && n>0)));
}
export const bands=['A1','A2','B1'];
export function validPlan(plan){
  if(!plan || typeof plan!=='object' || Array.isArray(plan))return false;
  if(plan.type==='trip'){
    const {start,by,minutes,groups,initial,notes}=plan;
    if(plan.extra!==undefined && (!Number.isInteger(plan.extra) || plan.extra<0 || plan.extra>120))return false;
    if(!validDate(start) || !validDate(by) || start>by || !Number.isInteger(minutes) || minutes<1 || minutes>60 ||
      !Array.isArray(groups) || !groups.length || groups.length>sections.length ||
      new Set(groups).size!==groups.length || !groups.every(id=>sections.some(s=>s.id===id)))return false;
    const n=sections.filter(s=>groups.includes(s.id)).reduce((a,s)=>a+s.goals.length,0);
    const target=n+Math.ceil(n*0.7), points=plan.milestones;
    if(plan.slots!==undefined){
      const ids=new Set(sections.filter(s=>groups.includes(s.id)).flatMap(s=>s.goals.flatMap(g=>[g.first.id,g.other.id])));
      if(!validSlots(plan.slots) || plan.slots.length>target ||
        new Set(plan.slots.map(x=>x.id)).size!==plan.slots.length ||
        !plan.slots.every(x=>x.day>=start && ids.has(x.id) && (!x.done || x.done>=start && ids.has(x.via))))return false;
    }
    if(!Array.isArray(points) || points.length>target || !points.every((pt,i)=>
      pt && validDate(pt.by) && pt.by>=start && (!i || pt.by>points[i-1].by) &&
      Number.isInteger(pt.target) && pt.target>(i?points[i-1].target:initial)) ||
      (points.at(-1)?.target ?? initial)!==target)return false;
    return Number.isInteger(initial) && initial>=0 && initial<=target &&
      Array.isArray(notes) && notes.length<=sections.length && new Set(notes.map(r=>r?.id)).size===notes.length &&
      notes.every(r=>r && sections.some(s=>s.id===r.id) && typeof r.text==='string' && r.text.length<=180 && typeof r.checked==='boolean');
  }
  if(plan.type==='level')return bands.includes(plan.band) && validDate(plan.by);
  return plan.type==='words' && Number.isInteger(plan.count) && plan.count>=1 && plan.count<=999 &&
    Array.isArray(plan.themes) && plan.themes.length<=500 &&
    plan.themes.every(id=>typeof id==='string' && /^[a-z\d:_-]{1,128}$/i.test(id)) &&
    new Set(plan.themes).size===plan.themes.length;
}
export function rollDay(st,now=new Date()){
  const t=today(now);
  if(st.day!==t || !Number.isSafeInteger(st.dayCount) || st.dayCount<0){st.day=t;st.dayCount=0}
  const yesterday=today(new Date(now.getFullYear(),now.getMonth(),now.getDate()-1));
  if(!Number.isSafeInteger(st.streak) || st.streak<0 ||
    (st.lastGoalDay && st.lastGoalDay!==t && st.lastGoalDay!==yesterday))st.streak=0;
  return yesterday;
}
// Called only for a qualifying answer. Reading the display, lowering the
// target or importing a profile must never manufacture a streak.
export function earnDay(st,now){
  const yesterday=rollDay(st,now);
  if(st.lastGoalDay===st.day)return false;
  st.streak=st.lastGoalDay===yesterday ? st.streak+1 : 1;
  st.lastGoalDay=st.day;
  return true;
}
