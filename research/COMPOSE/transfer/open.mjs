import {build,people,norm} from './parts.mjs'
import {interpret} from './lab.mjs'

// Paired productive reflexive verbs, including a complement after the clitic.
// One language may use a simple verb where the other needs a pronoun.
export function routine(c,person='je',when=null,context='home') {
  const parsed=/^([a-záéíóúñ]+[aei]r)se( .+)?$/u.exec(c.es)
  if(!parsed||!people[person]||!(/^(se |s’|prendre (un|une) |déménager$|divorcer$)/.test(c.fr)))return
  const t=build({person,item:c,context,keys:c.key?[c.key]:[],topic:c.topics?.[0],basis:'reflexive pair',
    target:'pronoun',role:'activity',time:when,parts:context==='home'?['plan']:['condition','plan']})
  if(!t.es)return
  return {...t,spec:{...t.spec,role:'routine'}}
}
// Late binding. The speaker picks the argument. Never give a planned
// response credit just because an expected noun occurred somewhere.
export function freeReply(pool,answer,help=[],unrestricted=true) {
  // In a general plan exchange these roles constrain generation, not what
  // the speaker is allowed to imagine. Recombine only at the same valency.
  const candidates=[]
  if(typeof answer!=='string'||answer.length>800)return {message:'unknown',evidence:{},next:'clarify'}
  const plain=pool.filter(t=>t?.spec?.parts?.length===1&&t.spec.parts[0]==='plan'&&
    ['buy','carry','wear','eat','drink'].includes(t.spec.role)&&!t.spec.qty&&!t.spec.time&&!t.spec.place)
  const decoded=norm(answer)
  const roots=new Map((unrestricted?plain:[]).map(t=>[t.spec.role+' '+t.spec.person,t]))
  const choices=new Map(plain.map(t=>[t.spec.item.es,t]))
  const inventory=[...pool]
  for(const root of roots.values())for(const option of choices.values()){
    const {item}=option.spec
    if(!decoded.endsWith(' '+item.es)||item.es===root.spec.item.es)continue
    // No permission to transfer a specific sense or score a guessed synonym.
    const alt=build({...root.spec,item,keys:option.keys,basis:'open argument'})
    if(alt.es)inventory.push(alt)
  }
  for(const t of inventory){
    const p=interpret(t,answer,help)
    if(p.message==='met') candidates.push({task:t,reading:p})
  }
  const meanings=new Set(candidates.map(({task})=>JSON.stringify(task.meaning)))
  if(meanings.size!==1)return {message:'unknown',grammar:'unknown',evidence:{},next:'clarify',locations:[]}
  const {task,reading}=candidates[0]
  return {...reading,meaning:task.meaning,keys:task.keys,model:task.es}
}
