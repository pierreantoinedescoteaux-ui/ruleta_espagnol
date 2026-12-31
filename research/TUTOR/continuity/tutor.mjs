// No app writes. Events carry synthetic skill judgments, never learner text.
// Task IDs and course content belong to a versioned, immutable bank.
import {norm} from './bank.mjs'

export function start({quiet=true}={}){
  return {version:1,quiet,seq:0,cursor:0,turns:0,lastNew:0,lastRepair:-10,
    facts:{},events:[],seen:{},shown:{},pending:null,focus:null,goal:null,queue:[],samples:[]}
}
export function save(s){return JSON.stringify(s)}
export function restore(text){
  const s=JSON.parse(text)
  if(s.version!==1)throw Error('bank/state revision required')
  return s
}
const get=(o,k)=>Object.hasOwn(o,k)?o[k]:undefined
const put=(o,k,v)=>Object.defineProperty(o,k,{value:v,writable:true,enumerable:true,configurable:true})
const mandatory=t=>t.skills.filter(k=>!t.optional?.includes(k))
const independent=(s,k)=>!!get(s.facts,k)?.hits
const first=(b,k)=>b.tasks.get('unit/'+k)
const available=(b,t)=>t&&b.tasks.get(t.id)===t&&!t.blocked
const choices=(b,k)=>(b.choices.get(k)||[]).filter(t=>available(b,t)&&mandatory(t).includes(k))
const compare=(a,b)=>a.due-b.due||a.last-b.last
const band=s=>s.samples.length<8?.7:s.samples.filter(Boolean).length/s.samples.length
const content=t=>norm(t.model)
const fresh=(s,t)=>!get(s.seen,content(t))
const productive=t=>['reply','production'].includes(t.format)

