import assert from 'node:assert/strict'
import {course,observe,props,exchange,form,task} from './tasks.mjs'
import {indexAnswers,interpret,conversations,infer} from './conversation.mjs'
import {catalog} from './catalog.mjs'
import {next,submit,start,revise,restore,save,request,focus,back} from './tutor.mjs'
import {mission} from './mission.mjs'
const bank=course(catalog(5)),rain=bank.replies[0]
const attempt=(s,q,day,text=q.models[0],help=[])=>submit(s,q,observe(q,text,help),'event'+s.log.length,day)
const prior=(goal,except)=>{
  const s=start()
  for(const k of goal.skills)if(k!==except)attempt(s,bank.byKey.get(k).basic,0)
  return s
}
const show=q=>[q.target,q.lane,q.opening,q.cue,q.help]
const week=[]
for(const goal of [rain,...['desire','duration'].map(k=>bank.byKey.get(k).full[0])]){
  for(const option of ['novice','known','miss','bypass','revealed','focus','ambiguous']){
    let s=option==='novice'?start():prior(goal)
    if(option==='focus')focus(s,['abrir|pret|0','abrir|pret|1'],'focused-past')
    const first=mission(bank,s,goal,1)
    if(option==='novice')assert.ok(first.new&&first.model)
    if(option==='focus')assert.equal(first.tense,'pret')
    const alt=goal.variants.find(v=>v.evidence[goal.target]===({miss:'miss',bypass:'bypassed'})[option])
    const e=attempt(s,first,1,option==='ambiguous'?'Puede ser.':alt?.text??first.models[0],
      option==='revealed'?['full']:[])
    if(option==='revealed'||option==='ambiguous')assert.deepEqual(e.credit,[])
    if(option==='known')assert.ok(e.credit.includes(goal.target))
    const route=[]
    for(const day of [1,1,2,3,4,5,6,7]){
      const q=next(bank,s,day)
      route.push(show(q))
      if(q)attempt(s,q,day)
      s=restore(save(s))
    }
    if(option==='miss'||option==='bypass'){
      assert.equal(route[0][0],goal.target)
      assert.equal(route[0][1],'contrast')
      assert.equal(route[1][1],'return')
      assert.equal(route[1][2],goal.opening)
    }
    week.push({goal:goal.context,option,first:show(first),credit:e.credit,penalty:e.penalty,route,
      eighth:show(mission(bank,s,goal,8))})
  }
  const s=prior(goal)
  attempt(s,goal,1)
  const changed=mission(bank,s,goal,8)
  assert.equal(changed.format,'reply')
  assert.notEqual(changed.context,goal.context)
  assert.equal(changed.open,true)
  attempt(s,changed,8)
  assert.equal(s.memory[goal.target].transfers,1)
}
for(const [text,k] of [['gustan','number'],['rojas','color'],['ponerme','pronoun']]){
  const s=prior(rain)
  const value=rain.models[0].replace(text,({gustan:'gusta',rojas:'rojos',ponerme:'poner'})[text])
  const e=attempt(s,rain,1,value)
  assert.equal(next(bank,s,1).target,k)
  assert.ok(e.credit.includes(k==='number'?'color':'number'))
  assert.equal(e.penalty.includes(k),k!=='pronoun')
}
const s=start()
const copied=attempt(s,rain,1,rain.models[0],['color'])
assert.ok(copied.credit.includes('number')&&!copied.credit.includes('color'))
assert.ok(!attempt(s,rain,1).credit.includes('color'))
const corrected=revise(s,copied.id,{evidence:{color:'independent',number:'miss'}})
assert.equal(corrected.memory.color.hits,0)
assert.equal(corrected.memory.number.misses,1)
assert.equal(restore(save(s)).memory.number.streak,1)
const dress=exchange(props[2],'rain')
assert.match(dress.cue,/robe rouge que j’ai achetée/)
assert.equal(observe(dress,dress.models[1]).message,'met')
assert.match(exchange(props[3],'rain').models[0],/llevar el paraguas/)
assert.equal(observe(rain,dress.models[0]).message,'unknown')
assert.ok(!observe(rain,'Me encanta la lluvia').evidence.number)
const index=indexAnswers(bank)
const [a,b]=[...bank.byKey.values()].flatMap(x=>x.full.filter(t=>t.fact&&t.context==='rédaction'))
const missing=prior(a,a.target),other=prior(a,'plan')
assert.equal(mission(bank,missing,a,1).target,a.target)
assert.equal(mission(bank,other,a,1).target,'plan')
assert.equal(mission(bank,prior(a),a,1).format,'reply')
const [real,o]=interpret(index,{...a,open:true},b.models[0])
assert.equal(real.target,b.target)
assert.ok(!o.evidence[a.target])
const direct=interpret(index,a,b.models[0])[1]
assert.equal(direct.message,'unknown')
assert.equal(conversations(bank.byKey.get(a.target).card,{...a.fact,plural:!a.fact.plural}).length,0)
assert.deepEqual(conversations(bank.byKey.get(a.target).card,undefined),[])
const f=form('abrir','pret',0)
const x=start()
const before=save(x)
focus(x,[f.key])
const q=next(bank,x,1)
assert.equal(q.tense,'pret')
back(x)
assert.equal(save(x),before)
focus(x,[f.key])
attempt(x,next(bank,x,1),1)
assert.ok(next(bank,restore(save(x)),1).new)
assert.equal(next({path:[],byKey:new Map()},start(),1),undefined)
assert.equal(request(bank,start(),'missing','new',1),undefined)
assert.ok(next(bank,start(),1).model)
console.log(JSON.stringify(week,null,1))

