import {readFileSync} from 'node:fs'
import {course} from './tasks.mjs'
import {start,submit,focus,next,request} from './tutor.mjs'
const bank=course()
export function decide({task,observation,day,mode,practice}){
  const s=start({practice})
  const skills=['number','color','pronoun']
  const t={...task,target:'number',skills,format:'reply',cue:task.fr}
  const e=submit(s,t,observation??{},'reply',mode==='delayed'?1:day)
  if(!e)return {skip:'invalid clock'}
  if(mode==='focused-past')focus(s,['abrir|pret|0','abrir|pret|1'],mode)
  if(mode==='review-finished')s.resume=true
  const q=mode==='delayed'?request(bank,s,t.target,'transfer',day):next(bank,s,day)
  if(!q)return {skip:'no available task'}
  return {credit:e.credit,penalty:e.penalty,next:[q.opening,q.cue,q.model].filter(Boolean).join(' '),
    why:q.why,target:q.target,scope:q.scope,context:q.context,help:q.help,new:q.new}
}
if(process.argv[2]==='decide')console.log(JSON.stringify(JSON.parse(readFileSync(0,'utf8')).map(decide)))
