import {exchange} from './dialogue.mjs'
import {freeReply} from './open.mjs'
import {interpret} from './lab.mjs'
import {norm} from './parts.mjs'

export const start=()=>({v:2,at:0,focus:null,cursors:{},seen:[],day:1,history:[],help:[],repair:null,turn:1})
export function restore(raw){
  try{
    const s=JSON.parse(raw)
    if(s?.v===2&&Number.isInteger(s.at)&&s.at>=0&&Array.isArray(s.history)&&Array.isArray(s.help)&&Array.isArray(s.seen)&&s.cursors)return s
  }catch{}
  return start()
}
export function current(s,c){
  if(s.focus)return c.focus[s.focus]?.[s.cursors[s.focus]||0]
  if(s.follow)return s.follow
  if(s.repair)return c.repairs[s.repair]
  const base=c.steps[s.at]
  if(s.rephrase&&base?.requirePast)return {...base,
    opening:'Perdón, ¿puedes resumirlo en una sola frase? Di de qué vas a hablar y recuerda que yo lo mencioné ayer.',
    body:'Reprends ton idée en une phrase. Ton premier essai reste sans note.'}
  return base
}
export function enter(s,c,scope){
  if(scope&&(!c.focus[scope]||s.last===s.turn||s.cursors[scope]>=c.focus[scope].length||!c.focus[scope].length))return
  if(!s.focus&&scope)s.savedHelp=s.help
  s.focus=scope
  s.help=scope?[]:(s.savedHelp||[])
  s.turn++
}
export function submit(s,c,id,text) {
  if(s.turn!==id||s.last===id||typeof text!=='string'||!text.trim())return
  const t=current(s,c)
  if(!t||t.mode==='teach'||t.day>s.day)return
  let result
  const helped=s.help.includes('full')||s.seen.includes(t.es)
  const help=helped?['full']:s.help
  if(t.mode==='gap'){
    const match=norm(text)===norm(t.expected)
    const known=t.target==='gustar-time-number'&&['gusta','gustan','gustó','gustaron'].includes(norm(text))
    result={message:match?'met':'unknown',grammar:'unknown',evidence:{[t.target]:helped?'shown':match?'independent':known?'miss':'probe'}}
  }else if(t.mode==='mission')result=exchange(c.dictionary,t,text,help)
  else if(t.mode==='free')result=freeReply(t.pool,text,help)
  else result=interpret(t,text,help)
  const {message,grammar,evidence,locations,keys,model}=result
  s.last=id
  const e={v:2,kind:'observation',task:t.mode==='mission'?t.goal:t.es,id:'synthetic-'+id,day:s.day,mode:t.mode||'production',
    context:t.context,rephrased:s.rephrase||undefined,
    transferred:s.rephrase?false:result.transferred,keys:keys||t.keys,target:t.target,help:[...help],message,grammar,evidence,locations}
  s.history.push(e)
  return {...e,model:model||t.es,follow:result.follow}
}
export function advance(s,c){
  const t=current(s,c)
  const e=s.last===s.turn?s.history.at(-1):null
  if(t&&t.mode!=='teach'&&!e)return
  s.turn++
  s.help=[]
  if(s.focus){
    const k=s.focus
    if(t)s.cursors[k]=(s.cursors[k]||0)+1
    if(!current(s,c))enter(s,c,null)
    return
  }
  if(s.repair){s.repair=null;s.repaired=s.at;return}
  if(t?.requirePast&&!s.rephrase&&e?.message==='unknown'&&!e.help.length){
    s.rephrase=true
    return
  }
  if(t?.requirePast)s.rephrase=false
  if(t?.mode==='mission'&&e?.message==='met'&&!s.follow){
    s.follow={...c.follow[t.goal],referent:e.keys}
    return
  }
  if(s.follow){s.follow=null;s.at++;return}
  const fault=e&&(Object.keys(e.evidence).find(k=>c.repairs[k]&&['miss','probe','bypassed'].includes(e.evidence[k]))
    ||(e.message==='unknown'&&c.repairs[t.target]?t.target:null))
  if(fault&&s.repaired!==s.at){
    s.repair=fault
    s.seen.push(t.es)
    return
  }
  if(t)s.at++
}
