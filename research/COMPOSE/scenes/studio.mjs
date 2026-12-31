import {pack} from './pack.mjs'
import {exercise,act,wrap} from './engine.mjs'
import {recipes} from './blocks.mjs'
export const groups={
  contrast:['Comparer',['wear','carry','ride','eat']],
  handoff:['Faire un projet',['ride','carry','visit'],['visit','photograph','talk','read','drink'],['talk','eat','drink','read','consult']],
  change:['Changer de plan',['wear','carry','ride','eat','drink','read','visit','talk','consult','photograph'],['wear','carry','ride','eat','drink','read','visit','talk','consult','photograph']],
  continuity:['Réutiliser un objet',['wear','carry','read','consult']],
  alternative:['Choisir',['ride','eat','drink','read','visit','wear','carry','photograph']],
  sequence:['Se répartir les tâches',['wear','carry','ride','eat','drink','read','visit','talk','consult','photograph'],['wear','carry','ride','eat','drink','read','visit','talk','consult','photograph']]
}
export const controls={
  trigger:{rain:'Pluie',cold:'Froid',travel:'Voyage',hike:'Montagne',weekend:'Week-end',class:'Cours',restaurant:'Restaurant',run:'Course'},
  time:{evening:'Ce soir',later:'Plus tard',saturday:'Samedi',next:'Semaine prochaine',today:'Aujourd’hui'},
  person:{je:'Je',tu:'Tu',nous:'Nous'},partner:{tu:'Tu',nous:'Nous',je:'Je'},
  mode:{plan:'Projet',can:'Possibilité',must:'Obligation',desire:'Envie'},
  color:{rojo:'Rouge',azul:'Bleu',verde:'Vert',negro:'Noir',blanco:'Blanc',amarillo:'Jaune'},
  past:{mention:'Mentionné',bought:'Acheté',none:'Aucun'}
}
export const initial={recipe:'contrast',x:0,y:15,z:23,trigger:'rain',mode:'plan',person:'je',partner:'tu',color:'rojo',other:'negro',time:'today',past:'bought',level:3}
export function candidates(s,k){
  const roles=k==='y'&&s.recipe==='alternative'?groups[s.recipe][1]:groups[s.recipe]['xyz'.indexOf(k)+1]
  if(!roles)return []
  return pack.flatMap((item,index)=>{
    const role=roles.find(r=>item.actions[r])
    if(!role||s.recipe==='contrast'&&!item.visual||s.recipe==='continuity'&&!item.actions.carry)return []
    return [{...item,role,index}]
  })
}
export function scene(state){
  const s={...state},env={},choices={}
  const {level,recipe}=s
  const used=new Set()
  for(const k of 'xyz'){
    if(k==='z'&&level<3||k==='y'&&level<2)continue
    const all=candidates(s,k)
    if(!all.length)continue
    const options=all.filter(i=>!used.has(i.index)&&(k!=='y'||recipe!=='alternative'||i.role===env.x.role))
    const item=options.find(i=>i.index===s[k])||options[0]
    if(!item)return {skip:'missing choice'}
    env[k]=item;s[k]=item.index;choices[k]=options;used.add(item.index)
  }
  const comparison=recipe==='contrast',history=recipe==='change',alt=recipe==='alternative'
  const tinted=comparison||env.x.visual&&['handoff','continuity','alternative'].includes(recipe)
  const pastOptions=['wear','carry','eat','read','drink'].includes(env.x.role)?controls.past:{mention:'Mentionné',none:'Aucun'}
  if(!pastOptions[s.past])s.past='mention'
  if(s.other===s.color)s.other=s.color==='negro'?'azul':'negro'
  const opts={...s,color:tinted?s.color:undefined,past:level===3&&!history&&!alt&&s.past!=='none'?s.past:undefined,
    other:comparison?s.other:undefined,secondColor:undefined,why:recipe==='sequence'&&level===3?'practical':undefined}
  let program
  if(level===1)program=act('x',s.person,history?'past':s.mode,{color:opts.color})
  else if(level===2&&['contrast','continuity'].includes(recipe))program=wrap('when',s.trigger,act('x',s.person,s.mode,{color:opts.color}))
  else if(level===2&&recipe==='handoff')program=recipes.purpose(opts)
  else if(level===3&&alt)program=recipes.alternative({...opts,secondColor:env.y.visual?s.other:undefined})
  else if(level===2&&alt)program=recipes.alternative(opts).body
  else if(level===2&&history)program={...recipes.change(opts),right:recipes.change(opts).right.body}
  else program=recipes[recipe](opts)
  const task=exercise(program,env)
  const visible=['person',...(!history?['mode']:[]),'x',...(tinted?['color']:[]),
    ...(level>1&&!history&&!alt?['trigger']:[]),...(level===3&&(history||alt)?['time']:[]),
    ...(level===3&&!history&&!alt?['past']:[]),...(env.y?['y']:[]),...(env.z?['z']:[]),
    ...(level===3&&(comparison||alt&&env.y.visual)?['other']:[]),
    ...(level>1&&(history||recipe==='sequence'||level===3&&['handoff','continuity'].includes(recipe))?['partner']:[])]
  return {s,choices,env,task,visible,pastOptions}
}
