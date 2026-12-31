// The unit is a checked transfer chain on one key, irrespective of how many
// questions it unlocks. Manual counts include repeat inspections and misses.
import {readFileSync} from 'node:fs'
const [file,gateFile]=process.argv.slice(2)
const gate=JSON.parse(readFileSync(gateFile??new URL('./evidence/gate.json',import.meta.url)))
const rows=readFileSync(file,'utf8').trim().split('\n').map(x=>JSON.parse(x))
const rates=[5,15,60]
function estimate(outputs,checks){
  const per100=outputs?100*checks/outputs:null
  return {outputs,checks,checksPer100:per100,
    auditSecondsPer100:rates.map(s=>outputs?s*per100:null),
    breakEvenOutputsAt600sSetup:rates.map(s=>{
      const saved=5-s*checks/outputs
      return saved>0?Math.ceil(600/saved):null
    })}
}
const cost=[]
for(const [batch,previous,repairs] of [[57,33+26+23+8+5+6,5],[63,26+24+6+10+4+2+6+7,6]]){
  const added=rows.filter(r=>r.batch===batch)
  const usable=added.filter(r=>r.open&&r.novel&&!r.reason)
  const opportunities=added.filter(r=>r.open&&!r.reason).length
  // Human judgment inputs correspond only to the pinned audit. Never infer
  // the number reviewed (or their quality) from a different generator run.
  const inspected=batch===57?60:86
  const {reviewUnits,admitted}=gate[batch]
  if(admitted!==inspected)throw Error('Re-audit the changed admission batch')
  const total=previous+repairs+reviewUnits+inspected
  cost.push({batch,keys:added.length,opportunities,previous,repairs,inspected,
    policyEditsPerTopic:0,allWorkPerNovelChain:estimate(usable.length,total),
    allWorkPerInspectedChain:estimate(inspected,total),
    samplingOnly:estimate(admitted,reviewUnits)})
}
console.log(JSON.stringify({rates,cost},null,2))
