import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {load,jsonl,flat} from './batch.mjs'
import {course,concept,contrast,opportunities,focused} from './course.mjs'
import {build,condition,part,finish,reason,motives,norm} from './parts.mjs'
import {interpret,ongoing,full,tomorrow} from './lab.mjs'
import {loadTrial,lookup} from './judge.mjs'
import {start,submit,advance,enter,current,restore} from './session.mjs'
import {select,factsFor} from './catalog.mjs'
import {routine,freeReply} from './open.mjs'
import {compose} from '../bridge.mjs'

const own=f=>new URL('../'+f,import.meta.url)
const read=f=>JSON.parse(readFileSync(own(f)))
const cards=load(63), c=course(cards), trials=loadTrial(cards)
const get=es=>concept(cards,es)
function play(scope,limit){
  const session=start()
  enter(session,c,scope)
  const rounds=[]
  while(session.focus){
    const t=current(session,c)
    if(!t){advance(session,c);break}
    const i=Math.floor(rounds.flat().length/limit)
    const obs=submit(session,c,session.turn,t.es)
    assert.equal(obs.evidence[scope],'independent')
    assert.equal(submit(session,c,session.turn,t.es),undefined)
    assert.equal(restore(JSON.stringify(session)).last,session.last)
    ;(rounds[i]??=[]).push({context:t.context,es:t.es})
    advance(session,c)
    assert.ok(rounds.length<10)
  }
  const seen=new Set(rounds[0]?.map(t=>t.context))
  const rows=rounds.flat()
  return {result:{new_context_second_round:rounds[1]?.some(t=>!seen.has(t.context))||false,
    pads_with_repeats:new Set(rows.map(t=>norm(t.es))).size<rows.length,
    returns_to_path:!session.focus&&current(session,c)===c.steps[0]},rounds}
}
function probe(prompt,input){
  if(prompt.includes('|'))return play(prompt,3)
  if(prompt.startsWith('Aimer au ')){
    const prompts=contrast(cards)
    const needed=prompts.map(t=>t.expected)
    return {result:{gusta_required:needed.includes('gusta'),gustan_required:needed.includes('gustan'),
      gusto_past_required:needed.includes('gustó'),gustaron_required:needed.includes('gustaron')},
      prompts:prompts.map(t=>[t.fr,t.gap,t.expected])}
  }
  const t=lookup(trials,prompt)
  const r=interpret(t,input)
  const bool=state=>state==='independent'?true:['miss','bypassed'].includes(state)?false:null
  const meaning={met:'yes',changed:'no'}[r.message]??null
  let result
  if(t.parts.includes('preference'))result={verb_agreement:bool(r.evidence.number),color_agreement:bool(r.evidence.color)}
  else if(t.parts.includes('duration'))result={meaning,target_desde_hace:bool(r.evidence.duration)}
  else if(t.parts.includes('description'))result={meaning,agreement:bool(r.evidence.color)}
  else if(r.message==='changed')result={meaning,award_requested_response:r.evidence.plan==='independent'}
  else result={meaning,target_ir_a:bool(r.evidence.plan)}
  return {prompt:t.fr,reply:input,result,observation:r}
}
const trace={},observations={}
for(const {task,input,id} of read('regressions.json')){
  const p=probe(task,input)
  trace[id]=p
  observations[id]=p.result
}
const emit=(name,value)=>writeFileSync(own(name),JSON.stringify(value,null,2)+'\n')
emit('observations.json',observations)
const spans=readFileSync(own('transfer/spans.jsonl'),'utf8').trim().split('\n').map(s=>JSON.parse(s))
for(const q of spans){
  const task=ongoing(q)
  for(const filler of ['Bueno, ','Pues, ','Claro, ']){
    const obs=interpret(task,filler+task.es)
    assert.equal(obs.evidence.duration,'independent')
  }
}
assert.equal(new Set(spans.map(s=>s.es)).size,30)
assert.equal(play('comprar|pret|3',3).result.new_context_second_round,true)
const wardrobe=opportunities(cards,new Set(cards.map(c=>c.key)))
assert.equal(wardrobe.length,30)
assert.equal(new Set(wardrobe.map(t=>t.fr)).size,30)
assert.equal(opportunities(cards,new Set()).length,0)
for(const t of wardrobe){
  assert.equal(interpret(t,t.es).evidence.pronoun,'independent')
  const alt=build({...t.spec,climb:true})
  assert.equal(interpret(t,alt.es).evidence.pronoun,'independent')
}
const base={role:'wear',parts:full,colors:['rojo','negro'],context:'rain',target:'pronoun'}
const change=(es,d={})=>build({...base,item:get(es),keys:[get(es).key],...d})
const target=change('las botas')
const variants=[
  ['el zapato','el zapato rojo','la noire','elle me plaît'],
  ['los zapatos','los zapatos rojos','les noires','elles me plaisent'],
  ['el vestido','el vestido rojo','la noire','elle me plaît'],
  ['la camisa','la camisa roja','la noire','elle me plaît']
]
for(const [es,np,ellipsis,pro] of variants){
  const t=change(es)
  assert.ok(t.es.includes(np)&&t.es.includes('que compré ayer')&&t.fr.includes(ellipsis)&&t.fr.includes(pro),t.fr)
}
const newActor=change('las botas',{person:'nous'})
assert.ok(newActor.es.includes('vamos a ponernos las botas rojas que compramos ayer porque nos gustan')&&
 newActor.fr.includes('nous allons mettre les bottes rouges que nous avons achetées hier parce qu’elles nous plaisent'))
