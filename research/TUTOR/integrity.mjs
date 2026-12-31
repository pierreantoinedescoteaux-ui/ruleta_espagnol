import assert from 'node:assert/strict'
import {course,observe} from './tasks.mjs'
import {present} from './present.mjs'
import {start,submit,restore,revise,save} from './tutor.mjs'
const bank=course()
const reload=s=>restore(save(s))
function play(s,t,id,day){
  return submit(s,t,observe(t,t.models[0]),id,day)
}
for(const k of ['number','duration','desire']){
  const [a,b,...rest]=bank.byKey.get(k).full
  const c=rest.find(t=>t.context!==a.context&&t.context!==b.context)
  const s=start()
  play(s,a,'initial',1)
  const renamed={...a,context:'autre lieu',models:[a.models[0].toUpperCase()+'…']}
  assert.ok(play(s,renamed,'same',9).credit.includes(k))
  assert.equal(reload(s).memory[k].transfers,undefined)
  present(bank,s,b,19,['full'])
  present(bank,s,b,5,['full'])
  assert.equal(play(s,b,'stale',18),undefined)
  const copy=play(s,b,'copied',19)
  assert.ok(!copy.credit.length)
  const after=reload(revise(s,'copied'))
  assert.equal(play(after,b,'copied',19),undefined)
  play(after,b,'later',30)
  assert.equal(after.memory[k].transfers,undefined)
  play(after,c,'fresh',40)
  assert.equal(reload(after).memory[k].transfers,1)
  const corrected=revise(after,'fresh',{help:['full']})
  assert.equal(reload(corrected).memory[k].transfers,undefined)
}

// Blind review failures and fresh controls. Only an authored alternative,
// never the user's text, may supply a surface identity.
import {catalog} from './catalog.mjs'
import {indexAnswers,interpret} from './conversation.mjs'
import {request,next} from './tutor.mjs'
const all=course(catalog(63)), index=indexAnswers(all)
function answer(s,q,d,text,help=[]){
  present(all,s,q,d,help)
  const [actual,o]=interpret(index,q,text,help)
  return submit(s,actual,o,String(s.log.length+1),d)
}
for(const [k,es] of [['desire','tengo ganas de'],['duration','desde hace un mes']]){
  const s=start(), [a,b]=all.byKey.get(k).full
  const card=[...all.byKey.values()].find(r=>r.card?.es===es)
  answer(s,a,1,a.models[0])
  present(all,s,request(all,s,card.key,'new',8),8)
  const branch=reload(s)
  assert.deepEqual(answer(branch,b,8,b.models[0]).credit,[])
  assert.ok(!branch.memory[k].transfers)
}
let count=0
for(const row of all.byKey.values()){
  if(!row.full.some(t=>t.fact?.given==='Quiero '))continue
  const j=row.full.find(t=>t.format==='sentence'&&t.models[0].startsWith('Quiero '))
  if(!j)continue
  const s=start(), desire=all.byKey.get('desire').full[0]
  answer(s,desire,1,desire.models[0])
  answer(s,j,1,j.models[0])
  const t=request(all,s,row.key,'transfer',8)
  const alt=reload(s)
  answer(alt,t,8,j.models[0])
  answer(s,t,8,t.models[0])
  assert.equal(alt.memory[row.key].transfers,undefined)
  assert.equal(s.memory[row.key].transfers,1)
  count++
}
assert.ok(count>0)
const nouns=[...all.byKey.values()].map(r=>r.full.find(t=>t.fact?.noun&&t.context==='récit')).filter(Boolean)
const [a,z,f]=['el perro','el gato','la flor'].map(es=>nouns.find(t=>t.fact.noun===es))
const open={...a,open:true,cue:'Réponds avec tes mots.'}
for(const day of [1,8]){
  const paths=[]
  for(const timing of ['immediate','before','after']){
    let s=start()
    const q=all.byKey.get(a.target).full.find(t=>t.context==='rédaction')
    answer(s,q,1,q.models[0])
    const e=answer(s,open,1,z.models[0],timing==='immediate'?['full']:[])
    const fix=()=>revise(s,e.id,interpret(index,open,z.models[0],['full'])[1])
    if(timing==='before')s=fix()
    s=reload(s)
    answer(s,open,day,(day===1?f:a).models[0])
    if(timing==='after')s=fix()
    s=reload(s)
    assert.ok(!s.memory[a.target].transfers)
    if(day===1)assert.deepEqual(s.log.at(-1).credit,[])
    paths.push(s.log.map(e=>[e.credit,e.shown,e.supported]))
  }
  for(const path of paths)assert.deepEqual(path,paths[0])
}
for(const [k,good,bypass,bad] of [
  ['desire',['Tengo ganas de probar el café de aquí.','Tengo ganas de caminar.','Tengo ganas de comer algo.'],
   'Quiero un té.','No tengo ganas de un café.'],
  ['duration',['Espero desde hace media hora.','Estoy aquí desde hace una hora.','Espero desde hace dos días.'],
   'Llegué hace una hora.','Ayer llegaré.']
]){
  const [first,later]=all.byKey.get(k).full
  const s=start()
  answer(s,first,1,first.models[0])
  for(const phrase of good){
    const branch=reload(s)
    const t={...later,open:true}
    assert.ok(answer(branch,t,8,phrase).credit.includes(k))
    assert.equal(branch.memory[k].transfers,1)
    assert.equal(answer(reload(s),t,8,phrase,['full']).credit.length,0)
    assert.equal(answer(reload(s),later,8,phrase).credit.length,0)
  }
  assert.deepEqual(answer(reload(s),{...later,open:true},8,bypass).pending,[[k,'bypassed']])
  assert.equal(answer(reload(s),{...later,open:true},8,bad).credit.length,0)
}
for(const text of ['¿Me gusta el perro?', 'Me gusta el perro y la flor.', 'Me gusta... me gustan los perros.']){
  const e=answer(start(),open,1,text)
  assert.deepEqual([e.credit,e.penalty],[[],[]])
}
console.log({repeatedAlternatives:count,retroactiveRoutes:6})

