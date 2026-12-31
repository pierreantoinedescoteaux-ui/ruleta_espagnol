import {readFileSync,existsSync,writeFileSync,renameSync} from 'node:fs'
import {createInterface} from 'node:readline'
import {catalog} from '../catalog.mjs'
import {course} from '../tasks.mjs'
import {extend} from '../extend.mjs'
import {session} from './continue.mjs'

const [file,stage='63',additional]=process.argv.slice(2)
if(file?.startsWith('-')){
  console.log('node research/TUTOR/horizon/play.mjs [nouveau-profil-fictif.json] [63] [ajouts.jsonl]')
  process.exit(file==='--help'?0:1)
}
const cards=catalog(stage)
const bank=additional?extend(cards,readFileSync(additional,'utf8')).bank:course(cards)
const raw=file&&existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{}
const tutor=session(bank,raw.snapshot)
let seq=raw.seq??0
const ops=new Map(Object.entries({
  '/pluie':['goal','number'],'/envie':['goal','desire'],'/durée':['goal','duration'],
  '/passé':['focus',['abrir|pret|0','abrir|pret|1']],'/retour':['back'],'/passer':['pass'],
  '/jour':['advance',1],'/semaine':['advance',7],'/aide':['model'],'/indice':['hint'],
  '/sans':['decline'],'/silence':['quiet'],'/annuler':['undo']
}))
console.log('Profil fictif.',...ops.keys(),'/présent abrir · /passé salir · /thème … · /quitter')
function review(cmd){
  const split=cmd.indexOf(' ')
  const key=cmd.slice(0,split),filter=cmd.slice(split+1).trim()
  const tense=key==='/présent'?'pres':'pret'
  const keys=bank.path.filter(k=>{
    const row=bank.byKey.get(k)
    return key==='/thème'?row.card?.topics.includes(filter):
      row.basic.inf===filter&&row.basic.tense===tense
  })
  if(!keys.length){console.log('Sélection indisponible.');return}
  show(tutor.act('focus',keys))
}
function show(q){
  console.log('\nJour '+q.day,q.end??q.scope,q.why??'',q.opening??'',q.cue??'',q.tip??'')
  if(q.teach)console.log('Entrée pour continuer.')
  if(file){
    writeFileSync(file+'.new',JSON.stringify({seq,snapshot:tutor.snapshot()}),{flag:'wx'})
    renameSync(file+'.new',file)
  }
}
show(tutor.show())
for await(const line of createInterface({input:process.stdin})){
  const cmd=line.trim()
  if(cmd==='/quitter')break
  if(/^\/(présent|passé|thème) /.test(cmd))review(cmd)
  else if(ops.has(cmd))show(tutor.act(...ops.get(cmd)))
  else if(!cmd.startsWith('/')){
    const result=tutor.answer(cmd,'turn'+(++seq))
    if(result)console.log(result.feedback)
    show(tutor.show())
  }
}
