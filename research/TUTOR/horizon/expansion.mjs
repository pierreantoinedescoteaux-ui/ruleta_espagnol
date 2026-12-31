// A data-only post-freeze challenge outside the 63 topics. The new
// construction is defined once. Two verbs already carry their complements.
import assert from 'node:assert/strict'
import {extend} from '../extend.mjs'
import {catalog} from '../catalog.mjs'
import {course} from '../tasks.mjs'
import {session,read,route} from './continue.mjs'
import {material} from './dependencies.mjs'
import {indexAnswers} from '../conversation.mjs'
import {prepare} from './board.mjs'
import {start,focus,submit,save,restore,revise,request} from '../tutor.mjs'
import {present} from '../present.mjs'

const input=[
  {kind:'card',topic:'Horlogerie',es:'ajustar',fr:'régler',example:'Voy a ajustar el péndulo.',translation:'Je vais régler le pendule.'},
  {kind:'card',topic:'Reliure',es:'encuadernar',fr:'relier',example:'Quiero encuadernar un libro.',translation:'Je veux relier un livre.'},
  {kind:'card',topic:'Distillation',es:'destilar',fr:'distiller'},
  {kind:'infinitive',id:'opportunity',tip:'Après tener la oportunidad, ajoute de devant l’infinitif.',
    gap:'J’ai l’occasion de voyager. Tengo la oportunidad ___ viajar.',answer:'de',
    es:'tengo la oportunidad de',fr:'j’ai l’occasion de',alternate:'puedo',
    uses:[['atelier','¿Qué te ofrece el taller de esta tarde?','',''],
      ['refus','¿Por qué no puedes acompañarme hoy?','No puedo ir porque ','Je ne peux pas venir parce que ']]}
]
const cards=catalog(63)
const extra=extend(cards,input.map(r=>JSON.stringify(r)).join('\n'))
const bank=material(extra.bank),board=prepare(bank),reader=indexAnswers(bank)
const [a,b,c]=extra.added.map(r=>r.key),key=extra.extras[0].key
const s=start(),k=bank.path[1],before=course(cards)
const play=(q,answer,day,state=s)=>{
  present(bank,state,q,day)
  const [actual,o]=read(reader,q,answer)
  return submit(state,actual,o,'e'+state.log.length,day)
}
const q=before.byKey.get(k).basic
play(q,q.models[0],1)
const old=save(s)
focus(s,[a,b],'atelier')
for(const day of [2,3]){
  const t=route(board,s,day)
  assert.equal(t.scope,'atelier')
  play(t,t.models[0],day)
}
const teach=request(bank,s,key,'new',4)
assert(teach.new)
assert.equal(play(teach,'',4).credit.length,0)
const first=bank.byKey.get(key).full.find(t=>t.object===a)
assert(first)
const bypass=play(first,'Puedo ajustar el péndulo.',5)
assert.equal(bypass.message,'met')
assert(!bypass.credit.includes(key))
assert.equal(route(board,s,5).target,key)
play(route(board,s,5),'de',5)
const rejoin=route(board,s,5)
assert.equal(rejoin.object,a)
const recovered=play(rejoin,'Tengo la oportunidad de ajustar el péndulo.',5)
assert(recovered.credit.includes(key))
const restored=restore(save(s))
const later=route(board,restored,15)
assert.equal(later.object,b)
const event=play(later,'No puedo ir porque tengo la oportunidad de encuadernar un libro.',15,restored)
assert(event.credit.includes(key)&&restored.memory[key].transfers===1)
assert(!revise(restored,event.id).memory[key].transfers)
assert.equal(restored.memory[k].hits,restore(old).memory[k].hits)
assert(!bank.byKey.get(key).full.some(t=>t.object===c))
assert(bank.byKey.get(c).basic)
const prior=session(before)
const pending=prior.show()
const imported=session(extra.bank,prior.snapshot())
assert.deepEqual(imported.show(),pending)
assert.deepEqual(session(before,imported.snapshot()).show(),pending)
console.log(JSON.stringify({supplied:input.length,old:cards.length,after:extra.bank.path.length,
  teach:teach.model,bypass:bypass.pending,first:first.cue,rejoin:rejoin.opening,
  later:later.opening,help:later.supplied,credit:event.credit,unsupported:bank.byKey.get(c).basic.cue}))
