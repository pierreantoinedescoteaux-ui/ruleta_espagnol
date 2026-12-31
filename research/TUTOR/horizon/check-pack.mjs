import {material} from "./dependencies.mjs"
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {catalog} from '../catalog.mjs'
import {course,observe} from '../tasks.mjs'
import {start,submit,request,restore,save} from '../tutor.mjs'
import {present} from '../present.mjs'
import {compile,attach,sameAction} from './pack.mjs'
import {prepare} from './board.mjs'
import {route} from './continue.mjs'
const [stage,trace,path]=process.argv.slice(2)
const data=JSON.parse(readFileSync(trace))
const {interpret:read}=await import(path+'/research/COMPOSE/transfer/lab.mjs')
const cards=catalog(stage)
for(const source of ['reference','discovered','absent','misleading','unknown']){
  const bank=material(course(cards))
  const feed=source==='reference'?data.reference_propagation:data.discovered_propagation
  const rows=source==='absent'?feed.map(([r,t])=>[{...r,facts:{}},t]):
    source==='misleading'?feed.map(([r,t])=>[r,{...t,keys:['unrelated']} ]):feed
  const pack=compile(bank,rows,source==='unknown'?null:read)
  let aligned=0
  if(source==='discovered'||source==='reference'){
    for(const [,t] of rows){
      if(!t.es||t.meaning.action!=='activity')continue
      const alt=t.es.replace('voy a ','pienso ')
      const o=read(t,alt)
      if(!sameAction(t,o,alt))continue
      aligned++
      // Try the old confident observation with a different predicate.
      // The action may not be recovered from the auxiliary alone.
      assert(!sameAction(t,o,alt.replace(/pienso \S+/,alt.includes('pienso nadar ')?'pienso saltar':'pienso nadar')))
      assert(!sameAction(t,{...o,help:['lexeme']},alt))
      assert(!sameAction(t,{...o,locations:[]},alt))
    }
  }
  const n=pack.tasks.length
  assert.equal(attach(bank,pack),0)
  if(!['reference','discovered'].includes(source))assert.equal(n,0)
  const stats={stage,source,aligned,rows:rows.length,admitted:n,reject:pack.reject,conditional:attach(bank,pack,{syntheticCeiling:true}),
    keys:new Set(pack.tasks.map(t=>t.target)).size,bytes:Buffer.byteLength(JSON.stringify(pack)),hidden:0,neutral:0,
    exposureErrors:0,delayed:0,alternative:0,sample:[]}
  const board=prepare(bank)
  for(const q of pack.tasks){
    const s=start()
    function play(t,text,d,state=s,help=[]){
      present(bank,state,t,d,help)
      return submit(state,t,observe(t,text,help),'t'+state.log.length,d)
    }
    for(const k of q.skills){
      const b=bank.byKey.get(k).basic
      play(b,b.models[0],1)
    }
    if(!q.skills.every(k=>s.memory[k]?.hits))continue
    // Hide the answer after the original cue. Credit only first-hand evidence.
    const masked=play(q,q.models[0],4,restore(save(s)),['full'])
    stats.exposureErrors+=masked.credit.length+masked.penalty.length
    const open=play(q,'Tal vez más tarde.',4,restore(save(s)))
    if(!open.credit.length&&!open.penalty.length)stats.neutral++
    for(const v of q.variants){
      const alt=play(q,v.text,4,restore(save(s)))
      assert(!alt.credit.includes('plan'))
      if(alt.credit.includes(q.target))stats.alternative++
    }
    const result=play(q,q.models[0],4)
    if(result.credit.includes(q.target))stats.hidden++
    const later=request(bank,s,q.target,'transfer',14)
    if(later.context===q.context||later.format!=='reply'||later.models[0]===q.models[0])continue
    const e=play(later,later.models[0],14)
    if(e.credit.includes(q.target)&&s.memory[q.target].transfers){
      stats.delayed++
      if(stats.sample.length<2)stats.sample.push([q.opening,q.cue,q.models[0],later.opening,later.cue,later.models[0]])
    }
  }
  assert.equal(stats.exposureErrors,0)
  // The same attached tasks also compete against all other work during ordinary Continue.
  if(n){
    let s=start(),count=0
    const distinct=new Set()
    for(let day=1;day<=180;day++){
      for(let i=0;i<12;i++){
        const t=route(board,s,day)
        if(!t)break
        const text=t.connection&&t.variants?.length&&day%3===0?t.variants[0].text:t.models[0]
        present(bank,s,t,day)
        const e=submit(s,t,observe(t,text),'day'+s.log.length,day)
        if(t.connection&&e.credit.includes(t.target)){count++;distinct.add(t.target)}
      }
      if(day%30===0)s=restore(save(s))
    }
    stats.monthlyRun={served:count,keys:distinct.size,new:s.log.filter(e=>e.new).length}
  }
  console.log(JSON.stringify(stats))
}
