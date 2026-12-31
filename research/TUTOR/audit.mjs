// Re-run observable histories against different input qualities without
// changing the lesson or reading any answer controls from the evaluator.
import assert from 'node:assert/strict'
import {course,observe} from './tasks.mjs'
import {catalog} from './catalog.mjs'
import {corroborate} from './handoff.mjs'
import {start,next,request,submit,save,restore,revise} from './tutor.mjs'
import {conversations,infer} from './conversation.mjs'

const cards=catalog(63),bank=course(cards)
const facts=[
  ['las botas','les bottes',true],['el vestido','la robe',false],
  ['el paraguas','le parapluie',false],['la máquina','la machine',false],
  ['las pesas','les poids',true],['el fax','le fax',false],
  ['la vergüenza','la honte',false],['el cable','le câble',false],
  ['el desodorante','le déodorant',false],['el cartel','l’affiche',false]
]
const rows=facts.map(([es,fr,plural])=>{
  const c=cards.find(x=>x.es===es&&x.fr===fr)
  assert.ok(c,es)
  const verified={noun:es,fr,plural,source:'manual'}
  const report={}
  for(const [name,signal] of Object.entries({verified,inferred:infer(c),absent:undefined,
    corrupt:{...verified,plural:!plural}})){
    const drills=conversations(c,signal)
    const s=start()
    const q=drills[0]??bank.byKey.get(c.key).basic
    const e=submit(s,q,observe(q,q.models[0]),'a',1)
    report[name]={tasks:drills.length,offered:q.cue,agreement:e.credit.includes('number')}
  }
  assert.equal(report.corrupt.agreement,false)
  assert.equal(report.absent.agreement,false)
  return {key:c.key,report}
})
const snapshots={}
for(const group of ['verified','finite','flagged','absent','wrong','conflict','unconfirmed','confirmed']){
  const t=bank.replies[0]
  const wrong=t.models[0].replace('gustan','gusta')
  const verified={message:'unknown',evidence:{number:'miss',color:'independent',pronoun:'independent'}}
  const inverted={message:'met',evidence:{number:'independent',color:'miss'}}
  const o={verified,finite:observe(t,wrong),flagged:{...inverted,uncertain:true},absent:{},wrong:inverted,
    conflict:corroborate(inverted,observe(t,wrong)),unconfirmed:{...inverted,basis:'inferred'},
    confirmed:corroborate(verified,observe(t,wrong))}[group]
  const s=start()
  const e=submit(s,t,o,'x',1),q=next(bank,restore(save(s)),1)
  const corrected=revise(s,'x',verified)
  snapshots[group]={credit:e.credit,penalty:e.penalty,next:q.cue,corrected:next(bank,corrected,1).cue}
}
assert.deepEqual(snapshots.conflict.credit,[])
assert.deepEqual(snapshots.unconfirmed.penalty,[])
assert.deepEqual(snapshots.confirmed.penalty,['number'])
// Removing a task, then adding new data, must not change historical evidence.
const before=course(cards.filter(c=>c.stage<=51)),extra=course(cards)
const s=start()
const known=before.path[12],q=before.byKey.get(known).basic
submit(s,q,observe(q,q.models[0]),'older',2)
const saved=save(s)
const profile=restore(saved)
assert.equal(profile.memory[known].hits,1)
const k=cards.find(c=>c.stage===63&&extra.byKey.get(c.key).full[0]?.fact).key
assert.equal(request(before,profile,k,'new',3),undefined)
const added=request(extra,profile,k,'new',3)
assert.ok(added.new)
submit(profile,added,{help:['full']},'addition',3)
assert.equal(restore(save(profile)).memory[k].hits,0)
assert.equal(restore(saved).memory[k],undefined)
const relation={}
for(const [name,v] of [['correct','abrir|pres|0'],['bad',known],['missing',null],['dangling','absent']]){
  const p=restore(saved),form=extra.byKey.get('abrir|pres|0').basic
  submit(p,form,observe(form,form.models[0]),'form',2)
  const key='abrir|pres|1'
  const proposed=request(extra,p,key,'new',3,{links:new Map([[key,v]])})
  const e=submit(p,proposed,observe(proposed,proposed.models[0]),'proposal',3)
  relation[name]={bridge:proposed.bridge,why:proposed.why,credit:e.credit}
  assert.deepEqual(e.credit,[])
}
assert.ok(!relation.bad.bridge&&relation.correct.bridge)
const production=bank.replies.find(t=>t.target==='duration')
const grades=Object.fromEntries(['quiet','spoken'].map(practice=>{
  const s=start({practice})
  const e=submit(s,production,observe(production,production.models[0]),'spoken',1)
  return [practice,e.credit]
}))
assert.deepEqual(grades.quiet,grades.spoken)
console.log(JSON.stringify({rows,snapshots,relation,grades},null,1))
