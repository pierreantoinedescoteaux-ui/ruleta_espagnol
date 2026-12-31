import {request,next} from './tutor.mjs'

// The partner's intention is fixed. Choose an entry point from actual histories.
// All required decisions must have a supported task. Optional relations can
// change the probe but never the evidence or the route out of a chosen review.
export function mission(bank,s,goal,day,options={}){
  if(s.focus||s.follow||s.resume)return next(bank,s,day,options)
  if(!goal?.skills?.length)return next(bank,s,day,options)
  // A disclosed decision can be rehearsed today. Hold the next independent
  // check until later rather than looping on a guided success.
  const weak=goal.skills.filter(k=>{
    const m=s.memory[k]
    return !(m?.lastDay===day&&(m.taught||m.attempts>=2))&&(!m?.hits||m.issue)
  })
  if(weak.length){
    const k=weak.find(k=>s.memory[k]?.issue)??weak[0]
    const m=s.memory[k]
    if(!bank.byKey.has(k))return next(bank,s,day,options)
    if(m?.issue==='miss'||m?.issue==='probe'||m?.issue==='bypassed')
      return request(bank,s,k,'contrast',day,options)
    if(m?.taught||m?.hits)return request(bank,s,k,'fade',day,options)
    return request(bank,s,k,'new',day,options)
  }
  if(options.soft)return request(bank,s,goal.target,'contrast',day,options)
  const ready=goal.skills.every(k=>s.memory[k]?.productionDay!=null)
  if(ready&&goal.skills.every(k=>day-s.memory[k].lastDay>=7)){
    const changed=request(bank,s,goal.target,'transfer',day,options)
    if(changed?.context!==goal.context&&changed?.format==='reply')return changed
  }
  return {...goal,scope:'guided',lane:'mission',help:[],new:false,
    cue:ready||options.hard?'Réponds avec tes mots.':goal.cue,open:!!(ready||options.hard),
    why:ready?'À toi de choisir les mots.':'Combine les éléments déjà pratiqués.'}
}
