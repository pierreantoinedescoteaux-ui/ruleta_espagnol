// Optional adapter for the Horizon selector. The shared bridge remains the
// historical comparator. Link this file from a temporary --tutor checkout.
import {readFileSync} from 'node:fs'
import {start,focus,submit,request} from '../tutor.mjs'
import {course} from '../tasks.mjs'
import {route} from './continue.mjs'
import {prepare} from './board.mjs'
import {material} from './dependencies.mjs'
const board=prepare(material(course()))
export function decide({task,observation,practice,day,mode}){
  const s=start({practice})
  const reply={...task,format:'reply',skills:['number','color','pronoun'],target:'number',cue:task.fr}
  const e=submit(s,reply,observation??{},'turn',mode==='delayed'?1:day)
  if(!e)return {skip:'invalid clock'}
  if(mode==='focused-past')focus(s,['abrir|pret|0','abrir|pret|1'],mode)
  if(mode==='review-finished')s.resume=true
  const q=mode==='delayed'?request(board.bank,s,reply.target,'transfer',day):route(board,s,day)
  if(!q)return {skip:'empty bank'}
  const {why,target,scope,context,help}=q
  return {credit:e.credit,penalty:e.penalty,next:[q.opening,q.model??q.cue].filter(Boolean).join(' '),
    why,target,scope,context,help,new:q.new}
}
if(process.argv[2]==='decide')console.log(JSON.stringify(JSON.parse(readFileSync(0,'utf8')).map(decide)))
