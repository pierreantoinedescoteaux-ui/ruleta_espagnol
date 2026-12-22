// Schedule only eligible items. The owner supplies the meaning of "weak"
// and "due" for its evidence model, and keeps responsibility for grading.
export function reviewMix(items,{weak,due,strength,size,random=Math.random}){
  const ranked=[...new Set(items)].map(item=>{
    const need=!!weak(item),scheduled=!!due(item);
    const score=Math.max(0,Math.min(100,Number(strength(item))||0));
    return {item,probe:!need && score>=70,
      rank:100*Number(need)+45*Number(scheduled)+100-score+random()*12};
  }).sort((a,b)=>b.rank-a.rank);
  const result=[];
  for(let i=1;i<=size && ranked.length;i++){
    const index=i%5===0?ranked.findIndex(row=>row.probe):-1;
    result.push(ranked.splice(Math.max(0,index),1)[0].item);
  }
  return result;
}
