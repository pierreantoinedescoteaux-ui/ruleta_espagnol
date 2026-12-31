import {strict as assert} from 'node:assert'
import {course,readRows,norm,task} from './bank.mjs'
import {start,next,submit,choose,offer,save,restore,abandon,reveal,observe,intent,revise} from './tutor.mjs'
import {simulate} from './months.mjs'

const rows=readRows(process.argv[2]),b=course(rows)
const a=(s,t,d,text)=>submit(s,b,offer(s,b,t,d).id,observe(t,text??t.model))
const get=k=>b.tasks.get(k)
for(const t of b.tasks.values()){
  if(!t.opening)continue
  for(const k of t.skills)assert.ok(!(' '+norm(t.opening)+' ').includes(' '+norm(get('unit/'+k).model)+' '),t.id)
  assert.doesNotMatch(t.model,/ (de|en|con|sin|a)\.$/u)
}
for(const t of b.choices.get('pronoun')){
  if(t.variants)assert.ok(t.variants.some(v=>observe(t,v.answer).evidence.pronoun==='independent'))
}
for(const [id,needle] of [['boots','las botas'],['run','correr'],['number','los guantes'],['pronoun','la chaqueta']]){
  const s=start()
  offer(s,b,get('unit/'+id),1)
  reveal(s,b)
  abandon(s)
  const k=rows.find(x=>x.es===needle).key
  assert.equal(a(restore(save(s)),get('unit/'+k),1).credit.length,0)
}
{
  const s=start()
  choose(s,b,{keys:['ser|pret|0','ser|pret|1','ser|pret|2']})
  for(let i=0;i<2;i++)a(s,get(next(s,b,1).task),1)
  revise(s,b,s.events.at(-1).id)
  assert.equal(next(s,b,1).target,'ser|pret|1')
}
{
  const s=start()
  a(s,get('rain'),1,'No sé.')
  assert.equal(Object.keys(s.facts).length,0)
  const q=next(s,b,1)
  assert.equal(q.mode,'contrast')
  const bad=get(q.task)
  b.tasks.delete(q.task)
  abandon(s)
  const other=next(s,b,1)
  assert.notEqual(other.task,q.task)
  assert.equal(Object.keys(s.facts).length,0)
  b.tasks.set(bad.id,bad)
}
{
  const s=start(),t=get('contrast')
  a(s,get('unit/number'),1);a(s,get('unit/number'),6)
  assert.equal(a(s,t,8).travel.length,0)
  const copy={...t,id:'shadow',context:'another place',model:'Pues, '+t.model}
  b.add(copy)
  assert.equal(a(s,copy,18).travel.length,0)
}
{
  // Replaying over the expanded catalog keeps the same identity and bookmark.
  const earlier=course(rows.filter(x=>x.stage<=51))
  const s=start()
  for(let d=1;d<15;d++){
    const p=next(s,earlier,d)
    const t=earlier.tasks.get(p.task)
    submit(s,earlier,p.id,observe(t,t.model))
  }
  const z=restore(save(s))
  const fresh=rows.find(x=>x.stage===63)
  choose(z,b,{keys:[fresh.key]})
  const before=save(z.facts)
  assert.equal(next(z,b,15).target,fresh.key)
  assert.equal(save(z.facts),before)
  assert.equal(z.cursor,s.cursor)
}
const profiles=[
  ...[12,18,19,23,31,45].map(budget=>({days:90,seed:2743,ability:.83,budget})),
  ...[[0,1913,.22],[750,1913,.22],[1350,1907,.83],[2100,438,.45],[2600,651,.38],[2900,865,.62]]
    .map(([offset,seed,ability])=>({offset,seed,ability,budget:105}))]
const results=profiles.map(config=>simulate(b,config))
for(const r of results){
  assert.equal(r.falseCredit+r.focusErrors,0)
  if(r.budget>=18)assert.ok(r.empty<10,JSON.stringify(r))
  if(r.days!==90)assert.ok(r.partnerTransfer&&r.late.form&&r.late.lexical&&r.late.pattern)
}
console.log(JSON.stringify(results))
