// The assigned day is a promise. The day of a response is evidence.
// A later retry may change mastery but can't erase either event.
import { today,taskById } from './goal-calendar.js';

const base=id=>taskById(id)?.goal || id;
const dayBefore=d=>new Date(Date.parse(d)-86400000).toISOString().slice(0,10);
function logDay(st,day){
  return ((st.settings.practiceDays??={})[day]??={});
}
export function recordPractice(st,day,id){
  const row=logDay(st,day);
  if(taskById(id)){
    const counts=row.tasks??={};
    counts[id]=(counts[id]||0)+1;
  }else row.answers=(row.answers||0)+1;
}
export function activeOn(st,day){
  const r=st.settings.practiceDays?.[day];
  return !!(r?.answers || Object.keys(r?.units||{}).length || Object.keys(r?.tasks||{}).length || st.day===day && st.dayCount>0);
}
export function practiceRun(st,day=today()){
  let n=0;
  for(let d=activeOn(st,day)?day:dayBefore(day);activeOn(st,d);d=dayBefore(d))n++;
  return n;
}
export function makeSlots(schedule){
  return schedule.flatMap(s=>s.tasks.map((task,i)=>({day:s.day,id:task.id,review:i<s.reviews})));
}
export function slotsFor(plan,pace){
  // Older plans only stored cumulative totals. Never invent past identities.
  return plan.slots ?? makeSlots(pace.schedule);
}
export function archiveDays(st,previous,plan,day=today()){
  if(!previous?.slots || previous.slots===plan.slots)return;
  const protect=dayInfo(st,previous.slots,day).complete;
  const rows=previous.slots.filter(x=>x.day<day || protect && x.day===day);
  for(const d of new Set(rows.map(x=>x.day)))logDay(st,d).archive=rows.filter(x=>x.day===d);
}
export function dayInfo(st,slots,day){
  const history=st.settings.practiceDays?.[day];
  const assigned=slots.filter(x=>x.day===day);
  const items=assigned.length?assigned:history?.archive || [];
  const done=items.filter(x=>x.done).length;
  return {items,done,complete:done>0 && done===items.length,active:activeOn(st,day),history};
}

// Only a net increase in plan credit can fill a scheduled slot. The
// confirmation target accepts any 70% of goals, so a different eligible
// review can stand in for an assigned one. Keep the original and actual IDs.
export function creditSlot(plan,before,after,id,day){
  if(after.credit<=before.credit || day<plan.start)return;
  const slots=plan.slots??=makeSlots(before.schedule);
  const review=after.passed===before.passed;
  const open=slots.filter(x=>!x.done && x.review===review);
  let slot=open.find(x=>base(x.id)===base(id)) || (review && open[0]);
  if(!slot)return;
  // After seeing a model the original is blocked today. If the scheduler
  // supplies a new prompt instead, move the blocked prompt forward. A
  // substitute cannot earn both today's badge and the future one.
  if(slot.day>day && before.agenda?.list.some(t=>t.id===id)){
    const blocked=open.find(x=>x.day===day && !before.agenda.available(x));
    if(blocked){
      blocked.original??=blocked.id;
      slot.original??=slot.id;
      [blocked.id,slot.id]=[slot.id,blocked.id];
      slot=blocked;
    }
  }
  slot.done=day;
  slot.via=id;
}

// Prefer the original task over a forecast when it is still eligible.
// Never bring a delayed check forward merely because a date is selected.
export function dailyAgenda(st,plan,pace,day=today()){
  const slots=slotsFor(plan,pace);
  const info=dayInfo(st,slots,day);
  const late=slots.filter(x=>!x.done && x.day<day);
  const eligible=new Map(pace.groups.flatMap(g=>g.rows).filter(r=>
    r.due<=day && !r.check && (!r.pass || pace.checked<pace.required)
  ).map(r=>[r.first.id,r]));
  const available=x=>{
    const r=eligible.get(base(x.id));
    return !x.done && r && !!r.pass===x.review ? r.next : null;
  };
  const ready=items=>items.map(available).filter(Boolean);
  const forecast=pace.schedule[0]?.day===day?pace.schedule[0].tasks:[];
  const quota=forecast.length;
  const due=ready(info.items);
  const ahead=info.items.filter(x=>x.done && x.done<day).length;
  const catchup=ready(late);
  // Keep the adaptive load for late work, without replacing an early win
  // with yet more compulsory tasks on its assigned day.
  const size=Math.max(due.length,quota-ahead);
  const extra=catchup.slice(0,size-due.length);
  const pool=[...new Set([...extra,...due,...catchup,...forecast])];
  const list=info.complete?[]:pool.slice(0,size);
  const next=[...new Set([...catchup,...ready(slots.filter(x=>x.day>day)),...forecast])]
    .find(t=>!list.includes(t)) || pace.fresh.find(t=>!list.includes(t));
  return {slots,info,late,available,list,next,catchup};
}
