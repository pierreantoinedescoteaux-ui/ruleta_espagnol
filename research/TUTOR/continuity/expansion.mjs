import {draw} from './learner.mjs'
import {readRows,course} from './bank.mjs'
import {start,offer,next,submit,observe,save,restore,abandon} from './tutor.mjs'
import {strict as assert} from 'node:assert'
import {writeFileSync} from 'node:fs'
const [file,out]=process.argv.slice(2)
const rows=readRows(file),stage=rows.at(-1).stage
const keys=rows.filter(r=>r.stage===stage),coverage=[],measures={}
const time=performance.now()
let verified,prior
for(const links of ['catalog','inferred','missing']){
  const cold=performance.now()
  const b=course(rows,links),build=performance.now()-cold
  const candidates=new Set([...b.tasks.values()].filter(t=>t.source).map(t=>t.skills[0]))
  if(links==='catalog')verified=candidates
  const added=[...candidates].filter(k=>!verified.has(k)),loss=[...verified].filter(k=>!candidates.has(k))
  const m=measures[links]={build:+build.toFixed(1),exchanges:candidates.size*3,targets:candidates.size,
    added:added.length,loss:loss.length,extras:added.slice(0,5),contexts:0,families:{},served:0,traveled:0,
    linked:[...b.tasks.values()].filter(t=>t.links?.length).length,offers:b.tasks.size}
  const activity=[]
  for(const row of rows){
    const k=row.key
    const s=start()
    const solve=(t,d)=>{
      const p=offer(s,b,t,d)
      return submit(s,b,p.id,observe(t,t.model))
    }
    // Balanced individual probes, never a single traversal forced to completion.
    // Same fixed supporting knowledge, same observed success on each primary.
    solve(b.tasks.get('unit/'+k),1)
    const familiar=[['number'],['plan','condition'],['desire','link','reason']][Math.floor(draw(23,k)*3)]
    for(const x of familiar)solve(b.tasks.get('unit/'+x),1)
    const p=next(s,b,8)
    assert.equal(p.target,k)
    const t=b.tasks.get(p.task)
    const r=submit(s,b,p.id,observe(t,t.model))
    const family=t.format==='production'?'mise en situation':t.format==='reply'?t.context:t.format
    const output=[t.opening,t.format==='recall'?'Rappel sans modèle · '+t.cue:t.cue].filter(Boolean).join(' — ')
    if(t.format==='production'||t.format==='reply')m.contexts++
    if(r.credit.includes(k))m.served++
    if(r.travel.includes(k))m.traveled++
    m.families[family]=(m.families[family]||0)+1
    if(links==='catalog')coverage.push({key:k,batch:row.stage,family,output})
    if(row.stage===stage)activity.push({k,family,output,model:t.model,help:p.help,observed:r.travel.includes(k)})
    // C observation loss must block credit. Misleading weak evidence cannot
    // turn a changed meaning into an inferred success.
    if(links==='inferred'){
      const z=start(),q=offer(z,b,t,1)
      const noise=submit(z,b,q.id,{...observe(t,t.model),confidence:.55})
      assert.ok(!noise.credit.length&&!noise.penalty.length)
    }
  }
  writeFileSync(out+'/'+links+'.jsonl',activity.map(x=>JSON.stringify(x)).join('\n')+'\n')
  if(prior)assert.equal(m.served<=rows.length,true)
  prior=m
}
writeFileSync(out+'/coverage.jsonl',coverage.map(x=>JSON.stringify(x)).join('\n')+'\n')
const report={stage,total:rows.length,new:keys.length,ms:+(performance.now()-time).toFixed(1),
  memoryMiB:Math.round(process.resourceUsage().maxRSS/1024),measures}
writeFileSync(out+'/expansion.json',JSON.stringify(report)+'\n')
console.log(JSON.stringify(report))
