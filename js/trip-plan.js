import { creditSlot,makeSlots,dailyAgenda,dayInfo } from './plan-days.js';
import { earnDay, today, daysLeft } from './goal-calendar.js';
import { companionTopic, sections, defaultSections, sessionOrder } from './trip-sections.js';
import { results, proofDays } from './objective-evidence.js';

// Work in local calendar labels, including across daylight saving and flights.
export const addDays=(day,n)=>new Date(Date.parse(day)+86400000*n).toISOString().slice(0,10);
const gap=2;
const byDate=(a,b)=>a.localeCompare(b);

function inspect(st,{first,other},day,units){
  const now=+new Date(day+'T23:59:59.999');
  const pair=[first,other].map(task=>{
    const row=results(st,task.id);
    const {days,blocked}=proofDays(st,task.id,now);
    const previous=row.retry || st.settings.objectives?.[task.id]?.assistedOn || (!row.self && !row.solo)?[]:days;
    // Plan attendance is separate from independent assessment and mastery.
    return {task,row,days:[...previous,...(units.get(task.id)||[])].sort(),blocked};
  });
  // Either version can come first. A same-day copy or a later missed
  // answer never proves transfer. Prefer the opposite situation for a recheck.
  const ordered=pair.filter(p=>p.days.length).sort((a,b)=>byDate(a.days[0],b.days[0]));
  const [a,b]=ordered;
  const pass=a?.days[0];
  const check=b?.days.find(d=>daysLeft(pass,d)>gap);
  const next=a?pair.find(p=>p!==a):pair[0];
  const available=next.blocked===day || (next.row.retry && today(new Date(next.row.last))===day) ? addDays(day,1) : day;
  const due=pass?addDays(pass,gap):day;
  return {first,pass,check,alternate:other,next:next.task,due:due>available?due:available,retry:next.row.retry};
}

export function draftTrip(st,{by,groups,minutes=5,notes=[],extra},previous,day=today()){
  const plan={type:'trip',start:day,by,groups,minutes,notes,initial:0};
  if(extra!==undefined)plan.extra=extra;
  else if(previous?.extra!==undefined)plan.extra=previous.extra;
  // A note, checkoff or time estimate edit cannot erase a backlog.
  if(previous?.type==='trip' && previous.by===by && groups.length===previous.groups.length &&
    groups.every(g=>previous.groups.includes(g))){
    plan.initial=previous.initial;
    plan.start=previous.start;
    plan.milestones=previous.milestones;
    if(previous.slots)plan.slots=previous.slots;
  }else if(by>=day){
    const row=tripPace(st,plan,day);
    plan.initial=row.credit;
    let target=row.credit;
    // Keep an earned day closed if the learner changes the deadline.
    const won=dayInfo(st,previous?.slots || [],day).complete;
    const schedule=tripPace(st,plan,won?addDays(day,1):day).schedule;
    plan.milestones=schedule.map(slot=>({
      by:slot.day,target:target+=slot.tasks.length
    }));
    plan.slots=makeSlots(schedule);
  }
  return plan;
}

export function tripPace(st,plan,day=today()){
  const units=new Map();
  for(const [d,log] of Object.entries(st.settings.practiceDays || {})){
    if(d>day || !log.units)continue;
    for(const id of Object.keys(log.units)){
      if(!units.has(id))units.set(id,[]);
      units.get(id).push(d);
    }
  }
  const groups=sections.filter(g=>plan.groups.includes(g.id)).map(g=>({
    id:g.id,title:g.title,rows:g.goals.map(pair=>inspect(st,pair,day,units))
  }));
  const rows=groups.flatMap(g=>g.rows);
  const size=rows.length, required=Math.ceil(.7*size);
  const passes=rows.filter(r=>r.pass);
  const checks=rows.filter(r=>r.check).sort((a,b)=>byDate(a.check,b.check));
  const counted=checks.slice(0,required);
  const credit=passes.length+counted.length, target=size+required;
  const remaining=target-credit;
  const done=Math.min(Math.max(0,credit-plan.initial),passes.filter(r=>r.pass===day).length+
    counted.filter(r=>r.check===day).length);
  const days=daysLeft(day,plan.by);
  // Freeze the original cumulative milestones. Completing today's work
  // avoids a deficit. Only work beyond it puts the learner ahead.
  const timeline=plan.milestones || [];
  const before=timeline.filter(p=>p.by<day).at(-1)?.target ?? plan.initial;
  const tonight=timeline.find(p=>p.by===day)?.target ?? before;
  const balance=credit<before?credit-before:Math.max(0,credit-tonight);
  const pending=rows.filter(r=>!r.pass).sort((a,b)=>Number(b.retry)-Number(a.retry) || sessionOrder(a)-sessionOrder(b));
  const reviews=passes.filter(r=>!r.check).sort(reviewOrder);
  const left=required-counted.length;
  const exam=reviews.filter(r=>r.due<=day).slice(0,Math.min(left,3)).map(r=>r.next);
  const fresh=pending.filter(r=>r.due<=day).map(r=>r.next);

  // Reserve time for delayed checks. If there are too few eligible situations,
  // surface the constraint instead of assigning a same-day re-test.
  const earliest=[...reviews.map(r=>r.due),...pending.map(r=>addDays(r.due,gap))].sort();
  const readyBy=[day,...pending.map(r=>r.due),...earliest.slice(0,left)].sort().at(-1);
  const firstToday=Math.min(done,passes.filter(r=>r.pass===day).length);
  const closed=plan.slots && dayInfo(st,plan.slots,day).complete;
  const schedule=closed?project(pending,reviews,left,addDays(day,1),plan.by,0,0):
    project(pending,reviews,left,day,plan.by,done,firstToday);
  const slot=schedule[0];
  const quota=slot?.day===day ? slot.tasks.length : 0;
  const total=quota+done;
  const queue=quota?slot.tasks.slice(0,6):[];
  const nextDue=slot?.day;
  const finished=remaining===0;
  const status=finished?'Objectif atteint':!days?'Date dépassée':readyBy>plan.by?'Délai trop court':
    balance===0?'Dans les temps':Math.abs(balance)+(balance>0?' d’avance':' de retard');
  const oral=plan.groups.length===defaultSections.length && plan.groups.every(g=>defaultSections.includes(g));
  const cap=oral?'Oral A2':plan.groups.length===sections.length?'Parcours A2':'Mon plan';
  const date=plan.by.slice(8)+'/'+plan.by.slice(5,7);
  const pace={groups,passed:passes.length,size,checked:checks.length,required,credit,target,remaining,days,done,total,
    schedule,timeline,queue,exam,fresh,nextDue,balance,readyBy,finished,status,
    label:date+' · '+cap,description:cap+' · '+plan.by.split('-').reverse().join('/'),
    unit:'séances'};
  if(plan.slots){
    const agenda=dailyAgenda(st,plan,pace,day);
    pace.queue=agenda.list.slice(0,6);
    pace.done=Math.max(done,agenda.info.done);
    pace.total=pace.done+agenda.list.length;
    pace.agenda=agenda;
    if(agenda.late.length && !finished && days && readyBy<=plan.by)pace.status=agenda.late.length+' à rattraper';
  }
  return pace;
}

