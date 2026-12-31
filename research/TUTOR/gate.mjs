// Optional build-time admission for a narrow activity, independent of any
// particular unit. Compare two providers' grammar and a masked paraphrase,
// then deliver through the same tutor. Use only reviewed sibling snapshots.
import {readFileSync,writeFileSync} from 'node:fs'
import {course,observe} from './tasks.mjs'
import {catalog} from './catalog.mjs'
import {present} from './present.mjs'
import {start,submit,request} from './tutor.mjs'
import {indexAnswers,interpret} from './conversation.mjs'
const [samples,trace,compose,details]=process.argv.slice(2)
const data=JSON.parse(readFileSync(trace)).discovered
const {build}=await import(compose+'/research/COMPOSE/transfer/parts.mjs')
const {observe:read}=await import(compose+'/research/COMPOSE/transfer/read.mjs')
// Ablate every source example, gloss tip and POS tag before generation.
// Metadata on the frozen samples is used only to *exclude* duplicates.
const cards=catalog(63).map(({key,es,fr,topics})=>({key,es,fr,topics}))
const bank=course(cards),index=indexAnswers(bank)
const passes={},audit=[]
for(const row of readFileSync(samples,'utf8').trim().split('\n').map(x=>JSON.parse(x))){
  const {key,batch}=row,slot=passes[batch]??={added:0,admitted:0,decline:{},checks:{}}
  slot.added++
  const {card}=bank.byKey.get(key)
  const reason=verify()
  function verify(){
    if(!row.novel)return 'possible overlap'
    if(!row.open||row.reason)return 'no two confirmed contexts'
    const {family,features:f}=data[key]??{}
    if(family!=='noun'||!f?.esNumber||!f?.frNumber)return 'missing noun features'
    const s=start()
    const play=(q,day)=>{
      present(bank,s,q,day)
      const e=submit(s,q,observe(q,q.models[0]),'event'+s.log.length,day)
      return e.credit.includes(q.target)
    }
    for(const k of ['plan','number',key])if(!play(bank.byKey.get(k).basic,1))return 'unavailable prerequisite'
    const t=request(bank,s,key,'due',3)
    if(!t.fact?.noun||t.fact.plural!==(f.esNumber==='p'))return 'number conflict'
    const item={es:card.es,fr:card.fr},compare=build({item,keys:[key],parts:['preference'],context:'récit'})
    if(compare.skip||compare.es!==t.models[0]||compare.fr!==t.cue||row.model!==compare.es)return 'surface disagreement'
    const bad=t.variants.find(v=>v.evidence.number==='miss')
    if(read(compare,bad.text).evidence.number!=='miss'||read(compare,compare.es,['full']).evidence.number!=='shown')
      return 'attribution disagreement'
    if(!play(t,3))return 'observer gap'
    const later=request(bank,s,key,'transfer',14)
    present(bank,s,later,14)
    const [actual,o]=interpret(index,later,later.models[0])
    if(!later.open||later.context!=='rédaction'||actual.target!==key||row.answer!==later.models[0])return 'no independent publication'
    submit(s,actual,o,'later',14)
    if(!s.memory[key].transfers)return 'no delayed evidence'
    const alternative=later.variants[0]
    const [,bypass]=interpret(index,later,alternative.text)
    if(bypass.evidence.plan!=='bypassed')return 'plan bypass lost'
    if(s.log.some(e=>e.penalty.length))return 'unexpected penalty'
  }
  if(reason)slot.decline[reason]=(slot.decline[reason]??0)+1
  else slot.admitted++
  if(details)audit.push({key,batch,reason:reason??null,cue:row.output,model:row.model,reply:row.answer})
  // Deterministic small sample by dependency, including abstentions.
  const stratum=reason??(data[key].features.esNumber==='p'?'plural':'singular')
  if(!slot.checks[stratum])slot.checks[stratum]=[row.output,row.model,row.answer]
}
for(const batch of Object.values(passes)){
  batch.reviewUnits=Object.keys(batch.checks).length
  batch.checksPer100=100*batch.reviewUnits/batch.admitted
}
if(details)writeFileSync(details,audit.map(x=>JSON.stringify(x)).join('\n')+'\n',{flag:'wx'})
console.log(JSON.stringify(passes,null,1))
