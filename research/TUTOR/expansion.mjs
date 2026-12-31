import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {extend} from './extend.mjs'
import {catalog} from './catalog.mjs'
import {course,observe} from './tasks.mjs'
import {indexAnswers,interpret} from './conversation.mjs'
import {start,request,submit,save,restore,next} from './tutor.mjs'
import {mission} from './mission.mjs'
import {present} from './present.mjs'

const lines=readFileSync(new URL('./workshop.jsonl',import.meta.url),'utf8')
const old=catalog(63),prior=course(old)
const {bank,added,extras:[recipe]}=extend(old,lines)
const index=indexAnswers(bank)
const [a,b,c]=added.map(x=>x.key)
const k=recipe.key
assert.throws(()=>extend(old,lines+lines))
assert.ok(!recipe.full.some(t=>t.skills.includes(c)))
const goal=recipe.full.find(t=>t.object===a)
const traces=[]
function attempt(s,q,d,answer=q.models[0]){
  present(bank,s,q,d)
  const [real,o]=interpret(index,q,answer)
  const e=submit(s,real,o,'ex'+s.log.length,d)
  assert.ok(e)
  traces.push({day:d,why:q.why,opening:q.opening,question:q.model??q.cue,answer:q.new?undefined:answer,
    target:e.target,credit:e.credit,penalty:e.penalty,shown:e.shown})
  return e
}
const before=start()
const earlier=prior.byKey.get('plan').basic
submit(before,earlier,observe(earlier,earlier.models[0]),'old',100)
const s=restore(save(before))
assert.ok(s.memory.plan.hits&&!prior.byKey.has(a)&&!prior.byKey.has(k))
assert.equal(mission(bank,s,goal,102).target,k)
for(const x of [a,b]){
  attempt(s,request(bank,s,x,'new',102),102)
}
for(const x of [a,b]){
  attempt(s,request(bank,s,x,'due',103),103)
}
const intro=mission(bank,s,goal,104)
assert.equal(intro.target,k)
attempt(s,intro,104,'')
assert.equal(s.memory[k].hits,0)
attempt(s,request(bank,s,k,'due',105),105)
const first=mission(bank,s,goal,105)
const alt=attempt(s,first,105,first.variants[0].text)
assert.ok(alt.credit.includes(a)&&!alt.credit.includes(k)&&!alt.penalty.length)
attempt(s,next(bank,s,105),105)
const rejoin=next(bank,restore(save(s)),105)
assert.equal(rejoin.cue,goal.cue)
attempt(s,rejoin,105)
const changed=mission(bank,restore(save(s)),goal,119)
assert.ok(changed.open&&changed.context!==goal.context)
const other=recipe.full.find(t=>t.object===b&&t.context===changed.context)
// On an open rule question a learner can switch only the object and
// keep the same target. Hiding a full model still limits this response.
const assisted=restore(save(s))
present(bank,assisted,changed,119,['full'])
const [redirect,reading]=interpret(index,changed,other.models[0])
const masked=submit(restore(save(assisted)),redirect,reading,'hidden',119)
assert.deepEqual(masked.credit,[])
assert.ok(masked.shown.includes(k))
const later=attempt(s,changed,119,other.models[0])
assert.ok(later.credit.includes(b)&&!later.credit.includes(a))
assert.equal(s.memory[k].transfers,1)
assert.equal(s.memory[a].transfers,undefined)
const missing=start()
attempt(missing,recipe.basic,102)
assert.equal(mission(bank,missing,goal,103).target,a)
assert.equal(request(bank,missing,k,'transfer',119).format,'gap')
console.log(JSON.stringify({records:added.length+1,added:added.length,construction:k,
  pairedActions:recipe.full.length/2,excluded:c,earlierHits:s.memory.plan.hits,
  changed:changed.context,transfers:s.memory[k].transfers,traces},null,1))
