// Read-only synthetic comparison. Run this file in a temporary npm project.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {DefaultScheduler, Rating} from 'ts-fsrs'

const {grade}=await import(pathToFileURL(resolve(process.argv[2], 'js/store.js')))
const day=86400000, origin=Date.UTC(2026,0,1,12)
const scenarios={
  miss:[[0,0]],
  hesitant:[[0,1]],
  review:[[0,2]],
  easy:[[0,3]],
  correction:[[0,0],[10/1440,3]],
  delayed:[[0,3],[4,3]],
  lapse:[[0,3],[4,3],[18,0]],
  helped:[[0,0],[10/1440,3,true]],
  firstHint:[[0,3,true]],
  late:[[0,3],[42,3]],
}
const ratings=[Rating.Again,Rating.Hard,Rating.Good,Rating.Easy]
const label=ms=>ms===null?'unrated':ms<0?'overdue':ms<day/24?Math.round(ms/60000)+'m':(ms/day).toFixed(2)+'d'

function replay(scheduler,attempts){
  const state={items:{},total:0}
  let item, raw=scheduler.newCard({now:new Date(origin)}), guarded=raw
  const original=Date.now
  let time
  try{
    for(const [elapsed,g,assisted=false] of attempts){
      time=origin+Math.round(elapsed*day)
      Date.now=()=>time
      item=grade(state,'abrir|pres|1',g,{count:false,assisted})
      const review=(card,score)=>scheduler.review({card,grade:ratings[score],now:new Date(time)}).card
      raw=review(raw,g)
      // Keep supplied and same-day corrected answers out of long-term credit.
      // Keep an immediate practice queue in Ruleta for these events.
      if(assisted || (g>=2 && guarded.lastReviewAt &&
         guarded.lastReviewAt.toISOString().slice(0,10)===new Date(time).toISOString().slice(0,10))) continue
      // Treat the first independent "easy" as Good until replicated.
      guarded=review(guarded, g===3 && guarded.reps===0 ? 2 : g)
    }
  } finally { Date.now=original }
  return [item.d-time,raw.dueAt-time,guarded.reps?guarded.dueAt-time:null]
}
for (const version of ['FSRS-7','FSRS-6']){
  const scheduler=await DefaultScheduler({version,enableFuzz:false,
    maximumInterval:120,desiredRetention:0.9})
  const compare=attempts=>replay(scheduler,attempts)
  console.log(version)
  console.log('case | current verb grade | direct FSRS | guarded FSRS')
  for(const [key,attempts] of Object.entries(scenarios)){
    const delays=compare(attempts)
    assert.deepEqual(delays,compare(attempts))
    assert.ok(delays.every(d=>d===null || (Number.isFinite(d) && d<=120*day)))
    console.log(key, ...delays.map(label))
  }
  assert.equal(compare(scenarios.firstHint)[2],null)
  assert.ok(compare(scenarios.helped)[2]<0)
  assert.ok(compare(scenarios.correction)[2]<0)
}
