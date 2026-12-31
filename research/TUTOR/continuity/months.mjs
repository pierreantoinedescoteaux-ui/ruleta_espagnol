import {pathToFileURL} from 'node:url'
import {writeFileSync} from 'node:fs'
import {course,readRows} from './bank.mjs'
import {start,next,submit,save,abandon,choose,reveal,seconds} from './tutor.mjs'
import {learner} from './learner.mjs'
import {appPlanner,intervals} from './comparators.mjs'

const sum=xs=>xs.reduce((a,x)=>a+x,0)
const percentile=(xs,p)=>xs.length?xs.slice().sort((a,b)=>a-b)[Math.ceil(p*xs.length)-1]:0
const round=x=>+x.toFixed(2)
const count=(m,k)=>m[k]=(m[k]||0)+1
export function simulate(bank,config={}){
  const {days=180,turns=6,budget=0,seed=82,policy='economy',offset=0,habit='normal',scope=false}=config
  const b=offset?{...bank,order:[...bank.order.slice(offset),...bank.order.slice(0,offset)]}:bank
  const s=start(),person=learner(config)
  const plans=policy==='app'||policy==='split'?appPlanner(b,policy==='split',seed):['fsrs','clock'].includes(policy)?intervals():{}
  const latency=[],wait=[],retry=[],open=new Map(),months=[],sample=[],types={},modalities={},late={},changes={}
  let active=0,elapsed=0,offered=0,loop=0,miss=0,supported=0,credit=0,falseCredit=0,attempts=0
  let repeated=0,sinceNew=0,longest=0,empty=0,old=0,changed=0,focusErrors=0
  const debt=new Map(),contexts={}
  let brief=0,partner=0,partnerTransfer=0,pair=0,timeStops=0
  const current=()=>Object.values(s.facts)
  for(let d=1;d<=days;d++){
    if(habit==='gap'&&d>35&&d<=93||habit==='weekend'&&d%7>1)continue
    ++active
    for(const f of current())if(f.due<=d&&!debt.has(f.k))debt.set(f.k,active)
    if(scope&&d%28===1)choose(s,b,{keys:b.order.filter(k=>k.includes('|pret|')).slice(-4),scope:'focused-past',count:3})
    let time=0
    for(let turn=0;turn<(budget?100:turns);turn++){
      const ts=performance.now()
      s.preview=true
      const p=s.focus?next(s,b,d):plans.select?plans.select(s,d):next(s,b,d,policy,budget&&policy==='economy'?budget-time:Infinity)
      delete s.preview
      latency.push(performance.now()-ts)
      if(p.stop){if(p.stop==='time')timeStops++;break}
      const t=b.tasks.get(p.task)
      if(s.focus&&!p.target.includes('|pret|'))focusErrors++
      const cost=seconds(t,p)
      if(budget&&time+cost>budget){abandon(s);break}
      if(p.mode==='brief')brief++
      if(['introduce','brief'].includes(p.mode))reveal(s,b)
      time+=cost
      const answer=person.respond(t,p)
      const result=submit(s,b,p.id,answer)
      const e=s.events.at(-1)
      if(p.mode!=='focus')plans.update?.(s,e)
      count(types,b.types.get(p.target))
      count(modalities,t.format)
      if(d>120)count(late,b.types.get(p.target))
      if((d===1||d===90||d===179)&&turn===0)sample.push([d,p.target,p.mode,t.cue,t.model,p.reason])
      if(p.new){sinceNew=0}
      else{longest=Math.max(longest,++sinceNew);old++}
      if(s.events.at(-2)?.task===p.task)loop++
      if(!p.new&&s.events.slice(-6,-1).some(x=>x.task===p.task))repeated++
      if(['production','reply'].includes(t.format))offered++
      if(t.opening){partner++;count(contexts,t.context);if(result.travel.length)partnerTransfer++}
      if(t.pair)pair++
      if(result.travel.length)changed++
      for(const k of result.travel)count(changes,b.types.get(k))
      for(const [k,m] of Object.entries(e.evidence)){
        if(debt.has(k)){wait.push(active-debt.get(k));debt.delete(k)}
        if(open.has(k)){
          const prior=open.get(k)
          retry.push([active-prior.active,d-prior.d])
          open.delete(k)
        }
        if(m==='miss'){
          open.set(k,{active,d})
          miss++
        }
        if(m==='shown')supported++
        else attempts++
      }
      for(const k of result.credit){
        credit++
        if(e.help.includes(k)||answer.evidence[k]!=='independent')falseCredit++
      }
    }
    if(!time)empty++
    elapsed+=time
    if(d%30===0)months.push([d,current().length,current().filter(f=>f.hits).length,debt.size,changed])
  }
  const backlog=[...debt.values()].map(a=>active-a)
  const facts=current(),unseen=b.order.length-facts.length,seen=facts.filter(f=>f.hits).length
  return {policy,...config,active,decisions:s.turns,seconds:elapsed,minutesMonth:round(elapsed/60/(days/30)),
    seconds100:round(elapsed*100/s.turns),available:b.order.length,eligible:b.order.filter(k=>b.choices.has(k)).length,
    introduced:facts.length,unseen,seen,shownOnly:facts.filter(f=>!f.hits&&f.shown&&!f.miss).length,
    old,credit,falseCredit,miss,supported,attempts,accuracy:round(credit/attempts),focusErrors,
    dueServed:wait.length,wait50:percentile(wait,.5),wait90:percentile(wait,.9),worst:percentile([...wait,...backlog],1),
    backlog:backlog.length,maxOpen:percentile(backlog,1),abandonedMiss:open.size,
    prompt:retry.filter(x=>x[0]<=2).length,calendar:retry.filter(x=>x[1]<=2).length,
    promptRate:round(retry.filter(x=>x[0]<=2).length/(miss||1)),offered,changed,transferred:facts.filter(f=>f.transfers).length,
    loop,repeated,longest,empty,brief,timeStops,partner,partnerTransfer,pair,contexts,types,modalities,late,changes,months,sample,bytes:Buffer.byteLength(save(s)),
    median:round(percentile(latency,.5)),p95:round(percentile(latency,.95)),p99:round(percentile(latency,.99)),
    probe:person.probe(b.order,days+7)}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [path,out,mode='main']=process.argv.slice(2)
  if(!path)throw Error('months.mjs catalog.jsonl measures.json [main|pilot|challenge|stress]')
  const b=course(readRows(path))
  const policies=mode==='stress'?['economy']:mode==='challenge'?['greedy','solo','capacity','reserve','economy']:
    ['app','split','greedy','solo','capacity','reserve','economy',...process.env.FSRS_URL?['fsrs','clock']:[]]
  const conditions=mode==='stress'?
    [{habit:'copy',turns:2},{habit:'stuck',turns:2},{habit:'weekend',budget:90},{habit:'gap',turns:6},
     {habit:'recover',turns:6},{habit:'decline',turns:12},{scope:true,turns:8},{ability:.9,turns:24}]:
    mode==='challenge'?['spacing','flat','specific','fragile','cram','noHelp','fluent'].flatMap(world=>
      [137,983].map(seed=>({world,seed,budget:105,ability:seed===137?.03:.65}))):
    mode==='pilot'?[{turns:6}]:[{turns:6},{budget:105},{turns:6,habit:'stuck'},{budget:105,habit:'gap'}]
  const results=[]
  for(const condition of conditions)for(const policy of policies){
    const r=simulate(b,{...condition,policy})
    console.log(policy,condition.habit||condition.world||'ordinary',r.decisions,r.seconds,r.introduced,r.seen,r.transferred,r.worst,r.backlog,r.promptRate,r.probe.gain,r.p95)
    results.push(r)
  }
  writeFileSync(out,JSON.stringify(results)+'\n')
}
