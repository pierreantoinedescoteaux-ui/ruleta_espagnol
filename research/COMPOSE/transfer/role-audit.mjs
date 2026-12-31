// Same producer, roles and settings across every arm. Tests the downstream
// availability of a supported meaning, never assumes correctness of a sentence.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {join} from 'node:path'
import {load,lines,flat,jsonl} from './batch.mjs'
import {factsFor,contexts,discuss,physical} from './catalog.mjs'
import {queue} from './triage.mjs'
import {interpret} from './lab.mjs'
const roleNames={N:'nominal',W:'wear',C:'carry',E:'eat',D:'drink',R:'ride',A:'activity'}
const digest=c=>createHash('sha256').update('roles-v1/'+c.key).digest('hex').slice(0,16)
const ref=new Map(readFileSync(new URL('../evidence/roles.tsv',import.meta.url),'utf8').trim().split('\n').map(s=>s.split('\t')))
export function labels(c) {
  const value=ref.get(digest(c))
  if(!value)throw Error('No review for '+c.key)
  const roles={}
  for(const [letter,key] of Object.entries(roleNames)) {
    roles[key]=value.includes(letter+'?')?null:value.includes(letter)
  }
  return roles
}
function produce(c,r) {
  if(r==='nominal')return ['call','team'].map(ctx=>discuss(c,ctx,'controlled'))
  return contexts[r].slice(0,2).map(ctx=>physical(c,r,ctx,'controlled'))
}
const roleSet=Object.values(roleNames)
const init=()=>({entries:0,positive:0,negative:0,unresolved:0,offered:0,missed:0,blocked:0,wrong:0,uncertain:0,matched:0,
  servedKeys:0,twoSettings:0})
export function compare(out,cards,signal,live) {
  const summaries={}
  const methods=['missing','declared','inferred','hybrid',...(signal.size?['wide','shared','combined']:[]),
    ...(live?['sibling','union']:[]),'agreement','triaged','reviewed','wrong']
  const predictions=methods.map(arm=>[arm,{totals:init(),roles:{},stages:{},topics:{},issues:[],rows:[]}])
  for(const c of cards){
    const cache={}
    const cheap=factsFor(c,'hybrid').roles
    const discovered=live&&{...live[c.key].roles,nominal:live[c.key].family==='noun'}
    const plan=queue(c,roleSet,signal.get(c.key),discovered)
    const want=labels(c)
    const review=plan.filter(q=>q.disputed||q.audit)
    const inputs={
      agreement:Object.fromEntries(plan.map(q=>[q.role,q.concur])),
      triaged:Object.fromEntries(plan.map(q=>[q.role,q.disputed||q.audit?want[q.role]:q.concur])),
      missing:{},reviewed:want,sibling:discovered,hybrid:cheap,wrong:{[want.drink===false?'drink':'wear']:true},
      union:discovered&&Object.fromEntries(roleSet.map(r=>[r,discovered[r]===true || discovered[r]!==false&&cheap[r]===true]))
    }
    for(const [arm,report] of predictions){
      const facts=inputs[arm]||factsFor(c,arm==='combined'?'hybrid':arm,signal.get(c.key)).roles
      const offered={...facts,activity:facts.activity||facts.routine}
      const key=c.topics[0]
      const stats=[report.totals,report.stages[c.stage]??=init(),report.topics[key]??=init()]
      for(const s of stats){
        s.entries++
        if(arm==='triaged'){
          s.checks=(s.checks||0)+review.length
          s.checkedCards=(s.checkedCards||0)+Number(review.length>0)
          s.auditOnly=(s.auditOnly||0)+review.filter(q=>!q.disputed).length
          s.recoveredFromSilence=(s.recoveredFromSilence||0)+review.filter(q=>q.count===0&&want[q.role]===true).length
        }
      }
      let delivered=false
      for(const r of roleSet){
        const detail=report.roles[r]??=init()
        detail.entries++
        const hit=k=>{for(const s of [...stats,detail])s[k]++}
        const reject=label=>{hit(label);report.issues.push([digest(c),r,label])}
        hit(want[r]===true?'positive':want[r]===false?'negative':'unresolved')
        if(!offered[r]){
          if(want[r]===true)reject('missed')
          continue
        }
        hit('offered')
        const tasks=cache[r]??=produce(c,r).filter(t=>t.es&&t.fr&&interpret(t,t.es).message==='met')
        if(!tasks.length){reject('blocked');continue}
        if(want[r]===null){reject('uncertain');continue}
        if(want[r]===false){reject('wrong');continue}
        hit('matched')
        detail.servedKeys++
        if(new Set(tasks.map(t=>t.es)).size===2&&new Set(tasks.map(t=>t.fr)).size===2)hit('twoSettings')
        delivered=true
        report.rows.push(...tasks.map(t=>({...flat(t),basis:arm})))
      }
      if(delivered)for(const s of stats)s.servedKeys++
    }
  }
  for(const [arm,{totals,roles,stages,topics,issues,rows}] of predictions){
    if(rows.length)jsonl(join(out,arm+'-matched.jsonl'),rows)
    writeFileSync(join(out,arm+'-issues.json'),JSON.stringify(issues))
    writeFileSync(join(out,arm+'-topics.json'),JSON.stringify(topics,null,2))
    summaries[arm]={totals,stages,roles}
    if(totals.entries!==2520||totals.offered!==totals.matched+totals.wrong+totals.uncertain+totals.blocked)throw Error('bad totals')
  }
  writeFileSync(join(out,'role-results.json'),JSON.stringify(summaries,null,2))
  return summaries
}
if(process.argv[1]===new URL(import.meta.url).pathname){
  const [out,signal,live]=process.argv.slice(2)
  mkdirSync(out,{recursive:true})
  const report=compare(out,load(63),new Map(signal&&signal!=='-'?lines(signal).map(r=>[r.key,r]):[]),
    live&&JSON.parse(readFileSync(live)).discovered)
  console.table(Object.fromEntries(Object.entries(report).map(([k,v])=>[k,v.totals])))
}
