import {response,unseen} from './novelty.mjs'
import {combine,column,scaffold} from './conversation.mjs'
// Pure request selection over a synthetic event projection. No transcripts or app writes.
export function start(options={}){
  return {v:1,options,encountered:{},displays:{},withdrawn:{},exposure:Object.create(null),log:[],seen:{},memory:Object.create(null),turn:0,bookmark:0,
    scores:[],lastNew:-10,lastDue:0,lastRepair:0,lastChallenge:0,lastFirst:0}
}
export function focus(s,targets,label='focus'){
  s.focus={targets:[...new Set(targets)],label}
}
export function back(s){delete s.focus}
const unique=a=>[...new Set(a)]
function result(t,o={}){
  const credit=[],penalty=[],pending=[],shown=[],supported=[]
  const help=[...t.supplied??[],...o.help??[]]
  for(const k of unique(t.skills)){
    const signal=o.evidence?.[k]
    if(help.includes('full')||help.includes(k)||signal==='shown')shown.push(k)
    else if(o.uncertain||o.message==='changed'||o.basis==='inferred'&&!o.checked)pending.push([k,'probe'])
    else if(signal==='independent'&&t.supportedByModel)supported.push(k)
    else if(signal==='independent'&&t.unbound?.includes(k))pending.push([k,'probe'])
    else if(signal==='independent')credit.push(k)
    else if(signal==='supported')supported.push(k)
    else if(signal==='miss')penalty.push(k)
    else if(signal==='probe'||signal==='bypassed')pending.push([k,signal])
  }
  return {credit,penalty,pending,shown,...supported.length?{supported}:{}}
}
function project(s,e){
  s.seen['#'+e.id]=true
  s.log.push(e)
  const novel=e.production&&e.fresh&&e.surface&&!s.encountered[e.surface]
  if(e.surface)s.encountered[e.surface]=true
  for(const k of e.exposed??[])s.exposure[k]=Math.max(e.day,s.exposure[k]??0)
  if(e.scope!=='guided'){
    if(s.focus)s.focus.targets.splice(0,s.focus.targets.indexOf(e.target)+1)
    if(e.endFocus){back(s);s.resume=true}
  }else{
    s.turn++
    if(e.new||e.lane==='fade'){s.lastNew=s.turn;s.resume=false}
    if(e.lane==='due')s.lastDue=s.turn
    if(e.lane==='transfer')s.lastChallenge=s.turn
    if(e.lane==='first')s.lastFirst=s.turn
    if(e.lane==='repair')s.lastRepair=s.turn
    if(e.position!=null)s.bookmark=e.position+1
  }
  const {target,day,context,credit,penalty,shown,pending}=e
  // A learner can choose another object on an open turn. Remember the
  // invitation without inventing a review or a miss for the intended one.
  if(e.redirected&&s.memory[e.redirected])s.memory[e.redirected].redirectDay=day
  if(s.memory[target])delete s.memory[target].redirectDay
  for(const k of unique([target,...credit,...penalty,...shown,...pending.map(p=>p[0])])){
    const m=s.memory[k]??={hits:0,misses:0,streak:0,attempts:0,used:[],due:day+1}
    const hit=credit.includes(k), miss=penalty.includes(k), aided=shown.includes(k)
    const issue=pending.find(p=>p[0]===k)?.[1]
    if(aided){m.shownDay=day;s.exposure[k]=Math.max(day,s.exposure[k]??0)}
    if(e.new){m.taught=true;m.awaiting=true}
    if(!e.new&&e.lane!=='fade'&&k===target)m.awaiting=false
    if(e.diagnostic?.includes(k))m.diagnostic=true
    if(hit)delete m.diagnostic
    if(hit){
      const spaced=!e.recent?.includes(k)&&m.hitDay!=null&&day-m.hitDay>=7&&day-m.lastDay>=7
      if(spaced&&novel&&context&&!m.used.includes(context)&&m.identifiedDay!=null)m.transfers=(m.transfers??0)+1
      if(m.hitDay!==day){
        m.dates=(m.dates??0)+1
        m.hitDay=day
        m.due=day+(e.delay??[2,7,14,30,60][Math.min(m.streak,4)])
        m.streak++
      }
      if(e.production)m.productionDay=day
      if(e.surface&&context)m.identifiedDay=day
      m.hits++
      m.struggle=0
      delete m.issue
    }else if(miss||aided||issue||k===target&&!e.supported?.includes(k)){
      if(miss){m.misses++;m.streak=0}
      if(miss||aided)m.struggle=(m.struggle??0)+1
      m.issue=miss?'miss':aided?'shown':issue??'probe'
      // Re-enter tomorrow after a real attempt. Keeping a date in the past
      // forever lets a small set of aided cards monopolize the oldest queue.
      m.due=s.options.keepDeadline?Math.min(m.due,day+1):day+1
    }
    if((hit||miss)&&e.scope==='guided'&&k===target&&e.format==='recall'){
      s.scores.push(+hit)
      if(s.scores.length>12)s.scores.shift()
    }
    m.attempts++
    m.lastDay=day
    m.lastTurn=s.turn
    m.lastContext=context
    if(!m.used.includes(context))m.used.push(context)
  }
  // An unknown answer earns no judgment. The fixed exercise is still
  // familiar on a retry, including for a second noun or rule. Do not give
  // those untouched participants attempts, a due date or a success.
  for(const k of e.skills){
    const m=s.memory[k]
    if(m&&!m.used.includes(context))m.used.push(context)
  }
  if(e.scope!=='guided')return
  delete s.follow
  // A bounded detour. Rejoin even if the contrast itself required a hint.
  if(e.returnTo)s.follow={kind:'return',...e.returnTo,reference:e.reference}
  else if(e.lane!=='return'){
    const k=penalty[0]??e.diagnostic?.[0]??pending.find(([,v])=>v==='bypassed')?.[0]??pending[0]?.[0]??shown[0]??(!credit.length?target:null)
    if(e.check&&e.format==='reply'&&!penalty.length&&!e.diagnostic?.length&&!shown.length&&
       !pending.length&&!e.supportedByModel){
      s.follow={kind:'meaning',key:e.check,day}
    }else if(k&&e.format==='reply'&&!penalty.length&&!pending.length&&!credit.length&&
        !e.diagnostic?.length&&!e.supported?.length&&shown.length<e.skills.length){
      s.follow={kind:'clarify',key:target,context,object:e.object,other:e.other}
    }else if(e.unbound?.includes(k)&&pending.some(([x])=>x===k)){
      // The free exchange is over. Ask which meaning was intended;
      // there was no failed goal to repeat.
      s.follow={kind:'contrast',key:k}
    }else if(k&&e.format==='reply'){
      s.follow={kind:'contrast',key:k,goal:target,context,object:e.object,other:e.other,
        invitation:e.invitation,identity:e.identity,clarification:e.clarification}
    }else if(k&&e.new)s.follow={kind:'fade',key:k}
  }
}
function invitationId(t){
  const source=t.invitation??t
  return JSON.stringify([source.target,source.context])
}
export function submit(s,t,o,id,day){
  if(!t||!id||s.withdrawn['#'+id]||s.seen['#'+id]||!Number.isSafeInteger(day)||day<0||day<Math.max(s.log.at(-1)?.day??0,s.displayDay??0))return
  if(s.focus&&(t.scope!==s.focus.label||!s.focus.targets.includes(t.target)))return
  if(t.skip||!Array.isArray(t.skills)||!t.skills.includes(t.target)||!o)return
  // Mask any same-day echo. A later corrected interpretation cannot remove help.
  const supplied=unique([...(t.supplied??[]),...(t.help??[]),...(o.help??[]),
    ...(['recognition','choice'].includes(t.format)?t.skills:[]),
    ...t.skills.filter(k=>s.exposure[k]===day)])
  const diagnostic=supplied.filter(k=>t.skills.includes(k)&&o.evidence?.[k]==='miss')
  // Help may have been viewed and abandoned. Save its effect on this
  // attempt so a replay cannot turn a near echo into delayed transfer.
  const recent=t.skills.filter(k=>s.exposure[k]!=null&&day-s.exposure[k]<7)
  const supportedByModel=o.fullModel||s.reveals?.[invitationId(t)]===day||undefined
  const production=['reply','sentence'].includes(t.format)
  const e={id,day,diagnostic,supportedByModel,redirected:t.redirected,recent:recent.length?recent:undefined,exposed:t.exposed,focusBefore:s.focus?structuredClone(s.focus):undefined,endFocus:s.focus?.targets.at(-1)===t.target,target:t.target,scope:t.scope??'guided',context:t.context,object:t.object,other:t.other,
    check:t.open&&typeof o.check==='string'?o.check:undefined,
    clarification:['referent','complement'].includes(o.clarification)?o.clarification:undefined,
    reference:t.clarify&&['action','objects'].includes(o.reference)?o.reference:undefined,
    identity:t.identity,format:t.format,production,lane:t.lane,
    ...production?{surface:response(t,o),fresh:unseen(s,t,o),member:o.member,invitation:t.invitation,unbound:t.unbound}:{},
    returnTo:t.returnTo,new:t.new,position:t.position,message:o.message,delay:o.delay,
    skills:t.skills,supplied,...result({...t,supplied,supportedByModel},o)}
  project(s,e)
  return e
}
export function restore(json){
  const raw=JSON.parse(json)
  if(raw.v!==1||!Array.isArray(raw.log))throw Error('Version de profil inconnue')
  const s=start(raw.options)
  for(const e of raw.log)if(!s.seen['#'+e.id])project(s,e)
  for(const [k,d] of Object.entries(raw.exposure??{}))s.exposure[k]=Math.max(d,s.exposure[k]??0)
  s.reveals=raw.reveals
  s.withdrawn=raw.withdrawn??{}
  s.displays=raw.displays??{}
  s.displayDay=raw.displayDay
  s.focus=raw.focus
  return s
}
export const save=s=>JSON.stringify({v:s.v,options:s.options,log:s.log,focus:s.focus,withdrawn:s.withdrawn,displays:s.displays,displayDay:s.displayDay,exposure:s.exposure,reveals:s.reveals})
export function revise(s,id,observation){
  const raw=JSON.parse(save(s))
  const i=raw.log.findIndex(e=>e.id===id)
  if(i<0)return s
  if(observation){
    const event=raw.log[i]
    const full=observation.fullModel||observation.help?.includes('full')
    const help=full?(event.invitation?.skills??event.skills):(observation.help??[])
    if(full){
      event.supportedByModel=true
      const model=event.invitation?.surface??event.surface
      if(model)raw.displays[model]=true
      if(event.invitation){
        raw.reveals??={}
        const key=invitationId(event)
        raw.reveals[key]=Math.max(raw.reveals[key]??0,event.day)
      }
    }
    observation={...observation,help}
    event.supplied=unique([...event.supplied,...event.shown,...help])
    event.exposed=unique([...event.exposed??[],...help])
    // A reinterpretation cannot establish a changed surface on its own.
    // Ignore uncertain identities for a new transfer claim.
    if(observation.member!=null&&observation.member!==event.member)event.fresh=false
    delete event.supported
    Object.assign(event,result(event,observation),{message:observation.message,diagnostic:[]})
    // Reproject subsequent same-day echoes if a correction adds a disclosure.
    for(const later of raw.log.slice(i+1)){
      if(full&&later.surface&&later.surface===(event.invitation?.surface??event.surface))
        later.fresh=false
      if(later.day-event.day>=7)continue
      const masked=later.skills.filter(k=>event.shown.includes(k)||event.exposed.includes(k))
      if(masked.length)later.recent=unique([...(later.recent??[]),...masked])
      if(later.day!==event.day)continue
      later.shown=unique([...later.shown,...masked])
      later.supplied=unique([...later.supplied,...masked])
      for(const field of ['credit','penalty'])later[field]=later[field].filter(k=>!masked.includes(k))
      if(later.supported)later.supported=later.supported.filter(k=>!masked.includes(k))
      later.pending=later.pending.filter(([k])=>!masked.includes(k))
      if(full&&later.invitation&&invitationId(later)===invitationId(event)){
        later.supportedByModel=true
        const bare=later.member>=0?later.pending.filter(([k])=>later.unbound?.includes(k)).map(([k])=>k):[]
        later.supported=unique([...later.supported??[],...later.credit,...bare])
        later.pending=later.pending.filter(([k])=>!bare.includes(k))
        later.credit=[]
      }
    }
  }
  else {
    if(i===raw.log.length-1&&raw.log[i].focusBefore)raw.focus=raw.log[i].focusBefore
    raw.withdrawn['#'+id]=true
    // Undo the judgment, not the learner's encounter with this exercise.
    if(raw.log[i].surface)raw.displays[raw.log[i].surface]=true
    raw.log.splice(i,1)
  }
  return restore(JSON.stringify(raw))
}