// Same word form, different sense. Keep number independent and ask the
// actual lexical question before granting any evidence for the meaning.
for(const [es,fr,reply] of [
  ['la función','la représentation','Me gusta la función que cumple la música.'],
  ['el banco','le banc','Me gusta mucho el banco del centro.'],
  ['las cartas','les lettres','Me gustan las cartas de la baraja.']
]){
  const card={key:'meaning',es,fr,topics:['Arts']}
  const b=course([card]), s=start(), idx=indexAnswers(b)
  const q={...b.byKey.get(card.key).full[0],open:true}
  const [actual,o]=interpret(idx,q,reply)
  const e=submit(s,actual,o,'ambiguous',1)
  assert.deepEqual(e.credit,['number'])
  assert.deepEqual(e.penalty,[])
  const follow=next(b,reload(s),1)
  assert.equal(follow.target,card.key)
  assert.match(follow.cue,new RegExp(fr))
  assert.equal(s.memory[card.key].hits,0)
  assert.deepEqual(submit(s,follow,observe(follow,es),'specific',1).credit,[card.key])
}

for(const [es,example,translation] of [
  ['saludar','Me gusta saludar al portero cuando llego.','J’aime saluer le gardien quand j’arrive.'],
  ['cantar','Me gusta cantar mientras trabajo.','J’aime chanter pendant que je travaille.']
]){
  const card={key:'timing',es,fr:'activité',topics:['Routines'],example,translation}
  const r=course([card]).byKey.get(card.key)
  assert.ok(r.full.every(t=>!t.fact))
  assert.ok(r.full.some(t=>t.models.includes(example)))
}