export function abandon(s){
  s.pending=null
}
export function choose(s,b,{keys,count=keys.length,scope='review'}){
  if(!keys.length||!Number.isInteger(count)||count<1||keys.some(k=>!b.choices.has(k)))throw Error('empty or unavailable scope')
  abandon(s)
  s.focus={keys:[...keys],count,at:0,scope}
}
export function exit(s){abandon(s);s.focus=null}
export function intent(s,b,id){
  const t=b.tasks.get(id)
  if(!available(b,t))return false
  abandon(s)
  s.goal=id
  return true
}
export function offer(s,b,t,day,reason='chosen',target=mandatory(t)[0],mode='practice'){
  if(s.pending)return s.pending
  if(!available(b,t)||!mandatory(t).includes(target))throw Error('unavailable request')
  if(!Number.isInteger(day)||day<1||day<(s.events.at(-1)?.day||0))throw Error('date')
  const f=get(s.facts,target)
  const p=s.pending={id:++s.seq,task:t.id,target,day,reason,mode,scope:s.focus?.scope||'guided',
    help:[],optionalHelp:!!(f?.trouble>=2),new:!f,quiet:s.quiet}
  if(mode==='introduce')reveal(s,b)
  return p
}
export function reveal(s,b,keys=['full']){
  const p=s.pending,t=b.tasks.get(p.task)
  for(const k of keys.includes('full')?t.skills:keys){
    if(!t.skills.includes(k))throw Error('outside demand')
    if(!p.help.includes(k))p.help.push(k)
    put(s.shown,k,p.day)
  }
  // An abandoned display must still count as seen, including across undo.
  put(s.seen,content(t),true)
  return t.model
}
function pick(s,b,k,day,{contrast=false,avoid,solo=false}={}){
  const f=get(s.facts,k)
  const ready=f?.hits&&day-Math.max(f.first,get(s.shown,k)||0)>=7
  const options=choices(b,k).filter(t=>t.id!==avoid&&(!solo||mandatory(t).length===1))
  function weight(t){
    const others=mandatory(t).filter(x=>x!==k)
    if(contrast)return (others.length?-8:5)+(t.format==='recall'?2:0)+(f?.task!==t.id?4:0)
    if(t.format==='reply'&&others.some(x=>!independent(s,x)))return -20
    const due=others.filter(x=>get(s.facts,x)?.due<=day).length
    if(ready&&productive(t)&&fresh(s,t))return 12+due*3+(t.format==='reply'?1:0)
    if(due&&!solo)return 7+due
    if(!f?.hits)return t.format==='recall'?6:t.format==='gap'?4:0
    return (t.format==='gap'?5:productive(t)?4:1)+(f.task!==t.id?2:0)
  }
  return options.sort((a,b)=>weight(b)-weight(a))[0]
}
export function next(s,b,day,policy='capacity'){
  if(s.pending)return s.pending
  const ask=(t,why,k,mode)=>offer(s,b,t,day,why,k,mode)
  if(s.focus){
    const {keys,at}=s.focus,k=keys[at%keys.length]
    const t=first(b,k)
    if(!available(b,t))return {stop:'missing focused task',target:k}
    return ask(t,'pratique choisie',k,'focus')
  }
  const goal=b.tasks.get(s.goal)
  if(available(b,goal)){
    const missing=mandatory(goal).find(k=>!independent(s,k)&&available(b,first(b,k)))
    if(missing){
      const t=first(b,missing)
      return ask(t,'préparer un élément de la conversation',missing,
        get(s.facts,missing)?'practice':'introduce')
    }
    return ask(goal,'à toi de répondre',undefined,'exchange')
  }
  const queue=s.queue.find(q=>q.day<=day&&available(b,b.tasks.get(q.task)))
  if(queue&&s.turns-s.lastRepair>=1){
    return ask(b.tasks.get(queue.task),queue.reason,queue.target,queue.mode)
  }
  let k,at=s.cursor
  while(at<b.order.length&&get(s.facts,b.order[at]))at++
  for(;at<b.order.length;at++)if(available(b,first(b,b.order[at]))){k=b.order[at];break}
  const due=[],recent=[],total=Object.values(s.facts)
  let soon=0
  for(const f of total){
    if(f.due<=day+3)soon++
    if(f.due<=day){
      due.push(f)
      if(f.trouble&&day-f.last<=2)recent.push(f)
    }
  }
  due.sort(compare)
  const interval=band(s)<.6?8:band(s)>.8?4:6
  const load=soon>Math.max(4,s.turns/(1+(s.events.at(-1)?.day||0))*4)
  const inject=s.turns-s.lastNew>=(policy==='greedy'?3:interval+(load?4:0))
  if(k&&(inject||!due.length))return ask(first(b,k),due.length?'place réservée au nouveau':'suite du parcours',k,'introduce')
  const urgent=recent.length&&s.turns-s.lastRepair>=4
  for(const f of urgent?[...recent.sort(compare),...due]:due){
    const t=pick(s,b,f.k,day,{solo:policy==='solo'})
    if(!t)continue
    const reason=urgent&&recent.includes(f)?'reprendre après une difficulté':
      productive(t)&&fresh(s,t)?'réutiliser sans aide':'rappel arrivé à échéance'
    return ask(t,reason,f.k,urgent?'retry':'review')
  }
  return {stop:due.length?'missing review task':total.length?'rest':'empty',
    until:total.length?Math.min(...total.map(f=>f.due)):null}
}