function decorate(t,lane,why,extra={}){
  return {...t,lane,why,scope:'guided',new:false,help:[],...extra}
}
function changed(ts,m){
  return ts.find(t=>!m.used.includes(t.context))??ts.find(t=>t.context!==m.lastContext)??ts[0]
}
export function request(bank,s,k,lane,day,{hard=false,soft=false,links}={}){
  const row=bank.byKey.get(k)
  if(!row)return
  const {basic,gaps,full,tip}=row
  const m=s.memory[k]??{attempts:0,used:[]}
  const gap=changed(gaps,m)??basic
  const teach=lane==='new'&&!m.taught&&!m.hits
  if(teach){
    const near=links?.get(k)
    const peer=bank.byKey.get(near)
    const sameFamily=peer?.type===row.type&&(!basic.inf||peer.basic.inf===basic.inf)
    const related=near&&near!==k&&sameFamily&&s.memory[near]?.hits
    return decorate(basic,lane,related?'Compare avec un acquis.':'Nouvelle étape du parcours.',
      {new:true,model:[related?'Compare avec '+peer.basic.models[0]+'.':'',tip,basic.cue.replace('___',basic.models[0]),basic.format==='gap'?'':basic.models[0],row.example].filter(Boolean).join(' · '),
       exposed:related?[...row.incidental??[],near]:row.incidental,bridge:related?near:undefined,supplied:[k],help:[k]})
  }
  if(m.redirectDay!=null&&lane!=='focus')
    return decorate(basic,lane,'Essaie aussi ce mot du même thème.')
  const offer=m.struggle>=2&&s.options.help!=='off'
  const extra=offer?{offer:tip}:{}
  if(lane==='contrast'||soft||m.diagnostic){
    const probe=m.issue==='probe'
    return decorate(gap,lane,probe?'Précise le sens avant de conclure.':
      m.issue==='bypassed'?'Message compris. Essaie la tournure.':'Isole la difficulté avec un autre exemple.',extra)
  }
  if(lane==='fade')return decorate(gap,lane,'Essaie sans le modèle.',extra)
  if(lane==='transfer'){
    const composed=combine(bank,s,k,day)
    if(composed)return decorate(composed,lane,'Relie deux sujets que tu as déjà utilisés.')
  }
  const ready=t=>t.skills.every(x=>x===k||s.memory[x]?.hits)
  const candidates=full.filter(ready)
  // A single persistent gap must not suppress every combined reply.
  if(!candidates.length&&m.hits&&s.options.help!=='off'&&s.options.scaffold!==false&&
    lane!=='focus'&&lane!=='transfer'&&row.type==='construction'){
    for(const t of full){
      const missing=t.skills.filter(x=>x!==k&&!s.memory[x]?.hits)
      if(missing.length>2||missing.some(x=>!bank.byKey.has(x)||!s.memory[x]?.taught))continue
      candidates.push(scaffold(bank,t,missing))
    }
  }
  const advanced=hard||lane==='transfer'||(m.hits&&(!m.issue||lane==='due'&&m.struggle<2))
  if(advanced&&candidates.length){
    const novel=candidates.filter(t=>!m.used.includes(t.context)&&unseen(s,t))
    let t=changed(novel.length?novel:candidates,m)
    if(!t.assisted&&lane!=='focus'&&(lane==='transfer'||t.open&&m.hits||t.fact&&m.productionDay!=null&&day-m.lastDay>=7)){
      if(t.registered){
        // A short intended meaning is enough. Never discard the only
        // disambiguator on an imported turn.
        if(t.intention)t={...t,open:true,cue:t.intention}
      }else if(t.format==='reply'){
        const fr=t.fact?.noun&&t.fact.fr
        const anchor=fr&&!bank.exposed(fr).includes(k)
        t={...t,open:true,anchor:anchor?k:undefined,
          cue:anchor?'Parle de ce sujet en espagnol · '+fr+'.':
            (t.theme?'Thème · '+t.theme+'. ':'')+'Réponds avec tes mots.'}
      }
    }
    return decorate(t,lane,'Réutilise ce que tu connais dans une situation.',extra)
  }
  const t=m.issue==='miss'||m.issue==='probe'||m.issue==='bypassed'||soft?gap:basic
  return decorate(t,lane,m.issue?'Vérifie le point resté ouvert.':'Rappelle la réponse sans modèle.',extra)
}

