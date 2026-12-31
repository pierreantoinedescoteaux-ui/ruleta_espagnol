// Independent role labels are evaluation inputs only. Never infer an
// unannotated key is negative and never pass a role label to an inferred arm.
import {readFileSync} from 'node:fs'
import {load,lines} from './batch.mjs'
import {factsFor,offers,contexts} from './catalog.mjs'
import {build,features} from './parts.mjs'
import {compose} from '../bridge.mjs'

const [folder,live]=process.argv.slice(2)
const signal=folder?new Map(lines(folder+'/omw.jsonl').map(r=>[r.key,r])):new Map()
const discovery=live?JSON.parse(readFileSync(live)).discovered:null
const reference=new Map(JSON.parse(readFileSync(new URL('../evidence/reference128.json',import.meta.url))).map(r=>[r.key,r]))
const cards=load(63)
const names=['nominal',...Object.keys(contexts)]
const report={}
for(const arm of ['missing','declared','inferred','hybrid',...(signal.size?['wide','shared']:[]),...(live?['sibling']:[]),'reviewed']){
  const totals={cards:0,reviewed:0,roles:0,granted:0,wrong:0,uncertain:0,realized:0,unsupported:0,extra:0,missed:0,settings:0}
  const failures=[]
  for(const c of cards){
    const row=reference.get(c.key)
    const facts=arm==='sibling'?{...discovery[c.key],roles:{...discovery[c.key].roles,nominal:discovery[c.key].family==='noun'}}:
      arm==='reviewed'?{roles:Object.fromEntries((row?.roles||[]).map(k=>[k,true])),source:'reviewed'}:factsFor(c,arm,signal.get(c.key))
    if(!row)continue
    totals.cards++
    for(const role of names){
      const good=row.roles.includes(role)
      if(row.uncertain.includes(role)){
        if(facts.roles[role]===true)totals.uncertain++
        continue
      }
      totals.reviewed++
      if(good)totals.roles++
      const grant=facts.roles[role]===true || role==='activity'&&facts.roles.routine
      if(!grant){
        if(good){totals.missed++;failures.push([c.es,role,'missed'])}
        continue
      }
      if(good)totals.granted++
      else totals.wrong++
      const tasks=role==='nominal'||role==='activity'&&facts.roles.routine?
        Array.from(offers(c,{roles:{[role==='activity'?'routine':role]:true},source:arm})):
        contexts[role].map(context=>compose({role,item:c.key,lexeme:{es:c.es,fr:c.fr},context,
          parts:['condition','plan','reason'],facts:{[c.key]:facts}}))
      const n=tasks.filter(t=>t?.es&&t.fr).length
      if(n===0){
        if(good)totals.unsupported++
        failures.push([c.es,role,'no realization'])
      }else if(good){totals.realized++;totals.settings+=n}
      else {totals.extra++;failures.push([c.es,role,'wrong role'])}
    }
  }
  if(totals.cards!==reference.size)throw Error('reference keys')
  report[arm]={totals,failures}
}
console.log(JSON.stringify(report,null,2))
