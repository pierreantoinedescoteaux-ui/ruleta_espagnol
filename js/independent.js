import { today, bands, daysLeft, earnDay, validDate } from './goal-calendar.js';
import { competencies } from './competencies.js';
import { applications } from './independent-cases.js';
import { acceptedAccent } from './correction.js';

// A successful task is evidence about this prompt. It never awards a CEFR
// certificate, changes medals or infers mastery of words seen in a model.
const fold=text=>text.normalize('NFC').toLowerCase().replace(/œ/g,'oe')
  .replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const frenchPlain=s=>s.normalize('NFD').replace(/[\u0300-\u0302\u0308]/g,'').normalize('NFC');
export function taskCorrection(task,answer){
  const typed=fold(answer);
  const french=task.skill==='listen'||task.skill==='read';
  const form=task.skill==='form';
  const model=form||french ? task.solution : task.model;
  let best={match:'compare',model};
  if(!typed)return best;
  for(const variant of [task.model,...task.alternatives]){
    // The gap and the complete line share the same reviewed correction,
    // including alternatives such as « tuviese » alongside « tuviera ».
    const line=form ? task.input.replace('___',variant) : model;
    const candidates=form ? [variant,line] : [variant];
    for(const candidate of candidates){
      const expected=fold(candidate);
      if(typed===expected)return {match:'exact',model:line};
      if(french ? frenchPlain(expected)===frenchPlain(typed) : acceptedAccent(typed,expected)){
        best={match:'accent',model:line};
      }
    }
  }
  return best;
}
export const matchTask=(task,answer)=>taskCorrection(task,answer).match;

export function results(st,id){
  const data=st.settings.objectives?.[id];
  const count=k=>Number.isSafeInteger(data?.[k]) && data[k]>0 ? data[k] : 0;
  return {solo:count('solo'),self:count('self'),help:count('help'),again:count('again'),
    last:count('last'),retry:data?.retry===true};
}
export function recordTask(st,id,outcome,now=Date.now()){
  if(!['solo','self','help','again'].includes(outcome))throw Error('Unknown outcome');
  const row=results(st,id);
  const first=st.settings.objectives?.[id]?.firstPass;
  const date=new Date(now);
  const eligible=outcome==='solo' || outcome==='self';
  const base=baseByTask.get(id);
  const newSkill=eligible && base && !achieved(st,base);
  if(validDate(first))row.firstPass=first;
  else if(newSkill)row.firstPass=today(date);
  if(pairedIds.has(id))recordDays(st,id,row,outcome,now);
  row[outcome]++;
  row.last=now;
  row.retry=outcome==='again'||outcome==='help';
  const old=st.settings.objectives;
  st.settings.objectives={...(old && typeof old==='object' && !Array.isArray(old)?old:{}),[id]:row};
  const plan=st.settings.learningGoal;
  if(newSkill && plan?.type==='level' && bands.indexOf(base.band)<=bands.indexOf(plan.band)){
    const {done,total}=levelPace(st,plan,today(date));
    if(total && done>=total)earnDay(st,date);
  }
}
export function passed(st,id){
  const r=results(st,id);
  return !r.retry && r.solo+r.self>0;
}
export function nextTask(st,tasks,previous){
  // Prefer untried items, then assisted/missed ones. Do not trap the
  // learner on the last missed prompt when another task is available.
  const available=tasks.length>1 ? tasks.filter(t=>t.id!==previous) : tasks;
  return available.slice().sort((a,b)=>Number(passed(st,a.id))-Number(passed(st,b.id))
    || results(st,a.id).last-results(st,b.id).last)[0];
}

