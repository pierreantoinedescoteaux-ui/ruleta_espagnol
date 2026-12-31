import {readFileSync} from 'node:fs'
import {course} from './bank.mjs'
import {start,next,offer,submit,choose} from './tutor.mjs'

const bank=course()
function decide({task,observation,mode,day,practice}){
  const s=start({quiet:practice==='quiet'})
  const t=bank.tasks.get('rain')
  const mapped={...t,context:task.context,cue:task.fr,model:task.es||t.model,skills:['number','color','pronoun']}
  const b={...bank,tasks:new Map(bank.tasks)}
  b.tasks.set(t.id,mapped)
  const event=offer(s,b,mapped,1,'conversation')
  const {credit,penalty}=submit(s,b,event.id,observation)
  if(mode==='focused-past')choose(s,b,{keys:[...b.order].filter(k=>k.includes('|pret|')),scope:mode})
  const p=next(s,b,day)
  const q=b.tasks.get(p.task)
  return {credit,penalty,next:[q.opening,q.cue].filter(Boolean).join(' — '),why:p.reason,target:p.target,
    scope:p.scope,context:q.context,help:p.help,new:p.new}
}
console.log(JSON.stringify(JSON.parse(readFileSync(0,'utf8')).map(r=>process.argv[2]==='decide'?decide(r):{})))