const umbrella=change('el paraguas',{role:'carry'})
assert.ok(umbrella.es.includes('voy a llevar')&&!umbrella.skills.includes('pronoun'))
const moved=change('las botas',{context:'cold',tail:true})
assert.ok(moved.es.endsWith('si mañana hace frío.')&&moved.fr.endsWith('si demain il fait froid.'))
assert.equal(interpret(target,target.es,['color']).evidence.number,'independent')
assert.equal(interpret(target,target.es,['color']).evidence.color,'shown')
assert.equal(interpret(target,target.es.replace('compré','compraste')).message,'unknown')
assert.equal(interpret(target,target.es.replace('porque','porque no')).message,'unknown')
assert.equal(interpret(target,target.es.replace('gustan','gusta')).evidence.color,'independent')
assert.equal(interpret(target,target.es.replace('rojas','rojos')).evidence.number,'independent')
const unit='Vêtements et boutiques',known=cards.filter(c=>c.topics.includes(unit)).map(c=>c.key)
const request={unit,known,goal:'pronoun',newKeys:[get('el vestido').key],context:'rain'}
const [picked]=select(cards,request)
assert.equal(picked.spec.item.es,'el vestido')
assert.equal(select(cards,{...request,facts:{}}).length,0)
const card=get('el paraguas')
const fact={role:'wear',item:'opaque',lexeme:card,colors:[],parts:['condition','plan','reason'],context:'rain'}
const closed=Object.fromEntries([true,false,null].map(v=>[String(v),compose({...fact,facts:{opaque:{roles:{wear:v}}}})]))
assert.match(closed.true.es,/ponerme el paraguas/)
assert.ok(closed.false.skip&&closed.null.skip)
const examples=[
  ...[['description'],['description','preference'],['description','comparison'],['plan'],['past'],['plan','past'],
    ['condition','plan'],['description','plan','condition'],['plan','reason'],full].map(parts=>change('las botas',{parts})),
  ...[condition('rain'),reason(motives.help)].map(node=>finish({context:'answer'},[node],{answer:node.es})),
  ...['el cuaderno','la manzana','el mapa'].map((es,i)=>change(es,{parts:['plan','purpose'],role:['buy','eat','carry'][i],
     context:['class','market','hike'][i],purpose:{es:['tomar notas','recuperar fuerzas','encontrar el camino'][i],
       fr:['prendre des notes','reprendre des forces','trouver le chemin'][i]}})),
  ...[...variants.map(([es])=>change(es)),umbrella,newActor,moved],
  ...['levantarse','cepillarse los dientes'].map(es=>routine(get(es),'nous',tomorrow))
]
for(const t of examples){
  assert.ok(t.es&&t.fr&&t.spans.every(s=>s.start>=0),JSON.stringify(t))
  assert.equal(interpret(t,t.es).message,'met')
}
emit('evidence/regression-trace.json',{trace,second:play('comprar|pret|3',3),closed:Object.fromEntries(Object.entries(closed).map(([k,t])=>[k,t.es||t.skip]))})
jsonl(own('evidence/examples.jsonl'),examples.map(flat))
// Per-event evidence only. A second consumer can join the generated task IDs.
const data=[]
for(const [i,t] of [...wardrobe,...trials].entries()){
  const id='request-'+(i+1)
  data.push({...flat(t),v:2,kind:'task',id,cue:t.fr,mode:'production',skills:t.skills,supplied:[],spans:t.spans})
  const help=i===0?['full']:[]
  const answer=t.es.replace('me gustan más','me gusta más')
  data.push({v:2,kind:'observation',id:'event-'+(i+1),task:id,basis:'synthetic',help,...interpret(t,answer,help)})
}
jsonl(own('evidence/exchange.jsonl'),data)
console.log('Linked bilingual dependencies, independent fragments, closed inputs, 30 familiar pronoun tasks, 30 spans and focused practice passed.')
