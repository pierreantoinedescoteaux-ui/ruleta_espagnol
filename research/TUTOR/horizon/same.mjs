// Matched counterfactuals, same goal and day. Keep scratch branches apart.
import assert from 'node:assert/strict'
import {course} from '../tasks.mjs'
import {catalog} from '../catalog.mjs'
import {present} from '../present.mjs'
import {focus,restore,save,start,submit} from '../tutor.mjs'
import {mission} from '../mission.mjs'
import {indexAnswers} from '../conversation.mjs'
import {material} from './dependencies.mjs'
import {prepare} from './board.mjs'
import {route,read} from './continue.mjs'
const bank=material(course(catalog(63))),board=prepare(bank),index=indexAnswers(bank)
const goal=bank.replies.find(t=>t.role==='wear'&&!t.open&&t.skills.some(k=>bank.byKey.get(k)?.card))
const word=goal.skills.find(k=>bank.byKey.get(k)?.card)
const emit=x=>console.log(JSON.stringify(x))
const describe=q=>q&&({target:q.target,lane:q.lane,cue:q.model??q.cue,partner:q.opening,scope:q.scope})
function take(s,t,day,answer=t.models[0],help=[]){
  present(bank,s,t,day,help)
  const [actual,o]=read(index,t,answer,help)
  const e=submit(s,actual,o,'event'+s.log.length,day)
  assert.ok(e)
  return e
}
// Identical practice length, varying only the disclosed span.
for(const weak of ['all',word,'number','pronoun',null,'review']){
  const s=start()
  for(const k of goal.skills){
    const q=bank.byKey.get(k).basic
    take(s,q,s.log.length+1,q.models[0],weak===k||weak==='all'?[k]:[])
  }
  if(weak==='review')focus(s,['abrir|pret|1'],'passé')
  const action=mission(bank,s,goal,10)
  if(weak===word||weak==='number'||weak==='pronoun'){
    assert.equal(action.target,weak)
    assert.equal(action.new,true)
    assert.equal(s.memory[weak].hits,0)
  }
  if(weak==='review')assert.equal(action.tense,'pret')
  if(!weak)assert.equal(action.format,'reply')
  emit({missing:weak,action:describe(action)})
}
let s=start(),months=0
const variants=goal.variants
const replay=(test,day)=>{
  const choices=[
    ['met',goal.models[1]],['number',variants.find(v=>v.evidence.number==='miss').text],
    ['color',variants.find(v=>v.evidence.color==='miss').text],
    ['pronoun',variants.find(v=>v.evidence.pronoun==='probe').text],
    ['bypass',variants.find(v=>v.evidence.number==='bypassed').text],
    ['help',goal.models[0],['full']],['unknown','Todavía estoy pensando.']
  ]
  const rows=[]
  for(const [cause,text,help] of choices){
    const branch=restore(save(test))
    const e=take(branch,goal,day,text,help)
    const q=route(board,branch,day)
    const row={cause,credit:e.credit,penalty:e.penalty,shown:e.shown,next:describe(q)}
    if(['number','color','pronoun'].includes(cause)){
      assert.equal(q.target,cause)
      if(cause==='pronoun')assert.equal(e.penalty.length,0)
      else assert.deepEqual(e.penalty,[cause])
      take(branch,q,day)
      const rejoin=route(board,restore(save(branch)),day)
      assert.equal(rejoin.object,goal.object)
      assert.equal(rejoin.context,goal.context)
      row.rejoin=describe(rejoin)
      take(branch,rejoin,day)
      // Hold the specific request fixed, then measure ordinary Continue separately.
      let later=route(board,branch,day+8)
      // An overdue introduction may precede the revisit. Never turn a
      // single scripted day-eight request into a sequencing result.
      for(let i=0;i<6&&later.lane!=='revisit';i++){
        take(branch,later,day+8)
        later=route(board,branch,day+8)
      }
      assert.equal(later.lane,'revisit')
      assert.ok(later.skills.includes(cause))
      assert.notEqual(later.context,goal.context)
      assert.equal(later.supplied.length,0)
      const checked=take(branch,later,day+8)
      assert(checked.credit.includes(cause))
      row.returned=checked.credit
      row.week=describe(later)
    }
    if(cause==='bypass')assert(!e.credit.includes('number')&&!e.credit.includes('comparison'))
    if(['help','unknown'].includes(cause))assert.equal(e.credit.length+e.penalty.length,0)
    rows.push(row)
  }
  emit({day,goal:goal.cue,rows})
}
for(let day=1;day<=180;day++){
  for(let i=0;i<12;i++){
    const q=route(board,s,day)
    if(!q)break
    take(s,q,day)
  }
  if(day%30===0){
    s=restore(save(s))
    replay(s,day+1)
    months++
  }
}
assert.equal(months,6)
