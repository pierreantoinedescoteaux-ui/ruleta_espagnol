// Schedule only eligible items. The owner supplies the meaning of "weak"
// and "due" for its evidence model, and keeps responsibility for grading.
import { pref } from './learning-policy.js';
export function reviewMix(items,{weak,due,dueAt,strength,size,random=Math.random,settings}){
  const probeEvery=pref(settings,'probeEvery');
  const oldestFirst=dueAt && pref(settings,'reviewOrder')==='due';
  const ranked=[...new Set(items)].map(item=>{
    const need=!!weak(item),scheduled=!!due(item);
    const score=Math.max(0,Math.min(100,Number(strength(item))||0));
    // A dated vocabulary queue needs fairness across sessions. Reserve
    // a retention probe only when it does not jump an earlier deadline.
    const deadline=scheduled && dueAt ? dueAt(item) : undefined;
    return {item,scheduled,need,deadline,probe:!need && score>=70,
      rank:100*Number(need)+45*Number(scheduled)+100-score+random()*12};
  }).sort((a,b)=>{
    if(dueAt){
      if(!oldestFirst && a.need!==b.need)return a.need?-1:1;
      if(a.scheduled!==b.scheduled)return a.scheduled?-1:1;
      if(a.deadline!==b.deadline)return a.deadline-b.deadline;
    }
    return b.rank-a.rank;
  });
  const result=[];
  for(let i=1;i<=size && ranked.length;i++){
    // Keep the usual breather in a block of misses. Among routine
    // reviews, only probe a strong card when its deadline has come.
    const first=ranked[0];
    const protect=dueAt && (oldestFirst || !first.need) && first.scheduled;
    const index=probeEvery && i%probeEvery===0?ranked.findIndex(row=>row.probe &&
      (!protect || row.scheduled && row.deadline<=first.deadline)):-1;
    result.push(ranked.splice(Math.max(0,index),1)[0].item);
  }
  return result;
}
