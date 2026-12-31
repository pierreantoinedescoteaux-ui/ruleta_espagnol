import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {replay,profiles,variants,cards} from './replay.mjs'

const trials={development:{},reserve:{seed:2027,size:4,breakDays:15,focusSize:1},
  fresh:{seed:3981,size:4,breakDays:12,focusSize:1},
  challenge:{seed:6101,breakDays:8}}
const [action,name,trial='development']=process.argv.slice(2)
if(profiles.includes(action)){
  assert.ok(Object.hasOwn(variants,name) && Object.hasOwn(trials,trial))
  console.log(JSON.stringify(replay(action,variants[name],trials[trial]),null,2))
}else{
  const rows=[]
  for(const [sample,options] of Object.entries(trials)){
    for(const profile of profiles){
      for(const [policy,config] of Object.entries(variants)){
        const {metrics,trace,daily}=replay(profile,config,options)
        assert.ok(metrics.used<=metrics.slots)
        assert.deepEqual(trace.filter(t=>t.model).map(t=>t.target),
          cards.slice(0,metrics.introduced).map(c=>c.es))
        assert.ok(trace.every(t=>!t.support || !t.independent))
        assert.ok(trace.every(t=>t.type!=='full' || !t.support))
        assert.ok(daily.some(d=>d.due>d.skipped))
        if(profile==='fast'){
          assert.equal(metrics.independent,metrics.correct)
          assert.ok(metrics.introduced>0 && metrics.transfer>0)
        }
        if(profile==='aided')assert.equal(metrics.correct,0)
        if(profile==='returning')assert.equal(daily[7].day,8+(options.breakDays??10))
        if(policy==='direct' || policy==='related'){
          assert.equal(metrics.starvation,0)
          assert.equal(metrics.cycles,0)
          assert.ok(metrics.probes<=2)
          if(profile==='recurring')assert.ok(metrics.offers>0 && metrics.unaided>0)
        }
        rows.push({sample,policy,...metrics})
      }
    }
  }
  const csv=[Object.keys(rows[0]),...rows.map(Object.values)].map(r=>r.join(',')).join('\n')+'\n'
  const path=new URL('./results.csv',import.meta.url)
  if(action==='--record')writeFileSync(path,csv)
  else assert.equal(csv,readFileSync(path,'utf8'))
  const baseline=rows.filter(r=>r.policy==='current')
  console.log(rows.length+' replays. Each aggregate covers '+baseline.length+' histories.')
  const sums=Object.keys(rows[0]).filter(k=>!['sample','policy','profile','longestWait','finish','starvation'].includes(k))
  console.log(['policy','worstWait','improvedWait','worseWait',...sums].join(','))
  for(const policy of Object.keys(variants)){
    const group=rows.filter(r=>r.policy===policy)
    const waits=group.map(r=>r.longestWait)
    const better=waits.filter((w,i)=>w<baseline[i].longestWait).length
    const worse=waits.filter((w,i)=>w>baseline[i].longestWait).length
    console.log([policy,Math.max(...waits),better,worse,
      ...sums.map(key=>group.reduce((a,r)=>a+r[key],0))].join(','))
  }
}
