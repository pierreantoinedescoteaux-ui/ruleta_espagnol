// Synthetic profiles only. Never persist the typed answer.
import {readFileSync,existsSync,writeFileSync,renameSync} from 'node:fs'
import {createInterface} from 'node:readline'
import {catalog} from './catalog.mjs'
import {course} from './tasks.mjs'
import {indexAnswers,interpret} from './conversation.mjs'
import {start,next,focus,back,restore,save,submit,revise} from './tutor.mjs'

const [file,stage='51']=process.argv.slice(2)
const bank=course(catalog(stage)),index=indexAnswers(bank)
const loaded=file&&existsSync(file)?JSON.parse(readFileSync(file,'utf8')):null
let s=loaded?restore(loaded.state):start(),day=loaded?.day??1,seq=loaded?.seq??0
let active=loaded?.active,help=loaded?.help??[]
function persist(){
  if(!file)return
  writeFileSync(file+'.new',JSON.stringify({state:save(s),day,seq,active,help}),{flag:'wx'})
  renameSync(file+'.new',file)
}
function pick(){
  if(active==='pluie')return bank.replies[0]
  return next(bank,s,day)
}
function show(){
  const t=pick()
  console.log('\nJour',day,'·',s.options.practice==='spoken'?'oral simulé':'silence','·',s.focus?'révision':'parcours')
  if(t?.skip){console.log(t.skip,'/retour');return}
  if(!t){console.log('Fin de série. Reviens plus tard ou choisis une révision.');return}
  console.log(t.why??'Conversation choisie.',t.model??'',t.opening??'',t.cue)
  if(t.offer)console.log('Un indice est disponible avec /aide.')
  if(help.length)console.log('Modèle consulté.',t.models[0])
  console.log(t.new?'Entrée pour essayer sans modèle.':'Ta réponse en espagnol')
}
console.log('Profil fictif. /pluie · /passé · /retour · /jour · /semaine · /aide · /sans · /annuler · /silence · /quitter')
show()
for await(const line of createInterface({input:process.stdin})){
  const action=line.trim(),t=pick()
  if(action==='/quitter')break
  if(action==='/aide'&&t&&!t.skip)help=['full']
  else if(action==='/sans')s.options.help='off'
  else if(action==='/silence')s.options.practice=s.options.practice==='spoken'?'quiet':'spoken'
  else if(action==='/annuler'&&s.log.length)s=revise(s,s.log.at(-1).id)
  else if(action.startsWith('/')){
    // A revealed model follows the learner through Back and reload.
    if(help.length&&t)submit(s,t,{help,message:'unknown'},String(++seq),day)
    if(action==='/retour'){back(s);active=undefined}
    if(action==='/passé'){active=undefined;focus(s,['abrir|pret|0','abrir|pret|1'],'focused-past')}
    if(action==='/pluie'){back(s);active='pluie'}
    if(action==='/jour')day++
    if(action==='/semaine')day+=7
    help=[]
  }else if(t&&!t.skip&&(action||t.new)){
    const [actual,o]=interpret(index,t,action,help)
    const e=submit(s,actual,o,String(++seq),day)
    if(!e){console.log('Réponse hors série.');continue}
    if(!t.new)console.log(e.message==='met'?'Message compris.':e.penalty.length?'Revois la forme.':'Réponse à préciser.',
      e.credit.length+' point(s) observé(s) sans aide.',e.shown.length?'À revoir sans aide.':'')
    active=undefined;help=[]
  }
  persist()
  show()
}
