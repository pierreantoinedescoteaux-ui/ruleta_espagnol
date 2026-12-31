// Exercise the handoff without providing a bilingual dictionary to the
// speaker or training it on any unshown answer. Controls share every cue.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {catalog} from './catalog.mjs'
import {indexAnswers} from './conversation.mjs'
import {register,readTurn} from './feed.mjs'
import {start,next,submit,save,restore,focus} from './tutor.mjs'
import {present} from './present.mjs'
import {speaker} from './visible.mjs'
const [path,root]=process.argv.slice(2)
const trace=JSON.parse(readFileSync(path))
const {observe}=await import(root+'/research/COMPOSE/transfer/read.mjs')

function run(source){
  const {bank}=register(catalog(63),trace[source+'_propagation'])
  const index=indexAnswers(bank)
  const person=speaker(),wordsOnly=speaker(),framesOnly=speaker()
  const res={source,introduced:0,terms:0,examples:0,short:0,unavailable:0,
    observed:0,strict:0,frameAlsoSpaced:0,after90:0,noWord:0,noFrame:0,distinct:0,months:[]}
  const terms=new Map(),distinct=new Set(),frames=[]
  let state=start()
  for(let day=1;day<=180;day++){
    if(day>=67&&day<77)continue
    if(day===36)focus(state,['abrir|pret|0','abrir|pret|1'],'past')
    for(let turn=0;turn<12;turn++){
      const t=next(bank,state,day)
      if(!t)break
      const prev=state.memory[t.target]
      const count=prev?.transfers??0, last=prev?.lastDay, earlier=prev?.identifiedDay
      const short=t.registered&&t.open
      const worked=t.registered&&!t.open
      const help=worked?['full']:[]
      present(bank,state,t,day,help)
      if(t.new){
        res.introduced++
        const entry=person.lesson(t.model)
        wordsOnly.lesson(t.model)
        if(entry){
          terms.set(entry[0],{day,entry})
          res.terms++
        }
      }
      let answer
      if(short){
        res.short++
        answer=person.respond(t.opening,t.cue)
        if(wordsOnly.respond(t.opening,t.cue))res.noFrame++
        if(framesOnly.respond(t.opening,t.cue))res.noWord++
        if(!answer){res.unavailable++;answer='No sé qué decir.'}
      }else{
        // Controlled successes for the rest of the path. On the imported
        // full cue always ask to see the model before answering.
        answer=t.models[0]
        if(worked){
          person.study(t.opening,t.cue,answer)
          framesOnly.study(t.opening,t.cue,answer)
          frames.push({day,opening:t.opening,cue:t.cue,shown:answer})
          res.examples++
        }
      }
      const [actual,o]=readTurn(index,observe,t,answer,help)
      const e=submit(state,actual,o,'trial'+state.log.length,day)
      if(worked||answer==='No sé qué decir.')assert.deepEqual([e.credit,e.penalty],[[],[]])
      if(!short)continue
      if(e.message==='met')res.observed++
      if(e.message!=='met'||e.shown.length||e.pending.length||e.penalty.length||
         !t.skills.every(k=>e.credit.includes(k))||!(state.memory[t.target].transfers>count))continue
      const lesson=terms.get(t.cue.split(' · ')[1])
      assert.ok(lesson&&day-lesson.day>=7&&earlier<=last&&day-last>=7&&e.fresh)
      assert.ok(!frames.some(x=>x.shown===answer))
      distinct.add(t.target)
      res.strict++
      if(day>90)res.after90++
      const prior=frames.find(x=>x.opening===t.opening&&x.shown.split(',')[0]===answer.split(',')[0])
      if(prior&&day-prior.day>=7)res.frameAlsoSpaced++
      if(prior&&day>90&&prior.day<day&&!res.example)
        res.example={lesson,prior,earlier,last,day,opening:t.opening,cue:t.cue,answer,credit:e.credit}
    }
    if(day%30===0){
      res.months.push([day,res.introduced,res.examples,res.short,res.strict])
      state=restore(save(state))
    }
  }
  res.distinct=distinct.size
  assert.equal(res.noWord+res.noFrame,0)
  assert.ok(res.strict&&res.after90&&res.frameAlsoSpaced)
  return res
}
console.log(JSON.stringify(['reference','discovered'].map(run),null,1))
