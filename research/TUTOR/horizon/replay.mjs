import {material} from "./dependencies.mjs"
import {route,read} from "./continue.mjs"
// Controlled attention experiment. Policy cannot inspect the outcome model.
// Usage: node replay.mjs STAGE SEED [quick|full] [absolute fsrs folder]
import {catalog} from '../catalog.mjs'
import {course,norm} from '../tasks.mjs'
import {learner} from '../learner.mjs'
import {appQueue,fsrsClock} from '../compare.mjs'
import {next,start,save,restore,focus,submit} from '../tutor.mjs'
import {present} from '../present.mjs'
import {indexAnswers} from '../conversation.mjs'
import {prepare} from './board.mjs'
import assert from 'node:assert/strict'
process.env.TZ='UTC'
const [stage,seedArg,mode,dir]=process.argv.slice(2)
const followup=mode==='threeWeeks'
const seed=Number(seedArg),cards=catalog(stage),at=performance.now()
const bank=material(course(cards)),board=prepare(bank),reader=indexAnswers(bank)
const build=performance.now()-at
const fsrs=dir?await fsrsClock(dir):null
const {path,byKey}=bank
function distribution(xs){
  xs.sort((a,b)=>a-b)
  return [.5,.95,.99,1].map(p=>+(xs[Math.ceil(xs.length*p)-1]??0).toFixed(3))
}
function replay(profile,policy,budget,world){
  const clock=policy==='hybrid'?fsrs():null
  const app=policy==='split'||policy==='app'?appQueue(bank,policy,seed):null
  const user=learner(profile,world,seed)
  let s=start({scaffold:true})
  const typed=profile.startsWith('typed'),late=['late','typedLate'].includes(profile)
  const cap=profile==='low'?4:12
  const limit=late?Math.max(0,path.length-100):0
  // A deliberately harsh incoming queue with the same staggered deadlines for all policies.
  for(const [i,k] of path.slice(0,limit).entries()){
    const q=byKey.get(k).basic
    const e=submit(s,q,{evidence:{[k]:'independent'},message:'met'},'prior'+i,0)
    user.learn(k,0,q.context,'independent')
    s.memory[k].due=e.delay=1+i%120
  }
  const r={stage:+stage,seed,profile,policy,budget,world,initial:limit,
    pool:path.length,lex:cards.length,pairable:board.nouns.size,days:0,turns:0,seconds:0,new:0,
    replies:0,multi:0,pairs:0,columns:0,prompt:0,miss:0,due:0,served:0,returns:0,
    silent:0,loops:0,opportunities:0,changed:0,independent:0,correct:0,help:0,conflicts:0}
  const observed=new Set(),introduced=new Set(),acquired=new Set(),tried=new Set(),later=new Set()
  const asked=new Map(),first=new Map(),missed=new Map(),waiting=new Map(),topics=new Set()
  const latency=[],wait=[],traces=[],monthly=[],previous=[],waitFirst=[],families={}
  let gap=0,longest=0
  function select(day){
    if(s.focus)return next(bank,s,day)
    if(app)return app.pick(s,day)
    if(['protected','hybrid'].includes(policy))return next(bank,s,day,{policy:clock?'reserve':'protect'})
    return route(board,s,day,{pair:policy!=='solo',policy})
  }
  for(let day=1;day<=180;day++){
    if((profile==='returning'&&day>40&&day<=75)||(profile==='low'&&day%3!==1))continue
    r.days++
    if(day===32&&!late)focus(s,['abrir|pret|0','abrir|pret|1'],'passé')
    for(const [k,m] of Object.entries(s.memory))if(m.due<=day&&!waiting.has(k)){
      waiting.set(k,r.days);r.due++
    }
    let seconds=0,turns=0,advances=0
    while(budget==='turns'?turns<cap:seconds<cap*12){
      const a=performance.now(),q=select(day)
      latency.push(performance.now()-a)
      if(!q)break
      const cost=q.context==='chronique'?40:q.new?12:q.format==='reply'?24:q.format==='sentence'?20:q.format==='recognition'?6:9
      if(budget==='time'&&seconds+cost>cap*12)break
      if(s.focus)assert.equal(q.tense,'pret')
      const k=q.target
      if(q.new){introduced.add(k);first.set(k,r.days);advances++;r.new++}
      if(q.lane==='return')r.returns++
      if(q.context==='dibujo')r.pairs++
      if(q.context==='chronique')r.columns++
      if(q.skills.length>=3)r.multi++
      if(q.format==='reply')r.replies++
      const label=q.cue+'|'+q.opening
      if(previous.at(-1)===label||previous.length>=3&&previous.at(-2)===label&&previous.at(-3)===previous.at(-1))r.loops++
      previous.push(label)
      let actual=q,o
      if(typed){
        const help=r.turns%47===15?['full']:[]
        const v=q.variants?.find(v=>Object.values(v.evidence).includes(r.turns%2?'miss':'bypassed'))
        const answer=r.turns%79===38?'No sé todavía.':v&&r.turns%5===1?v.text:q.models.at(-1)
        present(bank,s,q,day,help)
        ;[actual,o]=read(reader,q,answer,help)
      }else{
        o=user.answer(q,day)
        present(bank,s,q,day,o.help)
      }
      // Independently assess the opportunity BEFORE projection. Require a
      // different partner question, earlier independent full production, hidden
      // material for seven days, a fresh context, and a clean entire turn.
      const eligible=[]
      for(const x of actual.skills){
        const m=s.memory[x],prompt=norm(actual.opening??'')
        if(prompt&&actual.format==='reply'&&!o.help.length&&!actual.supplied.length&&
          m?.productionDay!=null&&day-m.lastDay>=7&&day-(s.exposure[x]??-Infinity)>=7&&
          !m.used.includes(actual.context)&&!asked.get(x)?.has(prompt))eligible.push(x)
        if(prompt){
          if(!asked.has(x))asked.set(x,new Set())
          asked.get(x).add(prompt)
        }
      }
      const e=submit(s,actual,o,'a'+r.turns,day)
      assert(e)
      for(const x of e.credit){
        assert(o.evidence[x]==='independent'&&!o.help.includes(x)&&!o.help.includes('full')&&s.exposure[x]!==day)
      }
      if(clock)clock(e,s)
      if(app)s.memory[k].due=app.record(e)
      if(!e.credit.length&&!e.penalty.length&&!e.shown.length)r.silent++
      if(e.shown.length)r.help++
      if(e.credit.length)r.correct++
      if(e.credit.length||e.penalty.length)r.independent++
      // A shown or unknown answer never clears a waiting clock.
      for(const x of new Set([...e.credit,...e.penalty])){
        tried.add(x)
        if(e.credit.includes(x)){
          observed.add(x)
          if(introduced.has(x))acquired.add(x)
        }
        if(waiting.has(x)){wait.push(r.days-waiting.get(x));waiting.delete(x);r.served++}
        if(first.has(x)){waitFirst.push(r.days-first.get(x));first.delete(x)}
        if(missed.has(x)){
          if(day-missed.get(x)<=2)r.prompt++
          missed.delete(x)
        }
        if(e.penalty.includes(x)){r.miss++;missed.set(x,day)}
      }
      if(eligible.length&&e.fresh&&!e.shown.length){
        r.opportunities++
        if(e.message==='met'&&eligible.some(x=>e.credit.includes(x))){
          r.changed++
          for(const x of eligible)if(e.credit.includes(x))later.add(x)
        }
      }
      if(r.turns<3||typed&&traces.length<10&&eligible.length&&e.fresh&&e.message==='met'){
        traces.push({day,fr:q.model??q.cue,opening:q.opening,target:k,credit:e.credit,eligible})
      }
      if(byKey.get(k).card)for(const topic of byKey.get(k).card.topics)topics.add(topic)
      seconds+=cost;turns++;r.turns++
    }
    gap=advances?0:gap+1
    if(introduced.size+limit<path.length)longest=Math.max(longest,gap)
    r.seconds+=seconds
    if(r.days%30===0)monthly.push([day,r.new,acquired.size,r.changed,r.prompt,waiting.size])
  }
  for(const d of waiting.values())wait.push(r.days-d+1)
  for(const d of first.values())waitFirst.push(r.days-d+1)
  const json=save(s),begin=performance.now(),restored=restore(json)
  const reload=performance.now()-begin
  r.clockDrift=Object.keys(s.memory).filter(k=>restored.memory[k].due!==s.memory[k].due).length
  if(!app&&!clock)assert.deepEqual(restored.memory,s.memory)
  for(const [k,row] of byKey){
    const name=row.card?'stage'+row.card.stage:row.type
    const g=families[name]??={pool:0,introduced:0,tried:0,success:0,changed:0,untouched:0}
    g.pool++
    if(introduced.has(k))g.introduced++
    if(tried.has(k))g.tried++
    if(observed.has(k))g.success++
    if(later.has(k))g.changed++
    if(!s.memory[k])g.untouched++
  }
  return {...r,activeTopics:topics.size,acquired:acquired.size,untried:first.size,
    pending:waiting.size,novelKeys:later.size,wait:distribution(wait),first:distribution(waitFirst),
    noNew:longest,retention:typed?undefined:user.probe(path,followup?201:187,observed),
    minutesPerMonth:+(r.seconds/360).toFixed(2),secondsPer100:r.independent?+(100*r.seconds/r.independent).toFixed(1):null,
    bytes:Buffer.byteLength(json),build:+build.toFixed(1),reload:+reload.toFixed(1),
    latency:distribution(latency),rss:process.memoryUsage().rss,monthly,families,traces}
}
const profiles=process.env.PROFILES?.split(',')??(mode==='full'?
  ['strong','persistent','returning','recover','low','assisted','late','typed','typedLate']:['persistent','strong'])
for(const profile of profiles){
  const worlds=followup?['local']:mode==='full'&&['recover','persistent'].includes(profile)?['spacing','flat','local','rapid']:['spacing']
  const policies=process.env.POLICIES?.split(',')??['protected','solo','joint','guided','balanced','rehearse',...dir&&!profile.startsWith('typed')?['hybrid']:[]]
  for(const world of worlds)for(const budget of followup?['time']:mode==='full'?['turns','time']:['turns'])
    for(const policy of policies)console.log(JSON.stringify(replay(profile,policy,budget,world)))
}