// C owns linguistic analysis. For offline play match only supplied examples.
// Unknown wording gets a chance to clarify without a deduction.
export function observe(t,text){
  const v=t.variants?.find(v=>norm(v.answer)===norm(text))
  if(!v&&norm(t.model)!==norm(text))return {message:'unknown',evidence:{}}
  const evidence={...Object.fromEntries(mandatory(t).map(k=>[k,'independent'])),...v?.overrides}
  return {message:Object.values(evidence).some(x=>x==='probe'||x==='miss')?'unknown':'met',evidence}
}
const labels=['independent','miss','shown','probe','bypassed','unknown']
function record(p,t,o){
  const evidence={}
  for(const k of t.skills){
    let mark=get(o?.evidence||{},k)
    if(!mark&&t.optional?.includes(k))continue
    if(!labels.includes(mark)||o?.confidence<.95||o?.conflict||o?.message==='changed')mark='unknown'
    if(p.help.includes(k)||o?.help?.includes('full')||o?.help?.includes(k))mark='shown'
    put(evidence,k,mark)
  }
  return {...p,evidence,message:['met','changed'].includes(o?.message)?o.message:'unknown'}
}
function apply(s,b,e){
  const t=b.tasks.get(e.task)
  const {day,target,mode}=e
  const credit=[],penalty=[],travel=[],probes=[]
  const novel=fresh(s,t)
  for(const [k,mark] of Object.entries(e.evidence)){
    let f=get(s.facts,k)
    if(!f){
      f={k,hits:0,trouble:0,streak:0,shown:0,miss:0,transfers:0}
      put(s.facts,k,f)
    }
    f.last=day
    f.task=t.id
    if(mark==='independent'){
      credit.push(k)
      if(day!==f.success){
        const gap=day-Math.max(f.first||day,get(s.shown,k)||0)
        if(novel&&productive(t)&&!e.help.length&&e.message==='met'&&gap>=7&&f.success<day){
          travel.push(k)
          f.transfers++
        }
        f.hits++
        f.streak++
        f.trouble=0
        f.success=day
        f.first??=day
        f.due=day+[0,7,9,18,36,72][Math.min(5,f.streak)]
      }
    }else{
      if(mark==='shown'){f.shown++;put(s.shown,k,Math.max(day,get(s.shown,k)||0))}
      if(mark==='miss'){penalty.push(k);f.miss++;f.streak=0}
      if(mark==='miss'||mark==='shown')f.trouble++
      if(mark!=='shown')probes.push(k)
      f.due=day+Math.min(6,1+Math.floor(f.trouble/3))
    }
    if(mode!=='introduce'&&['independent','miss'].includes(mark)&&target===k){
      s.samples.push(mark==='independent')
      if(s.samples.length>16)s.samples.shift()
    }
  }
  put(s.seen,content(t),true)
  if(mode==='focus'){
    if(s.focus&&++s.focus.at>=s.focus.count)s.focus=null
  }else{
    if(mode==='introduce')s.lastNew=s.turns
    if(['contrast','rejoin','retry'].includes(mode))s.lastRepair=s.turns
    if(mode==='exchange')s.goal=null
    s.queue=s.queue.filter(q=>!(q.task===e.task&&q.target===target))
    if(productive(t)&&probes.length&&mode!=='rejoin'&&mode!=='contrast'){
      const k=penalty[0]||probes[0]
      const other=pick(s,b,k,day,{contrast:true,avoid:t.id})
      if(other&&s.queue.length<4){
        s.queue.push({task:other.id,target:k,day,mode:'contrast',
          reason:penalty.length?'isoler la difficulté':'vérifier ce qui reste incertain'})
        s.queue.push({task:t.id,target:k,day,mode:'rejoin',reason:'reprendre la conversation'})
      }
    }
    while(s.cursor<b.order.length&&get(s.facts,b.order[s.cursor]))s.cursor++
  }
  s.turns++
  s.events.push(e)
  return {credit,penalty,travel,probes,message:e.message}
}
export function submit(s,b,id,o){
  const p=s.pending
  if(!p||id!==p.id)return {ignored:true}
  s.pending=null
  return apply(s,b,record(p,b.tasks.get(p.task),o))
}
export function revise(s,b,id,replacement){
  if(!s.events.some(e=>e.id===id))return false
  const z=start(s)
  for(const e of s.events){
    if(e.id!==id)apply(z,b,e)
    else if(replacement)apply(z,b,record(e,b.tasks.get(e.task),replacement))
  }
  // Prior exposures cannot be undone. Do not revive a stale pending attempt.
  Object.assign(z.seen,s.seen)
  for(const [k,d] of Object.entries(s.shown))put(z.shown,k,Math.max(d,get(z.shown,k)||0))
  Object.assign(s,z,{seq:s.seq,focus:s.focus,goal:s.goal})
  return true
}
