// Stronger than a count of drafts. A different topic and different task
// must succeed in the session consumer after a simulated interruption.
import {load,flat,jsonl} from './batch.mjs'
import {labels} from './role-audit.mjs'
import {factsFor,hash} from './catalog.mjs'
import {candidates,lesson} from './expand.mjs'
import {indexSenses} from './dialogue.mjs'
import {build,norm} from './parts.mjs'
import {course} from './course.mjs'
import {advance,current,restore,start,submit} from './session.mjs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const cards=load(63)
const {repairs}=course(cards)
const out=process.argv[2]
const results=[]
for(const source of ['missing','declared','inferred','hybrid','reviewed']){
  const dictionary=indexSenses(cards.map(c=>({...c,roles:source==='reviewed'?labels(c):factsFor(c,source).roles})))
  const units=candidates(dictionary)
  const all=Object.values(units).flat()
  const counts={source,topics:Object.keys(units).length,candidates:all.length,lessons:0,different:0,neutral:0,ambiguous:0,errors:0,disputed:0,
    byRole:{},byStage:{},newSettings:{},uniqueReplies:0}
  const rows=[],seen=new Set()
  const topics=new Map(cards.map(c=>[c.key,c.stage]))
  for(let i=0;i<all.length;i++){
    const [c,role]=all[i]
    const k=topics.get(c.key)
    const stage=counts.byStage[k]??={lessons:0,transfer:0,disputed:0}
    const authorized=labels(c)
    const pack=lesson({repairs,dictionary,source},all[i])
    if(!pack)continue
    counts.lessons++;stage.lessons++
    if(!authorized.nominal||role!=='research'&&!authorized[role]){counts.disputed++;stage.disputed++}
    const action=pack.steps[1].meaning.action
    counts.byRole[action]=(counts.byRole[action]||0)+1
    const task=pack.steps.find(t=>t.mode==='reply')
    rows.push({...flat(task),batch:k})
    // Held-out vocabulary introduced into the delayed exchange, outside
    // this lesson. Keep earlier material available across units.
    const idx=hash(c.key)%all.length
    let alt
    for(let j=0;j<all.length;j++){
      const [other]=all[(idx+j)%all.length]
      if(other.topic!==c.topic&&other.fr!==c.fr&&other.es!==c.es&&topics.get(other.key)<=k){
        alt=other;break
      }
    }
    if(!alt)continue
    const later=build({role:'discuss',parts:['plan','past'],bought:false,item:alt,target:'past'})
    if(!later.es)continue
    const text='Bueno, '+later.es.replace('mencionaste ayer','ayer mencionaste')
    let state=start()
    for(let j=0;current(state,pack)&&j<10;j++){
      const t=current(state,pack)
      if(t.mode==='teach'){advance(state,pack);continue}
      if(t.day)state.day=t.day
      if(t.mode==='mission'){
        for(const help of [[],['full']]){
          const copy=structuredClone(state)
          copy.help=help
          const answer=submit(copy,pack,copy.turn,help.length?text:text.replace('ayer mencionaste','ayer mencioné'))
          assert.ok(!answer.transferred)
          assert.ok(!Object.values(answer.evidence).includes('independent'))
        }
      }
      const e=submit(state,pack,state.turn,t.mode==='mission'?text:t.mode==='free'?'Porque quiero ayudar.':t.expected||t.es)
      if(e.message!=='met'){
        e.message==='unknown'?counts.neutral++:counts.errors++
        break
      }
      if(t.mode==='mission'){
        if(e.evidence.lexeme==='probe'){
          assert.ok(!e.transferred&&!e.keys.length)
          counts.ambiguous++
          break
        }
        assert.ok(e.keys.includes(alt.key)&&e.transferred,JSON.stringify({c,alt,e}))
        seen.add(norm(text))
        counts.newSettings[alt.topic]=(counts.newSettings[alt.topic]||0)+1
      }
      advance(state,pack)
      state=restore(JSON.stringify(state))
    }
    if(!current(state,pack)){counts.different++;stage.transfer++}
  }
  counts.uniqueReplies=seen.size
  if(rows.length&&out)jsonl(join(out,source+'-courses.jsonl'),rows)
  results.push(counts)
}
console.log(JSON.stringify(results,null,1))