// Keep prompt attempts in the existing per-ID record. Track only the oldest
// and latest unassisted local days. An immediate copy of a revealed answer
// cannot supply the second day, even after a reload. No transcript is stored.
const variants=new Map(applications.map(t=>[t.goal,t]));
const pairedIds=new Set(applications.flatMap(t=>[t.goal,t.id]));
function proofDays(st,id,timestamp){
  const raw=st.settings.objectives?.[id],r=results(st,id);
  const day=today(new Date(timestamp));
  const valid=d=>typeof d==='string' && /^\d{4}-\d\d-\d\d$/.test(d) &&
    d<=day && today(new Date(d+'T12:00:00'))===d;
  const blocked=valid(raw?.assistedOn)?raw.assistedOn:null;
  const days=Array.isArray(raw?.days) ? raw.days.filter(valid) : [];
  // A profile from before the second situations has evidence for only the
  // prompt it actually saw. Do not treat a help date as an independent day.
  if(raw?.days===undefined && r.last && r.last<=timestamp && !r.retry && (r.self || r.solo)){
    const legacy=today(new Date(r.last));
    if(valid(legacy))days.push(legacy);
  }
  return {days:[...new Set(days)].sort(),blocked,day};
}
function recordDays(st,id,row,outcome,timestamp){
  const {days,blocked,day}=proofDays(st,id,timestamp);
  if(outcome==='again'||outcome==='help')row.assistedOn=day;
  else if(blocked!==day)days.push(day);
  else row.assistedOn=day;
  row.days=days.length ? [...new Set([days[0],days.at(-1)])] : [];
}

// Call with base goals only. The skill picker, suggestion, next action and
// counters all use this same plan. Completing a second situation on the same
// day finishes the session. A future visit can demonstrate delayed use.
export function objectivePlan(st,goals,previous,now=Date.now()){
  let covered=0,delayed=0;
  const candidates=[];
  for(const goal of goals){
    const variant=variants.get(goal.id);
    const pair=variant?[goal,variant]:[goal];
    const details=pair.map(task=>{
      const row=results(st,task.id),ok=passed(st,task.id);
      const {days,day}=proofDays(st,task.id,now);
      return {task,ok,last:row.last,days:ok?days:[],day};
    });
    if(details.some(x=>x.ok))covered++;
    const complete=details.every(x=>x.ok);
    const differentDays=variant && complete && details[0].days.some(a=>details[1].days.some(b=>b!==a));
    if(differentDays)delayed++;
    for(const [index,c] of details.entries()){
      const sibling=details[1-index];
      const due=sibling && !differentDays && (sibling.days.some(day=>day<c.day) || (complete && !c.days.length)) &&
        (!c.last || today(new Date(c.last))<c.day);
      const priority=due?0:!c.last?index+1:!c.ok?3:4;
      candidates.push({task:c.task,last:c.last,priority});
    }
  }
  const done=candidates.every(c=>c.priority===4);
  candidates.sort((a,b)=>a.priority-b.priority || a.last-b.last);
  const next=candidates.find(c=>c.task.id!==previous && (done || c.priority<4)) || candidates[0];
  return {covered,delayed,done,next:next?.task};
}

// One CEFR-aligned objective can have two situations. Count its first
// independent success once. Later retries still affect the review queue.
const baseByTask=new Map(competencies.map(t=>[t.id,t]));
for(const t of applications)baseByTask.set(t.id,baseByTask.get(t.goal));
const pairIds=t=>[t.id,variants.get(t.id)?.id].filter(Boolean);
function achieved(st,t){
  return pairIds(t).some(id=>{
    const row=results(st,id);
    return row.solo+row.self>0;
  });
}
export function levelPace(st,plan,day=today()){
  const goals=competencies.filter(t=>bands.indexOf(t.band)<=bands.indexOf(plan.band));
  const todo=goals.filter(t=>!achieved(st,t));
  const done=goals.filter(t=>achieved(st,t) &&
    pairIds(t).some(id=>st.settings.objectives?.[id]?.firstPass===day)).length;
  const days=daysLeft(day,plan.by);
  // Include today's completions in the morning balance. The target must
  // not shrink halfway through a successful study session.
  const total=days?Math.ceil((todo.length+done)/days):0;
  return {done,total,days,todo,covered:goals.length-todo.length,size:goals.length};
}
