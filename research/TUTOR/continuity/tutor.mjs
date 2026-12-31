// No app writes. Events carry synthetic skill judgments, never learner text.
// Task IDs and course content belong to a versioned, immutable bank.
import {norm} from './bank.mjs'

export function start({quiet=true}={}){
  return {version:1,quiet,seq:0,cursor:0,turns:0,lastNew:0,lastRepair:-10,
    facts:{},events:[],seen:{},shown:{},reveals:[],pending:null,focus:null,goal:null,queue:[],samples:[]}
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
const cue=t=>'cue/'+norm(t.cue)
const fresh=(s,t)=>!get(s.seen,content(t))&&!get(s.seen,cue(t))
function displayed(s,t){
  put(s.seen,content(t),true)
  if(t.frame)put(s.seen,norm(t.frame),true)
  put(s.seen,cue(t),true)
}
function expose(s,b,r){
  s.reveals.push(r)
  for(const k of [...r.keys,...b.tasks.get(r.task).alsoShows||[]])for(const id of b.echoes.get(k)||[k])put(s.shown,id,r.day)
  const t=b.tasks.get(r.task)
  if(r.full){
    // Also block verbatim recall of a subphrase on a different exercise.
    const words=norm(t.model).split(' ')
    for(let i=0;i<words.length;i++)for(let j=i+1;j<=words.length;j++)
      for(const key of b.surfaces.get(words.slice(i,j).join(' '))||[])put(s.shown,key,r.day)
  }
  if(!r.prompt)displayed(s,t)
}
const productive=t=>['reply','production'].includes(t.format)
const supplied=t=>t.supplied??(/«[^»]+»/.test(t.cue)&&t.format!=='recall'?t.skills:[])

export function abandon(s){
  s.pending=null
}
export function choose(s,b,{keys,count=keys.length,scope='review'}){
  if(!keys.length||!Number.isInteger(count)||count<1||keys.some(k=>!b.choices.has(k)))throw Error('empty or unavailable scope')
  abandon(s)
  s.focus={keys:[...keys],count,at:0,scope,session:s.seq+1}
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
  if(!Number.isInteger(day)||day<1||day<Math.max(s.events.at(-1)?.day||0,s.reveals.at(-1)?.day||0))throw Error('date')
  const f=get(s.facts,target)
  const p=s.pending={id:++s.seq,task:t.id,target,day,reason,mode,scope:s.focus?.scope||'guided',
    help:[],optionalHelp:!!(f?.trouble>=2),new:!f,quiet:s.quiet}
  // A quoted Spanish prompt needs a C-supplied span map. Without one
  // defer judgment. Same-date copies remain supported even on another screen.
  if(t.opening){
    const visible=[]
    const tokens=norm(t.opening).split(' ')
    for(let i=0;i<tokens.length;i++)for(let j=i+1;j<=tokens.length;j++)
      visible.push(...b.surfaces.get(tokens.slice(i,j).join(' '))||[])
    if(visible.length)expose(s,b,{id:p.id,task:p.task,keys:[...new Set(visible)],day,prompt:true})
  }
  const fixed=supplied(t)
  if(fixed.length&&!s.preview)expose(s,b,{id:p.id,task:t.id,keys:fixed,day})
  p.help=t.skills.filter(k=>get(s.shown,k)===day||fixed.includes(k))
  if(s.focus)p.focusBefore=structuredClone(s.focus)
  if(['introduce','brief'].includes(mode)&&!s.preview)reveal(s,b)
  return p
}
export function reveal(s,b,keys=['full']){
  const p=s.pending,t=b.tasks.get(p.task)
  if(keys.some(k=>k!=='full'&&!t.skills.includes(k)))throw Error('outside demand')
  // This renderer can reveal only an entire model. Charge everything visible.
  p.help=[...t.skills]
  expose(s,b,{id:p.id,task:t.id,day:p.day,keys:p.help,full:true})
  return t.model
}
export const seconds=(t,p)=>p.mode==='brief'?Math.min(18,8+t.model.split(' ').length):p.mode==='introduce'?19:Math.round(7+t.model.split(' ').length*1.6+(t.opening?5:0))
function pick(s,b,k,day,{contrast=false,avoid,solo=false,remaining=Infinity}={}){
  const f=get(s.facts,k)
  const ready=f?.hits&&day-Math.max(f.last,get(s.shown,k)||0)>=7
  const options=choices(b,k).filter(t=>t.id!==avoid&&seconds(t,{})<=remaining&&(!solo||mandatory(t).length===1))
  function weight(t){
    const others=mandatory(t).filter(x=>x!==k)
    if(t.compact)return 0
    if(supplied(t).includes(k)||others.some(x=>get(s.shown,x)===day))return -25
    if(contrast)return (others.length?-8:5)+(t.format==='recall'?2:0)+(f?.task!==t.id?4:0)
    if(t.format==='reply'&&others.some(x=>!independent(s,x)))return -20
    const due=others.filter(x=>get(s.facts,x)?.due<=day).length
    if(t.collision)return 2
    if(ready&&productive(t)&&fresh(s,t))return 12+due*3+(t.format==='reply'?1:0)
    if(t.pair&&!due)return -3
    if(due&&!solo)return 7+due
    if(!f?.hits)return t.format==='recall'?6:t.format==='gap'?4:0
    return (t.format==='gap'?5:productive(t)?4:1)+(f.task!==t.id?2:0)
  }
  let best,score=-Infinity
  for(const t of options){
    const w=weight(t)
    if(w>score){score=w;best=t}
  }
  return score<0?undefined:best
}
export function next(s,b,day,policy='economy',remaining=Infinity){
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
    const needed=mandatory(goal).filter(k=>!independent(s,k)&&available(b,first(b,k)))
    const missing=needed.find(k=>!get(s.facts,k))||needed.find(k=>get(s.facts,k).last<day)
    if(missing&&get(s.facts,missing)?.last!==day&&(get(s.facts,missing)?.trouble||0)<3){
      const t=first(b,missing)
      return ask(t,'préparer un élément de la conversation',missing,
        get(s.facts,missing)?'practice':'introduce')
    }
    return ask(goal,'à toi de répondre',undefined,'exchange')
  }
  const queue=s.queue.find(q=>q.day<=day&&available(b,b.tasks.get(q.task))&&seconds(b.tasks.get(q.task),{})<=remaining)
  if(queue&&s.turns-s.lastRepair>=1){
    return ask(b.tasks.get(queue.task),queue.reason,queue.target,queue.mode)
  }
  let k,at=s.cursor
  while(at<b.order.length&&get(s.facts,b.order[at]))at++
  for(;at<b.order.length;at++)if(available(b,first(b,b.order[at]))){k=b.order[at];break}
  // New words may have been inserted before the trailing forms in a
  // previous revision. An exhausted ordinal is not proof of exposure.
  if(!k&&s.cursor)k=b.order.slice(0,s.cursor).find(x=>!get(s.facts,x)&&available(b,first(b,x)))
  const due=[],recent=[],total=Object.values(s.facts)
  if(policy==='economy'&&b.support&&k&&s.intake%5===1&&
    !b.order.slice(at,at+10).some(x=>b.types.get(x)==='pattern')){
    k=b.support.find(x=>!get(s.facts,x)&&available(b,first(b,x))&&b.order.includes(x))||k
  }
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
  // Estimate service from observed turns on active dates. At >2 active
  // days of debt buy one curriculum slot per four study dates. Start
  // charging when future obligations exceed service, before a miss cascade.
  const service=Math.max(1,s.turns/(s.dates||1))
  const pressure=Math.max(due.length/service,soon/service-3)
  const reserve=['reserve','clock','economy'].includes(policy)
  const window=reserve?Math.ceil(Math.max(interval,Math.min(4*service+10,pressure*5))):
    policy==='greedy'?3:interval+(load?4:0)
  const inject=s.turns-s.lastNew>=window
  const intro=remaining>=19?'introduce':'brief'
  const fits=k&&seconds(first(b,k),{mode:intro})<=remaining
  if(fits&&(inject||!due.length))return ask(first(b,k),due.length?'place réservée au nouveau':'suite du parcours',k,intro)
  const urgent=recent.length&&s.turns-s.lastRepair>=4
  for(const f of urgent?[...recent.sort(compare),...due]:due){
    const short=policy==='economy'&&f.transfers&&f.hits%3!==0&&pressure>=1
    const t=short&&available(b,first(b,f.k))&&seconds(first(b,f.k),{})<=remaining?first(b,f.k):pick(s,b,f.k,day,{solo:policy==='solo',remaining})
    if(!t)continue
    const reason=urgent&&recent.includes(f)?'reprendre après une difficulté':
      productive(t)&&fresh(s,t)?'réutiliser sans aide':'rappel arrivé à échéance'
    return ask(t,reason,f.k,urgent?'retry':'review')
  }
  if(fits)return ask(first(b,k),'suite du parcours',k,intro)
  if(Number.isFinite(remaining)&&(due.length||k))return {stop:'time'}
  return {stop:due.length?'missing review task':total.length?'rest':'empty',
    until:total.length?Math.min(...total.map(f=>f.due)):null}
}

