// Connect only the named first-round exports. Exercise raw text separately
// from known observations. Compare each feed through the same state update.
import {readFileSync} from 'node:fs'
import {start,submit,next} from './tutor.mjs'
import {course,task} from './tasks.mjs'
const root=process.argv[2]+'/research/'
const {realize}=await import(root+'COMPOSE/engine.mjs')
const {duration}=await import(root+'COMPOSE/duration.mjs')
const {assess}=await import(root+'COMPOSE/check.mjs')
const examples=JSON.parse(readFileSync(root+'REUSE/examples.json'))
const bank=course()
const inputs=[
 ['gustar','las botas','present','number','Me gustan las botas','independent'],
 ['gustar','los conciertos','present','number','Me gusta los conciertos','miss'],
 ['gustar','los libros','present','number','Los libros me gustan','independent'],
 ['gustar','los libros','present','number','Me gustan mucho los libros','independent'],
 ['gustar','el vestido','ayer','gustar-past','Ayer me gustó el vestido','independent'],
 ['tener ganas de','correr','-','desire','Tengo ganas de correr','independent'],
 ['tener ganas de','correr','-','desire','Quiero correr','bypassed'],
 ['esperar','veinte minutos','ongoing','duration','Espero desde hace veinte minutos','independent'],
 ['esperar','veinte minutos','ongoing','duration','Hace veinte minutos que espero','bypassed'],
 ['ponerse','las botas','mañana','pronoun','Mañana me voy a poner las botas','independent'],
 ['ponerse','el vestido','mañana','pronoun','Mañana voy a poner el vestido','probe'],
 ['ponerse','el abrigo','mañana','pronoun','Mañana voy a ponerme el abrigo','shown']
]
function run(t,o){
  const s=start()
  const e=submit(s,t,o,'answer',1)
  const q=next(bank,s,1)
  return {credit:e.credit,penalty:e.penalty,follow:q?.target,exercise:q?.cue}
}
const rows=[]
for(const [verb,argument,time,k,answer,want] of inputs){
  const external=realize({verb,argument,time,person:'je',modifier:'-'},duration)
  if(!external){rows.push({verb,argument,skip:'no task'});continue}
  const t=task(k,argument,external.fr,external.models[0],{format:'reply'})
  const help=want==='shown'?['full']:[]
  const a=assess({...external,changed:external.changed??[]},answer,!!help.length)
  const actual=a.independent?'independent':a.message==='y'&&a.target==='n'?'bypassed':
    a.grammar==='n'&&k==='number'?'miss':a.target==='y'?'shown':'unknown'
  const feed=signal=>run(t,{evidence:{[k]:signal},help,message:a.message==='y'?'met':'unknown'})
  rows.push({answer,cue:t.cue,want,actual,verified:feed(want),inferred:feed(actual),
    missing:run(t,{}),noisy:run(t,{uncertain:true,evidence:{[k]:'independent'}})})
}
const quantity=examples.map(r=>{
  const q=task(r.skill,r.task,r.cue,r.replies[0].es,{supplied:[r.skill],opening:r.opening})
  return {prompt:q.opening,...run(q,{message:'met',evidence:{[r.skill]:'independent'}})}
})
console.log(JSON.stringify({rows,quantity},null,2))