// Independent falsifications. Undo rolls back the attempt but cannot hide a
// previously revealed answer from the learner's memory.
let undo=start()
const seen=attempt(undo,rain,1,rain.models[0],['full'])
undo=restore(save(revise(undo,seen.id)))
assert.equal(attempt(undo,rain,1),undefined) // delayed duplicate of the withdrawn ID
assert.deepEqual(submit(undo,rain,observe(rain,rain.models[0]),'retry',1).credit,[])
let amended=start()
const base=attempt(amended,rain,1)
attempt(amended,rain,1)
amended=revise(amended,base.id,observe(rain,rain.models[0],['past']))
amended=revise(amended,base.id,observe(rain,rain.models[0]))
assert.equal(amended.memory.past.hits,0)
const pref=rain.variants.find(v=>v.text.includes('prefiero'))
assert.equal(pref.evidence.comparison,'bypassed')
assert.ok(!rain.opening.includes('si mañana'))
assert.equal(observe(bank.byKey.get('pronoun').gaps[1],'Voy a ponerme el suéter.').message,'met')
const harp=['el arpa','la harpe','fs','fs','carry']
assert.equal(exchange(harp,'ensayo'),undefined)
const music=exchange(harp,'trip')
assert.match(music.models[0],/el arpa roja .* la negra/)
const cold=exchange(props[1],'cold')
assert.ok(cold.variants.some(v=>v.text.includes('prefiero el rojo al negro')))
const hold=start()
attempt(hold,rain,1,rain.models[0],['color'])
focus(hold,[f.key])
attempt(hold,next(bank,hold,1),1)
assert.equal(next(bank,restore(save(hold)),1).target,'color')
const chosen=start()
focus(chosen,['abrir|pret|0','abrir|pret|1'])
const chosenQ=next(bank,chosen,1)
const done=attempt(chosen,chosenQ,1)
assert.equal(next(bank,revise(chosen,done.id),1).target,chosenQ.target)

// Guided practice can reach the whole intention even when every introduction
// was disclosed today. Demonstration must still wait.
const novice=start()
let whole=false
for(let i=0;i<20;i++){
  const q=mission(bank,novice,rain,1)
  const e=attempt(novice,q,1)
  assert.deepEqual(e.credit,[])
  if(q.lane==='mission'){whole=true;break}
}
assert.ok(whole)
const recognise=attempt(start(),{...rain,format:'choice'},1)
assert.deepEqual(recognise.credit,[])