// C owns linguistic analysis. For offline play match only supplied examples.
// Unknown wording gets a chance to clarify without a deduction.
export function observe(t,text){
  const v=t.variants?.find(v=>norm(v.answer)===norm(text))
  if(!v&&norm(t.model)!==norm(text)){
    if(t.articleSpans){
      const flips={la:'el',el:'la',los:'las',las:'los'}
      const hits=t.articleSpans.filter(([,phrase])=>{
        const alt=phrase.replace(/^(el|la|los|las) /u,(_,art)=>flips[art]+' ')
        return norm(t.model.replace(phrase,alt))===norm(text)
      })
      if(hits.length===1)return {message:'unknown',evidence:Object.fromEntries(
        mandatory(t).map(k=>[k,k===hits[0][0]?'probe':'independent']))}
    }
    return {message:'unknown',evidence:{}}
  }
  const evidence={...Object.fromEntries(mandatory(t).map(k=>[k,'independent'])),...v?.overrides}
  return {message:Object.values(evidence).some(x=>x==='probe'||x==='miss')?'unknown':'met',evidence}
}
const labels=['independent','miss','shown','probe','bypassed','unknown']
function record(p,t,o){
  const evidence={}
  const help=new Set(p.help)
  const uncertain=o?.conflict||o?.message==='changed'||
    (o?.confidence!==undefined&&(!Number.isFinite(o.confidence)||o.confidence<.95||o.confidence>1))
  if(o?.help===true||Array.isArray(o?.help)&&o.help.includes('full'))for(const k of t.skills)help.add(k)
  for(const k of t.skills)if(o?.help?.includes?.(k)||o?.evidence?.[k]==='shown')help.add(k)
  for(const k of t.skills){
    let mark=get(o?.evidence||{},k)
    if(!mark&&t.optional?.includes(k))continue
    if(!labels.includes(mark)||uncertain)mark='unknown'
    if(help.has(k))mark='shown'
    put(evidence,k,mark)
  }
  return {...p,help:[...help],evidence,message:['met','changed'].includes(o?.message)?o.message:'unknown'}
}
function apply(s,b,e){
  const t=b.tasks.get(e.task)
  const {day,target,mode}=e
  const credit=[],penalty=[],travel=[],probes=[]
  const novel=fresh(s,t)
  for(const [k,mark] of Object.entries(e.evidence)){
    let f=get(s.facts,k)
    if(!f&&['unknown','probe','bypassed'].includes(mark)){
      probes.push(k)
      continue
    }
    if(!f){
      f={k,hits:0,trouble:0,streak:0,shown:0,miss:0,transfers:0}
      put(s.facts,k,f)
    }
    const gap=day-Math.max(f.last??day,get(s.shown,k)||0)
    f.last=day
    f.task=t.id
    if(mark==='independent'){
      credit.push(k)
      if(day!==f.success){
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
  displayed(s,t)
  if(mode==='focus'){
    if(s.focus&&++s.focus.at>=s.focus.count)s.focus=null
  }else{
    if(['introduce','brief'].includes(mode)){s.lastNew=s.turns;s.intake=(s.intake||0)+1}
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
  if(s.events.at(-1)?.day!==day)s.dates=(s.dates||0)+1
  s.turns++
  s.events.push(e)
  const bypass=Object.keys(e.evidence).filter(k=>e.evidence[k]==='bypassed')
  return {credit,penalty,travel,probes,bypass,message:e.message}
}
export function submit(s,b,id,o){
  const p=s.pending
  if(!p||id!==p.id||o?.task&&o.task!==p.task)return {ignored:true}
  s.pending=null
  const e=record(p,b.tasks.get(p.task),o)
  if(e.help.length>p.help.length)expose(s,b,{id,task:e.task,day:e.day,keys:e.help,full:e.help.length===b.tasks.get(e.task).skills.length})
  return apply(s,b,e)
}
export function revise(s,b,id,replacement){
  const last=s.events.at(-1)
  const original=s.events.find(e=>e.id===id)
  if(!original||replacement?.task&&replacement.task!==original.task)return false
  const focus=!replacement&&last?.id===id&&last.focusBefore&&(!s.focus||s.focus.session===last.focusBefore.session)?
    structuredClone(last.focusBefore):s.focus
  const z=start(s)
  let i=0
  const replayTo=limit=>{
    while(i<s.reveals.length&&s.reveals[i].id<=limit)expose(z,b,s.reveals[i++])
  }
  for(const e of s.events){
    replayTo(e.id)
    if(e.id!==id||replacement){
      const t=b.tasks.get(e.task)
      const event=record({...e,help:[...new Set([...e.help,...t.skills.filter(k=>get(z.shown,k)===e.day)])]},t,
        e.id===id?replacement:e)
      if(event.help.length>e.help.length)expose(z,b,{id:e.id,task:t.id,day:e.day,keys:event.help,full:event.help.length===t.skills.length})
      apply(z,b,event)
    }
  }
  // Prior exposures cannot be undone. Do not revive a stale pending attempt.
  replayTo(Infinity)
  Object.assign(z.seen,s.seen)
  for(const [k,d] of Object.entries(s.shown))put(z.shown,k,Math.max(d,get(z.shown,k)||0))
  Object.assign(s,z,{seq:s.seq,focus,goal:s.goal})
  return true
}
