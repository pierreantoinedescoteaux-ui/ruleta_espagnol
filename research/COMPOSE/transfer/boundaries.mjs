import assert from 'node:assert/strict'
import {build,features,part,norm} from './parts.mjs'
import {interpret} from './lab.mjs'
import {select,factsFor,offers} from './catalog.mjs'
import {load} from './batch.mjs'
import {course,concept} from './course.mjs'
import {start,current,enter,restore,submit,advance} from './session.mjs'
import {withParadigm} from './bind.mjs'
import {exchange} from './dialogue.mjs'
import {routine} from './open.mjs'
const cards=load(63)
const c=course(cards),get=es=>concept(cards,es)
const t=(item,opts={})=>build({item,role:'carry',context:'class',parts:['description','plan'],colors:['blanco'],...opts})
for(const [es,fr] of [['el haba','la fève'],['el arpa','la harpe'],['el hacha','la hache']]){
  const task=t({es,fr})
  assert.match(task.es,/blanca\.$/)
  assert.equal(interpret(task,task.es.replace('blanca','blanco')).evidence.color,'miss')
}
assert.equal(interpret(t({es:'el vaso de leche',fr:'le verre de lait'}),'Voy a llevar el vaso de leche blanca.').evidence.color,'probe')
const unknown=t({es:'las bolsas',fr:'les sacs'})
assert.ok(unknown.skip)
assert.equal(interpret(unknown,'No sé').message,'unknown')
const fruit=withParadigm({es:'las uvas',fr:'les raisins'},cards)
assert.equal(fruit.gender.fr,'m')
assert.match(t(fruit,{colors:['verde']}).fr,/raisins verts/)
assert.ok(t({es:'las peras',fr:'les poires'},{colors:['rojo']}).es)
assert.equal(routine({es:'sentarse',fr:'s’asseoir'},'nous').fr,'Nous allons nous asseoir.')
assert.equal(build({item:{es:'pasear',fr:'se promener'},role:'activity',parts:['desire'],person:'nous'}).fr,'Nous avons envie de nous promener.')
const p=t(get('el mapa'))
assert.equal(interpret(p,'No. '+p.es).message,'met')
assert.equal(interpret(p,'No '+p.es).message,'changed')
for(const answer of ['¿'+p.es+'?', '«'+p.es+'»', 'Casi '+p.es, p.es+' o quizá no.', '']){
  const r=interpret(p,answer)
  assert.equal(r.message,'unknown')
  assert.deepEqual(r.evidence,{})
}
for(const es of ['un par de','un poco de','la mitad de'])assert.ok(!features(get(es)))
const review=select(cards,{goal:'quantity',unit:'Nombres et quantités',known:cards.map(x=>x.key),facts:Object.fromEntries(cards.map(x=>[x.key,factsFor(x,'hybrid')])),limit:100})
assert.ok(review.some(x=>x.fr.includes('une minute.')))
assert.ok(review.some(x=>x.fr.includes('vingt et une minutes.')))
assert.ok(review.some(x=>x.es.includes('veintiún minutos.')))
for(const t of review){
  const result=interpret(t,t.es,['quantity'])
  assert.equal(result.evidence.quantity,'shown')
}
for(const k of [0,1,2]){
  const s=start()
  const short={...c,focus:{short:c.focus.pronoun.slice(0,k)}}
  enter(s,short,'short')
  for(let n=0;n<k;n++){
    const t=current(s,short)
    submit(s,short,s.turn,t.es)
    advance(s,short)
  }
  enter(s,short,'short')
  assert.equal(s.history.length,k)
  assert.equal(current(s,short),c.steps[0])
}
let s=start()
s.at=c.steps.findIndex(t=>t.mode==='mission')
const before=s.at
assert.equal(submit(s,c,s.turn,'Voy a hablar del tucán.'),undefined)
s.day=12
const neutral=submit(s,c,s.turn,'Prefiero no explicarlo.')
assert.equal(neutral.message,'unknown')
assert.deepEqual(neutral.evidence,{})
advance(s,c)
assert.ok(s.repair)
submit(s,c,s.turn,current(s,c).expected)
advance(s,c)
assert.equal(s.at,before)
const retried=submit(s,c,s.turn,'Voy a hablar del tucán.')
assert.ok(Object.values(retried.evidence).every(v=>v==='shown'))
assert.ok(!JSON.stringify(s).includes('Prefiero no explicarlo'))
assert.deepEqual(restore('{"v":1}'),start())
const c1=get('el abrigo')
const c2=get('el vestido')
const base={goal:'pronoun',context:'rain',known:[c1.key,c2.key],limit:10}
const ranked=select(cards,{...base,facts:{[c1.key]:{roles:{wear:true},rank:{rain:.95}},[c2.key]:{roles:{wear:true},rank:{rain:.02}}}})
assert.deepEqual(ranked.map(t=>t.keys[0]),[c1.key,c2.key])
assert.equal(interpret(ranked[1],ranked[1].es).message,'met')
assert.equal(interpret(ranked[0],ranked[1].es).message,'unknown')
console.log('Agreement, speech acts, scope, non-noun requirements, ranking, neutral retry, zero/one/two and rollback boundaries passed.')
// A sibling review found "de être". Test productive elision without
// erasing the distinction between h aspiré and h muet or de + article.
for(const [es,fr,link] of [
  ['ser rico','être riche','d’'],['escribir','écrire','d’'],['gritar','hurler','de '],
  ['vivir aquí','habiter ici','d’'],['abrir','ouvrir','d’'],['escuchar','écouter','d’']
]){
  const r=build({item:{es,fr},role:'activity',parts:['desire']})
  assert.equal(r.fr,'J’ai envie '+link+fr+'.')
  assert.equal(interpret(r,r.es).message,'met')
}
const coffee=build({item:{es:'el café',fr:'le café'},role:'drink',parts:['desire']})
assert.equal(coffee.es,'Tengo ganas del café.')
assert.equal(coffee.fr,'J’ai envie du café.')
assert.equal(interpret(coffee,'Quiero el café.').evidence.desire,'bypassed')
assert.equal(interpret(coffee,'Quiero del café.').message,'unknown')
