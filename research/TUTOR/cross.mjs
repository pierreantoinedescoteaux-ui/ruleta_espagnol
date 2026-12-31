import assert from 'node:assert/strict'
import {course,observe} from './tasks.mjs'
import {catalog} from './catalog.mjs'
import {next,start,request,submit,save,restore} from './tutor.mjs'
import {mission} from './mission.mjs'

const stage=+process.argv[2],cards=catalog(stage),bank=course(cards)
const eligible=cards.filter(c=>bank.byKey.get(c.key).full.some(q=>q.fact?.noun))
const results=[]
for(const c of eligible.filter(c=>c.stage===stage)){
  const prior=eligible.find(old=>old.stage<stage&&!old.topics.some(t=>c.topics.includes(t))&&old.fr!==c.fr&&old.es!==c.es)
  if(!prior)continue
  const make=(except,day)=>{
    const s=start()
    for(const key of ['number','plan','comparison','condition','gustar-past']){
      if(key===except)continue
      const q=bank.byKey.get(key).basic
      submit(s,q,observe(q,q.models[0]),key,day)
    }
    for(const {key} of [prior,c]){
      if(key===except)continue
      const q=bank.byKey.get(key).full.find(t=>t.fact)
      submit(s,q,observe(q,q.models[0]),key,day+1)
    }
    return s
  }
  const history=make(null,159),q=request(bank,history,c.key,'transfer',168)
  if(!q.other){results.push({key:c.key,skip:'incompatible pair'});continue}
  assert.equal(q.context,'chronique')
  assert.equal(mission(bank,make('plan',159),q,168).target,'plan')
  assert.equal(mission(bank,make(c.key,159),q,168).target,c.key)
  assert.equal(request(bank,make(null,164),c.key,'transfer',168).other,undefined)
  const s=restore(save(history))
  const e=submit(s,q,observe(q,q.variants[0].text),'attempt',168)
  assert.deepEqual(e.penalty,['number'])
  assert.ok(e.credit.includes('plan')&&e.credit.includes(c.key))
  const repair=next(bank,s,168)
  assert.equal(repair.target,'number')
  submit(s,repair,observe(repair,repair.models[0]),'retry',168)
  const rejoin=next(bank,restore(save(s)),168)
  assert.equal(rejoin.models[0],q.models[0])
  submit(s,rejoin,observe(rejoin,rejoin.models[0]),'rejoin',168)
  const transfer=request(bank,s,c.key,'transfer',180)
  assert.notEqual(transfer.context,q.context)
  assert.ok(transfer.open)
  const after=submit(s,transfer,observe(transfer,transfer.models[0]),'transfer',180)
  assert.ok(after.credit.includes(c.key))
  const alt=restore(save(history))
  assert.ok(!submit(alt,q,observe(q,q.variants[1].text),'alternative',168).credit.includes('plan'))
  results.push({key:c.key,topic:c.topics[0],cue:q.cue,es:q.models[0],targeted:repair.cue,open:transfer.opening})
}
console.log(JSON.stringify(results,null,1))
