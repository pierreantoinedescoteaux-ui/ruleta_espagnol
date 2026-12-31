import assert from 'node:assert/strict'
import cases from './cases.json' with {type:'json'}
import {cards,apply,request,variants,replay,offer,pace} from './replay.mjs'
import {exportData,importData,grade} from '../../js/store.js'
import {recordWord,reviewDate} from '../../js/review.js'
import {keyFor} from '../../js/stars.js'

const reload=x=>JSON.parse(JSON.stringify(x))
// Reviewed C observations, never infer a parse from the synthetic reply.
// Keep independent uses, misses, assistance and unresolved claims separate.
function reduce(events){
  const memory={},outcomes=[],ids=new Set()
  for(const {id,day,target,supplied,context,observed} of events){
    if(ids.has(id))continue
    ids.add(id)
    const decisions={}
    for(const [skill,mark] of Object.entries(observed)){
      const rows=memory[skill]||[]
      const prior=rows.filter(r=>r.status==='hit')
      const copied=rows.some(r=>r.day===day && r.context===context && r.status==='guided')
      const status=supplied.includes(skill) || copied?'guided':mark
      decisions[skill]=status
      if(status==='unused'||status==='uncertain')continue
      ;(memory[skill]??=[]).push({day,context,status,
        changedLater:status==='hit' && prior.some(r=>day>r.day) && !prior.some(r=>r.context===context)})
    }
    const weak=Object.keys(decisions).find(k=>decisions[k]==='miss')
    const next=weak?'contrast '+weak:{
      unused:'ask for target later',uncertain:'diagnose '+target,
      guided:'remove support',hit:'change context'
    }[decisions[target]]
    outcomes.push({id,next,decisions})
  }
  return {memory,outcomes}
}
const result=reduce(cases)
assert.deepEqual(result.outcomes.map(o=>o.next),cases.map(c=>c.next))
assert.deepEqual(reduce(reload([...cases,...cases])),result)
assert.deepEqual(result.memory.reflexive.map(e=>e.status),['miss','guided','guided','hit'])
assert.equal(result.memory['ir|pres|0'].at(-1).changedLater,true)
assert.deepEqual(result.memory['ir-a'].map(e=>e.status),['hit','hit','guided','hit'])
assert.equal(result.memory['gustar-past'][0].status,'guided')
assert.equal(result.memory['gustar-number'].length,2)
assert.equal(result.memory['color-agreement'][0].status,'hit')
for(const example of cases.filter(c=>c.accepted && c.meaning)){
  for(const reply of example.accepted){
    // A changed construction needs a new observation. Only compare the two placements.
    if(example.id==='alternate')assert.equal(reduce([{...example,reply}]).memory.reflexive[0].status,'hit')
  }
}
const repeats=Array.from({length:6},(_,i)=>({...cases[0],id:'repeat'+i,day:1+i}))
assert.ok(reduce(repeats).memory['ir-a'].every(e=>!e.changedLater))
const saved=reload(cases.slice(0,5))
assert.equal(reduce(saved).memory.reflexive.at(-1).status,'hit')
saved.pop()
assert.deepEqual(reduce(saved),reduce(cases.slice(0,4)))
assert.equal(reduce(saved).outcomes.at(-1).next,'remove support')
console.log('Decision replay',JSON.stringify(result.outcomes))

// App backup round trip plus a separate research snapshot. No profile writes.
const restore=app=>importData(exportData(app))
const blank=()=>restore({items:{},settings:{},total:0})
const now=Date.UTC(2026,0,1,12)
const state={app:blank(),history:{},bookmark:0,samples:[]}
const turn=(s,id,d,c)=>apply(s,id,d,c,variants.direct,'fast',71,false,now+d*86400000)
turn(state,'teach',1,cards[0])
const before=reload(state)
turn(state,'use',2,cards[0])
const after=reload(state)
after.app=restore(after.app)
assert.deepEqual(after.app.wordReview,state.app.wordReview)
assert.deepEqual(after.app.evidence,state.app.evidence)
assert.equal(request(after,cards[0],variants.direct).type,'full')
assert.equal(turn(after,'use',2,cards[1]),undefined)
assert.deepEqual(after.history,state.history)
const undone=reload(before)
undone.app=restore(undone.app)
assert.equal(request(undone,cards[0],variants.direct).type,'recall')
assert.equal(undone.app.wordReview[keyFor(cards[0])].level,0)
turn(undone,'use',2,cards[0])
assert.deepEqual(undone,after)
const same=blank()
recordWord(same,cards[0],'recalled',now)
const due=reviewDate(same,cards[0])
for(let i=1;i<6;i++)recordWord(same,cards[0],'recalled',now+i)
assert.equal(same.wordReview[keyFor(cards[0])].level,1)
assert.ok(reviewDate(same,cards[0])>=due)
assert.equal(same.wordReview[keyFor(cards[0])].streak,undefined)

// A stored form can suggest ONE related probe. Scope and actual misses win.
const known='abrir|pres|0',unknown='abrir|pres|1'
function suggest(app,related,scope){
  if(scope && scope!==unknown)return 'keep '+scope
  if(app.items[unknown]?.g===0)return 'contrast abro / abres'
  if(related && app.items[known]?.g===3 && !app.items[unknown])return 'probe Tú ___ la puerta'
  return 'teach abres'
}
let app=blank()
assert.deepEqual(app.items,{})
grade(app,known,3,{count:false})
const checkpoint=exportData(app)
app=importData(checkpoint)
assert.equal(suggest(app,false),'teach abres')
assert.equal(suggest(app,true),'probe Tú ___ la puerta')
assert.equal(suggest(app,true,'abrir|pret|1'),'keep abrir|pret|1')
assert.equal(app.items[unknown],undefined)
grade(app,unknown,0,{count:false})
assert.equal(suggest(restore(app),true),'contrast abro / abres')
assert.deepEqual(restore(app).items[known],importData(checkpoint).items[known])
assert.equal(importData(checkpoint).items[unknown],undefined)
console.log('Reload, duplicate, undo, repeated prompt and real verb grade round trips passed')

