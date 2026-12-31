import {candidates,lesson} from './expand.mjs'
import {start,current,enter,restore,submit,advance} from './session.mjs'
const $=id=>document.getElementById(id)
const packs=candidates(courseData.reviewed)
const topics=Object.keys(packs).sort((a,b)=>a.localeCompare(b,'fr'))
function moduleFor(s){
  if(!s.unit)return courseData
  const entry=packs[s.unit]?.find(([c])=>c.key===s.item)
  return entry&&lesson({dictionary:courseData.reviewed,repairs:courseData.repairs,source:courseData.additions?.includes(s.item)?'supplied':'agent review'},entry)
}
const suffix=courseData.additions?'.'+versionId:''
const slot='compose.practice.v2'+suffix,flagSlot='compose.example.v2'+suffix
let s=start(),flags=[],draft='',boxed='',persist=true
const warning=()=>{$('warning').textContent='Stockage indisponible. La reprise et les signalements restent en mémoire jusqu’à la fermeture.';persist=false}
try{
  s=restore(localStorage.getItem(slot))
  flags=JSON.parse(localStorage.getItem(flagSlot)||'[]')
  if(!Array.isArray(flags))throw Error()
}catch{flags=[];warning()}
function save(){
  if(persist)try{localStorage.setItem(slot,JSON.stringify(s));localStorage.setItem(flagSlot,JSON.stringify(flags))}catch{warning()}
}
function append(id,tag,text,lang){
  const el=document.createElement(tag)
  el.textContent=text
  if(lang)el.lang=lang
  $(id).append(el)
  return el
}
function button(parent,label,run,primary=false){
  const b=append(parent,'button',label)
  if(primary)b.className='primary'
  b.onclick=run
  return b
}
const explanations={
  number:'Écoute la fin de gusta ou gustan. Qu’est-ce qui plaît ?',
  color:'Accorde la couleur avec le nom espagnol.',
  pronoun:'Qui fait le geste ? Essaie me, te ou nos.',
  desire:'Après ganas, pense au lien de.',
  plan:'Pense à la préposition entre voy et l’infinitif.',
  'gustar-time-number':'Repère le moment et ce qui plaît.'
}
function render(){
  let active=moduleFor(s)
  if(!active){s=start();active=courseData}
  save()
  const t=current(s,active)
  const paused=t?.day>s.day
  const done=s.last===s.turn
  for(const k of ['card','actions','model','feedback','modes','reports'])$(k).replaceChildren()
  const mode=s.focus?labels[s.focus]:s.repair?'Petit détour':['free','mission'].includes(t?.mode)?'À toi de choisir':t?.mode==='reply'?'En conversation':t?.mode==='gap'?'Complète':'Parcours'
  $('kicker').textContent='Jour '+s.day+' · '+mode
  const next=()=>{draft='';advance(s,active);if(!s.focus){draft=boxed;boxed=''}render()}
  if(paused){
    append('card','h1','Une pause avant la suite')
    append('card','p','Change de situation et réponds sans traduction. Reviens plus tard ou simule le jour '+t.day+'.')
    button('actions','Passer au jour '+t.day,()=>{s.day=t.day;render()},true)
  }else if(!t){
    append('card','h1','Parcours terminé')
    append('card','p','Tu as atteint la fin de cet atelier. Les révisions disponibles restent ouvertes.')
    if(!s.unit)button('actions','Recommencer l’atelier',()=>{s=start();render()})
  }else if(t.mode==='teach'){
    append('card','h1',t.title)
    append('card','p',t.body)
    append('card','blockquote',t.model,'es')
    button('actions','Essayer',next,true)
  }else{
    if(t.opening)append('card','blockquote',t.opening,'es')
    append('card','h1',t.fr||t.body)
    if(t.referent?.length){
      const sense=Object.values(active.dictionary).flat().find(x=>x.key===t.referent[0])
      if(sense)append('card','small','Ton choix · '+sense.fr)
    }
    if(t.usage)append('card','small',t.usage)
    if(t.gap)append('card','p',t.gap,'es')
    if(s.help.length)$('model').textContent=t.es
    if(done){
      const e=s.history.at(-1)
      const issue=Object.keys(e.evidence).find(k=>['miss','probe','bypassed'].includes(e.evidence[k]))
      const message=e.message==='met'?'Le sens est là.':e.message==='changed'?'Le message a changé.':'Lecture incertaine. Pas de pénalité.'
      append('feedback','p',message+' '+(e.help.length?'Avec aide. ':'' )+(issue?(explanations[issue]||'Essaie cette autre façon de le dire.'):''))
      if(e.transferred)append('feedback','p','Tu as repris la tournure dans un autre thème sans aide.')
      const retry=t.requirePast&&e.message==='unknown'&&!s.rephrase&&!e.help.length
      if(!retry&&(e.message!=='met'||issue||!['free','mission'].includes(t.mode)))append('feedback','p',t.es,'es')
      if(e.message==='unknown'&&!retry)append('feedback','p','Compare ton idée avec cet exemple. Plusieurs réponses sont possibles.')
      if(issue&&Object.values(e.evidence).includes('independent')){
        const ok=Object.entries(e.evidence).filter(([,v])=>v==='independent').map(([k])=>({color:'l’accord de la couleur',pronoun:'le pronom',number:'l’accord de gustar',plan:'le projet avec ir a'})[k]).filter(Boolean)
        if(ok.length)append('feedback','p','Tu as bien utilisé '+ok.join(' et ')+'.')
      }
      button('actions',retry?'Reformuler':s.focus&&s.cursors[s.focus]===active.focus[s.focus].length-1?'Reprendre le parcours':'Continuer',next,true)
    }else{
      const input=append('card','textarea','','es')
      input.id='answer';input.rows=t.gap?1:3;input.value=draft
      input.setAttribute('aria-label','Réponse en espagnol')
      input.placeholder=t.gap?'Mot manquant':'Ta réponse en espagnol'
      input.oninput=()=>{draft=input.value}
      button('actions','Vérifier',()=>{
        if(!draft.trim()){input.focus();return}
        submit(s,active,s.turn,draft)
        draft=''
        render()
      },true)
      button('actions','Voir un exemple',()=>{s.help=['full'];render()})
    }
  }
  const supplemental=courseData.additions?.includes(s.item)
  const generated=t&&!paused&&!supplemental?{cue:t.fr||t.body||'',opening:t.opening||'',model:t.es||t.model,context:t.context||t.title,usage:t.usage||'',
    keys:t.keys||[],version:versionId,ref:mode+'|'+(t.es||t.title),gap:t.gap||'',slots:t.meaning||t.pool?.[0].meaning||{}}:null
  $('flag').hidden=!generated
  const existing=flags.find(f=>f.ref===generated?.ref)
  $('flag').textContent=existing?'Annuler le signalement':'Signaler la phrase'
  $('flagged').textContent=flags.length?'Enregistrés ici · '+flags.length:''
  const remove=f=>{flags=flags.filter(x=>x.ref!==f.ref);render()}
  $('flag').onclick=()=>{if(existing)remove(existing);else{flags.unshift(generated);render()}}
  for(const f of flags){append('reports','p',f.cue+' · '+f.model);button('reports','Retirer',()=>remove(f))}
  $('export').disabled=!flags.length
  if(!done&&s.focus)button('modes','Retour au parcours',()=>{enter(s,active,null);draft=boxed;boxed='';render()})
  if(!s.unit&&!s.focus&&!done)for(const [k,label] of Object.entries(labels)){
    const remaining=active.focus[k].length-(s.cursors[k]||0)
    if(remaining)button('modes',label+' · '+remaining,()=>{boxed=draft;draft='';enter(s,active,k);render()})
  }
  if(s.unit){
    button('modes','Retour à l’atelier',()=>{s=s.home;draft='';render()})
  }else if(!s.focus&&!done){
    const list=append('modes','select','')
    list.setAttribute('aria-label','Choisir un thème')
    list.id='choices'
    for(const title of topics)append('choices','option',title)
    button('modes','Créer une leçon',()=>{
      const unit=list.value
      const items=packs[unit]
      const used=s.visited??=[]
      const entry=items.find(([c])=>!used.includes(c.key))
      if(!entry){append('modes','p','Thème épuisé. Essaie un autre thème.');return}
      used.push(entry[0].key)
      s={...start(),unit,item:entry[0].key,home:s}
      draft=''
      render()
    })
  }
}
const labels={'comer|pret|3':'Comer · passé','comprar|pret|3':'Comprar · passé',pronoun:'Pronoms'}
$('export').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(flags,null,2)],{type:'application/json'}))
  a.download='exemples-ruleta.json';a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
render()
