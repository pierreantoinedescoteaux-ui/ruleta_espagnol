// Synthetic profiles only. Never persist a typed answer.
import {readFileSync,existsSync,writeFileSync,renameSync} from 'node:fs'
import {createInterface} from 'node:readline'
import {catalog} from './catalog.mjs'
import {course} from './tasks.mjs'
import {mission} from './mission.mjs'
import {indexAnswers,interpret} from './conversation.mjs'
import {start,next,focus,back,restore,save,submit,revise} from './tutor.mjs'

const [file,stage='63']=process.argv.slice(2)
const bank=course(catalog(stage)),index=indexAnswers(bank)
const loaded=file&&existsSync(file)?JSON.parse(readFileSync(file,'utf8')):null
let s=loaded?restore(loaded.state):start(),day=loaded?.day??1,seq=loaded?.seq??0
let active=loaded?.active,help=loaded?.help??[],challenge=loaded?.challenge
const goals={'/pluie':bank.replies[0],'/envie':bank.byKey.get('desire').full[0],
  '/durée':bank.byKey.get('duration').full[0]}
function persist(){
  if(!file)return
  writeFileSync(file+'.new',JSON.stringify({state:save(s),day,seq,active,help,challenge}),{flag:'wx'})
  renameSync(file+'.new',file)
}
function pick(){
  if(s.focus)return next(bank,s,day)
  if(active&&goals[active]){
    const goal=goals[active]
    return challenge?mission(bank,s,goal,day):goal
  }
  return next(bank,s,day)
}
function show(t){
  console.log('\nJour',day,'·',s.options.practice==='spoken'?'oral simulé':'silence','·',s.focus?'révision':'parcours')
  if(t?.skip){console.log(t.skip,'/retour');return}
  if(!t){console.log('Fin de série. Reviens plus tard ou choisis une révision.');return}
  console.log(t.why??'Conversation choisie.',t.opening??'',t.model??t.cue)
  if(t.offer)console.log('Un indice est disponible avec /indice.')
  if(help.includes('full'))console.log('Modèle consulté.',t.models[0])
  else if(help.length)console.log('Indice',bank.byKey.get(t.target)?.tip)
  // Display can be abandoned before submit. Save disclosure, not an attempt.
  for(const k of new Set([...(t.exposed??[]),...t.supplied,
    ...(help.includes('full')?t.skills:help)]))s.exposure[k]=day
  persist()
  console.log(t.new?'Entrée pour essayer sans modèle.':'Ta réponse en espagnol')
}
console.log('Profil fictif. /pluie · /envie · /durée · /préparer · /passé · /retour · /jour · /semaine · /indice · /aide · /sans · /annuler · /silence · /quitter')
show(pick())
for await(const line of createInterface({input:process.stdin})){
  const action=line.trim(),t=pick()
  if(action==='/quitter')break
  if(action==='/aide'&&t&&!t.skip)help=['full']
  else if(action==='/indice'&&t&&!t.skip)help=[t.target]
  else if(action==='/sans'){s.options.help='off';help=[]}
  else if(action==='/silence')s.options.practice=s.options.practice==='spoken'?'quiet':'spoken'
  else if(action==='/annuler'&&s.log.length){s=revise(s,s.log.at(-1).id);help=[]}
  else if(action.startsWith('/')){
    if(action==='/retour'){back(s);active=undefined}
    if(action==='/passé')focus(s,['abrir|pret|0','abrir|pret|1'],'focused-past')
    if(goals[action]||action==='/préparer'){
      back(s)
      challenge=action==='/préparer'
      active=challenge?'/pluie':action
    }
    if(action==='/jour')day++
    if(action==='/semaine')day+=7
    help=[]
  }else if(t&&!t.skip&&(action||t.new)){
    const [actual,o]=interpret(index,t,action,help)
    const e=submit(s,actual,o,String(++seq),day)
    if(!e){console.log('Réponse hors série.');continue}
    if(!t.new){
      const problem=e.penalty[0]??e.diagnostic[0]
      const feedback=problem?bank.byKey.get(problem)?.tip:
        e.message==='met'?'Message compris.':'Je ne peux pas vérifier cette réponse.'
      if(problem)s.exposure[problem]=day
      console.log(feedback??'Revois la forme.',e.shown.length?'À revoir sans aide.':'')
    }
    if(!challenge||t.lane==='mission'||t.lane==='transfer')active=undefined
    help=[]
  }
  persist()
  show(pick())
}
