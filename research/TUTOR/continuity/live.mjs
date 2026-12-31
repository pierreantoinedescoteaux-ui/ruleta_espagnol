// Optional consumer. Use only reviewed sibling source trees supplied explicitly.
// node live.mjs trace.json /path/to/compose catalog.jsonl
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {readFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {index,task,readRows,course} from './bank.mjs'
import {start,offer,submit,next,observe,reveal,save,restore} from './tutor.mjs'

const [file,root,inventory]=process.argv.slice(2)
const src=resolve(root,'research/COMPOSE')
const moduleAt=path=>import(pathToFileURL(resolve(src,'transfer',path)))
const {interpret}=await moduleAt('lab.mjs')
const {exchange,indexSenses}=await moduleAt('dialogue.mjs')
const data=JSON.parse(readFileSync(file))
const rows=readRows(inventory)
const stats={}
const scope=(q,k)=>k==='lexeme'?q.keys[0]??'referent/'+q.meaning.object:
  k==='pronoun'?'pronoun':k==='comparison'?'compare':k
function importTask(b,q,id,opening=''){
  assert.ok(q.fr&&q.es&&q.skills?.length)
  const keys=q.skills.map(k=>scope(q,k))
  return b.add(task(id,q.context,opening,q.fr,q.es,keys,opening?'reply':'production',
    {supplied:(q.supplied||[]).map(k=>scope(q,k))}))
}
function evidence(q,o){
  const help=(o.help||[]).map(k=>scope(q,k))
  return {...o,help,evidence:Object.fromEntries(Object.entries(o.evidence).map(([k,m])=>[scope(q,k),m]))}
}
const exported=readRows(resolve(src,'evidence/exchange.jsonl'))
const log=start(),bank=index(),tasks=new Map()
let credits=0,events=0,blocked=0
for(const row of exported){
  if(row.kind==='task'){
    importTask(bank,row,row.id)
    tasks.set(row.id,row)
  }else if(row.kind==='observation'){
    const t=bank.tasks.get(row.task),q=tasks.get(row.task)
    const p=offer(log,bank,t,++events)
    const r=submit(log,bank,p.id,evidence(q,row))
    if(row.help.length){blocked++;assert.equal(r.credit.length,0)}
    credits+=r.credit.length
  }
}
stats.stream={events,credits,blocked}
for(const source of ['reference','discovered']){
  const pairs=data[source+'_propagation']
  const result={requests:pairs.length,skipped:0,drafts:0,recognized:0,credit:0,inferredLexicalCredit:0,noisy:0,missing:0,
    unsafe:0,disputed:0,delayed:0,changed:0}
  const prior=new Map()
  for(const [req,q] of pairs){
    if(!q.es){result.skipped++;continue}
    const b=index(),s=start()
    const t=importTask(b,q,'now')
    const record=req.facts[req.item]
    assert.equal(record.roles[req.role],true)
    if(record.reliability!=='supported'&&source==='discovered')result.drafts++
    const raw=interpret(q,q.es)
    const o=evidence(q,raw)
    if(raw.message==='met')result.recognized++
    const run=(o2,state=start(),day=1)=>{
      const p=offer(state,b,t,day)
      return submit(state,b,p.id,o2)
    }
    const r=run(o,s)
    result.credit+=r.credit.length
    if(source==='discovered'){
      const guarded=run({...o,evidence:{...o.evidence,[req.item]:'probe'}})
      result.inferredLexicalCredit+=Number(guarded.credit.includes(req.item))
    }
    result.noisy+=run({...o,confidence:.68}).credit.length
    result.missing+=run({}).credit.length
    result.unsafe+=run(evidence(q,interpret(q,q.es,['full']))).credit.length
    result.disputed+=run({...o,conflict:true}).credit.length
    if(prior.has(req.item)){
      const a=prior.get(req.item)
      if(a.meaning.action!==q.meaning.action){
        const other=importTask(b,a,'before')
        const z=start()
        submit(z,b,offer(z,b,other,1).id,evidence(a,interpret(a,a.es)))
        result.changed++
        if(run(o,z,8).travel.includes(req.item))result.delayed++
      }
    }else prior.set(req.item,q)
  }
  stats[source]=result
  assert.equal(result.noisy+result.missing+result.unsafe+result.disputed,0)
}
const cards=rows.map(r=>({...r,roles:data.discovered[r.key]?.roles||{}}))
const senses=indexSenses(cards)
// The learner picks an activity, with no answer programmed into the task.
// Freeze the pre-reply mission. An unverified sense is eligible for a probe
// only. A closed fixture supplies the previously demonstrated construction.
const b=course(rows)
const story=start()
const before=b.tasks.get('after')
submit(story,b,offer(story,b,before,1).id,observe(before,before.model))
const mission={goal:'desire',context:'weekend'}
const invitation='¿Qué te gustaría hacer el fin de semana?'
// The mission and admissible skill are fixed before any answer. A
// post-interpreted referent is a separate request, never a lexical award.
const open=b.add(task('weekend-choice',mission.context,invitation,
  'Dis de quoi tu as envie. Choisis une activité et un moment.',
  'Tengo ganas de caminar mañana.',['desire']))
const examples=[]
for(const answer of ['Tengo ganas de bailar mañana.','Tengo ganas de nadar esta noche.',
  'Tengo ganas de viajar mañana.','Quiero descansar.']){
  const z=restore(save(story))
  const p=offer(z,b,open,8)
  const reply=exchange(senses,mission,answer)
  const result={answer,message:reply.message,follow:reply.follow}
  if(reply.message==='met'&&reply.keys.length===1){
    const k=reply.keys[0]
    const marks={desire:reply.evidence.desire}
    const r=submit(z,b,p.id,{message:reply.message,evidence:marks})
    const followup=r.credit.length&&b.tasks.has('unit/'+k)?
      offer(z,b,b.tasks.get('unit/'+k),8,'vérifier le mot choisi'):next(z,b,8)
    Object.assign(result,{referent:k,credit:r.credit,travel:r.travel,followup:followup.task})
  }
  examples.push(result)
}
stats.open={mission,invitation,examples}
console.log(JSON.stringify(stats,null,2))
