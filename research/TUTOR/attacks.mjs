import assert from 'node:assert/strict'
import {course,observe,task} from './tasks.mjs'
import {interpret,indexAnswers,combine} from './conversation.mjs'
import {start,next,save,restore,revise,submit,focus,request} from './tutor.mjs'

const make=(key,es,fr,topic,example,translation)=>({key,es,fr,topics:[topic],example,translation})
const cards=[
  make('A','las cometas','les cerfs-volants','Vol','Vi las cometas desde el faro.','J’ai vu les cerfs-volants depuis le phare.'),
  make('B','el faro','le phare','Côte','Pintamos el faro de blanco.','Nous avons peint le phare en blanc.'),
  make('C','la lupa','la loupe','Enquête'),make('D','la radio','la radio','Diffusion'),
  make('E','alquilar','louer','Logement','Voy a alquilar una habitación.','Je vais louer une chambre.')
]
function replay(cards,pathTies=false){
  const bank=course(cards),index=indexAnswers(bank),s=start({pathTies})
  const play=(s,t,day)=>submit(s,t,observe(t,t.models[0]),'event'+s.log.length,day)
  for(const day of [1,2,4,11,18,32,48,78]){
    for(let i=0;i<120;i++){
      const q=next(bank,s,day)
      if(!q)break
      const switchObject=q.target==='A'&&q.open&&q.fact
      const answer=switchObject?bank.byKey.get('B').full.find(t=>t.context===q.context).models[0]:q.models[0]
      const [actual,o]=interpret(index,q,answer,switchObject?['full']:[])
      const event=submit(s,actual,o,'event'+s.log.length,day)
      if(!switchObject)continue
      assert.equal(event.target,'B')
      assert.deepEqual(event.credit,[])
      const manual=restore(save(s))
      focus(manual,['A'])
      assert.ok(!play(manual,next(bank,manual,day),day).credit.includes('A'))
      const automatic=restore(save(s))
      for(let j=0;j<20;j++){
        const t=next(bank,automatic,day)
        if(!t)break
        const e=play(automatic,t,day)
        if(t.target==='A'){
          assert.ok(!e.credit.includes('A'))
          assert.equal(automatic.memory.A.transfers,s.memory.A.transfers)
          return {day,turn:automatic.log.length,assisted:e.shown}
        }
      }
    }
  }
  throw Error('never exercised the disclosed alternate')
}
console.log(replay(cards,true))
const fresh=[
  make('A','los fósiles','les fossiles','Géologie','Encontré los fósiles en la cueva.','J’ai trouvé les fossiles dans la grotte.'),
  make('B','la cueva','la grotte','Randonnée','Vimos la cueva desde el río.','On a vu la grotte depuis la rivière.'),
  ...cards.slice(2)
]
console.log(replay(fresh))
for(const group of [cards,fresh]){
  const bank=course(group)
  const s=start()
  const a=request(bank,s,'A','new',1)
  submit(s,a,observe(a,a.models[0]),'teach',1)
  const b=request(bank,s,'B','due',1)
  assert.ok(!submit(s,b,observe(b,b.models[0]),'try',1).credit.length)
  assert.ok(!s.memory.B?.hits)
  focus(s,['A','B'])
  assert.equal(next(course(group.slice(1)),restore(save(s)),2).target,'B')
  assert.ok(next(course([]),s,2).skip)
  assert.equal(course([{key:'bad',es:'nada'}]).rejected.length,1)
  for(const day of [0,1]){
    const state=start()
    for(const k of ['number','plan','condition','comparison','gustar-past','A','B']){
      const q=request(bank,state,k,'due',day)
      submit(state,q,observe(q,q.models[0]),k,day)
    }
    for(const k of ['A','B']){
      const q=request(bank,state,k,'due',day)
      submit(state,q,observe(q,q.models[0]),k+'story',day)
    }
    const column=combine(bank,state,'A',day+7)
    assert.equal(column.context,'chronique')
    submit(state,column,{message:'unknown',evidence:{}},'other',day+7)
    assert.equal(next(bank,restore(save(state)),day+7).context,'chronique')
  }
}
const verbs=[
  make('one','traer','apporter','Bazar','Vamos a traer un plato cada uno.','On va apporter un plat chacun.'),
  make('two','alojar','héberger','Accueil','Voy a alojar a dos turistas.','Je vais héberger deux touristes.'),
  make('three','devolver','rendre','Livres','Voy a devolver el libro mañana.','Je vais rendre le livre demain.'),
  make('four','repartir','partager','Caisse','Vamos a repartir los gastos entre los dos.','On va partager les frais entre nous deux.'),
  make('five','visitar','visiter','Excursion','Quiero visitar el observatorio.','Je veux visiter l’observatoire.')
]
const trial=course(verbs)
assert.ok(['one','four'].every(k=>!trial.byKey.get(k).full.some(q=>q.fact)))
assert.ok(!trial.byKey.get('two').full.some(q=>q.cue.includes('de héberger')))
assert.ok(!trial.byKey.get('three').full.some(q=>q.context==='préférence'))
assert.ok(trial.byKey.get('five').full.some(q=>q.models[0].includes('ganas de visitar el observatorio')))
// Prevent a question about a preference from demonstrating a statement.
assert.equal(observe(trial.replies[0],'¿'+trial.replies[0].models[0]+'?').message,'unknown')
