// Compile a small, conditional exercise pack from actual CONNECT output.
// No activity can be inferred from a ranking. A reviewed sense or author
// approval is external to TUTOR. Drafts stay quarantined unless the caller
// explicitly requests a synthetic upper-bound experiment.
import {receive} from '../handoff.mjs'
import {task,norm} from '../contract.mjs'
const prompts=new Map([
  ['wear','¿Qué ropa elegirás y por qué?'],
  ['carry','¿Qué necesitas llevar y por qué?'],
  ['ride','¿Qué medio de transporte elegirás y por qué?'],
  ['eat','¿Qué piensas comer y por qué?'],
  ['drink','¿Qué piensas beber y por qué?'],
  ['activity','¿Qué tienes en mente y por qué?']
])

// COMPOSE can locate the infinitive and its auxiliaries in one node.
// Require an independent lexical reading AND the exact realized predicate
// within that span. Never use the lemma as a verdict on an inflected form.
export function sameAction(t,reading,answer){
  if(t.meaning?.action!=='activity'||reading?.message!=='met'||reading.uncertain||
      reading.evidence?.plan!=='bypassed'||reading.evidence.lexeme!=='independent'||
      reading.help?.length||t.supplied?.length)return false
  const source=t.nodes?.find(n=>n.id==='plan')?.es
  const at=reading.locations?.filter(p=>p.part==='plan'&&p.observed?.includes('lexeme'))
  if(!source?.startsWith('voy a ')||at?.length!==1)return false
  const {at:i,end:j}=at[0],words=norm(answer).split(' ')
  if(!Number.isInteger(i)||!Number.isInteger(j)||i<0||j>words.length||j<=i+1)return false
  return words[i]==='pienso'&&words.slice(i+1,j).join(' ')===norm(source.slice(6))
}

export function compile(bank,rows,observe){
  const tasks=[],reject={},seen=new Set()
  function check(r,t){
    if(!t?.es||!t.fr||!r)return 'missing task'
    const k=r.item,role=r.role,row=bank.byKey.get(k)
    if(!row?.card||t.keys?.[0]!==k||r.lexeme?.es!==row.card.es||r.lexeme?.fr!==row.card.fr||
      t.meaning?.action!==role||t.context!==r.context||!prompts.has(role))return 'misaligned'
    const opening=prompts.get(role)
    if(r.facts?.[k]?.roles?.[role]!==true||!t.basis)return 'missing affirmative role'
    if(seen.has(k+'|'+role))return 'same purpose'
    if(!observe)return 'no observer'
    const skills=[k,'condition','plan',...(role==='wear'?['pronoun']:[])]
    // The reason can concern the action rather than the noun. Ask which
    // meaning was intended before diagnosing agreement on a bare gusta.
    if(t.supplied?.length||bank.exposed(opening+' '+t.fr).some(x=>skills.includes(x)))return 'visible answer'
    const aligned=(answer,help=[])=>{
      const o=observe(t,answer,help)
      const input=receive(t,{...o,help},answer)
      if(!input||o.uncertain||!Array.isArray(o.locations)||o.locations.some(p=>
        !Number.isInteger(p.end)||p.end>norm(answer).split(' ').length))return
      if(!help.length&&sameAction(t,o,answer))input.o.evidence[k]='independent'
      return input.o
    }
    const model=aligned(t.es)
    if(model?.message!=='met'||!skills.every(k=>model.evidence[k]==='independent'))return 'unverified model'
    if(!skills.every(k=>aligned(t.es,['full'])?.evidence[k]==='shown'))return 'unsupported help'
    const variants=[]
    const alternative=t.es.replace('voy a ','pienso ')
    if(alternative!==t.es){
      const alt=aligned(alternative)
      if(alt?.message==='met'&&alt.evidence.plan==='bypassed'&&alt.evidence[k]==='independent'){
        variants.push({text:alternative,message:'met',
          evidence:Object.fromEntries(skills.map(x=>[x,alt.evidence[x]??'unknown']))})
      }
    }
    const models=[t.es]
    if(role==='wear'&&t.es.includes('voy a ponerme')){
      const moved=t.es.replace('voy a ponerme','me voy a poner')
      const reading=aligned(moved)
      if(reading?.message==='met'&&skills.every(x=>reading.evidence[x]==='independent'))models.push(moved)
    }
    const q=task(k,'projet · '+role,t.fr,t.es,{models,skills,format:'reply',opening,object:k,variants,
      connection:{source:t.basis,context:t.context,role}})
    seen.add(k+'|'+role)
    tasks.push(q)
  }
  for(const [req,t] of rows){
    const reason=check(req,t)
    if(reason)reject[reason]=(reject[reason]??0)+1
  }
  return {tasks,reject}
}
export function attach(bank,pack,{syntheticCeiling=false}={}){
  if(!syntheticCeiling)return 0
  let count=0
  for(const q of pack.tasks){
    const row=bank.byKey.get(q.target)
    if(!row||!q.skills.every(k=>bank.byKey.has(k)))continue
    if(row.full.some(t=>t.context===q.context&&t.object===q.object))continue
    row.full.unshift(q)
    count++
  }
  return count
}
