// A lesson is rebuilt from a sense, its permitted actions and a learning goal.
// This module runs unchanged in the authoring audit and inside the offline page.
import {build,features,part,finish,reason,motives} from './parts.mjs'

const frame={
  wear:['photo','¿Qué vas a ponerte si hacemos una foto?'],
  carry:['travel','¿Qué vas a llevar si salimos de viaje?','handy'],
  use:['kitchen','¿Qué vas a usar si cocinamos juntos?'],
  eat:['restaurant','¿Qué vas a comer si hay mesa?'],
  drink:['cafe','¿Qué vas a tomar si vamos al café?'],
  ride:['work','¿Qué vas a tomar si tienes que ir a la oficina?'],
  ask:['call','¿Sobre qué vas a preguntar si te llaman?','clarification'],
  research:['library','¿Sobre qué vas a buscar información si vas a la biblioteca?','learn']
}
export function candidates(dictionary){
  const buckets=Object.create(null)
  for(const c of Object.values(dictionary).flat()){
    if(!c.roles.nominal||!features(c)||c.es==='la calabacín')continue
    const role=['wear','eat','drink','ride','carry'].find(k=>c.roles[k]===true)||'research'
    ;(buckets[c.topic]??=[]).push([c,role])
  }
  for(const items of Object.values(buckets))items.sort((a,b)=>Number(a[1]==='research')-Number(b[1]==='research'))
  return buckets
}
// Change the default purpose, never what a speaker is allowed to say.
function prefer(c,role){
  if(c.topic==='Animaux de Colombie'||/^(el bebé|la comida rápida|el teléfono fijo)$/.test(c.es))return 'research'
  if(/^(?:un|medio|dos|tres) (litros?|kilos?) de /.test(c.es))return 'ask'
  if(role==='eat'&&(['Faire les courses','Au marché'].includes(c.topic)||/azúcar|especias|ají|salsa de tomate/.test(c.es)))return 'use'
  if(role==='ride'&&/ambulancia|caballo|burro/.test(c.es))return 'ask'
  if(role==='carry'&&/carte des plats/.test(c.fr))return 'ask'
  if(role==='research'&&/número|dirección|contraseña/.test(c.es))return 'ask'
  return role
}
export function lesson(base,[c,requested]){
  const role=prefer(c,requested)
  const {dictionary,repairs}=base
  const [context,opening,motive]=frame[role]
  const cause=role==='carry'&&features(c).sp?'handyPlural':motive
  const spec={item:c,keys:[c.key],context,role,motive:cause,topic:c.topic,bought:false,basis:base.source}
  const short=build({...spec,parts:['plan'],target:'lexeme'})
  const link=build({...spec,parts:['plan','past'],target:'past'})
  const combined=build({...spec,parts:['condition','plan','past','reason'],target:'past'})
  if(!short.es||!link.es||!combined.es)return
  const form=link.nodes.find(n=>n.id==='past')
  const cloze={...link,mode:'gap',expected:'que',gap:link.es.replace(form.es,'___ mencionaste ayer'),
    target:'link',skills:['link'],supplied:link.skills}
  const radio=build({...spec,role:'discuss',context:'radio',parts:['plan','past'],target:'past'})
  const steps=[
    {mode:'teach',keys:[c.key],title:features(c).fr,body:'Dis le mot, puis annonce ton projet.',model:c.es,context},
    short,
    {mode:'teach',title:'Rappeler un échange',body:'Pour identifier une chose déjà évoquée par ton partenaire, place que juste après son nom. La finale de mencionaste indique que tu lui parles directement.',model:form.es},
    cloze,
    {...combined,opening,mode:'reply'},
    {...radio,day:8,mode:'mission',goal:'information',target:'past',requirePast:true,
      previousTopic:c.topic,opening:'En la radio, ¿de qué vas a hablar?',
      fr:null,body:'Annonce ton sujet et précise que je l’ai mentionné hier. Essaie avec un mot d’un autre thème.'}
  ]
  const pool=['interest','curiosity','learn','help','check'].map(k=>
    finish({context:'radio',target:'reason'},[reason(motives[k])],{motive:k}))
  const follow={information:{mode:'free',day:8,pool,opening:'¿Por qué te interesa este tema?',
    context:'radio',target:'reason',body:'Justifie ton choix. Tu peux dire que ce sujet t’intéresse.',es:pool[0].es,keys:[]}}
  return {steps,follow,repairs,dictionary,focus:{}}
}
