import {strict as assert} from 'node:assert'
import {writeFileSync} from 'node:fs'
import {course,readRows} from './bank.mjs'
import {start,next,submit,offer,observe,choose,exit,abandon,save,restore,reveal,revise,intent} from './tutor.mjs'

const rows=process.argv[2]?readRows(process.argv[2]):[]
const b=course(rows), report={},trace={}
const get=id=>b.tasks.get(id)
const attempt=(s,t,day,answer,help=false)=>{
  const p=offer(s,b,t,day)
  if(help)reveal(s,b)
  return submit(s,b,p.id,observe(t,answer??t.model))
}
const rain=get('rain'),after=get('after')
const run=(s,day,outcome='right')=>{
  const p=next(s,b,day)
  if(p.stop)return p
  const t=get(p.task)
  if(outcome==='shown')reveal(s,b)
  const o=outcome==='miss'?{message:'unknown',evidence:{[p.target]:'miss'}}:observe(t,t.model)
  return {...p,...submit(s,b,p.id,o)}
}
let s=start()
report.hint={independent_credit:!!attempt(s,rain,1,null,true).credit.length}
const bypass=attempt(start(),get('leave'),1,'Saldré mañana.')
report.bypass={ir_a_credit:bypass.credit.includes('plan'),penalizes_meaning:bypass.penalty.length>0}
assert.deepEqual(bypass.credit,['future'])
s=start()
attempt(s,get('unit/abrir|pres|0'),1)
const you=offer(s,b,get('unit/abrir|pres|1'),1)
report.transfer={abres_already_mastered:!!s.facts[you.target]?.hits}
abandon(s)
const u=attempt(start(),rain,1,'No sé qué decir.')
report.ambiguous={auto_penalty:!!u.penalty.length,auto_credit:!!u.credit.length}
s=start()
run(s,1)
const bookmark=s.cursor
const expectedResume=next(restore(save(s)),b,1).target
choose(s,b,{keys:['abrir|pret|0','comer|pret|1'],scope:'focused-past'})
const past=run(s,1,'miss')
exit(s)
const resume=next(s,b,1)
assert.equal(resume.target,expectedResume)
report.focus={focus_respected:get(past.task).tense==='pret',bookmark_restored:s.cursor===bookmark&&resume.target===b.order[bookmark]}
s=start()
const saved=run(s,1)
const e=run(s,2)
s=restore(save(s))
assert.ok(submit(s,b,e.id,{}).ignored)
const n=s.events.filter(t=>t.id===e.id).length
revise(s,b,e.id)
report.replay={applications_before_undo:n,credit_after_undo:!!s.facts[e.target]?.hits}
assert.equal(s.events[0].id,saved.id)
const quiet=[true,false].map(quiet=>attempt(start({quiet}),rain,1))
report.quiet={same_earned_credit:JSON.stringify(quiet[0].credit)===JSON.stringify(quiet[1].credit)}
s=start()
choose(s,b,{keys:['number'],count:3})
run(s,1,'miss');run(s,1,'miss')
const retry=run(s,1)
report.hints={can_continue_unaided:retry.optionalHelp&&!retry.help.length&&!!retry.credit.length,forced_choice:get(retry.task).format==='choice'}
for(const aided of [false,true]){
  s=start()
  const out=[]
  for(let d=1;d<=(aided?40:28);d++){
    for(let i=0;i<6;i++)out.push(run(s,d,aided&&d<=12?'shown':'right'))
  }
  if(aided)report.reset={new_learning_resumes:out.some(p=>p.day>19&&p.new),assisted_answers_mastered_by_default:out.some(p=>p.day<=12&&p.credit?.length>0)}
  else report.loop={reaches_new_targets_after_first_week:out.some(p=>p.day>7&&p.new),old_reviews_served:out.some(p=>p.day>7&&!p.new&&p.credit?.length)}
}
s=start()
for(let d=1;d<=36;d+=7)attempt(s,rain,d)
report.contexts={new_context_demonstrated:Object.values(s.facts).some(f=>f.transfers>0)}
s=start()
const bad=attempt(s,rain,1,rain.model.replace('rojas','rojos'))
report.skill={penalizes_noun:bad.penalty.includes('boots'),agreement_followup:next(s,b,1).target==='color'}
assert.ok(bad.credit.includes('boots'))

// Counterfactual matched banks. Probe transcripts include the actual follow-up,
// intervening practice and delayed opportunity. No seed- or case-specific policy.
for(const [t,k] of [[rain,'boots'],[rain,'number'],[after,'link'],[after,'run'],[rain,null]]){
  s=start()
  for(const x of t.skills)if(x!==k)attempt(s,get('unit/'+x),1)
  intent(s,b,t.id)
  const key=t.id+' missing '+k
  trace[key]=[]
  for(const d of [2,2,3,4,5,6,7,8,9,10]){
    const p=run(s,d)
    trace[key].push([d,p.mode,p.target,p.task,p.travel])
  }
  assert.equal(trace[key][0][1],k?'introduce':'exchange')
  if(k)assert.equal(trace[key][0][2],k)
}
for(const t of [rain,after]){
  for(const v of [...t.variants,{answer:t.model,shown:true},{answer:t.model}]){
    s=start()
    const r=attempt(s,t,1,v.answer,v.shown)
    const seq=[]
    for(const d of [1,1,2,4,7,8,8,8,8,8,9]){
      const p=run(s,d)
      seq.push([p.day,p.mode,p.target,p.task,p.travel])
    }
    trace[v.answer+(v.shown?' shown':'')]={r,seq}
    if(r.probes.length){
      assert.equal(seq[0][2],r.probes[0])
      assert.equal(seq[1][3],t.id)
    }
    if(v.answer===t.model&&!v.shown)assert.ok(seq.some(p=>p[4]?.length),t.id)
  }
}
s=start()
attempt(s,rain,1)
assert.ok(revise(s,b,1,observe(rain,rain.model.replace('gustan','gusta'))))
assert.equal(s.facts.number.hits,0)
assert.equal(s.facts.color.hits,1)
assert.equal(next(s,b,2).target,'number')
abandon(s)
const p=offer(s,b,after,2)
reveal(s,b)
s=restore(save(s))
assert.deepEqual(submit(s,b,p.id,observe(after,after.model)).credit,[])
assert.deepEqual(submit(s,b,p.id,{}),{ignored:true})
const q=offer(s,b,rain,3)
const noisy=submit(s,b,q.id,{...observe(rain,rain.model),confidence:.7})
assert.deepEqual(noisy.credit,[])
assert.deepEqual(noisy.penalty,[])
for(const id of ['dress','umbrella','coat','pencils','coffee']){
  const x=get(id)
  assert.equal(attempt(start(),x,1).credit.length,x.skills.length)
}
if(process.argv[3]){
  writeFileSync(process.argv[3]+'/observations.json',JSON.stringify(report,null,2)+'\n')
  writeFileSync(process.argv[3]+'/history.json',JSON.stringify(trace)+'\n')
}
console.log(JSON.stringify(report))