export function next(bank,s,day,options={}){
  const {byKey,path}=bank
  if(s.focus){
    const k=s.focus.targets.find(k=>byKey.has(k))
    const q=request(bank,s,k,'focus',day,options)
    return q?{...q,scope:s.focus.label,why:'Révision choisie.'}:
      {skip:'Sélection indisponible. Reviens au parcours.',scope:s.focus.label,why:'Sélection indisponible.',cue:'Reviens au parcours.'}
  }
  // Reconcile the frontier by identity, even after insertion, removal or undo.
  let i=0
  while(i<path.length&&(!byKey.has(path[i])||s.memory[path[i]]?.taught||s.memory[path[i]]?.hits))i++
  const fresh=()=>i<path.length?{...request(bank,s,path[i],'new',day,options),position:i}:undefined
  if(s.resume&&!s.follow&&i<path.length)return fresh()
  const f=s.follow
  if(f&&byKey.has(f.key)){
    if(f.kind==='meaning'){
      // No mastery from echoing a word just used in an unresolved reply.
      const basic=byKey.get(f.key).basic
      return decorate(basic,'contrast','Vérifions un sens possible.',{
        supplied:day===f.day?[f.key]:basic.supplied})
    }
    if(f.kind==='return'||f.kind==='clarify'){
      const r=f.other?column(bank,f.key,f.other):byKey.get(f.key).full.find(t=>t.context===f.context&&t.object===f.object&&(!f.identity||t.identity===f.identity))
      if(r&&f.kind==='clarify')return decorate(r,'return','Je ne peux pas vérifier cette réponse. Reformule ou passe.')
      if(r&&f.reference){
        const meaning=f.reference==='action'?'Dis que tu aimes faire cela.':'Dis que tu les aimes.'
        const cue=(r.intention??r.cue)+' · '+meaning
        const models=r.models.map(x=>x.replace(/gustan?\.$/u,f.reference==='action'?'gusta.':'gustan.'))
        return decorate({...r,models,cue,reference:f.reference},'return','Reprends la conversation.')
      }
      if(r)return decorate(r,'return','Reprends la conversation.')
      // An open response can demonstrate agreement on a previously
      // unknown referent. The original invitation still exists.
      if(f.invitation){
        const original=byKey.get(f.invitation.target)?.full.find(t=>t.context===f.invitation.context)
        if(original)return decorate({...original,open:true,cue:'Réponds avec tes mots.'},
          'return','Reprends la conversation.')
      }
    }else{
      const referent=f.clarification==='complement'?'varios':'los objetos'
      const q=f.clarification&&f.key==='number'?
        decorate({target:f.key,skills:[f.key],format:'choice',context:'référence',clarify:true,
          cue:'Qu’est-ce qui te plaît ? Écris « '+referent+' » pour plusieurs personnes ou choses ou « la acción » pour le fait de le faire.',
          models:[referent,'la acción'],supplied:[f.key]},'contrast','Les deux sens sont possibles.') :
        request(bank,s,f.key,f.kind,day,options)
      if(f.goal)q.returnTo={key:f.goal,context:f.context,object:f.object,other:f.other,invitation:f.invitation,identity:f.identity}
      return q
    }
  }
  const protect=!options.policy||options.policy==='protect'
  const reserve=options.policy==='reserve'||protect
  let due,repair,challenge,first
  const disperse=bank.tie&&!s.options.pathTies&&protect
  const earlier=(k,other)=>!other||s.memory[k].due<s.memory[other].due||
    (disperse&&s.memory[k].due===s.memory[other].due&&bank.tie.get(k)<bank.tie.get(other))
  for(const k of Object.keys(s.memory)){
    const m=s.memory[k]
    if(!byKey.has(k)||m.lastDay===day||m.redirectDay===day)continue
    if(protect&&m.awaiting&&(!first||m.lastDay<s.memory[first].lastDay))first=k
    if(m.due<=day&&earlier(k,due))due=k
    if(reserve&&m.redirectDay==null&&m.productionDay!=null&&day-(s.exposure[k]??-Infinity)>=7&&day-m.lastDay>=7&&m.due<=day&&!m.issue&&
        earlier(k,challenge)&&
        byKey.get(k).full.some(t=>t.format==='reply'&&!m.used.includes(t.context)&&unseen(s,t)&&t.skills.every(x=>s.memory[x]?.hits)))challenge=k
    if(m.issue&&(!reserve||m.issue==='miss'&&m.struggle<=2)&&day-m.lastDay<=2&&(!repair||m.lastDay<s.memory[repair].lastDay))repair=k
  }
  const rate=s.scores.length>=10?s.scores.reduce((x,y)=>x+y,0)/s.scores.length:.7
  const backlog=due?day-s.memory[due].due:0
  const spacing=reserve?(backlog>14?8:rate>.8?4:rate<.6?7:5):options.fixed?5:rate>.8?3:rate<.6?7:5
  if(i<path.length&&(!due||s.turn-s.lastNew>=spacing-1))return fresh()
  // A presentation should buy a real opportunity after the model disappears.
  // Limit the lane to keep serving the oldest deadlines.
  if(first&&s.turn-s.lastFirst>=4&&s.turn-s.lastDue<4)
    return request(bank,s,first,'first',day,options)
  if(challenge&&s.turn-s.lastChallenge>=6&&s.turn-s.lastDue<3)
    return request(bank,s,challenge,'transfer',day,options)
  if(repair&&s.turn-s.lastRepair>=(protect?2:3)&&s.turn-s.lastDue<3)
    return request(bank,s,repair,'repair',day,options)
  if(due){
    const m=s.memory[due]
    // Preserve a new speech act until a delayed probe is possible.
    if(reserve&&m.productionDay!=null&&!m.issue&&day-m.lastDay<7)
      return decorate(byKey.get(due).basic,'due','Rappel court avant une nouvelle situation.')
    return request(bank,s,due,'due',day,options)
  }
  return fresh()
}
