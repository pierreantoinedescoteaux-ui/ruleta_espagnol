// Optional local timing. Input import, compilation and warm selection are separate.
import {catalog} from '../catalog.mjs'
import {next,start,save,request} from '../tutor.mjs'
import {indexAnswers} from '../conversation.mjs'
import {present,answer as respond} from './session.mjs'
import {compile} from './bank.mjs'
import {deliver,reserve} from './deliver.mjs'
const startMs=performance.now()
const cards=catalog(63)
const readMs=performance.now()
const {bank,choices}=compile(cards),index=indexAnswers(bank)
const ready=performance.now()
const s=start(),latency=[]
function answer(t,day){
  present(bank,s,t,day)
  respond(index,s,t,t.models[0],day)
}
for(const k of bank.path)answer(request(bank,s,k,'due',0),0)
for(let i=0;i<640;i++){
  const day=10+Math.floor(i/32)
  const timer=performance.now()
  const t=deliver(bank,reserve(bank,choices,s,next(bank,s,day),day))
  latency.push(performance.now()-timer)
  answer(t,day)
}
latency.sort((a,b)=>a-b)
const q=p=>Math.round(latency[Math.floor(p*latency.length)]*100)/100
console.log(JSON.stringify({importMs:Math.round(readMs-startMs),buildMs:Math.round(ready-readMs),
  turns:latency.length,p50ms:q(.5),p95ms:q(.95),p99ms:q(.99),
  stateEvents:s.log.length,stateBytes:Buffer.byteLength(save(s)),rss:process.memoryUsage().rss}))
