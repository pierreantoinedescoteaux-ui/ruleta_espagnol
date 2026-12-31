// Independent witness regressions. The evaluator only sees public actions,
// the saved state and the submitted event. Synthetic content only.
import assert from 'node:assert/strict'
import {session} from './continue.mjs'
import {catalog} from '../catalog.mjs'
import {course} from '../tasks.mjs'
import {extend} from '../extend.mjs'
import {restore} from '../tutor.mjs'

function operator(bank){
  let view=session(bank),i=0
  const state=()=>JSON.parse(view.snapshot())
  const current=()=>state().active
  function submit(text){
    const event=view.answer(text,'test'+(++i)).event
    view.show()
    return event
  }
  return {current,submit,act:(...args)=>view.act(...args),
    reload(){const before=view.show();view=session(bank,view.snapshot());assert.deepEqual(view.show(),before)},
    memory:()=>restore(state().state).memory}
}
for(const examples of [
  [['Spéléologie','el aljibe','la citerne'],['Écholocation','los murciélagos','les chauves-souris']],
  [['Cartographie lunaire','los cráteres','les cratères'],['Imprimerie','la imprenta','la presse à imprimer']]
]){
  const lines=examples.map(([topic,es,fr])=>JSON.stringify({kind:'card',topic,es,fr})).join('\n')
  const {bank,added}=extend([],lines)
  const {act,submit,reload,current}=operator(bank)
  act('focus',added.map(c=>c.key))
  for(const c of added)submit(c.es)
  submit('')
  act('advance',2)
  for(let i=0;i<10&&current()?.context!=='dibujo';i++)submit(current().models[0])
  const q=current()
  assert.equal(q.context,'dibujo')
  const e=submit('Creo que había otra cosa.')
  assert.equal(e.credit.length+e.penalty.length,0)
  act('focus',['abrir|pret|0','abrir|pret|1'])
  submit('abrí');reload();submit('abriste')
  assert.equal(current().opening,q.opening)
  assert.equal(current().cue,q.cue)
  assert.deepEqual(current().skills,q.skills)
  act('model');act('decline');reload()
  assert.deepEqual(submit(q.models.at(-1)).credit,[])
  console.log(q.cue,'·',q.models[1])
}
const bank=course(catalog(63))
const key=es=>[...bank.byKey.values()].find(r=>r.card?.es===es).key
for(const [es,skill,answer] of [['el abrigo','condition','hace'],['rojo','color','rojos']]){
  const {act,reload,submit}=operator(bank)
  act('goal',key(es));act('focus',[skill]);reload()
  const e=submit(answer)
  assert.deepEqual(e.credit,[])
  assert.deepEqual(e.shown,[skill])
}
const {act,current,submit,reload,memory}=operator(bank)
for(let round=0;round<2;round++){
  if(round)act('advance',1)
  act('goal','number')
  for(let i=0;i<24&&current()?.lane!=='mission';i++)submit(current().new?'':current().models[0])
  assert.equal(current().lane,'mission')
  submit(current().models[0])
}
act('advance',8)
act('goal',key('el abrigo'));act('goal',key('rojo'))
act('goal','number');reload()
const result=submit('Si hace frío mañana, voy a ponerme el abrigo rojo que compré ayer porque me gusta más que el negro.')
for(const skill of ['condition','color']){
  assert.ok(result.shown.includes(skill))
  assert.ok(!memory()[skill].transfers)
}
assert.deepEqual(result.credit.sort(),['comparison','number','past','plan','pronoun'])
console.log('Jour 10',result.shown,result.credit)

// Withhold a full construction span even if it was never a gap answer.
for(const [condition,noun,french] of [['Si hace frío mañana','el abrigo rojo','S’il fait froid demain, j’apporterai le manteau rouge à l’atelier.'],['Si llueve mañana','el vestido rojo','S’il pleut demain, j’apporterai la robe rouge à l’atelier.'],
  ['Si mañana tenemos clase','la carpeta roja','Si nous avons cours demain, j’apporterai la chemise rouge à l’atelier.']]){
  const example=condition+', llevaré '+noun+' al taller.'
  const card={kind:'card',topic:'Confection',es:'el taller',fr:'l’atelier',example,
    translation:french}
  const extra=extend([],JSON.stringify(card))
  const test=operator(extra.bank)
  test.act('goal',extra.added[0].key)
  test.act('focus',['condition','color'])
  for(const skill of ['condition','color']){
    const e=test.submit(test.current().models[0])
    assert.ok(e.shown.includes(skill), [condition,skill,e.credit].join(' '))
    assert(!e.credit.length)
  }
}

for(const [es,list] of [
  ['la raqueta','Me gustan la raqueta, la pelota, el casco…'],
  ['el caballo','Me gustan el caballo, la vaca, el perro…']
]){
  const user=operator(bank),k=key(es)
  user.act('goal',k)
  for(let i=0;i<12&&user.current().lane!=='mission';i++)
    user.submit(user.current().new?'':user.current().models[0])
  user.submit(user.current().models[0])
  user.act('advance',8)
  user.act('goal',k)
  for(let i=0;i<12&&!(user.current().open&&user.current().fact?.noun);i++){
    user.submit(user.current().new?'':user.current().models[0])
    if(user.current()?.lane==='return')user.act('pass')
    if(!user.current()?.open)user.act('goal',k)
  }
  const prompt=user.current()
  assert.ok(prompt.open&&prompt.fact?.noun&&prompt.skills.includes('number'))
  const e=user.submit(list)
  assert.equal(e.credit.length+e.penalty.length,0)
  assert.equal(user.current().lane,'return')
  user.act('pass');user.reload()
  assert.notEqual(user.current().lane,'return')
  user.act('goal','duration')
  assert.equal(user.current().target,'duration')
}

// First day, no backlog. Try a different exercise with the solution hidden.
// This is practice, never independent retrieval of the just-introduced item.
{
  const trial=operator(bank)
  trial.act('quiet')
  for(let i=0;i<6;i++){
    const intro=trial.current()
    assert(intro.new)
    trial.submit('')
    const check=trial.current()
    assert.equal(check.lane,'fade')
    assert.equal(check.target,intro.target)
    const e=trial.submit(check.models[0])
    assert(!e.credit.includes(check.target))
    assert(e.shown.includes(check.target))
  }
}
