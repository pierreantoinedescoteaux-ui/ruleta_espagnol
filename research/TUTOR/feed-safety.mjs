// Attack every imported item with a real COMPOSE reading. No predicted
// answer keyed by an exercise. Switch object while preserving the message.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {catalog} from './catalog.mjs'
import {indexAnswers} from './conversation.mjs'
import {register,readTurn} from './feed.mjs'
import {start,submit,restore,save,next} from './tutor.mjs'
import {present} from './present.mjs'

const [file,root]=process.argv.slice(2)
const {observe}=await import(root+'/research/COMPOSE/transfer/read.mjs')
const trace=JSON.parse(readFileSync(file))
const {bank,accepted}=register(catalog(63),trace.discovered_propagation)
const index=indexAnswers(bank)
const results={count:accepted.length,open:0,unclear:0,explicit:0,aliases:0,choices:0,examples:{}}
for(const q of accepted){
  const text=q.models[0],k=q.target
  const play=(s,t,answer,day)=>{
    present(bank,s,t,day)
    const [actual,o]=readTurn(index,observe,t,answer)
    return submit(s,actual,o,'action'+s.log.length,day)
  }
  if(/\bgustan\b/.test(text)){
    const answer=text.replace(/\bgustan\b/,'gusta')
    for(const t of [q,{...q,open:true,cue:q.intention??'Réponds librement.'}]){
      const s=start(),e=play(s,t,answer,1)
      const kind=t.open?'open':/ça me plaît/iu.test(t.cue)?'unclear':'explicit'
      results[kind]++
      const probe=e.pending.some(([x,v])=>x==='number'&&v==='probe')
      assert.equal(probe,kind!=='explicit')
      assert.equal(e.penalty.includes('number'),kind==='explicit')
      assert.ok(!e.credit.includes('number'))
      const follow=next(bank,restore(save(s)),1)
      assert.equal(follow.target,'number')
      if(probe){
        assert.ok(follow.clarify)
        for(const [reply,word] of [['la acción','gusta'],['los objetos','gustan']]){
          const branch=restore(save(s))
          const choice=play(branch,follow,reply,1)
          assert.deepEqual(choice.credit,[])
          const back=next(bank,restore(save(branch)),1)
          assert.equal(back.lane,'return')
          assert.ok(back.models[0].endsWith(word+'.'))
          const later=restore(save(branch))
          const tomorrow=next(bank,later,2)
          const delayed=play(later,tomorrow,tomorrow.models[0],2)
          assert.ok(!delayed.penalty.length&&delayed.credit.includes(k))
          assert.equal(delayed.credit.includes('number'),word==='gustan')
          if(word==='gusta')assert.ok(delayed.pending.some(([x,v])=>x==='number'&&v==='bypassed'))
          results.choices++
          const retry=play(branch,back,back.models[0],1)
          assert.ok(!retry.penalty.length&&!retry.credit.includes('number'))
        }
      }
      results.examples[kind]??={cue:t.cue,answer,credit:e.credit,penalty:e.penalty,pending:e.pending}
    }
  }
  // This pair is an independent regional synonym control from review.
  for(const [requested,other] of [['los calcetines','las medias'],['las medias','los calcetines']]){
    if(q.registered.meaning.object!==requested)continue
    const synonym=text.replace(requested,other)
    if(observe(q.registered,synonym).message!=='met')continue
    const s=start()
    const prior=bank.byKey.get(k).full.find(x=>x.fact?.noun)
    if(prior)play(s,prior,prior.models[0],1)
    const alternate=[...bank.byKey.values()].find(r=>r.card?.es===other)
    if(alternate)present(bank,s,alternate.basic,10,['full'])
    const e=play(s,q,synonym,10)
    assert.ok(!e.credit.includes(k)&&!e.penalty.length&&!s.memory[k].transfers)
    assert.ok(e.credit.includes('number')||e.shown.includes('number'))
    assert.ok(!s.memory[alternate?.key]?.hits)
    results.aliases++
    results.examples.alias??={requested,synonym,credit:e.credit,pending:e.pending}
  }
}
assert.ok(results.aliases&&results.open&&results.unclear&&results.explicit)
console.log(JSON.stringify(results,null,1))
