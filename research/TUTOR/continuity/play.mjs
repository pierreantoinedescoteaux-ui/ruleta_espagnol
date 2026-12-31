// French interactive text practice. No raw transcript or microphone. Explicit
// synthetic profiles only. The durable file is a versioned local JSON event log.
import {readFileSync,writeFileSync,existsSync,renameSync} from 'node:fs'
import {createInterface} from 'node:readline'
import {uniqueCards} from '../../../js/catalog.js'
import {keyFor} from '../../../js/stars.js'
import {start,next,offer,submit,choose,abandon,reveal,exit,observe,intent,save,restore,revise} from './tutor.mjs'
import {course} from './bank.mjs'

const path=process.argv[2]
const b=course(uniqueCards.map(c=>({key:keyFor(c),es:c.es,fr:c.fr})))
const s=path&&existsSync(path)?restore(readFileSync(path,'utf8')):start()
s.today??=1
const say=console.log
const help=`Profil fictif · Joue hors ligne sans données personnelles.
Écris ta réponse en espagnol. Entrée valide une introduction.
? modèle · /jour ou /7 avancer · /pluie ou /sport préparer un échange · /essai répondre directement
/passé 4 formes · /révision 3 rappels · /suite sortir du choix
/retour abandonner · /annuler retirer le dernier essai · /calme changer le mode
/bilan mémoire · /fin enregistrer et sortir`
function persist(){
  if(path){
    writeFileSync(path+'.new',save(s),{flag:'wx',mode:0o600})
    renameSync(path+'.new',path)
  }
}
function display(){
  const p=next(s,b,s.today)
  if(p.stop){say('Pause · prochain rappel',p.until??'indisponible','· /jour');persist();return}
  const t=b.tasks.get(p.task)
  say('\nJour',p.day,'·',p.reason,'·',s.quiet?'écris':'dis-le, puis écris')
  if(t.opening)say('—',t.opening)
  say(t.cue)
  if(p.mode==='introduce')say('→',t.model,t.tip||'','\nEntrée pour continuer.')
  else if(p.optionalHelp)say('Tu peux demander un exemple avec ? ou essayer sans aide.')
  persist()
}
say(help)
display()
for await(const line of createInterface({input:process.stdin,terminal:false})){
  const p=s.pending,cmd=line.trim()
  if(cmd==='/fin')break
  if(cmd==='/aide')say(help)
  else if(cmd==='/calme')s.quiet=!s.quiet
  else if(cmd==='/retour'){abandon(s);s.goal=null;s.queue=[];exit(s)}
  else if(cmd==='/suite'){exit(s);s.goal=null;s.queue=[]}
  else if(cmd==='/essai'){const t=b.tasks.get(s.goal||'rain');exit(s);s.goal=null;s.queue=[];offer(s,b,t,s.today,'réponse libre')}
  else if(cmd==='/pluie'||cmd==='/sport'){exit(s);intent(s,b,cmd==='/pluie'?'rain':'after')}
  else if(cmd==='/passé')choose(s,b,{scope:'focused-past',keys:b.order.filter(k=>k.includes('|pret|')),count:4})
  else if(cmd==='/révision'){
    const keys=Object.keys(s.facts).slice(-3)
    if(keys.length)choose(s,b,{keys})
    else say('Apprends d’abord un élément.')
  }else if(cmd==='/jour'||cmd==='/7'){
    abandon(s);s.today+=cmd==='/jour'?1:7
  }else if(cmd==='/annuler'){
    abandon(s)
    if(s.events.length)revise(s,b,s.events.at(-1).id)
  }else if(cmd==='/bilan'){
    const f=Object.values(s.facts)
    say('Éléments rencontrés',f.length,'· rappelés sans aide',f.filter(x=>x.hits).length,
      '· réutilisés après délai',f.filter(x=>x.transfers).length)
  }else if(cmd==='?'&&p)say('Exemple →',reveal(s,b))
  else if(cmd.startsWith('/'))say(help)
  else if(p){
    const t=b.tasks.get(p.task)
    const o=observe(t,p.mode==='introduce'?t.model:cmd)
    const r=submit(s,b,p.id,o)
    if(p.help.length)say('Avec aide · nouvel essai prévu.')
    if(p.help.some(k=>o.evidence[k]==='miss'))say('Avec le modèle, compare ·',
      p.help.filter(k=>o.evidence[k]==='miss').map(k=>b.tasks.get('unit/'+k)?.tip||k).join(' '))
    if(r.credit.length)say('Sans aide ·',r.credit.join(', '))
    if(r.penalty.length)say('À revoir ·',r.penalty.map(k=>b.tasks.get('unit/'+k)?.tip||k).join(' '))
    if(r.bypass.length)say('Le message passe. À essayer autrement ·',r.bypass.join(', '))
    if(r.probes.some(k=>!r.penalty.includes(k)&&!r.bypass.includes(k)))say('Je ne peux pas confirmer cette formulation. Aucun point retiré.')
    if(r.travel.length)say('Réemploi différé ·',r.travel.join(', '))
  }
  display()
}
persist()
