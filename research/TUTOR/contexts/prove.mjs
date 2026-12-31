import assert from 'node:assert/strict'
import {catalog} from '../catalog.mjs'
import {norm,course} from '../tasks.mjs'
import {next,request,start,save,restore,revise} from '../tutor.mjs'
import {mission} from '../mission.mjs'
import {indexAnswers} from '../conversation.mjs'
import {present,answer as respond} from './session.mjs'
import {compile} from './bank.mjs'
import {group,pairs} from './providers.mjs'
import {deliver} from './deliver.mjs'
const cards=catalog(63)
const original=course(cards)
const {bank,choices,withheld,hidden,excluded}=compile(cards)
const index=indexAnswers(bank)
const absent=compile(cards,{evidence:false})
assert.equal(absent.choices.size,0)
function take(s,q,d,answer=q.models[0],help=[]){
  present(bank,s,q,d,help)
  const e=respond(index,s,q,answer,d,help)
  assert(e)
  return e
}
function trace(k,turns){
  const s=start()
  // Entry is conditioned on real independent retrieval of the other parts.
  for(const x of new Set(turns.flatMap(q=>q.skills)))if(x!==k){
    const basic=request(bank,s,x,'due',95)
    assert(take(s,basic,95).credit.includes(x),'prerequisite '+x)
  }
  const first=mission(bank,s,turns[0],100)
  assert(first.new&&first.target===k)
  assert.deepEqual(take(s,first,100).credit,[])
  const fade=next(bank,s,100)
  assert.equal(fade.lane,'fade')
  assert.deepEqual(take(s,fade,100).credit,[])
  const recall=request(bank,s,k,'due',103)
  assert(take(s,recall,103).credit.includes(k),'recall '+recall.cue)
  const directed=request(bank,s,k,'due',108)
  assert(!directed.open)
  assert.equal(directed.object,turns[0].object)
  const combined=take(s,directed,108)
  assert(combined.credit.includes(k),'directed cue '+directed.cue)
  assert(!s.memory[k].transfers)
  const before=save(s)
  const renamed=restore(before)
  const repeat=deliver(bank,{...directed,context:'new name'})
  take(renamed,repeat,127,directed.variants[0]?.text??directed.models[0])
  assert(!renamed.memory[k].transfers)
  const requested=request(bank,s,k,'transfer',127)
  const later=deliver(bank,requested)
  assert.equal(later.object,turns[1].object)
  assert(requested.open&&later.constraint&&later.context!==directed.context&&later.theme!==directed.theme)
  const good=take(s,later,127)
  assert(good.credit.includes(k),'free cue '+later.cue)
  assert.equal(restore(save(s)).memory[k].transfers,1)
  assert(!revise(s,good.id,{help:['full'],message:'met',evidence:{[k]:'independent'}}).memory[k].transfers)
  const supplied=restore(before)
  const partial=deliver(bank,{...requested,supplied:[k]})
  const aided=take(supplied,partial,127)
  assert(aided.shown.includes(k)&&!aided.credit.includes(k)&&!supplied.memory[k].transfers)
  const exposesPlan=bank.exposed(bank.byKey.get(k).card.es).includes('plan')
  assert.equal(aided.credit.includes('plan'),!exposesPlan)
  if(exposesPlan){
    const paraphrase=take(restore(before),partial,127,partial.variants[0].text)
    assert(!paraphrase.credit.includes('plan'))
  }
  const copy=restore(before)
  assert.deepEqual(take(copy,later,127,later.models[0],['full']).credit,[])
  assert(!copy.memory[k].transfers)
  const forgotten=restore(before)
  present(bank,forgotten,later,124,['full'])
  const familiar=restore(save(forgotten))
  take(familiar,later,127)
  assert(!familiar.memory[k].transfers)
  const abandoned=restore(before)
  present(bank,abandoned,later,110,['full'])
  const alternate=restore(save(abandoned))
  const replay=take(alternate,later,127,later.variants[0].text)
  assert(replay.credit.includes(k)&&!replay.fresh&&!alternate.memory[k].transfers)
  const free=deliver(bank,requested,{free:true})
  const volunteer=restore(before)
  take(volunteer,free,127)
  assert.equal(volunteer.memory[k].transfers,1)
  const other=[...choices.values()].map(ts=>ts[1]).find(q=>q.target!==k&&q.context===free.context)
  assert(other)
  const redirected=take(restore(before),free,127,other.models[0])
  assert(redirected.credit.includes(other.target)&&!redirected.credit.includes(k))
  const mismatch=take(restore(before),later,127,other.models[0])
  assert(!mismatch.credit.length&&!mismatch.penalty.length)
  const bypass=restore(before)
  const alt=take(bypass,later,127,later.variants[0].text)
  assert(alt.credit.includes(k)&&!alt.penalty.length)
  const embedded=bank.exposed(later.variants[0].text).includes('plan')
  assert.equal(alt.credit.includes('plan'),embedded)
  const isolate=next(bank,bypass,127)
  if(!embedded){
    assert.equal(isolate.target,'plan')
    take(bypass,isolate,127)
    assert.equal(next(bank,bypass,127).object,later.object)
  }
  const unknown=restore(before)
  const ungraded=take(unknown,later,127,'No lo puedo confirmar.')
  assert(!ungraded.penalty.length&&!ungraded.credit.length)
  return {es:first.models[0],guided:[directed.opening,directed.cue,directed.models[0]],
    delayed:[later.opening,later.cue,later.models[0]],alternative:later.variants[0].text,
    embedded,afterAlternative:isolate?.cue}
}
const evidence=new Map()
for(const [k,ts] of choices){
  try{evidence.set(k,trace(k,ts))}
  catch(e){console.error(k,e.message,e.stack.split('\n').find(x=>x.includes('trace (')))}
}
const facts=b=>cards.filter(c=>b.byKey.get(c.key).full.some(t=>t.fact))
const topics=cs=>new Set(cs.map(c=>c.topics[0])).size
const gaps=group(cards)
const added=gaps.map(([topic,cs])=>{
  const reached=cs.filter(c=>evidence.has(c.key))
  return {topic,eligible:cs.length,reached:reached.length,sample:evidence.get(reached[0]?.key)}
})
const leaks=cards.filter(c=>pairs(bank.byKey.get(c.key).card).some(([es])=>hidden.has(norm(es))))
assert(!leaks.length)
for(const row of bank.byKey.values()){
  const texts=[row.example,row.tip,...[row.basic,...row.gaps,...row.full]
    .filter(t=>!t.fact?.carrier).flatMap(t=>[t.cue,t.opening,...t.models,...(t.variants??[]).map(v=>v.text)])]
  const visible=' '+texts.filter(Boolean).map(norm).join(' # ')+' '
  for(const h of hidden)assert(!visible.includes(' '+h+' '),row.key+' repeats '+h)
}
const clean=(b,c)=>{
  const t=b.byKey.get(c.key).basic
  return !t.supplied.includes(c.key)&&!b.exposed(t.cue).includes(c.key)
}
assert(!cards.some(c=>clean(original,c)&&!clean(bank,c)))
const removed=facts(original).filter(c=>!bank.byKey.get(c.key).full.some(t=>t.fact))
const offers=b=>cards.reduce((sum,c)=>sum+b.byKey.get(c.key).full.length,0)
// Challenge every eligible original key again on the supplemented bank.
// Serve real prerequisite retrieval and exercise the display and observer.
const allVerified=cards.filter(c=>{
  const k=c.key
  if(choices.has(k))return evidence.has(k)
  const full=bank.byKey.get(k).full.filter(t=>t.fact)
  if(full.length<2)return false
  const s=start()
  for(const x of new Set(full.flatMap(t=>t.skills))){
    take(s,request(bank,s,x,'due',90),90)
  }
  const a=request(bank,s,k,'due',96)
  if(!a?.fact||!take(s,a,96).credit.includes(k))return false
  const later=request(bank,s,k,'transfer',112)
  if(!later?.fact||!later.open||later.context===a.context)return false
  const e=take(s,later,112)
  return e.credit.includes(k)&&s.memory[k]?.transfers===1
})
assert.equal(topics(allVerified),63)
const summary={delayedAll:allVerified.length,delayedTopics:topics(allVerified),cards:cards.length,baseline:facts(original).length,baselineTopics:topics(facts(original)),
  originalOffers:offers(original),supplementedOffers:offers(bank),removed:removed.length,
  carriers:withheld.size,hidden:hidden.size,withheldForReview:Object.values(excluded).filter(x=>x==='needs review').length,
  embeddedPlans:[...evidence.values()].filter(x=>x.embedded).length,
  pairs:choices.size,verified:evidence.size,total:facts(bank).length,combinedTopics:topics(facts(bank)),
  missing:absent.choices.size,newTopics:added.filter(x=>x.reached).length,added}
console.log(JSON.stringify(summary,null,1))
assert.equal(evidence.size,choices.size)
assert.equal(removed.length,0)
assert.equal(summary.combinedTopics,63)
