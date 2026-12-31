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
      let automatic=restore(save(s))
      const previous=automatic.memory.A.hits
      for(let j=0;j<20;j++){
        const t=next(bank,automatic,day)
        if(!t)break
        if(t.target==='A')assert.ok(!t.open)
        play(automatic,t,day)
        automatic=restore(save(automatic))
      }
      assert.equal(automatic.memory.A.hits,previous)
      assert.equal(automatic.memory.A.transfers,s.memory.A.transfers)
      return {day,turn:automatic.log.length,masked:event.shown}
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

// A model can supply a different course target entirely. Simulate looking,
// leaving before submission, restoring, then trying it in explicit review.
import {present} from './present.mjs'
import {catalog} from './catalog.mjs'
const session=course(catalog(5))
for(const [q,k] of [[session.replies[0],'["las botas","les bottes"]'],
  [session.replies[0],'comprar|pret|0'],[session.replies[1],'["el abrigo","le manteau"]'],
  [session.byKey.get('abrir|pret|1').basic,'abrir|pret|1']]){
  const state=start()
  present(session,state,q,10,['full'])
  assert.equal(state.log.length,0)
  const after=restore(save(state))
  for(const d of [10,11]){
    focus(after,[k])
    const item=next(session,after,d)
    assert.equal(item.target,k)
    const e=submit(after,item,observe(item,item.models[0]),'trial'+d,d)
    assert.equal(e.credit.includes(k),d===11)
  }
}

const [boots]=session.replies
const grammatical=start()
present(session,grammatical,next(session,grammatical,1),1)
present(session,grammatical,boots,1)
assert.deepEqual(submit(grammatical,boots,observe(boots,boots.models[0]),'attempt',1).shown,['number'])
for(const k of ['desire','duration']){
  const state=start()
  const [first,other]=session.byKey.get(k).full
  submit(state,first,observe(first,first.models[0]),'first',1)
  present(session,state,first,8,['full'])
  for(const day of [9,15]){
    const branch=restore(save(state))
    const attempt=submit(branch,other,observe(other,other.models[0]),'reply',day)
    assert.ok(attempt.credit.includes(k))
    assert.equal(restore(save(branch)).memory[k].transfers,day===9?undefined:1)
  }
}
const shoes='["los tenis de correr","les chaussures de course"]'
const cap='["la gorra","la casquette"]'
const group=start()
const article=k=>session.byKey.get(k).full.find(t=>t.context==='rédaction')
const question={...article(shoes),open:true}
present(session,group,question,3,['full'])
const [choice,reading]=interpret(indexAnswers(session),question,article(cap).models[0],['full'])
const response=submit(group,choice,reading,'different',3)
assert.deepEqual(response.credit,[])
assert.deepEqual(response.supported,[cap])
assert.deepEqual(response.shown,['plan'])
assert.equal(group.exposure[shoes],3)
assert.equal(group.memory[cap].issue,undefined)
assert.equal(next(session,group,3).target,'plan')

// A successful alternative should not leave Continue in an open-question loop.
for(const [bank,x,y] of [[session,shoes,cap],[course(fresh),'A','B']]){
  let state=start(),invitations=0
  const index=indexAnswers(bank)
  const apply=(t,text,d)=>{
    present(bank,state,t,d)
    const [actual,o]=interpret(index,t,text)
    submit(state,actual,o,'redirect'+state.log.length,d)
    state=restore(save(state))
  }
  for(const t of [bank.byKey.get(x).full[0],bank.byKey.get('plan').basic])apply(t,t.models[0],1)
  for(let i=0;i<18;i++){
    const t=next(bank,state,9)
    if(t.target===x)invitations++
    apply(t,t.open&&t.target===x?bank.byKey.get(y).full.find(q=>q.context===t.context).models[0]:t.models[0],9)
  }
  assert.equal(invitations,1)
  assert.equal(state.memory[x].hits,1)
  assert.equal(state.memory[y].hits,1)
  let t=next(bank,state,10)
  for(let j=0;j<6&&t.target!==x;j++){
    apply(t,t.models[0],10)
    t=next(bank,state,10)
  }
  assert.equal(t.target,x)
  assert.ok(!t.open)
}

const hidden=start()
present(session,hidden,question,3,['full'])
hidden.options.help='off'
const [alternate,raw]=interpret(indexAnswers(session),question,article(cap).models[0])
const masked=submit(restore(save(hidden)),alternate,raw,'hidden',3)
assert.deepEqual(masked.credit,[])
assert.deepEqual(masked.supported,[cap])

// Different articles can still reveal the answer. Preserve a usable
// contextual exercise without generating a false production opportunity.
for(const c of [
  make('M','el animal','un animal','Faune','Este animal tiene dos colores.','Cet animal a deux couleurs.'),
  make('N','el robot','le robot','Technique','Necesito el robot azul.','Il me faut le robot bleu.')
]){
  const bank=course([c])
  const q=bank.byKey.get(c.key).basic
  assert.equal(q.format,'gap')
  assert.ok(!bank.exposed(q.cue).includes(c.key))
  const s=start()
  present(bank,s,q,1)
  assert.deepEqual(submit(s,q,observe(q,q.models[0]),'recall',1).credit,[c.key])
}
