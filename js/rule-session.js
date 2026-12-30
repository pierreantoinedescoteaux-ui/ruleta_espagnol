// A single unfinished series. Keep references to curriculum items, never
// copy learner input, lesson content or outstanding XP into the backup.
import { lessons } from './rule-data.js';
import { exchangeFor } from './grammar-use.js';
import { drillGroup,variants,eligible } from './grammar-drills.js';
import { decisionFor } from './grammar-context.js';
import { ruleGroups } from './rule-engine.js';

export function bookmark(round,position,points,correct,misses,independent,mode){
  return {position,points,correct,mode,
    tasks:round.map(t=>[t.lesson.id,t.item.id,!!t.guided,!!t.retry]),
    misses:misses.map(t=>round.indexOf(t)),
    independent:independent.map(l=>l.id)};
}

export function pendingRules(settings){
  const s=settings?.ruleSession;
  const goal=s?.goal;
  if(!goal || !Array.isArray(s.tasks) || !s.tasks.length || s.tasks.length>9)return;
  const {position,correct,points,mode}=s;
  const valid=(n,max)=>Number.isInteger(n) && n>=0 && n<=max;
  if(!valid(position,s.tasks.length-1) || !valid(correct,position) || !valid(points,5*position)
    || !['auto','guided','recall'].includes(mode))return;
  const group=ruleGroups.find(g=>g.id===goal.group) || drillGroup(goal.group);
  const single=lessons.find(l=>l.id===goal.lesson);
  if(Number(!!group)+Number(!!single)+Number(goal.mixed===true)!==1)return;
  const round=[];
  for(const row of s.tasks){
    if(!Array.isArray(row))return;
    const [id,key,guided,retry]=row;
    const lesson=group?.scope && id===variants.id ? variants : lessons.find(l=>l.id===id);
    if(!lesson || single && single!==lesson || group && !group.types.includes(lesson.type))return;
    const item=lesson.items.find(i=>i.id===key) ||
      exchangeFor(lesson,key===id+'-rappel'?'later':'first')?.item;
    if(!item || item.id!==key || typeof guided!=='boolean' || typeof retry!=='boolean')return;
    if(group?.scope && !item.partner && !eligible(decisionFor(lesson,item),group.scope))return;
    round.push({lesson,item,guided,retry,...(group?.scope?{drill:true}:{})});
  }
  if(!Array.isArray(s.misses) || s.misses.length>position || !s.misses.every(i=>valid(i,position-1))
    || new Set(s.misses).size!==s.misses.length || !Array.isArray(s.independent) || s.independent.length>correct)return;
  const independent=s.independent.map(id=>round.slice(0,position).find(t=>t.lesson.id===id)?.lesson);
  if(independent.some(l=>!l))return;
  const repairKeys=Array.isArray(s.repairKeys)?s.repairKeys.slice(0,position):[];
  return {single,group,round,position,correct,points,mode,independent,repairKeys,misses:s.misses.map(i=>round[i])};
}
