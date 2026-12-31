// Exposure is a display event. Task, word, successful production and later
// changed purpose have separate denominators. Never print a learner profile.
import {writeFileSync} from 'node:fs'
import {catalog} from '../catalog.mjs'
import {course,norm} from '../tasks.mjs'
import {scenarios} from '../scenarios.mjs'
import {start,submit,focus,request} from '../tutor.mjs'
import {indexAnswers} from '../conversation.mjs'
import {present} from '../present.mjs'
import {prepare} from './board.mjs'
import {read,route} from './continue.mjs'
import {invite} from './invitation.mjs'
import {material} from './dependencies.mjs'
import assert from 'node:assert/strict'

const [stage,dir]=process.argv.slice(2)
const cards=catalog(stage),a=performance.now()
const bank=material(course(cards)),board=prepare(bank),reader=indexAnswers(bank)
const ms=performance.now()-a,rows=[],samples=[],seen=new Set(),totals={},topics={},types={}
const write=(file,data)=>writeFileSync(dir+'/'+file,(Array.isArray(data)?
  data.map(x=>JSON.stringify(x)).join('\n'):JSON.stringify(data,null,1))+'\n',{flag:'wx'})
function record(dict,key,flags){
  const group=dict[key]??={}
  for(const [field,value] of Object.entries(flags))group[field]=(group[field]??0)+Number(value)
}
for(const {key,stage:batch,topics:subjects,overlap} of cards){
  const row=bank.byKey.get(key),s=start()
  const take=(q,day,text=q.models[0])=>{
    present(bank,s,q,day)
    const [actual,o]=read(reader,q,text)
    return submit(s,actual,o,'e'+s.log.length,day)
  }
  for(const k of ['number','plan','gustar-past','desire'])take(bank.byKey.get(k).basic,s.log.length)
  const intro=request(bank,s,key,'new',5)
  assert.equal(take(intro,5,'').credit.length,0)
  focus(s,[key])
  const first=route(board,s,6)
  const tested=take(first,6).credit.includes(key)
  focus(s,[key])
  const q=route(board,s,8)
  const credit=take(q,8).credit.includes(key)
  const later=invite(bank,s,request(bank,s,key,'transfer',17))
  const delayed=take(later,17)
  const output=[q.opening,q.cue].filter(Boolean).join(' ')
  const skip=!tested?'no hidden first recall':!credit?'no independent use':
    seen.has(norm(output))?'duplicate cue':undefined
  const reply=q.format==='reply',partner=reply&&later.opening&&later.opening!==q.opening
  const fresh=!!(partner&&!skip&&delayed.credit.includes(key)&&s.memory[key]?.transfers)
  const flags={cards:1,first:tested,unique:!skip,reply:reply&&!skip,changed:fresh,withoutExactOverlap:fresh&&!overlap.length}
  rows.push(skip?{key,batch,skip}:{key,batch,output,family:q.format})
  if(!skip)seen.add(norm(output))
  for(const [bucket,name] of [[totals,batch],[topics,subjects[0]],[types,row.type]])record(bucket,name,flags)
  samples.push({key,batch,topic:subjects[0],skip,output,model:q.models[0],
    next:[later.opening,later.cue].filter(Boolean).join(' '),es:later.models[0],...flags})
}
const {observations,traces}=scenarios(bank)
write('observations.json',observations)
write('traces.json',traces)
write('coverage.jsonl',rows)
write('samples.jsonl',samples)
write('reach.json',{totals,topics,types})
console.log(JSON.stringify({stage,ms,rss:process.memoryUsage().rss,elapsed:performance.now()-a,totals}))
