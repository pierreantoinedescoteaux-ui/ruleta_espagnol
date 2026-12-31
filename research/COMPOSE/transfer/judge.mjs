import {readFileSync,writeFileSync} from 'node:fs'
import {trial,interpret} from './lab.mjs'
import {observe} from './read.mjs'
import {norm} from './parts.mjs'

const lines=file=>readFileSync(file,'utf8').trim().split('\n').map(s=>JSON.parse(s))
const here=name=>new URL(name,import.meta.url)
export function loadTrial(cards){
  return trial(es=>cards.find(c=>c.es===es),lines(here('./spans.jsonl')))
}
// The reviewer supplied these cue identities before sealing the replies.
// Use the independently provided prompt only to recover the assigned task.
const equivalent = new Map([['S’il pleut demain, je vais mettre les bottes rouges que j’ai achetées hier parce que je les aime mieux que les noires.',
  'Si demain il pleut, je vais mettre les bottes rouges que j’ai achetées hier parce qu’elles me plaisent plus que les noires.']])
export function lookup(tasks,fr){
  const key=s=>norm(s).replaceAll("'",'’')
  const cue=equivalent.get(fr)||fr
  const task=tasks.find(t=>key(t.fr)===key(cue))
  if(!task)throw Error('Unmapped intent '+cue)
  return task
}
export function predict(t,answer,mode){
  if(mode==='exact'&&norm(t.es)!==norm(answer))return {message:'unknown',grammar:'unknown',evidence:{}}
  return (mode==='hybrid'?interpret:observe)(t,answer)
}
export function audit(rows,tasks){
  const out={}
  for(const mode of ['exact','spans','hybrid'])for(const {fr,es,group,message,grammar,target,state} of rows){
    const t=lookup(tasks,fr)
    const p=predict(t,es,mode)
    const key=mode+'-'+group
    const counts=out[key]??={n:0,good:0,met:0,wrong:0,falseAccept:0,falseReject:0,unknown:0,
      grammarMiss:0,grammarFalse:0,unknownGrammar:0,eligible:0,credit:0,falseCredit:0,ambiguousCredit:0,miss:0,found:0}
    const got=p.evidence[target]
    counts.n++
    if(message==='met')counts.good++
    if(message==='changed')counts.wrong++
    if(p.message==='met')message==='met'?counts.met++:counts.falseAccept++
    if(p.message==='changed'&&message==='met')counts.falseReject++
    if(p.message==='unknown')counts.unknown++
    if(p.grammar==='unknown')counts.unknownGrammar++
    if(grammar==='error'&&p.grammar==='ok')counts.grammarMiss++
    if(grammar==='ok'&&p.grammar==='error')counts.grammarFalse++
    if(state==='independent')counts.eligible++
    if(got==='independent')state==='independent'?counts.credit++:['unknown','probe'].includes(state)?counts.ambiguousCredit++:counts.falseCredit++
    if(state==='miss')counts.miss++
    if(got==='miss'&&state==='miss')counts.found++
  }
  return out
}
if(process.argv[1]===new URL(import.meta.url).pathname){
  const [catalog,file,log]=process.argv.slice(2)
  const tasks=loadTrial(lines(catalog))
  if(!file)console.table(tasks.map(({es,fr})=>({es,fr})))
  else{
    const rows=JSON.parse(readFileSync(file))
    const predictions=rows.map(({fr,es})=>predict(lookup(tasks,fr),es,'hybrid'))
    if(log)writeFileSync(log,JSON.stringify(predictions),{flag:'wx'})
    console.log(JSON.stringify(audit(rows,tasks),null,2))
  }
}
