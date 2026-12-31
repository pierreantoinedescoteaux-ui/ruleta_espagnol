// Independent, deliberately competing potential-outcome models. Never read the
// scheduler's estimates. Aligned noise by skill × attempt (including skipped).
export function draw(seed,...xs){
  let h=2166136261^seed
  for(const x of xs)for(const c of String(x)+';')h=Math.imul(h^c.codePointAt(0),16777619)
  h=Math.imul(h^(h>>>16),0x7feb352d)
  h=Math.imul(h^(h>>>15),0x846ca68b)
  return ((h^(h>>>16))>>>0)/4294967296
}
export function learner({seed=82,ability=.12,world='spacing',habit='normal'}){
  const mem=new Map()
  function chance(k,day,context){
    const m=mem.get(k),known=draw(seed,k,'known')<ability
    const prior=known?.81:.04
    const hard=draw(seed,k,'hard')<.24
    if(!m)return prior
    if(habit==='stuck'&&hard)return .015
    if(world==='flat')return known?.95:.55
    const age=Math.max(0,day-m.at),decay=world==='fragile'?2.3:1
    const r=Math.pow(.79,decay*age/(m.stability*(hard?.7:1)))
    const cost=context?(world==='specific'?.35:world==='fluent'?0:.09):0
    return Math.max(prior*.7,Math.min(.985,prior+(1-prior)*r-cost))
  }
  function respond(t,p){
    const context=['production','reply'].includes(t.format)
    const evidence={}
    for(const k of t.skills.filter(k=>!t.optional?.includes(k))){
      const m=mem.get(k)??{n:0,at:0,stability:0},day=p.day
      const score=chance(k,day,context)
      const raw=draw(seed,k,m.n)
      const help=p.help.includes(k)||habit==='copy'||habit==='recover'&&day<=12||
        habit!=='decline'&&p.optionalHelp&&raw>score&&draw(seed,k,m.n,'help')<.65
      const mark=evidence[k]=help?'shown':raw<score?'independent':'miss'
      const spacing=world==='cram'||day===m.at?1:Math.min(2.4,1+(day-m.at)/8)
      const gain=mark==='shown'?(world==='noHelp'?.05:p.mode==='brief'?.7:1.4):mark==='miss'?.55:2.5*spacing
      const cross=context?(world==='specific'?.25:world==='fluent'?2:1):1
      mem.set(k,{at:day,n:m.n+1,stability:Math.max(.1,m.stability*(mark==='miss'?.6:1)+gain*cross)})
    }
    return {evidence,message:Object.values(evidence).includes('miss')?'unknown':'met'}
  }
  function probe(pool,day){
    let expected=0,attempted=0,learned=0,retained=0,baseline=0
    for(const k of pool){
      const score=chance(k,day,true),p=draw(seed,k,'known')<ability?.81:.04
      const r=draw(seed,k,'probe')
      expected+=score
      baseline+=p
      if(r<score){retained++;if(mem.has(k))learned++}
      if(mem.has(k))attempted++
    }
    return {N:pool.length,attempted,retained,learned,expected:+expected.toFixed(2),gain:+(expected-baseline).toFixed(2)}
  }
  return {respond,probe}
}
