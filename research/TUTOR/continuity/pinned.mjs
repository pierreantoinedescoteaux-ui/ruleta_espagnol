import {readFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {index,task} from './bank.mjs'
import {start,offer,submit,next,observe} from './tutor.mjs'
const {pins,observations,choices}=JSON.parse(readFileSync(new URL('frozen.json',import.meta.url)))
const b=index(),fixtures=[]
for(const item of observations){
  const x=item.observed,k=x.skill
  const status=x.help?'shown':x.independent&&x.target==='y'?'independent':
    x.target==='n'&&x.message==='y'?'bypassed':x.target==='n'&&item.kind==='gap'?'miss':'probe'
  // Trace of the attempt. A wrong synthetic answer is never offered as a model.
  const t=task(x.attempt,x.context,item.opening,item.cue,item.supplied?.answer||
    (x.target==='y'?item.syntheticAnswer:'[unavailable]'),[k],item.kind==='gap'?'gap':'reply')
  if(item.kind==='gap')t.supplied=[k]
  b.add(t)
  if(t.model==='[unavailable]')t.archiveOnly=true
  fixtures.push([t,{message:x.message==='y'?'met':'unknown',evidence:{[k]:status}}])
}
for(const item of choices){
  const r=item.replies[0]
  const t=b.add(task(item.task,item.goal,item.opening,item.cue,r.es,[item.skill],'reply',{supplied:[item.skill]}))
  fixtures.push([t,observe(t,r.es)])
}
const report={pins}
for(const source of ['reference','noisy','missing','changed']){
  const rows=[]
  for(const [t,o] of fixtures){
    const s=start()
    const p=offer(s,b,t,1)
    const o2=source==='reference'?o:source==='missing'?{}:source==='changed'?{...o,message:'changed'}:{...o,confidence:.7}
    const r=submit(s,b,p.id,o2)
    if(source!=='reference')assert.equal(r.credit.length+r.penalty.length,0)
    rows.push([t.id,r.credit,r.penalty,r.probes,s.events[0].help])
  }
  report[source]=rows
}
assert.equal(report.reference.filter(x=>x[1].length).length,3)
console.log(JSON.stringify(report))
