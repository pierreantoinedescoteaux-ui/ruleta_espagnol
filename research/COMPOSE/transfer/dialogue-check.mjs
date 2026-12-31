import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {indexSenses,exchange} from './dialogue.mjs'
import {lesson,candidates} from './expand.mjs'
import {advance,current,start,submit,restore} from './session.mjs'
const read=name=>JSON.parse(readFileSync(new URL('../evidence/'+name+'.json',import.meta.url)))
const first=read(process.argv[2]||'last-domain')
const second=process.argv[2]?first.map(t=>({key:t.key,reply:t.retry})):read('second-turn')
const previous=read('surprise')
const dictionary=indexSenses([...first,...previous])
const initial=candidates(dictionary)[previous[0].topics[0]][0]
const c=lesson({dictionary,source:'external',repairs:{}},initial)
const results=[]
for(const task of first){
  let s=start()
  s.day=8
  s.at=c.steps.findIndex(t=>t.requirePast)
  const alt=second.find(t=>t.key===task.key)
  const foil=exchange(dictionary,current(s,c),task.foil)
  assert.notEqual(foil.message,'met')
  assert.ok(!Object.values(foil.evidence).includes('independent'))
  const one=submit(s,c,s.turn,task.reply)
  const record={key:task.key,first:one.message,foil:foil.message,independent:one.transferred}
  if(one.message==='met')assert.deepEqual(one.keys,[task.key])
  if(one.message==='unknown'){
    advance(s,c)
    s=restore(JSON.stringify(s))
    assert.ok(s.rephrase&&!s.help.length&&current(s,c).opening.includes('resumirlo'))
    const two=submit(s,c,s.turn,alt.reply)
    assert.ok(!two.transferred&&two.rephrased)
    if(two.message==='met')assert.deepEqual(two.keys,[task.key])
    assert.equal(s.history[0].message,'unknown')
    record.retry=two.message
  }
  results.push(record)
}
console.log(JSON.stringify(results,null,1))
