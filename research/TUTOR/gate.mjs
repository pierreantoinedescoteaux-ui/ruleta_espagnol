// Optional build-time admission for a narrow activity, independent of any
// particular unit. Compare two providers' grammar and a masked paraphrase,
// then deliver through the same tutor. Use only reviewed sibling snapshots.
import {readFileSync} from 'node:fs'
import {course,observe} from './tasks.mjs'
import {catalog} from './catalog.mjs'
import {start,submit,request} from './tutor.mjs'
import {indexAnswers,interpret} from './conversation.mjs'
const [samples,trace,compose]=process.argv.slice(2)
const data=JSON.parse(readFileSync(trace)).discovered
const {build}=await import(compose+'/research/COMPOSE/transfer/parts.mjs')
const {observe:read}=await import(compose+'/research/COMPOSE/transfer/read.mjs')
const cards=catalog(63),bank=course(cards),index=indexAnswers(bank)
const passes={}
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
      const e=submit(s,q,observe(q,q.models[0]),'event'+s.log.length,day)
      return e.credit.includes(q.target)
    }
    for(const k of ['plan','number',key])if(!play(bank.byKey.get(k).basic,1))return 'unavailable prerequisite'
    const t=request(bank,s,key,'due',3)
    if(!t.fact?.noun||t.fact.plural!==(f.esNumber==='p'))return 'number conflict'
    const item={es:card.es,fr:card.fr},compare=build({item,keys:[key],parts:['preference'],context:'récit'})
    if(compare.skip||compare.es!==t.models[0]||compare.fr!==t.cue)return 'surface disagreement'
    const bad=t.variants.find(v=>v.evidence.number==='miss')
    if(read(compare,bad.text).evidence.number!=='miss'||read(compare,compare.es,['full']).evidence.number!=='shown')
      return 'attribution disagreement'
    if(!play(t,3))return 'observer gap'
    const later=request(bank,s,key,'transfer',14)
    const [actual,o]=interpret(index,later,later.models[0])
    if(!later.open||later.context!=='rédaction'||actual.target!==key)return 'no independent publication'
    submit(s,actual,o,'later',14)
    if(!s.memory[key].transfers)return 'no delayed evidence'
    const alternative=later.variants[0]
    const [,bypass]=interpret(index,later,alternative.text)
    if(bypass.evidence.plan!=='bypassed')return 'plan bypass lost'
    if(s.log.some(e=>e.penalty.length))return 'unexpected penalty'
  }
  if(reason)slot.decline[reason]=(slot.decline[reason]??0)+1
  else slot.admitted++
  // Deterministic small sample by dependency, including abstentions.
  const stratum=reason??(data[key].features.esNumber==='p'?'plural':'singular')
  if(!slot.checks[stratum])slot.checks[stratum]=[row.output,row.model,row.answer]
}
console.log(JSON.stringify(passes,null,1))
