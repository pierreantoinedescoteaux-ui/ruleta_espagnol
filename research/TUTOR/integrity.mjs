import assert from 'node:assert/strict'
import {course,observe} from './tasks.mjs'
import {present} from './present.mjs'
import {start,submit,restore,revise,save} from './tutor.mjs'
const bank=course()
const reload=s=>restore(save(s))
function play(s,t,id,day){
  return submit(s,t,observe(t,t.models[0]),id,day)
}
for(const k of ['number','duration','desire']){
  const [a,b,...rest]=bank.byKey.get(k).full
  const c=rest.find(t=>t.context!==a.context&&t.context!==b.context)
  const s=start()
  play(s,a,'initial',1)
  const renamed={...a,context:'autre lieu',models:[a.models[0].toUpperCase()+'…']}
  assert.ok(play(s,renamed,'same',9).credit.includes(k))
  assert.equal(reload(s).memory[k].transfers,undefined)
  present(bank,s,b,19,['full'])
  present(bank,s,b,5,['full'])
  assert.equal(play(s,b,'stale',18),undefined)
  const copy=play(s,b,'copied',19)
  assert.ok(!copy.credit.length)
  const after=reload(revise(s,'copied'))
  assert.equal(play(after,b,'copied',19),undefined)
  play(after,b,'later',30)
  assert.equal(after.memory[k].transfers,undefined)
  play(after,c,'fresh',40)
  assert.equal(reload(after).memory[k].transfers,1)
  const corrected=revise(after,'fresh',{help:['full']})
  assert.equal(reload(corrected).memory[k].transfers,undefined)
}
