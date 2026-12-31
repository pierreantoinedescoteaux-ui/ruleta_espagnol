// Account for full denominator, qualified downstream chains and review work.
// Costing assumptions are explicit. Rows describe this research audit, not SLA.
import {readFileSync} from 'node:fs'
const file=process.argv[2]
const rows=readFileSync(file,'utf8').trim().split('\n').map(x=>JSON.parse(x))
const rates=[5,15,60]
const cost=[]
for(const [batch,inspections,repairs] of [[57,33+26+23+8+5+6,5],[63,26+24+6+10+4+2+6+7,6]]){
  const added=rows.filter(r=>r.batch===batch)
  const usable=added.filter(r=>r.open&&r.novel&&!r.reason)
  const opportunities=added.filter(r=>r.open&&!r.reason).length
  const checks=inspections+repairs
  const per100=100*checks/usable.length
  cost.push({batch,keys:added.length,opportunities,usable:usable.length,inspections,repairs,
    policyEditsPerTopic:0,checksPer100:per100,
    auditSecondsPer100:rates.map(s=>s*per100),
    // Five seconds each for 100 manual outcomes is an optimistic comparator.
    breakEvenOutputsAt600sSetup:rates.map(s=>{
      const saved=5-s*checks/usable.length
      return saved>0?Math.ceil(600/saved):null
    })})
}
console.log(JSON.stringify({rates,cost},null,2))
