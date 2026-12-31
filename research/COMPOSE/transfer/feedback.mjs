import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {compose} from '../bridge.mjs'
import {load} from './batch.mjs'
import {interpret} from './lab.mjs'

const source=process.argv[2]
const row=load(63).find(c=>c.es==='esperar')
const lexeme={es:row.es,fr:row.fr}
const requests=source?JSON.parse(readFileSync(source)).discovered_propagation
  .filter(([q])=>q.item===row.key).map(([q])=>q):
  ['weekend','after-work'].map(context=>({context,role:'activity',item:row.key,lexeme,
    parts:['condition','plan','reason'],facts:{[row.key]:{roles:{activity:true}}}}))
assert.equal(requests.length,2)
const out=[]
for(const q of requests){
  const base={...q.facts[q.item]}
  const reading={role:q.role,es:q.lexeme.es,fr:'attendre',source:'controlled sense example',reviewed:true,complete:true}
  const use=f=>compose({...q,facts:{[q.item]:f}})
  const missing=use({})
  const ambiguous=use(base)
  const wrong=use({...base,reading:{...reading,fr:'partir'}})
  const guessed=use({...base,reading:{...reading,reviewed:false}})
  assert.ok(missing.skip&&ambiguous.skip&&wrong.skip&&guessed.skip)
  const revised=use({...base,reading})
  assert.match(revised.fr,/je vais attendre/)
  assert.equal(interpret(revised,revised.es).evidence.plan,'independent')
  out.push({key:q.item,request:q.context,lexeme:q.lexeme,missing,ambiguous,wrong,guessed,reading,es:revised.es,fr:revised.fr})
}
console.log(JSON.stringify(out,null,1))
