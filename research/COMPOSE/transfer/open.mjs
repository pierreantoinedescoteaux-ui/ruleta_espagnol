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
  // In a choice, an explicitly rejected option can be followed by a
  // positive answer. Both halves must resolve in the same bounded pool.
  if(!candidates.length&&pool.every(t=>t.spec?.parts?.includes('desire'))){
    const clauses=/^(no [^.,;!?]+)[,;.] (?:pero )?([^,;!?]+)$/iu.exec(answer.trim())
    if(clauses){
      const [,negative,positive]=clauses
      const rejected=pool.filter(t=>/^no /i.test(negative)&&interpret(t,negative.slice(3)).message==='met')
      if(rejected.length===1)for(const task of pool){
        if(task.spec.item.es===rejected[0].spec.item.es)continue
        const reading=interpret(task,positive,help)
        if(reading.message==='met'){
          const offset=norm(negative).split(' ').length+Number(/[,;.] pero /i.test(answer))
          reading.locations=reading.locations.map(p=>({...p,at:p.at+offset,end:p.end+offset}))
          candidates.push({task,reading})
        }
      }
    }
  }
  const meanings=new Set(candidates.map(({task})=>JSON.stringify(task.meaning)))
  if(meanings.size!==1)return {message:'unknown',grammar:'unknown',evidence:{},next:'clarify',locations:[]}
  const {task,reading}=candidates[0]
  const identities=new Set(candidates.map(({task})=>JSON.stringify(task.keys)))
  if(identities.size>1){
    // Homographs do not establish a catalog sense. Preserve the audible
    // construction, withhold lexical attribution, and ask about the referent.
    const evidence={...reading.evidence}
    if(evidence.lexeme==='independent')evidence.lexeme='probe'
    return {...reading,evidence,keys:[],meaning:task.meaning,model:task.es,next:'clarify'}
  }
  return {...reading,meaning:task.meaning,keys:task.keys,model:task.es}
}
