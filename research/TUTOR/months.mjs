import {unseen} from './novelty.mjs'
import {writeFileSync} from 'node:fs'
import {present} from './present.mjs'
import {catalog} from './catalog.mjs'
import {course} from './tasks.mjs'
import {start,next,focus,submit,save,restore} from './tutor.mjs'
import {learner} from './learner.mjs'
import {appQueue,fsrsClock} from './compare.mjs'

process.env.TZ='UTC'
const [stage,seedArg,file,mode='quick',folder]=process.argv.slice(2)
const seed=+seedArg, cards=catalog(stage),bank=course(cards), {path,byKey}=bank
const fsrs=folder?await fsrsClock(folder):null
const policies=process.env.POLICIES?.split(',')??['app','split','fixed','adaptive','reserve','renew','protect','support','targeted',...(fsrs?['fsrs','combined','hybrid']:[])]
const percentile=(xs,p)=>xs.sort((a,b)=>a-b)[Math.floor((xs.length-1)*p)]??0
const round=x=>Math.round(x*1000)/1000
function replay(profile,world,policy,budget){
  let s=start({scaffold:policy==='support'?'always':policy==='targeted',keepDeadline:!['renew','hybrid','protect','support','targeted'].includes(policy)})
  const user=learner(profile,world,seed)
  const app=['app','split'].includes(policy)?appQueue(bank,policy,seed):null
  const clock=['fsrs','combined','hybrid'].includes(policy)?fsrs():null
  const late=profile==='late',limit=profile==='low'?4:12
  const stats={profile,world,policy,budget,turns:0,new:0,seconds:0,miss:0,prompt:0,delayed:0,transfer:0,
    scaffold:0,strictTransfer:0,help:0,columns:0,repeats:0,abab:0,wrongCredit:0,scopeErrors:0,replies:0,multi:0,active:0,never:0}
  const lat=[],wait=[],waiting=new Map(),last=[],missed=new Map(),events=[],byType={},months=[]
  const initial=late?Math.max(0,path.length-100):0
  for(let i=0;i<initial;i++){
    const k=path[i],q=byKey.get(k).basic,day=0
    const e=submit(s,q,{evidence:{[k]:'independent'},message:'met'},'prior'+i,day)
    user.learn(k,day,q.context,'independent')
    if(app)app.record(e)
    s.memory[k].due=e.delay=1+i%120
  }
  // Synthetic offset. Use the same pre-existing schedule for subsequent restores.
  const startIndex=s.log.length
  let seq=0,active=0,stale=0,maxStale=0
  for(let day=1;day<=180;day++){
    if((profile==='returning'&&day>40&&day<=75)||(profile==='low'&&day%3!==1))continue
    active++
    if(day===32&&!late)focus(s,['abrir|pret|0','abrir|pret|1'],'focused-past')
    for(const [k,m] of Object.entries(s.memory))if(m.due<=day&&!waiting.has(k))waiting.set(k,active)
    let seconds=0,turns=0,fresh=0
    while(budget==='turns'?turns<limit:seconds<limit*12){
      const at=performance.now(),chosen=s.focus
      const q=!chosen&&app?app.pick(s,day):next(bank,s,day,{fixed:policy==='fixed',policy:['combined','renew','hybrid'].includes(policy)?'reserve':['support','targeted'].includes(policy)?'protect':policy})
      lat.push(performance.now()-at)
      if(!q)break
      const cost=q.context==='chronique'?40:q.new?12:q.format==='reply'?24:q.format==='sentence'?20:q.format==='recognition'?6:9
      if(budget==='time'&&seconds+cost>limit*12)break
      const k=q.target,m=s.memory[k],prev=m?.transfers??0
      if(chosen&&q.tense!=='pret')stats.scopeErrors++
      if(q.new){stats.new++;fresh++}
      const o=user.answer(q,day)
      present(bank,s,q,day,o.help)
      if(o.help.length)stats.help++
      if(q.assisted)stats.scaffold++
      if(q.format==='reply')stats.replies++
      if(q.context==='chronique')stats.columns++
      if(q.skills.length>=3)stats.multi++
      const delayed=m?.identifiedDay!=null&&unseen(s,q)&&day-m.lastDay>=7&&day-(s.exposure[k]??-Infinity)>=7&&!m.used.includes(q.context)&&
        ['reply','sentence'].includes(q.format)&&!o.help.includes(k)
      if(delayed)stats.delayed++
      const e=submit(s,q,o,'answer'+seq++,day)
      if(!e)throw Error('uncommitted attempt')
      if(e.credit.some(x=>o.evidence[x]!=='independent'||o.help.includes(x)||s.exposure[x]===day))stats.wrongCredit++
      if(delayed&&(s.memory[k].transfers??0)>prev){
        stats.transfer++
        if(!e.shown.length)stats.strictTransfer++
      }
      if(clock)clock(e,s)
      if(app)s.memory[k].due=app.record(e)
      for(const x of new Set([k,...e.credit,...e.penalty,...e.shown])){
        if(waiting.has(x)){wait.push(active-waiting.get(x));waiting.delete(x)}
      }
      if(missed.has(k)){
        if(day-missed.get(k)<=2)stats.prompt++
        missed.delete(k)
      }
      if(e.penalty.includes(k)){stats.miss++;missed.set(k,day)}
      const identity=q.cue+'|'+q.context
      if(last.at(-1)===identity)stats.repeats++
      if(last.length>=3&&last.at(-2)===identity&&last.at(-3)===last.at(-1))stats.abab++
      last.push(identity)
      const type=byKey.get(k).type
      const group=byType[type]??={turns:0,new:0,unaided:0}
      group.turns++
      if(q.new)group.new++
      if(e.credit.includes(k))group.unaided++
      if((late&&seq<=3)||(day>=175&&events.length<9&&q.new))events.push([day,k,q.cue,q.lane])
      seconds+=cost;turns++
    }
    stale=fresh?0:stale+1
    maxStale=Math.max(maxStale,stale)
    stats.seconds+=seconds;stats.turns+=turns
    if(day%30===0)months.push([day,stats.new,stats.transfer,stats.prompt])
  }
  for(const d of waiting.values())wait.push(active-d+1)
  const json=save(s),a=performance.now(),restored=restore(json)
  stats.reload=round(performance.now()-a)
  stats.bytes=Buffer.byteLength(json)
  if(restored.log.length!==s.log.length)throw Error('lost events')
  const touched=s.log.slice(startIndex)
  stats.afterGap=touched.find(e=>e.day>=76)?.lane
  stats.production=touched.filter(e=>e.production).length
  stats.withoutAssistance=touched.filter(e=>e.credit.includes(e.target)).length
  if(stats.wrongCredit||stats.scopeErrors)throw Error('safety invariant failed')
  const uniqueAttempts=new Set(touched.filter(e=>e.credit.includes(e.target)||e.penalty.includes(e.target)).map(e=>e.target))
  stats.attemptedTargets=uniqueAttempts.size
  stats.noIndependent=touched.filter(e=>e.new&&!uniqueAttempts.has(e.target)).length
  stats.afterHalf=touched.filter(e=>e.new&&e.day>90).length
  const reached=new Set(touched.map(e=>e.target))
  const observed=new Set(touched.flatMap(e=>e.credit))
  const byFamily={}
  for(const [k,row] of byKey){
    const r=byFamily[row.type]??={available:0,reached:0,unaided:0,untouched:0}
    r.available++
    if(reached.has(k))r.reached++
    if(observed.has(k))r.unaided++
    if(!s.memory[k])r.untouched++
  }
  stats.estimatedMinutesPerMonth=round(stats.seconds/360)
  stats.secondsPer100=round(stats.seconds*100/stats.turns)
  stats.delayPerMonth=round(stats.delayed/6)
  stats.decisionsPerMonth=round(stats.turns/6)
  const byStage={}
  for(const c of cards){
    const r=byStage[c.stage]??={available:0,reached:0,unaided:0,untouched:0}
    r.available++
    if(reached.has(c.key))r.reached++
    if(observed.has(c.key))r.unaided++
    if(!s.memory[c.key])r.untouched++
  }
  return {...stats,active,initial,byStage,byFamily,maxStale,never:path.length-Object.keys(s.memory).length,
    reached:reached.size,unaided:observed.size,
    eligible:path.length,probe:user.probe(path,187,observed),wait:[.5,.95,1].map(p=>percentile(wait,p)),
    latency:[.5,.95,.99,1].map(p=>round(percentile(lat,p))),byType,months,events}
}
const profiles=mode==='quick'?['persistent','strong']:['low','persistent','recover','returning','strong','assisted','late']
const all=[]
for(const profile of profiles){
  const worlds=['persistent','recover'].includes(profile)&&mode!=='quick'?['spacing','local','flat','rapid']:['spacing']
  for(const world of worlds)for(const budget of mode==='quick'?['turns']:['turns','time']){
    for(const policy of profile==='late'?policies.filter(p=>!['app','split'].includes(p)):policies){
      const r=replay(profile,world,policy,budget)
      all.push(r)
      console.log(profile,world,policy,budget,r.turns,r.new,r.prompt+'/'+r.miss,r.wait.join('/'),r.transfer+'/'+r.delayed,r.probe.retained,r.latency[1],r.bytes)
    }
  }
}
writeFileSync(file,all.map(r=>JSON.stringify(r)).join('\n')+'\n')
