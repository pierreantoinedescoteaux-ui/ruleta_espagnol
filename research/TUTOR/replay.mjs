// Synthetic, one batch per active UTC date. No app storage or real learner data.
import assert from 'node:assert/strict'
import {uniqueCards} from '../../js/catalog.js'
import {selectBatch} from '../../js/guided-pass.js'
import {reviewFormat} from '../../js/adaptive-review.js'
import {recordWord, reviewDate, validReviews, validEvidence} from '../../js/review.js'
import {keyFor} from '../../js/stars.js'
import {paceBounds} from '../../js/learning-policy.js'

process.env.TZ='UTC'
const dayMs=86400000, epoch=Date.UTC(2026,0,1,12)
const labels=`el avión|el taxi|el barco|el hotel|el mapa|la carretera|el pueblo|la costa|
el hijo|el vecino|la abuela|la hija|la vecina|la fiesta|el cumpleaños|el concierto|
el banco|la postal|el portátil|la cocina|el supermercado|el restaurante|el bolso|el paraguas|
la cita|el médico|el medicamento|la biblioteca|la película|la exposición|la excursión|la estación de autobuses`
export const cards=labels.replaceAll('\n','').split('|').map(es=>{
  const found=uniqueCards.filter(c=>c.es===es)
  assert.equal(found.length,1,es)
  const [c]=found
  assert.ok(c.example && c.translation && c.moreExamples.length>=2)
  return c
})
const peer={'la hija':'el hijo','la vecina':'el vecino'}
export const profiles=['beginner','fast','recurring','returning','focused','aided']
export const variants={
  current:{pace:'app',help:'app',exercise:'app'},
  fixed:{pace:'fixed',help:'app',exercise:'app'},
  band:{pace:'band',help:'app',exercise:'app'},
  direct:{pace:'band',help:'hint',exercise:'rotate'},
  related:{pace:'band',help:'hint',exercise:'related'}
}
function randomFrom(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32)
}
// Potential response by learner, target and unaided opportunity. No score feedback.
function script(profile,index,attempt,seed,afterBreak){
  if(profile==='fast' || profile==='focused')return 'recalled'
  if(profile==='aided')return 'help'
  if(profile==='recurring' && index%3===0)return attempt%3===0?'help':'miss'
  const roll=randomFrom(seed+index*31841+attempt*97003)()
  const chance=profile==='beginner'?(attempt===1?.45:.72):
    profile==='returning' && afterBreak?.35:.88
  return roll<chance?'recalled':roll<chance+.10?'help':'miss'
}
export function pace(samples,policy,band='60-80'){
  const recent=samples.slice(-10)
  if(policy==='fixed' || recent.length<10 || band==='off')return 2
  const [low,high]=paceBounds(band)
  const score=recent.filter(Boolean).length*10
  return score<low?1:score>high?3:2
}
function batch(s,policy,now,size,random){
  const {app,bookmark}=s
  const scope={cards,pace:4}
  const options={now,random,lastScore:s.score}
  if(policy.pace==='app'){
    const chosen=selectBatch(app,scope,options).slice(0,size)
    // Keep the shuffled positions, but preserve course order within the fresh set.
    let next=bookmark
    return chosen.map(c=>cards.indexOf(c)<bookmark?c:cards[next++])
  }
  const old=selectBatch(app,scope,{...options,onlyReview:true})
  const n=Math.min(size,pace(s.samples,policy.pace),cards.length-bookmark)
  return [...old.slice(0,size-n),...cards.slice(bookmark,bookmark+n),
    ...old.slice(size-n)].slice(0,size)
}
export function offer(history,mode,threshold=2){
  if(mode==='off' || mode==='app' || history.length<threshold)return null
  return history.slice(-threshold).every(x=>x==='help'||x==='miss')?mode:null
}
export function request(s,c,policy,manual=false){
  const h=s.history[c.es]||[]
  const last=h.at(-1), fresh=!h.length
  const standard=reviewFormat(s.app,c,true)
  const help=offer(h.map(e=>e.result),policy.help,policy.threshold)
  const related=policy.exercise==='related' && !manual && peer[c.es] &&
    s.history[peer[c.es]]?.some(e=>e.result==='recalled') && h.length===1
  let type=standard, reason='reviewFormat'
  if(fresh){type='words';reason='introduce'}
  else if(help && !policy.decline){type=help;reason='repeated difficulty'}
  else if(policy.help!=='app' && (standard==='words' || last.support)){
    type='recall';reason='remove support'
  }else if(related){type='full';reason='probe via '+peer[c.es]}
  else if(policy.exercise!=='app' && last.result==='recalled'){
    type='full';reason='change context'
  }
  const support=['words','hint','choice'].includes(type)
  const index=h.filter(e=>e.type==='full').length%2
  const [answer,cue]=type==='full'?c.moreExamples[index]:[c.es,c.fr]
  return {type,reason,help,support,cue,answer}
}
function apply(s,id,day,c,policy,profile,seed,manual,now){
  const prior=s.history[c.es]??=[]
  if(prior.some(e=>e.id===id))return
  const q=request(s,c,policy,manual)
  const {type,reason,help,support,cue,answer}=q
  const attempt=prior.filter(e=>!e.support).length+1
  const fresh=!prior.length
  const due=reviewDate(s.app,c)
  const late=due<=now?Math.floor((now-due)/dayMs):null
  const result=support?(type==='hint'?'guided':'seen'):
    script(profile,cards.indexOf(c),attempt,seed,day-prior.at(-1).day>7)
  const independent=!support && result!=='help'
  const unseen=!prior.some(e=>e.cue===cue)
  const event={id,day,scope:manual?'travel':'path',bookmark:s.bookmark,target:c.es,
    type,reason,help,support,cue,answer,result,independent,late,
    transfer:type==='full' && independent && unseen && late!==null &&
      prior.some(e=>e.day<day && e.result==='recalled'),
    ...(fresh?{model:[c.example,c.translation]}:{})}
  recordWord(s.app,c,result,now,type==='full')
  if(fresh){
    assert.equal(c,cards[s.bookmark])
    assert.ok(!manual)
    s.bookmark++
  }
  if(independent && type==='recall' && !manual)s.samples.push(result==='recalled')
  event.dueDay=Math.floor((reviewDate(s.app,c)-epoch+dayMs/2)/dayMs)
  prior.push(event)
  return event
}
const copy=x=>JSON.parse(JSON.stringify(x))
export function replay(profile,policy,{seed=71,size=6,breakDays=10,days=28,focusSize=3}={}){
  let s={app:{settings:{spins:10},saved:[],evidence:{},wordReview:{}},history:{},bookmark:0,samples:[]}
  const trace=[],daily=[]
  const wait=new Map()
  let longestWait=0, starvation=0,run=0
  for(let day=1;day<=days;day++){
    if(profile==='returning' && day>=8 && day<8+breakDays)continue
    const now=epoch+day*dayMs,random=randomFrom(seed+day)
    const chosen=profile==='focused' && day===6?cards.slice(0,focusSize):[]
    const due=cards.filter(c=>reviewDate(s.app,c)<=now)
    const before=s.bookmark
    const submit=(c,manual)=>{
      const row=apply(s,profile+'-'+day+'-'+trace.length,day,c,policy,profile,seed,manual,now)
      trace.push(row)
      return row
    }
    for(const c of chosen)submit(c,true)
    assert.equal(before,s.bookmark)
    const plan=batch(s,policy,now,size-chosen.length,random).filter(c=>!chosen.includes(c))
    const rows=plan.map(c=>submit(c,false))
    if(rows.length)s.score=Math.round(100*rows.filter(e=>['seen','recalled'].includes(e.result)).length/rows.length)
    assert.equal(new Set([...chosen,...plan]).size,chosen.length+plan.length)
    for(const c of due){
      const missed=!chosen.includes(c) && !plan.includes(c)
      wait.set(c,missed?(wait.get(c)||0)+1:0)
      longestWait=Math.max(longestWait,wait.get(c))
    }
    const intake=s.bookmark-before
    run=before<cards.length && !intake && size>chosen.length?run+1:0
    starvation=Math.max(starvation,run)
    daily.push({day,before,intake,due:due.length,skipped:due.filter(c=>wait.get(c)).length,
      next:cards[s.bookmark]?.es??'end',score:s.score})
    s=copy(s)
    assert.ok(validReviews(s.app.wordReview) && validEvidence(s.app.evidence))
  }
  if(profile==='focused'){
    const start=trace.findIndex(t=>t.scope==='travel')
    assert.deepEqual(trace.slice(start,start+focusSize).map(t=>t.target),cards.slice(0,focusSize).map(c=>c.es))
    assert.equal(trace[start+focusSize].scope,'path')
    assert.equal(trace[start+focusSize].bookmark,trace[start].bookmark)
  }
  const count=f=>trace.filter(f).length
  const total=k=>daily.reduce((a,d)=>a+d[k],0)
  const independent=count(e=>e.independent)
  const introduced=s.bookmark
  const metrics={profile,slots:daily.length*size,used:trace.length,introduced,
    finish:daily.find(d=>d.next==='end')?.day??'-',starvation,
    due:total('due'),skipped:total('skipped'),longestWait,
    repeat:count((e,i)=>i && e.target===trace[i-1].target),
    cycles:count((e,i)=>i>=3 && e.cue===trace[i-2].cue && trace[i-1].cue===trace[i-3].cue),
    independent,correct:count(e=>e.result==='recalled'),
    transfer:count(e=>e.transfer),passed:count(e=>e.transfer && e.result==='recalled'),
    offers:count(e=>e.help),probes:count(e=>e.reason.startsWith('probe')),
    untouched:Object.values(s.history).filter(h=>!h.some(e=>e.independent)).length}
  return {metrics,daily,trace}
}
