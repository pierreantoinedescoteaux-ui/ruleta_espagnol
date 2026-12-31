// Synthetic, one batch per active UTC date. No app storage or real learner data.
import assert from 'node:assert/strict'
import {uniqueCards} from '../../js/catalog.js'
import {keyFor} from '../../js/stars.js'
import {selectBatch} from '../../js/guided-pass.js'
import {reviewFormat} from '../../js/adaptive-review.js'
import {recordWord, reviewDate, validReviews, validEvidence} from '../../js/review.js'
import {slot,letterHints} from '../../js/word-cue.js'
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
export const profiles=['beginner','fast','recurring','returning','focused','aided','recovery']
const current={pace:'app',help:'app',exercise:'app'}
const due={...current,order:'due'}
const direct={...due,pace:'guard',help:'hint',exercise:'rotate'}
export const variants={
  current, due, split:{...due,reserveMiss:true},
  fixed:{...due,pace:'fixed'},
  band:{...due,pace:'band'},
  guard:{...due,pace:'guard'},
  hint:{...direct,exercise:'app'},
  choice:{...direct,exercise:'app',help:'choice'},
  direct,
  related:{...direct,exercise:'related'}
}
function randomFrom(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32)
}
// Potential response by learner, target and unaided opportunity. No score feedback.
function script(profile,index,attempt,seed,afterBreak,day){
  if(profile==='recovery')return day<=12?'help':'recalled'
  if(profile==='fast' || profile==='focused')return 'recalled'
  if(profile==='aided')return 'help'
  if(profile==='recurring' && index%3===0)return attempt%3===0?'help':'miss'
  const rng=randomFrom(seed+index*31841+attempt*97003)
  rng()
  const roll=rng()
  const chance=profile==='beginner' ? (attempt===1 ? .45 : .72):
    profile==='returning' && afterBreak ? .35 : .88
  return roll<chance?'recalled':roll<chance+.10?'help':'miss'
}
export function pace(samples,policy,band='60-80'){
  const recent=samples.slice(-10)
  if(policy==='fixed' || recent.length<10 || band==='off')return 2
  const [low,high]=paceBounds(band)
  const score=recent.filter(Boolean).length*10
  return score<low?1:score>high?3:2
}
// Never borrow a new slot, the only review, a paused item or an explicit selection.
export function reserveMiss(s,plan,now,recent){
  const due=c=>reviewDate(s.app,c)
  const reviews=plan.filter(c=>due(c)!=null)
  if(reviews.length<2)return
  const pending=cards.filter(c=>{
    const last=s.history[c.es]?.at(-1)
    return last?.result==='miss' && now-epoch-last.day*dayMs<=2*dayMs &&
      due(c)<=now && !recent.includes(c)
  }).sort((a,b)=>due(a)-due(b))
  if(!pending.length || pending.some(c=>reviews.includes(c)))return
  const latest=reviews.sort((a,b)=>due(b)-due(a))[0]
  plan[plan.indexOf(latest)]=pending[0]
  return pending[0]
}
function batch(s,policy,now,size,random,recent){
  if(size===0)return []

  const {app,bookmark}=s
  const scope={cards,pace:4}
  const options={now,random,lastScore:s.score,recent}
  if(policy.pace==='app'){
    const chosen=selectBatch(app,scope,options).slice(0,size)
    // Keep the shuffled positions, but preserve course order within the fresh set.
    let next=bookmark
    return chosen.map(c=>cards.indexOf(c)<bookmark?c:cards[next++])
  }
  const old=selectBatch(app,scope,{...options,onlyReview:true})
  // selectBatch shuffles its six picks. Protect deadlines when trimming that batch.
  old.sort((a,b)=>reviewDate(app,a)-reviewDate(app,b))
  let limit=pace(s.samples,policy.pace)
  if(policy.pace==='guard' && old.filter(c=>reviewDate(app,c)<=now).length>=size)limit=1
  const n=Math.min(size,limit,cards.length-bookmark)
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
  else if(related){type='full';reason='probe via '+peer[c.es]}
  else if(policy.help!=='app' && (last.type==='choice' || last.type==='hint')){
    type='gap';reason='remove support in changed cue'
  }else if(policy.help!=='app' && standard==='words'){
    type='recall';reason='unaided retry'
  }
  else if(policy.exercise!=='app' && last.result==='recalled'){
    type='full';reason='change context'
  }
  const support=['words','hint','choice'].includes(type)
  let [answer,cue]=[c.es,c.fr]
  let supplied=[],frame=null
  if(type==='full' || type==='gap'){
    // Don't count a previously scaffolded sentence as an unseen context.
    const contexts=h.filter(e=>e.frame!=null)
    frame=contexts.length ? 1-contexts.at(-1).frame : 0
    const [es,fr]=c.moreExamples[frame]
    if(type==='full')[answer,cue]=[es,fr]
    else {
      const match=slot({...c,example:es,translation:fr},frame+1)
      assert.ok(match,es)
      answer=match.answer
      supplied=[match.before+'___'+match.after]
      cue=fr+' / '+supplied[0]
    }
  }else if(type==='hint'){
    supplied=letterHints(c.es)
  }else if(type==='choice' || type==='words'){
    const other=cards[(cards.indexOf(c)+1)%cards.length]
    supplied=[c.es,other.es]
    if((cards.indexOf(c)+h.length)%2)supplied.reverse()
  }
  return {type,reason,help,support,cue,answer,supplied,frame}
}
export function apply(s,id,day,c,policy,profile,seed,manual,now){
  if(Object.values(s.history).some(h=>h.some(e=>e.id===id)))return
  const prior=s.history[c.es]??=[]
  const q=request(s,c,policy,manual)
  const {type,reason,help,support,cue,answer}=q
  const attempt=prior.filter(e=>!e.support).length+1
  const fresh=!prior.length
  const due=reviewDate(s.app,c)
  const late=due<=now?Math.floor((now-due)/dayMs):null
  const result=support?(type==='hint'?'guided':'seen'):
    script(profile,cards.indexOf(c),attempt,seed,day-prior.at(-1).day>7,day)
  const independent=!support && result!=='help'
  const unseen=!prior.some(e=>e.frame===q.frame)
  const event={id,day,scope:manual?'travel':'path',bookmark:s.bookmark,target:c.es,key:keyFor(c),
    selection:manual?'chosen travel review':fresh?'next in course':late===null?'early practice':
      policy.order==='due'?'due, oldest first':'due, mistakes first',
    type,reason,help,support,cue,answer,supplied:result==='help'?[...q.supplied,answer]:q.supplied,
    result,independent,late,frame:q.frame,
    transfer:type==='full' && independent && unseen && late!==null &&
      prior.some(e=>e.day<day && e.result==='recalled'),
    ...(fresh?{model:[c.example,c.translation]}:{})}
  // Only lexical retrieval is scripted. No article, sentence or grammar score.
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
  let s={app:{settings:{spins:size===4?5:10,reviewOrder:policy.order??'miss'},saved:[],evidence:{},wordReview:{}},history:{},bookmark:0,samples:[]}
  const trace=[],daily=[]
  const wait=new Map()
  let longestWait=0, starvation=0,run=0
  for(let day=1;day<=days;day++){
    if(profile==='returning' && day>=8 && day<8+breakDays)continue
    const now=epoch+day*dayMs,random=randomFrom(seed+day)
    const chosen=profile==='focused' && day===6?cards.slice(0,focusSize):[]
    const due=cards.filter(c=>reviewDate(s.app,c)<=now)
    const before=s.bookmark, samples=s.samples.slice(-10),priorScore=s.score??null
    const submit=(c,manual)=>{
      const row=apply(s,profile+'-'+day+'-'+trace.length,day,c,policy,profile,seed,manual,now)
      trace.push(row)
      return row
    }
    for(const c of chosen)submit(c,true)
    assert.equal(before,s.bookmark)
    const plan=batch(s,policy,now,size-chosen.length,random,chosen)
    // A new session can start with yesterday's final prompt. Rotate within the
    // selected reviews only, never reorder the curriculum or a manual selection.
    const repeatsPair=plan.length>=3 && plan[0].es===trace.at(-2)?.target &&
      plan[1].es===trace.at(-1)?.target
    if(policy.pace!=='app' && plan.length>1){
      if(plan[0].es===trace.at(-1)?.target)plan.push(plan.shift())
      else if(repeatsPair)plan.push(...plan.splice(0,2))
    }
    const repair=policy.reserveMiss && reserveMiss(s,plan,now,chosen)
    const rows=plan.map(c=>{
      const row=submit(c,false)
      if(c===repair)row.selection='one recent miss'
      return row
    })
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
    daily.push({day,before,intake,selection:policy.pace,order:policy.order??'miss',
      priorRecall:samples,priorBatch:priorScore,due:due.length,skipped:due.filter(c=>wait.get(c)).length,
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
  const offers=trace.filter(e=>e.help)
  const retries=offers.map(e=>trace.find(x=>x.target===e.target && x.day>e.day)).filter(Boolean)
  if(!policy.decline)assert.ok(retries.every(e=>e.type==='gap'))
  const misses=trace.filter(e=>e.result==='miss')
  const retryWithinTwo=misses.filter(e=>trace.some(x=>x.target===e.target &&
    x.day>e.day && x.day<=e.day+2))
  const metrics={profile,slots:daily.length*size,used:trace.length,introduced,
    finish:daily.find(d=>d.next==='end')?.day??'-',starvation,
    due:total('due'),skipped:total('skipped'),longestWait,
    repeat:count((e,i)=>i && e.target===trace[i-1].target),
    cycles:count((e,i)=>i>=3 && e.cue===trace[i-2].cue && trace[i-1].cue===trace[i-3].cue),
    independent,correct:count(e=>e.result==='recalled'),
    transfer:count(e=>e.transfer),passed:count(e=>e.transfer && e.result==='recalled'),
    retries:retries.length,unaided:retries.filter(e=>e.independent).length,
    nextDay:retries.filter(e=>offers.some(o=>o.target===e.target && o.day===e.day-1)).length,
    misses:misses.length,retryWithinTwo:retryWithinTwo.length,
    offers:count(e=>e.help),probes:count(e=>e.reason.startsWith('probe')),
    untouched:Object.values(s.history).filter(h=>!h.some(e=>e.independent)).length}
  return {metrics,daily,trace}
}
