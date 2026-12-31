import {speaker} from './visible.mjs'
// No lane requests, lesson jumps, hidden skill injection or forced returns.
// The text source here is a controlled upper bound, not a learner model.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {catalog} from './catalog.mjs'
import {indexAnswers} from './conversation.mjs'
import {register,readTurn} from './feed.mjs'
import {start,next,submit,save,restore,focus} from './tutor.mjs'
import {present} from './present.mjs'

const [path,root]=process.argv.slice(2)
const trace=JSON.parse(readFileSync(path))
const {observe}=await import(root+'/research/COMPOSE/transfer/read.mjs')
const cards=catalog(63)
function play(source,pairs,visible=false){
  const user=speaker(cards)
  const {bank,accepted,skips}=register(cards,pairs)
  const index=indexAnswers(bank)
  const result={source,visible,produced:0,unavailable:0,unreadable:0,input:pairs.length,registered:accepted.length,skips,introduced:0,
    after90:0,imported:0,short:0,delayed:0,strict:0,local:0,repair:0,rejoined:0,other:0,masked:0,
    activities:{},months:[],examples:[]}
  let s=start(),seq=0,last
  const step=(s,q,day,text,help=[])=>{
    present(bank,s,q,day,help)
    const [actual,o]=readTurn(index,observe,q,text,help)
    const e=submit(s,actual,o,'attempt'+(++seq),day)
    assert.ok(e)
    return e
  }
  for(let d=1;d<=180;d++){
    if(d>=67&&d<77)continue
    if(d===36)focus(s,['abrir|pret|0','abrir|pret|1'],'past')
    for(let j=0;j<12;j++){
      const q=next(bank,s,d)
      if(!q)break
      if(s.focus)assert.equal(q.tense,'pret')
      if(q.new){result.introduced++;if(d>90)result.after90++}
      const k=q.target, prior=s.memory[k]?.transfers??0
      const candidate=q.registered?.es
      let text=q.models[0],help=[]
      if(candidate){
        const action=q.registered.meaning.action
        result.activities[action]=(result.activities[action]??0)+1
        if(q.open)result.short++
        if(q.lane!=='return'){
          result.imported++
          if(visible&&q.open){
            const spoken=user.respond(q.opening,q.cue)
            text=spoken??'No sé qué decir.'
            if(spoken)result.produced++
            else result.unavailable++
          }else if(result.imported%8===1)text=candidate.replace(/\bgusta(n?)\b/,(_,n)=>n?'gusta':'gustan')
          else if(result.imported%8===3)help=['full']
          else if(result.imported%8===5)text='No sé qué decir.'
          else text='Pues, '+candidate
        }
      }
      if(last?.returning){
        assert.equal(q.identity,last.returning)
        result.rejoined++
        last=undefined
      }else if(last?.repair){
        assert.equal(q.target,last.repair)
        assert.equal(q.format,'gap')
        result.repair++
        last={returning:last.identity}
      }
      const e=step(s,q,d,text,help)
      const delayed=(s.memory[k]?.transfers??0)>prior
      if(!candidate){if(delayed)result.local++;continue}
      if(visible&&!q.open&&e.message==='met'&&!e.penalty.length)
        user.study(q.opening,q.cue,text.replace(/^Pues, /,''))
      if(visible&&q.open&&text!=='No sé qué decir.'&&e.message!=='met')result.unreadable++
      if(help.length||text==='No sé qué decir.'){
        assert.deepEqual([e.credit,e.penalty],[[],[]])
        result.masked++
      }
      if(e.penalty.includes('number')&&q.lane!=='return'){
        assert.equal(e.credit.includes(k),!e.shown.includes(k),JSON.stringify({text,e}))
        last={repair:'number',identity:q.identity}
        s=restore(save(s))
      }
      const strict=delayed&&q.open&&e.message==='met'&&!e.shown.length&&!e.penalty.length&&
        !e.pending.length&&q.skills.every(k=>e.credit.includes(k))
      if(delayed)result.delayed++
      if(strict)result.strict++
      const label=e.penalty.length?'miss':strict?'changed':q.lane==='return'?'return':help.length?'hint':!e.credit.length?'unknown':'use'
      if(!result.examples.some(x=>x.label===label)){
        const follow=next(bank,s,d)
        result.examples.push({label,day:d,opening:q.opening,cue:q.cue,text,credit:e.credit,
          penalty:e.penalty,shown:e.shown,next:follow?.cue,reason:follow?.why})
      }
    }
    if(d%30===0){
      result.months.push([d,result.introduced,result.imported,result.strict])
      s=restore(save(s))
    }
  }
  assert.ok(result.introduced&&result.after90&&result.local)
  assert.equal(result.repair,result.rejoined)
  if(pairs.length)assert.ok(result.strict&&result.repair&&result.masked)
  if(visible)assert.equal(result.produced+result.unavailable,result.short)
  result.bytes=Buffer.byteLength(save(s))
  result.turns=s.turn
  result.other=s.log.filter(e=>e.production&&!e.identity).length
  return result
}
const results=[]
for(const mode of ['missing','reference','discovered']){
 for(const visible of mode==='missing'?[false]:[false,true]){
  const result=play(mode,trace[mode+'_propagation']??[],visible)
  results.push(result)
  console.error(mode,visible,result.imported,result.strict,result.rejoined,result.after90,result.produced,result.unavailable)
 }
}
console.log(JSON.stringify(results,null,1))
