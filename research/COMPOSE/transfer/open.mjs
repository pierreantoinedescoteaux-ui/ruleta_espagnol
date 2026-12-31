import {build,people,part,finish,plan,condition,features,norm} from './parts.mjs'
import {interpret} from './lab.mjs'

// Paired productive reflexive verbs, including a complement after the clitic.
// One language may use a simple verb where the other needs a pronoun.
export function routine(c,person='je',when=null,context='home') {
  const parsed=/^([a-záéíóúñ]+[aei]r)se( .+)?$/u.exec(c.es)
  if(!parsed||!people[person]||!(/^(se |s’|prendre (un|une) |déménager$|divorcer$)/.test(c.fr)))return
  const [,base,rest='']=parsed
  const fr=c.fr.replace(/^se /,people[person][5]+' ').replace(/^s’/,{je:'m’',tu:'t’',nous:'nous '}[person])
  const core=plan(person,[base,fr,true])
  if(rest){
    core.es+=rest
    core.forms.forEach(f=>f.s+=rest)
  }
  const nodes=[core]
  if(when)nodes.push(part('time',when.es,when.fr,{time:'independent'}))
  if(context!=='home')nodes.unshift(condition(context))
  return finish({person,item:c,context,keys:[c.key],topic:c.topics?.[0],basis:'reflexive pair',target:'pronoun',role:'routine'},
    nodes,{action:c.es,person,...(when?{time:when.es}:{}),...(context==='home'?{}:{condition:nodes[0].es})})
}
// Late binding. The speaker picks the argument. Never give a planned
// response credit just because an expected noun occurred somewhere.
export function freeReply(pool,answer,help=[]) {
  // In a general plan exchange these roles constrain generation, not what
  // the speaker is allowed to imagine. Recombine only at the same valency.
  const candidates=[]
  if(typeof answer!=='string'||answer.length>800)return {message:'unknown',evidence:{},next:'clarify'}
  const plain=pool.filter(t=>t?.spec?.parts?.length===1&&t.spec.parts[0]==='plan'&&
    ['buy','carry','wear','eat','drink'].includes(t.spec.role)&&!t.spec.qty&&!t.spec.time&&!t.spec.place)
  const decoded=norm(answer)
  const roots=new Map(plain.map(t=>[t.spec.role+' '+t.spec.person,t]))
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