// A hidden missing prerequisite used to suppress every magazine assignment.
// Teach it once. An assisted combination must leave it due and unearned.
const pairBank=course([{key:'lens',es:'la lente',fr:'la lentille',topics:['Optique'],pos:'Nom'},
  {key:'stones',es:'las piedras',fr:'les pierres',topics:['Minéraux'],pos:'Nom'}])
const supported=start()
for(const k of ['number','plan','condition','gustar-past','lens','stones'])
  attempt(supported,pairBank.byKey.get(k).basic,1)
for(const k of ['lens','stones'])attempt(supported,pairBank.byKey.get(k).full[0],1)
attempt(supported,request(pairBank,supported,'comparison','new',1),1)
const blocked=restore(save(supported))
blocked.options.help='off'
assert.ok(!request(pairBank,blocked,'lens','transfer',9).assisted)
const join=request(pairBank,supported,'lens','transfer',9)
assert.equal(join.context,'chronique')
assert.deepEqual(join.supplied,['comparison'])
const assisted=attempt(supported,join,9)
assert.ok(!assisted.credit.includes('comparison')&&assisted.credit.includes('lens'))
const retry=next(pairBank,supported,9)
assert.equal(retry.target,'comparison')
assert.ok(!attempt(supported,retry,9).credit.length)
assert.equal(supported.memory.comparison.hits,0)
const rejoin=next(pairBank,supported,9)
assert.ok(!attempt(supported,rejoin,9).credit.includes('comparison'))
const naked=request(pairBank,supported,'comparison','due',10)
assert.ok(!naked.supplied.length)
assert.ok(attempt(supported,naked,10).credit.includes('comparison'))

// Same open clothing question. Accept an unusual choice, but do not turn
// a repeated rain condition into evidence of independent use in the cold.
const history=prior(rain)
attempt(history,rain,1)
const coat=bank.replies[1]
const [choice,meaning]=interpret(index,coat,dress.models[1])
assert.equal(choice.object,'el vestido')
assert.equal(choice.context,'rain')
assert.equal(meaning.message,'met')
assert.ok(submit(history,choice,meaning,'odd',10).credit.includes('pronoun'))
assert.equal(history.memory.number.transfers,undefined)
const [actualCold,response]=interpret(index,coat,coat.models[1])
submit(history,actualCold,response,'new',20)
assert.equal(history.memory.number.transfers,1)
assert.equal(interpret(index,rain,dress.models[1])[1].message,'unknown')
const [sheets,paper]=bank.replies.slice(4,6)
const [different,read]=interpret(index,{...sheets,target:'past'},paper.models[0])
assert.equal(different.target,'past')
assert.equal(different.context,paper.context)
assert.equal(read.message,'met')

// Inconclusive first attempt, including after a partial scaffold. Retrying
// a now familiar fixed exchange cannot certify transfer on any participant.
for(const [group,x,y] of [
  [bank,'["los tenis de correr","les chaussures de course"]','["la tienda","le magasin"]'],
  [pairBank,'lens','stones']
]){
  const state=start()
  for(const k of [x,y])attempt(state,group.byKey.get(k).full.find(t=>t.fact),1)
  for(const k of ['condition','comparison','plan','gustar-past'])
    attempt(state,request(group,state,k,['condition','comparison'].includes(k)?'new':'due',1),1)
  const q=request(group,state,x,'transfer',9)
  assert.equal(q.assisted,true)
  const before=state.memory[y].attempts
  const event=attempt(state,q,9,'Ayer me gustó la tienda, pero mañana voy a escribir sobre mi familia.')
  assert.deepEqual([event.credit,event.penalty],[[],[]])
  assert.equal(state.memory[y].attempts,before)
  const restored=restore(save(state))
  const response=next(group,restored,9)
  assert.equal(response.lane,'return')
  assert.equal(response.context,'chronique')
  const e=attempt(restored,response,9)
  for(const k of [x,y,'number']){
    assert.ok(e.credit.includes(k))
    assert.equal(restored.memory[k].transfers,undefined)
  }
}
