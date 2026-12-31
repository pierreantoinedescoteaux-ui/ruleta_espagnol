import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {indexSenses,exchange} from './dialogue.mjs'
import {load,lines} from './batch.mjs'
import {factsFor} from './catalog.mjs'
import {course} from './course.mjs'
import {current,start,submit,advance,restore,enter} from './session.mjs'
import {interpret} from './lab.mjs'
const cards=load(63)
const index=indexSenses(cards.map(c=>({...c,roles:factsFor(c,'hybrid').roles})))
const c=course(cards)
const cases=[
 ['information','Voy a hablar del tucán.','el tucán'],
 ['information','Pues, voy a escribir sobre el mapa.','el mapa'],
 ['information','Voy a buscar información sobre el paisaje.','el paisaje'],
 ['information','Voy a hablar de la televisión.','la televisión'],
 ['information','Voy a preguntar sobre el cable.','el cable'],
 ['desire','Tengo ganas de convertir un archivo.','convertir un archivo'],
 ['desire','Quiero mandar un mensaje mañana.','mandar un mensaje'],
 ['outfit','Voy a ponerme el vestido.','el vestido'],
 ['food','Voy a comer la zanahoria.','la zanahoria'],
 ['information','No voy a escribir sobre el mapa.'],
 ['information','Voy a hablar del mapa y de la lluvia.'],
 ['information','Me voy a poner el vestido.'],
 ['food','Voy a comer la tarjeta.'],
 ['outfit','Voy a ponerme el vendedor.']
]
const test=(goal,answer)=>exchange(index,{goal,context:'rain'},answer)
for(const [goal,answer,ref] of cases){
  const result=test(goal,answer)
  assert.equal(result.referent,ref,answer)
  if(!ref)assert.deepEqual(result.evidence,{})
  else assert.ok(result.follow)
}
assert.equal(test(...cases[6]).evidence.desire,'bypassed')
// Consume actual exported records. Do not let a shown or bypassed
// observation become a target success, even after replay.
const events=lines(new URL('../evidence/exchange.jsonl',import.meta.url))
const tasks=new Map(),ledger=new Map()
for(const event of [...events,...events]){
  if(event.kind==='task')tasks.set(event.id,event)
  else if(!ledger.has(event.id)){
    const task=tasks.get(event.task)
    assert.ok(task)
    const independent=Object.keys(event.evidence).filter(k=>event.evidence[k]==='independent')
    assert.ok(independent.every(k=>task.skills.includes(k)))
    if(event.help.includes('full'))assert.equal(independent.length,0)
    ledger.set(event.id,{independent,follow:event.next})
  }
}
assert.equal(ledger.size,events.length/2)
const quick=[]
for(const profile of ['beginner','returning','repair','review']){
  let s=start()
  if(profile==='review')enter(s,c,'comer|pret|3')
  if(profile==='returning')s.at=c.steps.findIndex(t=>t.mode==='reply')
  let repairs=0,intros=0
  const free=[]
  for(let i=0;i<60&&current(s,c);i++){
    const t=current(s,c)
    if(t.mode==='teach'){intros++;advance(s,c);continue}
    if(t.day)s.day=t.day
    if(s.repair)repairs++
    const answer=t.mode==='free'?t.pool.at(-1).es:t.mode==='mission'?(t.goal==='information'?'Voy a hablar del tucán.':'Tengo ganas de estudiar derecho.'):t.expected||t.es
    if(profile==='beginner'&&s.at===2)s.help=['full']
    const e=submit(s,c,s.turn,profile==='repair'&&!repairs?answer.replace('me gustan más','me gusta más'):answer)
    assert.equal(submit(s,c,s.turn,answer),undefined)
    if(t.mode==='free'||t.mode==='mission'){
      assert.equal(e.evidence[t.target],'independent')
      assert.notEqual(answer,t.es)
      free.push([e.day,e.target,e.keys])
    }
    advance(s,c)
    s=restore(JSON.stringify(s))
  }
  assert.ok(!current(s,c)&&intros>0&&free.length===6)
  if(profile==='repair')assert.equal(repairs,1)
  quick.push({profile,repairs,intros,free,observations:s.history.length})
}
console.log(JSON.stringify({consumed:ledger.size,indexBytes:Buffer.byteLength(JSON.stringify(index)),cases,quick},null,2))
