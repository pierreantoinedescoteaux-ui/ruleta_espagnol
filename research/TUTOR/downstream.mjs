// Use only reviewed read-only COMPOSE snapshots. Read actual REUSE+COMPOSE
// output from CONNECT. No expectation or task-id lookups.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {start,save,restore,request,submit,next} from './tutor.mjs'
import {course,observe as check} from './tasks.mjs'
import {catalog} from './catalog.mjs'
import {consume,receive} from './handoff.mjs'
const [trace,root]=process.argv.slice(2)
const data=JSON.parse(readFileSync(trace))
const {observe}=await import(root+'/research/COMPOSE/transfer/read.mjs')
const bank=course(catalog(63))
const send=x=>console.log(JSON.stringify(x))
for(const basis of ['reference','discovered']){
  const pairs=data[basis+'_propagation']
  const stats={basis,available:pairs.length,tasks:0,credited:0,copiedCredit:0,neutralCredit:0,
    lexical:0,contrasts:0,unknown:0,invalid:0}
  for(const [req,t] of pairs){
    if(!t.es)continue
    stats.tasks++
    function replay(text,help=[]){
      const o=observe(t,text,help)
      return consume(bank,start(),t,{...o,help},'check',1,text)
    }
    const full=replay(t.es)
    if(full.skip){stats.invalid++;continue}
    if(full.credit.length)stats.credited++
    if(full.credit.includes(req.item))stats.lexical++
    if(replay(t.es,['full']).credit?.length)stats.copiedCredit++
    if(replay('No sé qué decir.').credit?.length)stats.neutralCredit++
    if(t.skills.includes('number')){
      const mismatch=t.es.replace(/\bgusta(n?)\b/,(word,n)=>n?'gusta':'gustan')
      const reply=replay(mismatch)
      if(reply.skill==='number'&&reply.penalty.includes('number'))stats.contrasts++
      else stats.unknown++
    }
  }
  send(stats)
  assert.equal(stats.copiedCredit+stats.neutralCredit,0)
  // Choose natural cross-topic partners from emitted tasks. Never select
  // them by a pre-specified answer. Perturb one dependency and ask the
  // real interpreter instead of injecting a diagnosis.
  const tasks=pairs.map(x=>x[1]).filter(t=>t.es&&t.skills.includes('number')&&
    t.skills.includes('pronoun')&&/\bgustan?\b/.test(t.es))
  const first=tasks.find(t=>t.meaning?.object&&t.context!=='rain')
  const later=pairs.map(x=>x[1]).find(t=>t.es&&t.context!==first?.context&&
    t.meaning.action!==first?.meaning.action&&t.skills.includes('number')&&
    t.meaning.object!==first?.meaning.object&&bank.byKey.has(t.keys[0])&&
    /\bgustan?\b/.test(t.es)&&/\bgustan\b/.test(t.es)!==/\bgustan\b/.test(first.es))
  if(!first||!later){send({basis,skip:'missing independent exchange'});continue}
  const s=start()
  const prior=bank.byKey.get(later.keys[0]).basic
  submit(s,prior,check(prior,prior.models[0]),'previous-unit',0)
  const bad=first.es.replace(/\bgusta(n?)\b/,(word,n)=>n?'gusta':'gustan')
  const diagnosis=consume(bank,s,first,observe(first,bad),'spoken-1',1,bad)
  send({basis,goal:first.fr,answer:bad,diagnosis})
  const repair=next(bank,s,1)
  if(repair?.target!=='number'||!diagnosis.penalty.includes('number'))continue
  submit(s,repair,check(repair,repair.models[0]),'repair',1)
  // COMPOSE owns re-realizing the bookmarked external exchange. Register
  // the exact task on the relevant target before asking the tutor to return.
  const q=receive(first,observe(first,first.es)).q
  const row=bank.byKey.get(q.target)
  if(!row)continue
  row.full.unshift(q)
  const rejoin=next(bank,restore(save(s)),1)
  assert.equal(rejoin.cue,q.cue)
  const answer='Pues, '+first.es
  const a=consume(bank,s,first,observe(first,answer),'spoken-2',1,answer)
  // The intended follow-up decision is number. Register the new activity
  // as an option and require the actual tutor to choose it without its model.
  const transfer={...later,target:'number'}
  const candidate=receive(transfer,{locations:[]}).q
  const offers=bank.byKey.get('number').full
  offers.unshift({...candidate,opening:'¿Qué necesitas para mañana? Ten en cuenta el tiempo y explica tu elección.'})
  const open=request(bank,restore(save(s)),'number','transfer',10)
  assert.ok(open.open&&!open.help.length&&!open.supplied.length)
  assert.equal(open.context,later.context)
  assert.ok(!open.cue.includes(later.fr))
  const b=consume(bank,s,transfer,observe(later,later.es),'spoken-3',10,later.es)
  assert.equal(s.memory.number.transfers,1)
  offers.shift()
  send({basis,return:rejoin.cue,answer,credit:a.credit,changed:later.context,
    opening:open.opening,cue:open.cue,reply:later.es,evidence:b.credit,transfer:s.memory.number?.transfers??0})
  row.full.shift()
}
