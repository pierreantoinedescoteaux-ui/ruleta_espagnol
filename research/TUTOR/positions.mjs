// Counterfactual course frontiers. All branches for a key have an identical
// path, material, prior term and clock. This is not a natural progression.
import assert from 'node:assert/strict'
import {catalog} from './catalog.mjs'
import {next,start,submit,save,restore,request,focus} from './tutor.mjs'
import {indexAnswers,interpret} from './conversation.mjs'
import {compile} from './contexts/bank.mjs'
import {present} from './contexts/session.mjs'
import {deliver} from './contexts/deliver.mjs'

const cards=catalog(63)
const {bank,choices}=compile(cards)
const index=indexAnswers(bank)
const rain=bank.replies[0]
const saved=s=>restore(save(s))
const stats={keys:0,prerequisites:0,extraTurns:0,reviewedAdditions:choices.size,rejoined:0,resumed:0,hidden:0,paired:0,
  copied:0,branches:{},topics:{},samples:[]}
function attempt(s,t,day,text=t.models[0],help=[]){
  present(bank,s,t,day,help)
  const [actual,o]=interpret(index,t,text,help)
  const e=submit(s,actual,o,'p'+s.log.length,day)
  assert(e)
  return e
}
const prior=start()
for(const [i,key] of [...new Set([...rain.skills,'desire','gustar-past','acabar-de'])].entries()){
  if(!bank.byKey.has(key))continue
  const day=1+10*i
  const q=request(bank,prior,key,'due',day)
  assert(attempt(prior,q,day).credit.includes(key))
}
const branches=[
  ['ready',rain.models[0]],['number',rain.models[0].replace('gustan','gusta'),'number'],
  ['color',rain.models[0].replace('rojas','rojos'),'color'],
  ['action',rain.models[0].replace('ponerme','poner'),'pronoun'],
  ['bypass',rain.variants.find(v=>v.evidence.number==='bypassed').text,'number'],
  ['copy',rain.models[0],'number',['full']]
]
const paths=[]
for(const [label,reply,repair,help] of branches){
  const s=saved(prior)
  const e=attempt(s,rain,120,reply,help)
  if(label==='ready')assert.equal(e.credit.length,rain.skills.length)
  if(label==='number'||label==='color'){
    assert.deepEqual(e.penalty,[label])
    assert.ok(e.credit.includes(label==='color'?'number':'color'))
  }else assert.deepEqual(e.penalty,[])
  if(repair)assert.ok(!e.credit.includes(repair))
  if(help)assert.deepEqual(e.credit,[])
  focus(s,['abrir|pret|0','abrir|pret|1'],'past')
  const steps=[]
  for(const person of [0,1]){
    const q=next(bank,s,121)
    assert.equal(q.target,'abrir|pret|'+person)
    steps.push(q.cue)
    attempt(s,q,121)
  }
  assert.ok(!s.focus&&s.resume)
  stats.branches[label]={credit:e.credit,penalty:e.penalty,steps}
  paths.push({label,repair,history:save(s)})
}

for(const c of cards){
  const k=c.key
  const by=stats.topics[c.topics[0]]??={keys:0,hidden:0,paired:0}
  stats.keys++;by.keys++
  // Place this unit first among untaught items. Never inject a target into
  // the selector or look ahead to the expected follow-up on any branch.
  const course={...bank,path:[k,...bank.path.filter(x=>x!==k)]}
  let study
  for(const {history,label,repair} of paths){
    const s=restore(history)
    if(repair){
      const q=next(course,s,122)
      assert.equal(q.target,repair)
      assert.equal(q.lane,'contrast')
      attempt(s,q,122)
      const back=next(course,saved(s),123)
      assert.equal(back.lane,'return')
      assert.equal(back.models[0],rain.models[0])
      attempt(s,back,123)
      stats.rejoined++
      stats.branches[label].repair=q.cue
    }
    const intro=next(course,s,125)
    assert.equal(intro.target,k)
    assert.ok(intro.new)
    assert.deepEqual(attempt(s,intro,125).credit,[])
    stats.resumed++
    if(label==='number')study=s
  }
  const fade=next(course,study,125)
  assert.equal(fade.target,k)
  assert.ok(!attempt(study,fade,125).credit.includes(k))
  const basic=request(course,study,k,'due',130)
  if(!attempt(study,basic,130).credit.includes(k))continue
  stats.hidden++;by.hidden++
  if(!process.argv.includes('--bare')){
    const dependencies=new Set((choices.get(k)??[]).flatMap(t=>t.skills))
    let day=131
    for(const key of dependencies){
      if(key===k||study.memory[key]?.hits)continue
      const teach=request(course,study,key,'new',day)
      assert.ok(teach.new)
      assert.deepEqual(attempt(study,teach,day).credit,[])
      const q=next(course,study,day)
      assert.equal(q.target,key)
      assert.ok(!attempt(study,q,day).credit.includes(key))
      const retrieve=request(course,study,key,'due',day+2)
      assert.ok(attempt(study,retrieve,day+2).credit.includes(key))
      day+=3
      stats.prerequisites++
      stats.extraTurns+=3
    }
  }
  const first=deliver(bank,request(course,study,k,'due',145))
  const a=attempt(study,first,145)
  if(!a.credit.includes(k)||!first.fact)continue
  const q=request(course,study,k,'transfer',175)
  if(!q.open||!q.fact||q.context===first.context)continue
  const later=deliver(bank,q),copy=saved(study)
  const supported=attempt(copy,later,175,later.models[0],['full'])
  assert.deepEqual(supported.credit,[])
  assert.ok(!copy.memory[k].transfers)
  stats.copied++
  const e=attempt(study,later,175)
  if(!e.credit.includes(k)||!e.fresh||!study.memory[k].transfers)continue
  stats.paired++;by.paired++
  if(by.paired===1&&choices.has(k)&&stats.samples.length<3)
    stats.samples.push({topic:c.topics[0],first:[first.cue,first.models[0]],later:[later.opening,later.cue,later.models[0]]})
}
stats.withPairs=Object.values(stats.topics).filter(r=>r.paired).length
console.log(JSON.stringify(stats,null,1))
if(!process.argv.includes('--bare'))assert.equal(stats.withPairs,Object.keys(stats.topics).length)