{
  const s=start()
  const e=answer(s,open,1,'Los perros del vecino me gusta mucho.')
  assert.deepEqual(e.penalty,['number'])
  const q=next(all,s,1)
  assert.equal(q.target,'number')
  answer(s,q,1,q.models[0])
  const rejoin=next(all,reload(s),1)
  assert.equal(rejoin.opening,open.opening)
  assert.equal(rejoin.lane,'return')
}

for(const phrase of [
  'A mí me gustan el perro... perdón, los perros.',
  'Me gusta el perro. En realidad, me gustan el perro.',
  'Me gusta la flor… digo, las flores.'
]){
  const e=answer(start(),open,1,phrase)
  assert.deepEqual([e.credit,e.penalty],[[],[]])
}
{
  const cards=[['la vela','la bougie'],['el sello','le timbre'],['el sello','le cachet (marque)']]
    .map(([es,fr])=>({es,fr,key:fr,topics:['Collection']}))
  const b=course(cards), idx=indexAnswers(b), s=start()
  const row=b.byKey.get('le timbre')
  const q=row.full[0]
  const shift=b.byKey.get('la bougie').full[0]
  for(const t of [shift,q]){
    const [actual,o]=interpret(idx,{...t,open:true,cue:'Réponds avec tes mots.'},q.models[0])
    const e=submit(s,actual,o,t.target,1)
    assert.deepEqual(e.credit,['number'])
    assert.equal(s.memory[q.target].hits,0)
    assert.equal(next(b,reload(s),1).target,q.target)
  }
  const named=request(b,s,q.target,'transfer',10)
  assert.ok(named.cue.includes('timbre'))
  const [actual,o]=interpret(idx,named,named.models[0])
  assert.ok(submit(s,actual,o,'named',10).credit.includes(q.target))
}

for(const text of ['El perro, el gato, la flor me gustan.','Me gustan la flor, el perro, el gato.']){
  const e=answer(start(),open,1,text)
  assert.deepEqual([e.credit,e.penalty],[[],[]])
}
{
  const cards=['le ressort','le quai'].map(fr=>({es:'el muelle',fr,key:fr,topics:['Atelier']}))
  const b=course(cards), idx=indexAnswers(b)
  for(const c of cards){
    const s=start()
    const q=b.byKey.get('number').basic
    submit(s,q,observe(q,q.models[0]),'seed',1)
    const u=request(b,s,c.key,'transfer',9)
    const [actual,o]=interpret(idx,u,'Me gusta el muelle.')
    const e=submit(s,actual,o,'test',9)
    assert.deepEqual(e.credit,[c.key,'number'])
    assert.ok(!s.memory[cards.find(x=>x!==c).key])
  }
}

// Inflected heads and homonyms support an agreement decision, with no
// inference about the underlying sense, word form or entire utterance.
{
  const cards=[['el farol','le lampadaire'],['el farol','le bluff'],['la calle','la rue']]
    .map(([es,fr])=>({es,fr,key:fr,topics:['Ville']}))
  const bank=course(cards), idx=indexAnswers(bank)
  const t={...bank.byKey.get('la rue').full[0],open:true}
  for(const [text,credit,penalty] of [
    ['Me gustan los faroles del barrio.',['number'],[]],
    ['Me gusta el farol de mi abuelo.',['number'],[]],
    ['Me gusta los faroles del barrio.',[],['number']],
    ['Me gustan los faroles, la calle.',[],[]],
    ['Me gustan... perdón, me gusta la calle.',[],[]]
  ]){
    const s=start()
    const [actual,o]=interpret(idx,t,text)
    const e=submit(s,actual,o,'answer',8)
    assert.deepEqual([e.credit,e.penalty],[credit,penalty],text)
    if(credit.length||penalty.length)assert.equal(e.surface,undefined)
    assert.ok(!s.memory.number?.identifiedDay&&!s.memory.number?.transfers)
  }
}
