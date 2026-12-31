import {strict as assert} from 'node:assert'
import {course,readRows} from './bank.mjs'
import {start,submit,next,save,restore,observe,offer,abandon,revise} from './tutor.mjs'
const old=readRows(process.argv[2]),a=course(old)
const addition=(topic,items)=>items.map(([es,fr])=>({key:JSON.stringify([es,fr]),es,fr,topics:[topic]}))
// Independently supplied after the 63-topic freeze.
const nouns=[...addition('Rédaction',[
  ['el orden','l’ordre'],['la portada','la une'],['las comillas','les guillemets'],['la tipografía','la typographie'],
  ['los temas','les sujets'],['el reportaje','le reportage'],['el índice','l’index'],['la cubierta','la couverture']
]),...addition('Navigation',[
  ['la vela','la voile'],['el ancla','l’ancre'],['la tripulación','l’équipage'],['la brújula','la boussole'],
  ['el timón','le gouvernail'],['las olas','les vagues'],['la marea','la marée'],['la cubierta','le pont']
])]
const phrases=addition('Consignes',[
  ['corregir las pruebas','corriger les épreuves'],['diagramar','mettre en page'],
  ['en negrita','en gras'],['en portada','à la une'],['izar la vela','hisser la voile'],
  ['echar el ancla','jeter l’ancre'],['a estribor','à tribord'],['a babor','à bâbord']
])
const fresh=addition('Scène',[
  ['levantar el telón','lever le rideau'],['apagar las luces','éteindre les lumières'],
  ['en silencio','en silence'],['a la derecha del escenario','à droite de la scène']
])
const raw=[...nouns,...phrases,...fresh]
const frWords=process.argv[3]?new Set(readRows(process.argv[3]).map(x=>x.head)):null
// Compare a transparent six-judgment sense sidecar with an independent
// batch lookup. Neither is shipped as a custom policy for these units.
const supplied=new Set(['corregir las pruebas','diagramar','izar la vela','echar el ancla','levantar el telón','apagar las luces'])
const metadata=r=>frWords?{...r,frInfinitive:frWords.has(r.fr.split(' ')[0])}:
  supplied.has(r.es)?{...r,pos:'Verbe'}:r
const appended=raw.map(metadata)
const plain=course(raw)
const missing=raw.filter(({key})=>plain.choices.get(key).every(t=>t.format==='recall')).length
const b=course([...old,...appended])
const traps=addition('Distracteurs',[
  ['ayer por la mañana','hier matin'],['taller de escritura','atelier d’écriture'],['alquiler','loyer'],
  ['placer','plaisir'],['mujer','femme'],['pilar','pilier'],['en caso de','en cas de'],
  ['en lugar de','à la place de'],['a partir de','à partir de'],['a favor de','en faveur de']
])
const bare=course(traps.map(metadata))
for(const {key:k} of traps)assert.ok(bare.choices.get(k).every(t=>t.format==='recall'),k)
const done=start()
for(let i=0;i<a.order.length;i++){
  const p=next(done,a,1)
  submit(done,a,p.id,observe(a.tasks.get(p.task),a.tasks.get(p.task).model))
}
assert.equal(next(done,a,1).stop,'rest')
const z=restore(save(done)),admitted=[]
for(const r of appended){
  const p=next(z,b,1)
  assert.equal(p.target,r.key)
  admitted.push(p.target)
  const t=b.tasks.get(p.task)
  assert.deepEqual(submit(z,b,p.id,observe(t,t.model)).credit,[])
}
assert.equal(next(z,b,1).stop,'rest')
const agenda=i=>b.tasks.get(JSON.stringify(['agenda',nouns[i].key,nouns[i+1].key]))
const sail=agenda(8),subjects=agenda(4)
function answer(s,t,d,reply=t.model){
  const p=offer(s,b,t,d)
  return submit(s,b,p.id,observe(t,reply))
}
function prepared(keys){
  const s=start()
  for(const k of new Set(keys))answer(s,b.tasks.get('unit/'+k),1)
  return s
}
for(const abandonFirst of [true,false]){
  const s=prepared([...sail.skills,...subjects.skills])
  const p=offer(s,b,sail,8)
  if(abandonFirst)abandon(s)
  else submit(s,b,p.id,observe(sail,sail.model))
  const h=restore(save(s))
  const r=answer(h,subjects,8)
  if(sail.opening.includes('los temas'))assert.ok(!r.credit.includes(nouns[4].key))
}
const prior=prepared([...sail.skills,...agenda(0).skills])
offer(prior,b,sail,8)
abandon(prior)
const echo=answer(restore(save(prior)),agenda(0),8)
if(sail.opening.includes('orden'))assert.ok(!echo.credit.includes(nouns[0].key))
const article=prepared(sail.skills)
const uncertain=answer(article,sail,8,sail.model.replace('el ancla','la ancla'))
assert.deepEqual(uncertain.penalty,[])
assert.deepEqual(uncertain.probes,[nouns[9].key])
assert.equal(next(article,b,8).target,nouns[9].key)
const stale=prepared(sail.skills)
answer(stale,sail,8,'no sé')
const saved=save(stale)
assert.equal(revise(stale,b,stale.seq,{task:subjects.id,...observe(subjects,subjects.model)}),false)
assert.equal(save(stale),saved)
const repaired=prepared(sail.skills)
const p=offer(repaired,b,sail,8)
const miss=submit(repaired,b,p.id,{message:'unknown',evidence:{
  [nouns[8].key]:'independent',[nouns[9].key]:'miss',plan:'independent'}})
assert.ok(miss.credit.includes(nouns[8].key))
assert.equal(next(repaired,b,8).target,nouns[9].key)
const q=repaired.pending
answer(repaired,b.tasks.get(q.task),8)
assert.equal(next(restore(save(repaired)),b,8).task,sail.id)
const alt=answer(prepared(sail.skills),sail,8,'Primero voy a hablar de la vela y después del ancla.')
assert.equal(alt.credit.length,3)
const rain=b.tasks.get('rain')
const variant=answer(start(),rain,1,rain.model.replace('voy a ponerme','me voy a poner').replace('gustan','gusta'))
assert.deepEqual(variant.penalty,['number'])
assert.equal(variant.credit.length,8)
const opportunities=[]
for(const row of appended){
  const t=b.choices.get(row.key).find(t=>t.format==='reply')
  assert.ok(t,row.es)
  const s=prepared(t.skills)
  const r=answer(s,t,8)
  assert.ok(r.travel.includes(row.key))
  opportunities.push([row.es,t.opening,t.cue,t.model])
}
console.log(JSON.stringify({before:a.order.length,missing,source:frWords?'Lexique':'reviewed',admitted:admitted.length,alt,uncertain,miss,variant,opportunities}))
