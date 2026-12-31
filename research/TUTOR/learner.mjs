// Counterfactual world independent of the tutor. No access to its memory, score or queue.
function draw(key,seed){
  let h=seed|0
  for(let i=0;i<key.length;i++)h=Math.imul(h^key.charCodeAt(i),16777619)
  h=Math.imul(h^(h>>>16),0x7feb352d)
  h=Math.imul(h^(h>>>15),0x846ca68b)
  return ((h^(h>>>16))>>>0)/4294967296
}
export function learner(profile,world,seed){
  const records=new Map()
  const chance=(k,day,context,complex)=>{
    const r=records.get(k)
    if(!r)return 0
    const weak=profile==='persistent'&&draw(k,seed+81)<.28
    const delay=day-r.day
    const recall=2**(-delay/(r.life*(world==='rapid'?.35:world==='flat'?8:1)))
    const novelty=!r.contexts.has(context)
    const difficulty=complex?(world==='local'?.26:.10):0
    const transfer=novelty?(world==='local'?.28:world==='flat'?.02:.06):0
    return weak?.08:profile==='strong'?.99:Math.max(.02,Math.min(.98,
      .28+.71*recall-difficulty-transfer+(profile==='late'?.1:0)))
  }
  function learn(k,day,context,signal){
    const r=records.get(k)??{life:3,day,tries:0,contexts:new Set()}
    const spacing=Math.min(1,(day-r.day)/Math.max(1,r.life))
    if(signal==='independent')r.life=Math.min(180,r.life*(1.25+1.8*spacing))
    else if(signal==='shown')r.life+=world==='local'?.1:1.5
    else r.life=Math.max(2,r.life*.8)
    r.day=day
    r.contexts.add(context)
    r.tries++
    records.set(k,r)
  }
  function answer(q,day){
    const evidence={},help=[]
    const complex=['sentence','reply'].includes(q.format)
    for(const k of q.skills){
      const attempt=records.get(k)?.tries??0
      const pick=draw(k+'#'+attempt,seed)
      const asked=profile==='assisted'||profile==='recover'&&day<=12||
        q.offer&&pick>.78&&profile!=='strong'
      const supplied=q.supplied.includes(k)||asked
      if(supplied)help.push(k)
      const p=chance(k,day,q.context,complex)
      evidence[k]=supplied?'shown':pick<p?'independent':'miss'
      learn(k,day,q.context,evidence[k])
    }
    return {evidence,help,message:Object.values(evidence).includes('miss')?'unknown':'met'}
  }
  function probe(path,day,observed){
    let retained=0,attempted=0,demonstrated=0
    for(const k of path){
      if(records.has(k))attempted++
      if(draw(k+'#test',seed)<chance(k,day,'unseen',true)){
        retained++
        if(observed.has(k))demonstrated++
      }
    }
    return {retained,demonstrated,attempted,total:path.length}
  }
  return {answer,probe,learn}
}
