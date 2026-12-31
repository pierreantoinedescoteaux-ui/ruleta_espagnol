import {scene,initial,controls,groups,candidates} from './studio.mjs'
import {check} from './engine.mjs'
const $=id=>document.getElementById(id)
const names={w:'Condition',observer:'Qui décide ?',testMode:'Préalable',person:'Qui ?',mode:'Intention',x:'Premier choix',y:'Deuxième choix',z:'Dernier choix',color:'Couleur',other:'Autre couleur',past:'Souvenir',time:'Moment',trigger:'Situation',partner:'Deuxième personne'}
const questions={condition:'¿Cuál es el plan?',contrast:'¿Qué prefieres?',continuity:'¿Qué vas a hacer después?',handoff:'¿Cómo nos organizamos?',alternative:'¿Qué otra opción hay?',change:'¿Qué ha cambiado?',sequence:'¿Qué hacemos primero?'}
const defaults={
 contrast:initial,
 handoff:{x:9,y:15,z:23,trigger:'hike',color:'negro'},
 continuity:{x:3,trigger:'cold',partner:'je'},
 alternative:{x:11,y:10,trigger:'travel',time:'saturday'},
 change:{x:19,y:20,partner:'je'},
 sequence:{x:21,y:23,trigger:'travel',past:'mention'}
}
let state=initial,current,shown=false
const known=new Set()
function options(el,pairs,val){
  el.replaceChildren(...pairs.map(([id,label])=>new Option(label,id)))
  el.value=val
}
options($('recipe'),Object.entries(groups).map(([k,g])=>[k,g[0]]),state.recipe)
$('recipe').onchange=e=>{
  const recipe=e.target.value
  render({...initial,...defaults[recipe],recipe,level:state.level})
}
function show(){
  shown=true
  const t=current.task, es=$('spanish')
  es.replaceChildren()
  let end=0
  for(const s of t.spans.filter(s=>s.lang==='es')){
    const el=document.createElement('span')
    el.className=s.part==='object'?'word':['description','preference','comparison','reuse','plan','can','must'].includes(s.part)?'accent':''
    el.textContent=t.es.slice(s.start,s.end)
    es.append(t.es.slice(end,s.start),el)
    end=s.end
  }
  es.append(t.es.slice(end))
  es.hidden=false
  $('reveal').textContent='Masquer'
}
function render(next,keep=false,focus=null){
  current=scene(next)
  state=current.s
  const {choices,task,visible,pastOptions}=current
  if(task.skip)throw Error(task.skip)
  known.add(task.es)
  const display=keep&&!$('spanish').hidden
  shown=false
  $('recipe').value=state.recipe
  $('cue').textContent=task.fr
  $('question').textContent=state.level<3?'':questions[state.recipe]
  $('question').hidden=state.level<3
  $('spanish').hidden=true
  $('reveal').textContent='Voir un exemple'
  $('input').value=''
  $('note').textContent=''
  document.querySelectorAll('nav button').forEach((el,i)=>{
    el.setAttribute('aria-pressed',i+1===state.level)
    el.onclick=()=>{if(i+1!==state.level)render({...state,level:i+1},true)}
  })
  $('fields').replaceChildren(...visible.map(k=>{
    const label=document.createElement('label'), el=document.createElement('select')
    label.textContent=names[k]
    el.id='v-'+k
    const opt=k==='past'?pastOptions:k==='other'?controls.color:controls[k]
    const pairs=choices[k]?choices[k].map(i=>[i.index,i.fr]):Object.entries(opt).filter(([id])=>k!=='other'||id!==state.color)
    options(el,pairs,state[k])
    el.onchange=()=>render({...state,[k]:choices[k]?Number(el.value):el.value},true,el.id)
    label.append(el)
    return label
  }))
  const changes=choices.x.filter(v=>!Object.values(current.env).some(i=>i.index===v.index))
  const item=changes.find(v=>v.index>state.x)||changes[0]
  $('swap').textContent='Essayer avec '+item.fr+' →'
  $('swap').onclick=()=>render({...state,x:item.index},true)
  if(display)show()
  if(focus)$(focus).focus({preventScroll:true})
}
$('reveal').onclick=()=>{
  if($('spanish').hidden)show()
  else{$('spanish').hidden=true;$('reveal').textContent='Voir un exemple'}
}
$('check').onclick=()=>{
  if(!$('input').value.trim()){$('input').focus();$('note').textContent='Écris ta proposition ou regarde un exemple.';return}
  const r=check(current.task,$('input').value,shown?['full']:[])
  const tips={number:'Regarde ce qui plaît. Une chose ou plusieurs ?',color:'Vérifie le genre et le nombre de la couleur.',contrastColor:'Vérifie la deuxième couleur.',pronoun:'Vérifie la place du pronom.',reference:'Quel objet reprends-tu avec le pronom ?'}
  $('note').textContent=r.message==='unknown'?'Je ne peux pas trancher. Compare avec l’exemple, sans pénalité.':
    r.message==='changed'?'Le sens a changé. Vérifie qui fait quoi et la négation.':
    r.grammar==='error'?tips[r.next]||'Presque ! Compare avec l’exemple.':
    shown?'Ça marche avec l’aide de l’exemple.':r.alternate?'Oui ! Cette variante convient aussi.':'Bien joué !'
}
const random=a=>a[Math.floor(Math.random()*a.length)]
$('next').onclick=()=>{
  for(let i=0;i<40;i++){
    const s={...state}
    for(const [k,opts] of Object.entries(controls))s[k]=random(Object.keys(opts))
    for(const k of 'xyzw')s[k]=random(candidates(s,k))?.index
    // Prefer coherent purpose links in auto-play. Manual editing stays open.
    if(['handoff','condition'].includes(s.recipe)&&s.level>1){
      const pairs=[]
      for(const x of candidates(s,'x'))for(const y of candidates(s,'y')){
        if(x.index===y.index)continue
        const allowed=x.role==='ride'?['visit','photograph','talk']:
          x.role==='visit'?['photograph','talk']:x.actions.consult?['visit']:
          x.enables||[]
        if(allowed.includes(y.role))pairs.push([x.index,y.index])
      }
      const [x,y]=random(pairs)
      s.x=x;s.y=y
    }
    const {task}=scene(s)
    if(task&&!task.skip&&!known.has(task.es)){render(s);$('cue').scrollIntoView({block:'center'});return}
  }
  $('note').textContent='Essaie une autre intention pour varier les phrases.'
}
render(initial)