// Identical requests and histories. Quiet changes the input channel only.
const histories=[[],['miss'],['help'],['miss','miss'],['help','help'],['miss','help'],
  ['help','miss'],['miss','recalled'],['miss','uncertain'],['help','seen'],['miss','miss','miss']]
const settings=['off','hint','choice']
for(const threshold of [1,2,3]){
  const counts=settings.map(mode=>histories.filter(h=>offer(h,mode,threshold)).length)
  assert.deepEqual(counts,[[0,7,7],[0,5,5],[0,1,1]][threshold-1])
  console.log('Support offers on 11 fixed histories',threshold,counts)
}
for(const hits of [0,5,6,7,8,9,10]){
  const sample=Array.from({length:10},(_,i)=>i<hits)
  assert.equal(pace(sample,'band'),hits<6?1:hits>8?3:2)
  assert.equal(pace(sample.slice(1),'band'),2)
  assert.equal(pace(sample,'band','off'),2)
}
assert.equal(pace([true,true,true,true,true,false,false,false,false,false],'band','40-70'),2)
function task(h,help,quiet,decline=false){
  const c=cards[0]
  const s={app:blank(),history:{[c.es]:h.map((result,i)=>({result,type:i?'full':'recall'}))}}
  for(const result of h)recordWord(s.app,c,result,now)
  const q=request(s,c,{...variants.direct,help,decline})
  return {...q,input:quiet?'typed':'speech available'}
}
for(const h of [['recalled','recalled'],['help','miss'],['miss','miss']]){
  for(const mode of settings){
    const quiet=task(h,mode,true),talk=task(h,mode,false)
    assert.deepEqual({...quiet,input:talk.input},talk)
    assert.equal(quiet.support,mode!=='off' && h[0]!=='recalled')
    assert.equal(task(h,mode,true,true).support,false)
  }
}
for(const c of cards){
  for(const frame of [0,1]){
    const s={app:blank(),history:{[c.es]:[{frame:1-frame,type:'hint',result:'guided'}]}}
    const q=request(s,c,variants.direct)
    assert.equal(q.type,'gap')
    assert.equal(q.supplied[0].replace('___',q.answer),c.moreExamples[frame][0])
    assert.ok(!q.supplied[0].includes(q.answer))
  }
}
const allHelp=replay('aided',variants.direct)
assert.equal(allHelp.metrics.independent,0)
assert.ok(allHelp.metrics.offers>0)
const recovery=replay('recovery',variants.direct)
assert.ok(recovery.trace.some(e=>e.day>12 && e.type==='gap' && e.result==='recalled'))
assert.ok(recovery.daily.some(d=>d.day>12 && d.intake))
console.log('64 gaps, pace boundaries, recovery, quiet and voluntary support checks passed')

// With an identical history, due order trades fast rechecks for old deadlines.
const {selectBatch}=await import('../../js/guided-pass.js')
const sample=blank()
sample.settings.spins=5
const pool=cards.slice(0,5)
for(const c of pool.slice(0,4))recordWord(sample,c,'seen',now-4*86400000)
recordWord(sample,pool[4],'miss',now-60000)
for(const reviewOrder of ['miss','due']){
  const copy=restore(sample)
  copy.settings.reviewOrder=reviewOrder
  const selected=selectBatch(copy,{cards:pool},{now,onlyReview:true,random:()=>.3})
  assert.equal(selected.length,4)
  assert.equal(selected.includes(pool[4]),reviewOrder==='miss')
  assert.deepEqual(copy.wordReview,sample.wordReview)
}

// The same directly observed state permits different requests, never inferred credit.
const sibling=cards.find(c=>c.es==='la vecina')
const neighbor={app:blank(),history:{'el vecino':[{result:'recalled'}],'la vecina':[{result:'seen'}]}}
recordWord(neighbor.app,sibling,'seen',now)
const snapshot=reload(neighbor)
assert.equal(request(neighbor,sibling,variants.direct).type,'recall')
assert.equal(request(neighbor,sibling,variants.related).type,'full')
assert.equal(request(neighbor,sibling,variants.related,true).type,'recall')
assert.deepEqual(neighbor,snapshot)
const taxi=replay('beginner',variants.direct).trace.filter(e=>e.target==='el taxi')
for(const frame of [0,1]){
  const miss=taxi.find(t=>t.frame===frame && t.result==='miss')
  assert.ok(miss && taxi.some(t=>t.frame===frame && t.day>miss.day && t.result==='recalled'))
}
console.log('Matched queue, scoped relationship and both taxi contexts passed')

// With one review left, never steal it. Exclude selected cards and stale misses.
const {reserveMiss}=await import('./replay.mjs')
const split={app:sample,history:{[pool[4].es]:[{day:0,result:'miss'}]}}
const selected=pool.slice(0,4)
assert.equal(reserveMiss(split,[pool[0],cards[5]],now,[]),undefined)
assert.equal(reserveMiss(split,selected,now,[pool[4]]),undefined)
assert.equal(reserveMiss(split,selected,now+3*86400000,[]),undefined)
assert.equal(reserveMiss(split,selected,now,[]),pool[4])
assert.equal(new Set(selected).size,4)
assert.equal(reserveMiss(split,selected,now,[]),undefined)
console.log('One recent miss respects capacity, scope and cutoff')
