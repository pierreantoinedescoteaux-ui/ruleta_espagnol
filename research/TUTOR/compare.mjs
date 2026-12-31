// Matched scheduling adapters. The app and split use actual word services
// on the common fixed frontier. Nonlexical decisions get synthetic card IDs.
import {selectBatch} from '../../js/guided-pass.js'
import {recordWord,reviewDate} from '../../js/review.js'
import {reviewFormat} from '../../js/adaptive-review.js'
import {request} from './tutor.mjs'
const epoch=Date.UTC(2026,0,1,12),ms=86400000
export function appQueue(bank,policy,seed){
  const app={settings:{spins:10,reviewOrder:policy==='split'?'due':'miss'},saved:[],wordReview:{},evidence:{}}
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32)
  const cards=bank.path.map(id=>({id,...bank.byKey.get(id).card}))
  const lookup=new Map(bank.path.map((k,i)=>[k,cards[i]]))
  let queue=[],cursor=0,date=-1
  const now=d=>epoch+d*ms
  function pick(s,day){
    if(date!==day){queue=[];date=day}
    if(!queue.length){
      while(cursor<cards.length&&s.memory[bank.path[cursor]])cursor++
      const scope=cards.slice(0,cursor+6)
      const score=s.scores.length?100*s.scores.reduce((a,b)=>a+b)/s.scores.length:100
      queue=selectBatch(app,{cards:scope,pace:4},{now:now(day),random,lastScore:score,
        recent:scope.filter(c=>s.memory[c.id]?.lastDay===day)})
      // Preserve the course's order inside the fresh positions.
      let p=cursor
      queue=queue.map(c=>s.memory[c.id]?c:cards[p++]).filter(Boolean)
      const due=c=>reviewDate(app,c)
      const old=queue.filter(c=>due(c)!=null)
      if(policy==='split'&&old.length>=2){
        const pending=scope.filter(c=>{
          const m=s.memory[c.id]
          return m?.issue==='miss'&&m.lastDay<day&&day-m.lastDay<=2&&due(c)<=now(day)
        }).sort((a,b)=>due(a)-due(b))
        if(pending.length&&!pending.some(c=>old.includes(c))){
          const latest=old.sort((a,b)=>due(b)-due(a))[0]
          queue[queue.indexOf(latest)]=pending[0]
        }
      }
    }
    const c=queue.shift()
    if(!c)return
    const type=reviewFormat(app,c,true)
    const q=request(bank,s,c.id,s.memory[c.id]?'due':'new',day)
    if(!q.new&&type==='words')return {...q,supplied:[c.id],format:'recognition'}
    if(!q.new&&type==='recall')return {...q,...bank.byKey.get(c.id).basic}
    return q
  }
  function record(e){
    const k=e.target
    recordWord(app,lookup.get(k),e.credit.includes(k)?'recalled':e.penalty.includes(k)?'miss':'seen',now(e.day),e.production)
    return Math.ceil((reviewDate(app,lookup.get(k))-epoch)/ms)
  }
  return {pick,record}
}

export async function fsrsClock(folder){
  const {DefaultScheduler,Rating}=await import(folder+'/node_modules/ts-fsrs/dist/index.mjs')
  const scheduler=await DefaultScheduler({version:'FSRS-7',enableFuzz:false,maximumInterval:120,desiredRetention:.9})
  return ()=>{
    const cards=new Map()
    return (e,s)=>{
      const now=new Date(epoch+e.day*ms)
      for(const k of [...e.credit,...e.penalty]){
        const card=cards.get(k)??scheduler.newCard({now})
        if(card.lastReviewAt?.getTime()===now.getTime())continue
        const updated=scheduler.review({card,now,grade:e.credit.includes(k)?Rating.Good:Rating.Again}).card
        cards.set(k,updated)
        s.memory[k].due=e.day+Math.max(1,Math.round((updated.dueAt-now)/ms))
      }
    }
  }
}
