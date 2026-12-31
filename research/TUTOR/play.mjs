// Synthetic profiles only. Never persist a typed answer.
import {readFileSync,existsSync,writeFileSync,renameSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {join} from 'node:path'
import {register,readTurn} from './feed.mjs'
import {createInterface} from 'node:readline'
import {extend} from './extend.mjs'
import {catalog} from './catalog.mjs'
import {course,norm} from './tasks.mjs'
import {present,disclose} from './present.mjs'
import {mission} from './mission.mjs'
import {indexAnswers,interpret} from './conversation.mjs'
import {start,next,focus,back,restore,save,submit,revise} from './tutor.mjs'

const [file,stage='63',addition,trace,provider]=process.argv.slice(2)
if(file?.startsWith('-')){
  console.log('node research/TUTOR/play.mjs [profil-fictif.json] [5|20|51|57|63] [ajouts.jsonl | --topics | --feed chaîne.json dossier-COMPOSE]')
  process.exit(file==='--help'?0:1)
}
const base=catalog(stage)
const linked=addition==='--feed'
const reviewed=addition==='--topics'?(await import('./contexts/bank.mjs')).compile(base):undefined
const render=reviewed?await import('./contexts/deliver.mjs'):undefined
const display=reviewed?(await import('./contexts/session.mjs')).present:present
const extra=addition&&!linked&&!reviewed?extend(base,readFileSync(addition,'utf8')):undefined
const feed=linked?register(base,JSON.parse(readFileSync(trace,'utf8')).discovered_propagation):undefined
// Explicit opt-in to a reviewed checkout. Never execute code named by a data record.
const reader=linked?(await import(pathToFileURL(join(provider,'research/COMPOSE/transfer/read.mjs')))).observe:null
const bank=reviewed?.bank??feed?.bank??extra?.bank??course(base),index=indexAnswers(bank)
const loaded=file&&existsSync(file)?JSON.parse(readFileSync(file,'utf8')):null
let s=loaded?restore(loaded.state):start(),day=loaded?.day??1,seq=loaded?.seq??0
let active=loaded?.active,help=loaded?.help??[],challenge=loaded?.challenge
const goals={'/pluie':bank.replies[0],'/envie':bank.byKey.get('desire').full[0],
  '/durée':bank.byKey.get('duration').full[0]}
if(reviewed){
  for(const [k,turns] of reviewed.choices){
    goals['/nouvelle-'+k]=turns[0]
    goals['/suite-'+k]=turns[1]
  }
  console.log('/nouvelle puis /suite + expression espagnole, par exemple /nouvelle diez minutos')
}
if(feed){
  for(const q of feed.accepted)goals['/situation-'+q.identity]=q
  console.log('/situation + sujet en français, par exemple /situation les bottes')
}
if(extra){
  const first=extra.extras[0]?.full.find(t=>extra.added.some(c=>c.key===t.object))??extra.extras[0]?.full[0]??bank.byKey.get(extra.added[0]?.key)?.full[0]
  if(first){goals['/atelier']=first;console.log('/atelier · situation ajoutée')}
}
function persist(){
  if(!file)return
  writeFileSync(file+'.new',JSON.stringify({state:save(s),day,seq,active,help,challenge}),{flag:'wx'})
  renameSync(file+'.new',file)
}
function choose(){
  if(s.focus)return next(bank,s,day)
  if(active&&goals[active]){
    const goal=goals[active]
    const q=challenge?mission(bank,s,goal,day):goal
    if(active.startsWith('/suite-')&&q?.lane==='mission')return {...q,open:true}
    return q
  }
  const q=next(bank,s,day)
  return reviewed&&q?render.reserve(bank,reviewed.choices,s,q,day):q
}
let current
function show(t){
  current=reviewed&&t?render.deliver(bank,t):t
  t=current
  console.log('\nJour',day,'·',s.options.practice==='spoken'?'oral simulé':'silence','·',s.focus?'révision':'parcours')
  if(t?.skip){console.log(t.skip,'/retour');return}
  if(!t){console.log('Fin de série. Reviens plus tard ou choisis une révision.');return}
  console.log(t.why??'Conversation choisie.',t.opening??'',t.model??t.cue)
  if(t.offer)console.log('Un indice est disponible avec /indice.')
  if(help.includes('full'))console.log('Modèle consulté.',t.models[0])
  else if(help.length)console.log('Indice',bank.byKey.get(t.target)?.tip)
  display(bank,s,t,day,help)
  persist()
  console.log(t.new?'Entrée pour essayer sans modèle.':'Ta réponse en espagnol')
}
console.log('Profil fictif. /pluie · /envie · /durée · /préparer · /passé · /présent + verbe · /thème + titre · /retour · /jour · /semaine · /indice · /aide · /sans · /annuler · /silence · /quitter')
show(choose())
for await(const line of createInterface({input:process.stdin})){
  const action=line.trim(),t=current
  if(action==='/quitter')break
  if(action==='/aide'&&t&&!t.skip)help=['full']
  else if(action==='/indice'&&t&&!t.skip)help=[t.target]
  else if(action==='/sans'){s.options.help='off';help=[]}
  else if(action==='/silence')s.options.practice=s.options.practice==='spoken'?'quiet':'spoken'
  else if(action==='/annuler'&&s.log.length){s=revise(s,s.log.at(-1).id);help=[]}
  else if(action.startsWith('/')){
    if(action==='/retour'){back(s);active=undefined}
    const form=action.match(/^\/(passé|présent)(?: (.+))?$/u)
    if(form){
      const tense=form[1]==='passé'?'pret':'pres'
      const keys=bank.path.filter(k=>bank.byKey.get(k).basic.tense===tense&&
        bank.byKey.get(k).basic.inf===(form[2]??'abrir'))
      if(keys.length)focus(s,keys,tense==='pret'?'focused-past':'focused-present')
      else console.log('Ce verbe est indisponible.')
    }
    if(action.startsWith('/thème ')){
      const keys=base.filter(c=>c.topics.some(t=>norm(t)===norm(action.slice(7)))).map(c=>c.key)
      if(keys.length)focus(s,keys,'focused-topic')
      else console.log('Ce thème est indisponible.')
    }
    const chosen=action.match(/^\/(nouvelle|suite) (.+)$/u)
    if(reviewed&&chosen){
      const key=[...reviewed.choices.keys()].find(k=>norm(bank.byKey.get(k).card.es)===norm(chosen[2]))
      if(key){back(s);active='/'+chosen[1]+'-'+key;challenge=true}
      else console.log('Cette expression est indisponible.')
    }
    if(feed&&action.startsWith('/situation ')){
      const q=feed.accepted.find(t=>norm(bank.byKey.get(t.target).card.fr)===norm(action.slice(11)))
      if(q){back(s);active='/situation-'+q.identity;challenge=false}
      else console.log('Ce sujet est indisponible.')
    }
    if(goals[action]||action==='/préparer'){
      back(s)
      challenge=action==='/préparer'||action==='/atelier'
      active=action==='/préparer'?'/pluie':action
    }
    if(action==='/jour')day++
    if(action==='/semaine')day+=7
    help=[]
  }else if(t&&!t.skip&&(action||t.new)){
    const [actual,o]=reader?readTurn(index,reader,t,action,help):interpret(index,t,action,help)
    const e=submit(s,actual,o,String(++seq),day)
    if(!e){console.log('Réponse hors série.');continue}
    if(!t.new){
      const problem=e.penalty[0]??e.diagnostic[0]
      const feedback=o.clarification?'Je vois deux sens possibles.':problem?bank.byKey.get(problem)?.tip:
        e.message==='met'?'Message compris.':o.basis==='partial'&&e.credit.includes('number')?
          'Accord vérifié. Le sens reste à préciser.':'Je ne peux pas vérifier cette réponse.'
      if(problem)disclose(bank,s,day,[problem],feedback)
      console.log(feedback??'Revois la forme.',e.shown.length?'À revoir sans aide.':'')
    }
    if(!challenge||t.lane==='mission'||t.lane==='transfer')active=undefined
    help=[]
  }
  persist()
  show(['/aide','/indice','/silence'].includes(action)?t:choose())
}
