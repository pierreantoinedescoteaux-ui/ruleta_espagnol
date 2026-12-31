// Prediction only. Never read the reference judgments in the scoring process.
import {imported} from './import-forms.mjs'
import {readFileSync} from 'node:fs'
import {catalog} from './catalog.mjs'
import {course,observe,norm} from './tasks.mjs'
import {interpret,indexAnswers,infer} from './conversation.mjs'
import {present} from './present.mjs'
import {next,start,submit,request,save,restore} from './tutor.mjs'
import {keyFor} from '../../js/stars.js'
const [pack,questions]=process.argv.slice(2)
const load=p=>readFileSync(p,'utf8').trim().split('\n').filter(Boolean).map(x=>JSON.parse(x))
const old=catalog(63)
const rows=load(pack).map(c=>({...c,key:keyFor(c),topics:[c.topic]}))
const seen=new Set(old.flatMap(c=>[c.es,c.fr,c.example].filter(Boolean).map(norm)))
const fresh=new Set(rows)
const discover=c=>fresh.has(c)&&!process.env.BASIC_ONLY?imported(c):infer(c)
const bank=course([...old,...rows],[],discover),index=indexAnswers(bank)
const pairs=[]
for(const c of rows){
  const k=c.key, row=bank.byKey.get(k)
  const log={topic:c.topic,key:k,overlap:[c.es,c.fr,c.example].some(x=>x&&seen.has(norm(x)))}
  pairs.push(log)
  if(row.card!==c){log.skip='duplicate';continue}
  const s=start()
  function play(q,d,help=[]){
    present(bank,s,q,d,help)
    const [a,o]=interpret(index,q,q.models[0],help)
    return submit(s,a,o,'event'+s.log.length,d)
  }
  for(const skill of ['number','plan','desire','gustar-past','condition'])play(bank.byKey.get(skill).basic,127)
  play(request(bank,s,k,'new',128),128)
  log.recall=play(request(bank,s,k,'due',129),129).credit.includes(k)
  const a=request(bank,s,k,'due',134), first=play(a,134)
  const b=request(bank,s,k,'transfer',150)
  const copy=restore(save(s))
  present(bank,copy,b,150,['full'])
  const assisted=submit(copy,b,observe(b,b.models[0]),'assisted',150)
  const late=play(b,150)
  log.cue=a.cue
  log.model=a.models[0]
  log.opening=b.opening
  log.intention=b.cue
  log.reply=b.models[0]
  log.loose=!!infer(c,'loose')
  if(assisted.credit.length)throw Error('copy credited')
  if(!first.credit.includes(k)||!late.credit.includes(k))log.skip='unobserved'
  else if(!a.fact||!b.fact||!b.open)log.skip='no pair'
  else if(!s.memory[k].transfers)log.skip='no new use'
}
const open=[...bank.byKey.values()].flatMap(r=>r.full).find(t=>t.fact?.noun&&t.skills.includes('number'))
const predictions=load(questions).map(({answer})=>{
  const s=start()
  const [t,o]=interpret(index,{...open,open:true},answer)
  const e=submit(s,t,o,'reply',170)
  const immediate=next(bank,s,170)
  const details={answer,credit:e.credit,penalty:e.penalty,pending:e.pending,next:immediate?.target}
  if(s.follow?.kind==='meaning'){
    const check=(day,help=[])=>{
      const p=restore(save(s)),q=next(bank,p,day)
      present(bank,p,q,day,help)
      const [,reading]=interpret(index,q,q.models[0],help)
      return submit(p,q,reading,'separate',day).credit
    }
    if(check(170).length||check(171,['full']).length||!check(171).includes(immediate.target))
      throw Error('Diagnostic exposure or unobservable question')
    details.check=immediate.cue
  }
  return details
})
console.log(JSON.stringify({pairs,predictions},null,1))
