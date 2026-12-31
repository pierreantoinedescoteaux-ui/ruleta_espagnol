import {writeFileSync} from 'node:fs'
import {present} from './present.mjs'
import {catalog} from './catalog.mjs'
import {course,norm,observe} from './tasks.mjs'
import {infer,conversations,indexAnswers,interpret} from './conversation.mjs'
import {start,submit,request} from './tutor.mjs'
import {scenarios} from './scenarios.mjs'

const stage=Number(process.argv[2]),out=process.argv[3]
if(!out)throw Error('node research/TUTOR/census.mjs STAGE OUTPUT_DIRECTORY')
const cards=catalog(stage), before=performance.now(), bank=course(cards)
const build=performance.now()-before
const index=indexAnswers(bank)
const metrics={},topics={},types={},reasons={},seen=new Map(),used=new Set(),rows=[],samples=[]
const write=(file,data)=>writeFileSync(out+'/'+file,typeof data==='string'?data:JSON.stringify(data,null,1)+'\n')
const group=(obj,k)=>obj[k]??={keys:0,lexical:0,gap:0,sentence:0,reply:0,open:0,permissive:0,novel:0}
const fold=x=>norm(x).normalize('NFD').replace(/\p{M}/gu,'').replace(/^(el|la|un|los|las|una) /,'').replace(/e?s$/,'')
for(const c of cards){
  const {key,stage:batch}=c,topic=c.topics[0]
  const row=bank.byKey.get(key)
  const s=start()
  for(const k of ['number','plan','gustar-past','desire']){
    const q=bank.byKey.get(k).basic
    submit(s,q,observe(q,q.models[0]),k,1)
  }
  const q=request(bank,s,key,'new',1)
  present(bank,s,q,1)
  submit(s,q,observe(q,q.models[0]),'intro',1)
  const recall=request(bank,s,key,'due',2)
  present(bank,s,recall,2)
  submit(s,recall,observe(recall,recall.models[0]),'check',2)
  const combined=request(bank,s,key,'due',5)
  present(bank,s,combined,5)
  const e=submit(s,combined,observe(combined,combined.models[0]),'use',5)
  const later=request(bank,s,key,'transfer',14)
  present(bank,s,later,14)
  const [t,o]=interpret(index,later,later.models[0])
  const delayed=submit(s,t,o,'later',14)
  const near=[c.es,c.fr,c.example].filter(Boolean).map(fold)
  const novel=!c.overlap.length&&!near.some(x=>seen.has(x)&&seen.get(x)<batch)
  for(const x of near)if(!seen.has(x))seen.set(x,batch)
  const counts={keys:1,lexical:+!!e.credit.includes(key),gap:+!!row.gaps.length,
    sentence:+row.full.some(t=>t.format==='sentence'),reply:+!!combined.fact,
    open:+!!(later.open&&later.fact&&delayed.credit.includes(key)&&s.memory[key].transfers),
    permissive:+!!conversations(c,infer(c,'loose')).length,novel:+novel}
  for(const g of [group(metrics,batch),group(topics,topic),group(types,row.type)])
    for(const k in counts)g[k]+=counts[k]
  const family=combined.format
  const output=[combined.opening,combined.cue].filter(Boolean).join(' ')
  const reason=!counts.lexical?'visible target or unverified span':used.has(norm(output))?'ambiguous repeated cue':null
  rows.push(reason?{key,batch,skip:reason}:{key,batch,family,output})
  used.add(norm(output))
  if(reason)reasons[reason]=(reasons[reason]??0)+1
  samples.push({key,batch,topic,type:row.type,novel,reason,family,output,model:combined.models[0],
    challenge:later.opening??later.cue,answer:later.models[0],...counts})
}
const {observations,traces}=scenarios(bank)
write('coverage.jsonl',rows.map(x=>JSON.stringify(x)).join('\n')+'\n')
write('observations.json',observations)
write('traces.json',traces)
write('samples.jsonl',samples.map(x=>JSON.stringify(x)).join('\n')+'\n')
write('reach.json',{metrics,topics,types,reasons})
console.log({stage,build,elapsed:performance.now()-before,rss:process.memoryUsage().rss,metrics,reasons})
