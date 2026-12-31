// Rich v2 adapter. The closed three-decision bridge is deliberately narrower.
// Never collapse lexical observations from different items into "lexeme".
import {task} from './contract.mjs'
import {submit,next} from './tutor.mjs'

const rename=(t,k)=>k==='lexeme'?t.keys?.[0]:k
export function receive(t,o){
  if(!t?.context||!t.fr||!t.es||!Array.isArray(t.skills)||!Array.isArray(o?.locations))return
  const skills=t.skills.map(k=>rename(t,k)).filter(Boolean)
  if(!skills.length)return
  const target=rename(t,t.target)
  if(!skills.includes(target))return
  const id=t.keys?.[0]
  const q=task(target,t.context,t.fr,t.es,{format:'reply',skills,object:id,
    supplied:(t.supplied??[]).map(k=>rename(t,k)),basis:t.basis})
  const evidence={}
  const help=(o.help??[]).map(k=>rename(t,k))
  const visible=[...q.supplied,...help]
  for(const [skill,status] of Object.entries(o.evidence??{})){
    const key=rename(t,skill)
    if(!skills.includes(key))continue
    const spans=o.locations.filter(p=>p.observed?.includes(skill)&&Number.isInteger(p.at)&&p.at>=0&&p.end>p.at)
    if(!spans.length)continue
    if(spans.some(p=>visible.includes(p.part)))help.push(key)
    // An upstream comparison may be semantic. The local target is narrower.
    if(skill==='comparison'&&!spans.some(p=>p.part==='comparison'))continue
    evidence[key]=status
  }
  return {q,o:{message:o.message,help,evidence,uncertain:o.uncertain,basis:o.basis}}
}
export function consume(bank,s,t,observation,id,day){
  const input=receive(t,observation)
  if(!input)return {skip:'insufficient task or observation provenance'}
  const {q,o}=input
  const e=submit(s,q,o,id,day)
  if(!e)return {skip:'inactive scope, clock or duplicate'}
  const follow=next(bank,s,day)
  return {v:2,kind:'next',observation:id,task:t.context,basis:t.basis,scope:follow?.scope,
    credit:e.credit,penalty:e.penalty,skill:follow?.target,mode:follow?.format,reason:follow?.why,
    cue:follow?.cue,opening:follow?.opening,context:follow?.context}
}

// Optional two-reader gate. Require agreement per decision. A conflict
// becomes a question, never a vote to penalize the learner.
export function corroborate(candidate,independent){
  const evidence={}
  for(const [k,v] of Object.entries(candidate.evidence??{})){
    const alt=independent?.evidence?.[k]
    evidence[k]=v==='shown'||alt==='shown'?'shown':v===alt?v:'probe'
  }
  return {checked:true,basis:'inferred',evidence,
    help:[...new Set([...candidate.help??[],...independent?.help??[]])],
    uncertain:!!(candidate.uncertain||independent?.uncertain),
    message:[candidate.message,independent?.message].includes('changed')?'changed':
      candidate.message===independent?.message?candidate.message:'unknown'}
}
