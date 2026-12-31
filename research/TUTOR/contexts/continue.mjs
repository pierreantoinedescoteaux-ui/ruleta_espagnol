// Is the new material reached when only Continue controls the order?
// This is service capacity under cooperative synthetic answers, not learning.
import {catalog} from '../catalog.mjs'
import {next,start,save,restore,submit,request} from '../tutor.mjs'
import {present} from '../present.mjs'
import {indexAnswers,interpret} from '../conversation.mjs'
import {compile} from './bank.mjs'
import {deliver,protect} from './deliver.mjs'
import {speaker} from './speaker.mjs'
import assert from 'node:assert/strict'
const cards=catalog(63),{bank,choices}=compile(cards)
const index=indexAnswers(bank),say=speaker(cards)
const topics=keys=>new Set([...keys].map(k=>bank.byKey.get(k).card?.topics[0]).filter(Boolean)).size
function run(resume,turns,source,guard=true){
  let s=start()
  const served=new Set(),later=new Set(),earned=new Set(),all=new Set(),late=new Set()
  const primary=new Map(),chains=new Set()
  const log=[]
  function take(q,day,answer){
    present(bank,s,q,day)
    const [t,o]=interpret(index,q,answer)
    const e=submit(s,t,o,'e'+s.log.length,day)
    assert(e)
    return e
  }
  if(resume)for(const k of bank.path){
    const q=request(bank,s,k,'due',0)
    take(q,0,q.models[0])
  }
  let unknown=0,accepted=0
  const firstAttempt=new Map(),failed=[]
  for(let day=1;day<=180;day++){
    if(day<82||day>94)for(let i=0;i<turns;i++){
      const raw=next(bank,s,day)
      if(!raw)break
      const q=deliver(bank,guard?protect(bank,s,raw,day):raw)
      const k=q.target
      const visible=q.constraint&&q.context!=='découverte'&&q.context!=='souhait'&&source==='visible'
      const answer=visible?say(q.opening,q.cue):q.models[0]
      const before=s.memory[k]?.transfers??0
      const e=take(q,day,answer)
      if(visible){
        if(e.credit.includes(k))accepted++
        else {unknown++;failed.push([day,bank.byKey.get(k).card.es,e.message,e.shown.includes(k)])}
      }
      if(q.new)all.add(k)
      if(!q.fact?.carrier)continue
      served.add(k)
      if(day>90)late.add(k)
      const [first,last]=choices.get(k)
      if(q.object===last.object&&!firstAttempt.has(k)){
        firstAttempt.set(k,{day,prior:primary.get(k),fresh:e.fresh,shown:e.shown.includes(k),
          recent:e.recent?.includes(k),hit:e.credit.includes(k)})
      }
      if(!e.credit.includes(k))continue
      if(q.object===first.object)primary.set(k,day)
      if(q.object!==last.object)continue
      later.add(k)
      if(s.memory[k].transfers>before){
        earned.add(k)
        if(day-primary.get(k)>=7)chains.add(k)
      }
    }
    if(day%30===0){
      s=restore(save(s))
      log.push([all.size,served.size,earned.size,chains.size])
    }
  }
  const unresolved=[...served].filter(k=>!chains.has(k)).map(k=>[bank.byKey.get(k).card.es,firstAttempt.get(k)??'waiting'])
  return {guard,failed,unresolved,resume,turns,source,events:s.log.length,new:all.size,supplement:served.size,
    secondary:later.size,delayed:earned.size,paired:chains.size,topics:topics(chains),
    afterDay90:late.size,accepted,unknown,log}
}
for(const args of [[false,12,'visible'],[true,48,'visible',false],[true,48,'visible'],[true,48,'key'],[true,37,'visible',false],[true,37,'visible']]){
  if(process.argv[2]&&args[1]!==Number(process.argv[2]))continue
  console.log(JSON.stringify(run(...args)))
}
