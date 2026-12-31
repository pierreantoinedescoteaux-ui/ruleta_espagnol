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

// Blind review failures and fresh controls. Only an authored alternative,
// never the user's text, may supply a surface identity.
import {catalog} from './catalog.mjs'
import {indexAnswers,interpret} from './conversation.mjs'
import {request} from './tutor.mjs'
const all=course(catalog(63)), index=indexAnswers(all)
function answer(s,q,d,text,help=[]){
  present(all,s,q,d,help)
  const [actual,o]=interpret(index,q,text,help)
  return submit(s,actual,o,String(s.log.length+1),d)
}
for(const [k,es] of [['desire','tengo ganas de'],['duration','desde hace un mes']]){
  const s=start(), [a,b]=all.byKey.get(k).full
  const card=[...all.byKey.values()].find(r=>r.card?.es===es)
  answer(s,a,1,a.models[0])
  present(all,s,request(all,s,card.key,'new',8),8)
  const branch=reload(s)
  assert.deepEqual(answer(branch,b,8,b.models[0]).credit,[])
  assert.ok(!branch.memory[k].transfers)
}
let count=0
for(const row of all.byKey.values()){
  if(!row.full.some(t=>t.fact?.given==='Quiero '))continue
  const j=row.full.find(t=>t.format==='sentence'&&t.models[0].startsWith('Quiero '))
  if(!j)continue
  const s=start(), desire=all.byKey.get('desire').full[0]
  answer(s,desire,1,desire.models[0])
  answer(s,j,1,j.models[0])
  const t=request(all,s,row.key,'transfer',8)
  const alt=reload(s)
  answer(alt,t,8,j.models[0])
  answer(s,t,8,t.models[0])
  assert.equal(alt.memory[row.key].transfers,undefined)
  assert.equal(s.memory[row.key].transfers,1)
  count++
}
assert.ok(count>0)
const nouns=[...all.byKey.values()].map(r=>r.full.find(t=>t.fact?.noun&&t.context==='récit')).filter(Boolean)
const [a,z,f]=['el perro','el gato','la flor'].map(es=>nouns.find(t=>t.fact.noun===es))
const open={...a,open:true,cue:'Réponds avec tes mots.'}
for(const day of [1,8]){
  const paths=[]
  for(const timing of ['immediate','before','after']){
    let s=start()
    const q=all.byKey.get(a.target).full.find(t=>t.context==='rédaction')
    answer(s,q,1,q.models[0])
    const e=answer(s,open,1,z.models[0],timing==='immediate'?['full']:[])
    const fix=()=>revise(s,e.id,interpret(index,open,z.models[0],['full'])[1])
    if(timing==='before')s=fix()
    s=reload(s)
    answer(s,open,day,(day===1?f:a).models[0])
    if(timing==='after')s=fix()
    s=reload(s)
    assert.ok(!s.memory[a.target].transfers)
    if(day===1)assert.deepEqual(s.log.at(-1).credit,[])
    paths.push(s.log.map(e=>[e.credit,e.shown,e.supported]))
  }
  for(const path of paths)assert.deepEqual(path,paths[0])
}
for(const [k,good,bypass,bad] of [
  ['desire',['Tengo ganas de probar el café de aquí.','Tengo ganas de caminar.','Tengo ganas de comer algo.'],
   'Quiero un té.','No tengo ganas de un café.'],
  ['duration',['Espero desde hace media hora.','Estoy aquí desde hace una hora.','Espero desde hace dos días.'],
   'Llegué hace una hora.','Ayer llegaré.']
]){
  const [first,later]=all.byKey.get(k).full
  const s=start()
  answer(s,first,1,first.models[0])
  for(const phrase of good){
    const branch=reload(s)
    const t={...later,open:true}
    assert.ok(answer(branch,t,8,phrase).credit.includes(k))
    assert.equal(branch.memory[k].transfers,1)
    assert.equal(answer(reload(s),t,8,phrase,['full']).credit.length,0)
    assert.equal(answer(reload(s),later,8,phrase).credit.length,0)
  }
  assert.deepEqual(answer(reload(s),{...later,open:true},8,bypass).pending,[[k,'bypassed']])
  assert.equal(answer(reload(s),{...later,open:true},8,bad).credit.length,0)
}
for(const text of ['¿Me gusta el perro?', 'Me gusta el perro y la flor.', 'Me gusta... me gustan los perros.']){
  const e=answer(start(),open,1,text)
  assert.deepEqual([e.credit,e.penalty],[[],[]])
}
console.log({repeatedAlternatives:count,retroactiveRoutes:6})