// Revisit prior struggles and more demanding situations first.
function reviewOrder(a,b){
  return Number(b.retry)-Number(a.retry) || b.next.band.localeCompare(a.next.band) || byDate(a.due,b.due);
}

// Forecast a successful run, re-evaluated after each actual result. Charge a
// fresh pass once. Never let it also satisfy today's delayed check. Each loop
// either schedules a task or jumps directly to the next eligible local day.
function project(pending,reviews,left,day,by,done,firstToday){
  const schedule=[];
  let fresh=pending.slice(),later=reviews.slice();
  while(fresh.length || left){
    const days=Math.max(1,daysLeft(day,by));
    const needed=Math.max(0,left-later.length+firstToday);
    const firstQuota=Math.max(0,Math.ceil(needed/Math.max(1,days-gap))-firstToday);
    const quota=Math.max(firstQuota,Math.ceil((fresh.length+left+done)/days)-done);
    if(!quota){
      day=addDays(day,1);
      done=firstToday=0;
      continue;
    }
    const ready=fresh.filter(r=>r.due<=day);
    // Keep checks for later sections instead of using all of them on the
    // opening topics. Lift that reservation near the deadline or on a retry.
    const available=later.filter(r=>r.due<=day).sort(reviewOrder);
    const reserve=days>gap && ready.length && !available[0]?.retry ? Math.floor(ready.length*.65) : 0;
    const due=available.slice(0,Math.max(0,Math.min(left-reserve,quota-firstQuota)));
    const learn=ready.slice(0,quota-due.length);
    if(!learn.length && !due.length){
      day=[...fresh,...(left?later:[])].map(r=>r.due).filter(d=>d>day).sort()[0];
      done=firstToday=0;
      continue;
    }
    schedule.push({day,tasks:[...due,...learn].map(r=>r.next),reviews:due.length});
    fresh=fresh.filter(r=>!learn.includes(r));
    later=later.filter(r=>!due.includes(r));
    left-=due.length;
    for(const r of learn)later.push({due:addDays(day,gap),next:r.alternate,retry:false});
    day=addDays(day,1);
    done=firstToday=0;
  }
  return schedule;
}

// Keep the selected slot scoped to its open unit. Some days assign the
// same unit twice. Replaying a closed slot must not fill its neighbour.
const selections=new WeakMap();
export function selectLesson(st,topic,task,dialog){
  const selected={topic,id:task?.id};
  selections.set(st,selected);
  dialog.addEventListener('close',()=>{
    if(selections.get(st)===selected)selections.delete(st);
  },{once:true});
}

export function creditUnit(st,topic,date=new Date()){
  const plan=st.settings.learningGoal;
  if(plan?.type!=='trip')return;
  const day=today(date);
  if(day<plan.start)return;
  const before=tripPace(st,plan,day);
  const {agenda,queue}=before;
  const selected=selections.get(st);
  const matches=t=>t && companionTopic(t)===topic;
  const tasks=[...queue,...(agenda?.catchup || [])];
  let task;
  if(selected?.topic===topic){
    if(!selected.id)return;
    task=[...tasks,...(agenda?.slots.map(agenda.available) || []),agenda?.next]
      .find(t=>matches(t) && t.id===selected.id);
  }else task=tasks.find(matches);
  if(!task)return;
  // Calculate first, so an ineligible round never mutates saved history.
  const log=st.settings.practiceDays || {};
  const row={...log[day],units:{...log[day]?.units,[task.id]:true}};
  const practiceDays={...log,[day]:row};
  const after=tripPace({...st,settings:{...st.settings,practiceDays}},plan,day);
  if(after.credit<=before.credit)return;
  st.settings.practiceDays=practiceDays;
  creditSlot(plan,before,after,task.id,day);
  const won=!agenda?.info.complete && dayInfo(st,plan.slots,day).complete;
  if(won && day<=plan.by)earnDay(st,date);
  return {won,id:task.id};
}
