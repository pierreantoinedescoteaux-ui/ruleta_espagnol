// Offline, fictional in-memory profile only. Choosing an intention is optional.
// Continue and all credit decisions use the ordinary TUTOR event loop.
import {createInterface} from 'node:readline'
import {catalog} from '../catalog.mjs'
import {next,start,request,submit} from '../tutor.mjs'
import {interpret,indexAnswers} from '../conversation.mjs'
import {present} from '../present.mjs'
import {compile} from './bank.mjs'
import {deliver,protect} from './deliver.mjs'
const {bank,choices}=compile(catalog(63))
const index=indexAnswers(bank)
const word=process.argv[2]??'diez minutos'
const key=[...choices.keys()].find(k=>bank.byKey.get(k).card.es===word)
if(!key){
  console.log('Choisis une expression dans la liste.')
  console.log([...choices.keys()].map(k=>bank.byKey.get(k).card.es).join(' · '))
  process.exit(0)
}
const [first,later]=choices.get(key)
const s=start()
let day=1,mode='goal',help=[],free=false
function pick(){
  if(mode==='continue'||s.follow)return protect(bank,s,next(bank,s,day),day)
  const performed=t=>s.log.find(e=>e.target===key&&e.object===t.object&&e.credit.includes(key))
  const prior=performed(first)
  const goal=prior?later:first
  if(performed(later))return
  for(const k of goal.skills){
    const m=s.memory[k]
    if(!m?.hits&&!m?.taught)return request(bank,s,k,'new',day)
    if((m.issue||!m.hits)&&m.lastDay<day)return request(bank,s,k,'due',day)
  }
  if(goal.skills.some(k=>!s.memory[k]?.hits||s.memory[k]?.issue))return
  if(prior){
    if(day-s.memory[key].lastDay<7)return
    return request(bank,s,key,'transfer',day)
  }
  return request(bank,s,key,'due',day)
}
function show(){
  const q=deliver(bank,pick(),{free})
  console.log('\nJour',day,'·',mode==='goal'?'objectif choisi':'parcours')
  if(!q){
    const done=s.log.some(e=>e.object===later.object&&e.credit.includes(key))
    console.log(done?'Échange terminé. /suite pour continuer.':'Pause. /jour ou /semaine pour avancer, /suite pour poursuivre le parcours.')
    return
  }
  present(bank,s,q,day,help)
  console.log(q.why??'',q.opening??'',q.model??q.cue)
  if(q.new)console.log('Entrée pour essayer sans modèle.')
  if(help.includes('full'))console.log('Modèle ·',q.models[0])
  else if(help.length)console.log(bank.byKey.get(q.target).tip)
  return q
}
console.log('Simulation privée · /aide /indice /jour /semaine /libre /objectif /suite /quitter')
let q=show()
for await(const line of createInterface({input:process.stdin})){
  const a=line.trim()
  if(a==='/quitter')break
  if(q&&a==='/aide')help=['full']
  else if(q&&a==='/indice')help=[q.target]
  else if(a.startsWith('/')){
    if(a==='/jour')day++
    if(a==='/semaine')day+=7
    if(a==='/objectif')mode='goal'
    if(a==='/suite')mode='continue'
    if(a==='/libre')free=!free
    help=[]
  }else if(q&&(q.new||a)){
    const [actual,o]=interpret(index,q,a,help)
    const e=submit(s,actual,o,'e'+s.log.length,day)
    if(!q.new)console.log(e.message==='met'?'Message compris.':'Réponse à préciser.',
      e.shown.length?'À reprendre sans aide.':'',e.pending.length?'Une autre tournure reste à pratiquer.':'')
    if(q.fact?.carrier)console.log('Réemplois différés de l’objectif ·',s.memory[key]?.transfers??0)
    help=[]
  }
  q=show()
}
