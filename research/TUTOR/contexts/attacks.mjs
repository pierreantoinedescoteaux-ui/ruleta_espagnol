import assert from 'node:assert/strict'
import {candidates,compile} from './bank.mjs'
import {catalog} from '../catalog.mjs'
import {speaker} from './speaker.mjs'
import {deliver} from './deliver.mjs'
import {interpret,indexAnswers} from '../conversation.mjs'

// Three entries, three different topics, no special scheduling code.
function sample(es,fr,...pairs){
  const cards=[{es,fr},...pairs.map(([example,translation],i)=>
    ({es:'objeto '+i,fr:'objet '+i,example,translation}))]
  return cards.map((c,i)=>({...c,key:'test'+i,topics:['T'+i]}))
}
const probes=[
  sample('solo','seul',['Viajo sin compañía y solo llevo una maleta.','Je voyage seul et je n’ai qu’une valise.'],
    ['Voy al cine sin compañía y solo veo comedias.','Je vais seul au cinéma et je ne vois que des comédies.']),
  sample('solo','seul',['Cuando viajo sin compañía solo llevo una maleta.','Je n’emporte qu’une valise quand je voyage seul.'],
    ['Solo veo comedias cuando voy al cine sin compañía.','Je ne regarde que des comédies quand je vais seul au cinéma.']),
  sample('beige','beige',['El abrigo es beige.','Le manteau est beige.'],['El coche beige cuesta mucho.','La voiture beige coûte cher.']),
  sample('amarillo','jaune',['Sal del edificio amarillo.','Sors du bâtiment jaune.'],['Ponte el abrigo amarillo.','Mets le manteau jaune.']),
  sample('amarillo','jaune',['Hoy cómprate el jersey amarillo que cuesta diez euros.','Aujourd’hui achète le pull jaune qui coûte dix euros.'],
    ['Mañana ponte el abrigo amarillo que está en casa.','Demain mets le manteau jaune qui est à la maison.']),
  sample('rojo','rouge',['El coche de Ana es rojo.','La voiture d’Ana est rouge.'],['El automóvil de Luis es rojo.','L’automobile de Luis est rouge.'])
]
for(const cards of probes)assert.equal(candidates(cards).choices.size,0)
const unseen=[
  sample('morado','violet',['El sombrero morado cuesta cinco euros.','Le chapeau violet coûte cinq euros.'],
    ['Hay un banco morado en el jardín.','Il y a un banc violet dans le jardin.']),
  sample('barato','bon marché',['¿Dónde venden pan barato?','Où vend-on du pain bon marché ?'],
    ['El billete es barato.','Le billet est bon marché.'])
]
for(const cards of unseen){
  const ts=candidates(cards).choices.get('test0')
  assert.equal(ts.length,2)
  const say=speaker(cards)
  const later=ts[1]
  assert.equal(say(later.opening,'Information à transmettre · '+later.cueFromSource),later.models[0])
  assert.equal(compile(cards).excluded.test0,'needs review')
  assert.equal(candidates(cards.slice(0,-1)).choices.size,0)
}
const cards=catalog(63)
const {choices,bank}=compile(cards)
const changed=structuredClone(cards)
const find=es=>changed.find(c=>c.es===es)
const desire=find('me gustaría').key
const modal=choices.get(desire)[0].object
changed.find(c=>c.key===modal).fr='dénoncer une fraude'
const time=find('diez minutos').key
const train=choices.get(time)[0].object
const carrier=changed.find(c=>c.key===train)
carrier.example=carrier.translation=undefined
carrier.moreExamples=[]
const smaller=compile(changed)
assert(!smaller.choices.has(desire)&&!smaller.choices.has(time))
assert(smaller.choices.size>0)
assert(smaller.bank.byKey.get(time).basic)
const say=speaker(cards),index=indexAnswers(bank)
const failures=[]
let free=0
for(const [k,[first,t]] of choices){
  const guided=say(first.opening,first.cue)
  const [,response]=interpret(index,first,guided)
  assert.equal(response.evidence[k],'independent',first.cue)
  assert.equal(say(t.opening,t.cue),t.models[0])
  const q=deliver(bank,{...t,open:true})
  const answer=say(q.opening,q.cue)
  const [,o]=interpret(index,q,answer)
  if(o.evidence[k]!=='independent')failures.push(bank.byKey.get(k).card.es)
  const other=deliver(bank,{...t,open:true},{free:true})
  if(say(other.opening,other.cue))free++
}
assert.deepEqual(failures,[])
assert.equal(free,0)
console.log(JSON.stringify({negatives:probes.length,proposals:unseen.length,afterMutation:smaller.choices.size,
  visible:choices.size-failures.length,free,failures}))
