import {selectBatch} from '../../../js/guided-pass.js'
import {recordWord,reviewDate} from '../../../js/review.js'
import {keyFor} from '../../../js/stars.js'
import {offer} from './tutor.mjs'
const epoch=Date.UTC(2026,0,1,12),ms=86400000
const clock=d=>epoch+d*ms

// Real app selection and word clock. Map other skills onto word records solely
// for a matched-order comparison. Keep the same presentation and response model.
export function appPlanner(b,split,seed){
  const app={settings:{spins:10,reviewOrder:split?'due':'miss'},saved:[],evidence:{},wordReview:{}}
  const pool=b.order.map(k=>{
    const t=b.tasks.get('unit/'+k)
    return {id:k,es:t.model,fr:t.cue}
  })
  const map=new Map(pool.map(c=>[c.id,c]))
  let batch=[],date=0
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2**32)
  function select(s,day){
    if(date!==day){batch=[];date=day}
    const now=clock(day),due=c=>reviewDate(app,c),known=c=>s.facts[keyFor(c)]
    if(!batch.length){
      const fresh=pool.filter(c=>!known(c))
      const used=pool.filter(c=>known(c)&&known(c).last<day)
      const options={now,random,lastScore:s.samples.length?s.samples.filter(Boolean).length*100/s.samples.length:100}
      // App quotas never draw more than six unseen cards. Preserve course
      // order by taking the next six as in the first experiment.
      const chosen=selectBatch(app,{cards:[...used,...fresh.slice(0,6)],pace:4},{...options,onlyReview:split})
      if(!split)batch=chosen
      else{
        const reviews=chosen.sort((a,b)=>due(a)-due(b))
        const n=Math.min(fresh.length,options.lastScore<60?1:options.lastScore>80?3:2)
        const set=reviews.slice(0,6-n)
        const recent=used.filter(c=>known(c).mark==='miss'&&day-known(c).last<=2&&due(c)<=now).sort((a,b)=>due(a)-due(b))
        if(set.length>=2&&recent.length&&!recent.some(c=>set.includes(c)))set[set.length-1]=recent[0]
        batch=[...set,...fresh.slice(0,6-set.length)]
      }
    }
    const c=batch.shift()
    if(!c)return {stop:'rest'}
    const k=keyFor(c),f=known(c)
    const prod=f?.hits&&(b.choices.get(k)||[]).find(t=>t.format==='production'&&!s.seen[t.model.toLowerCase().replace(/[.]/g,'')])
    return offer(s,b,prod||b.tasks.get('unit/'+k),day,'batch',k,f?'review':'introduce')
  }
  function update(s,e){
    const f=s.facts[e.target],c=map.get(e.target)
    f.mark=e.evidence[e.target]
    recordWord(app,c,({shown:e.new?'seen':'help',independent:'recalled',miss:'miss'})[f.mark],clock(e.day),
      b.tasks.get(e.task).format==='production')
    f.due=Math.max(e.day+1,Math.round((reviewDate(app,c)-epoch)/ms))
  }
  return {select,update}
}
const engine=process.env.FSRS_URL?await import(process.env.FSRS_URL):null
const scheduler=engine?await engine.DefaultScheduler({version:'FSRS-7',enableFuzz:false,maximumInterval:120,desiredRetention:.9}):null
export function intervals(){
  if(!scheduler)throw Error('Set FSRS_URL to the locked ts-fsrs ESM entry')
  const cards=new Map()
  return {update(s,e){
    const now=new Date(clock(e.day))
    for(const [k,m] of Object.entries(e.evidence)){
      if(!['independent','miss'].includes(m))continue
      const prev=cards.get(k)||scheduler.newCard({now})
      if(prev.lastReviewAt?.getTime()===now.getTime())continue
      const grade=m==='miss'?engine.Rating.Again:engine.Rating.Good
      const card=scheduler.review({card:prev,grade,now}).card
      cards.set(k,card)
      s.facts[k].due=Math.max(e.day+1,Math.ceil((card.dueAt-epoch)/ms))
    }
  }}
}
