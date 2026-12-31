// Another way to express an information plan is to predicate the topic,
// or introduce it in one clause and resume it in a second. Accept only
// overt support for yesterday, speaker, addressee and selected referent.
import {part,choice,features} from './parts.mjs'

export function* topicOrders(t,seq) {
  if(t.spec.role!=='discuss'||t.spec.person!=='je'||t.spec.bought!==false||
     seq.map(n=>n.id).join()!=='plan,object,past')return
  const [plan,obj,past]=seq
  const n=features(t.spec.item)
  if(!n||!/^(la|el|las|los)$/.test(n.det))return
  const article=(n.sg==='f'?'la':'el')+(n.sp?'s':'')
  const dem=n.sg==='f'?(n.sp?'esas':'esa'):(n.sp?'esos':'ese')
  const lexical={lexeme:'independent'}
  const noun=part('object',n.es,'',lexical,[choice(dem+' '+n.head,lexical)])
  const about={...obj,forms:[...obj.forms,choice('de '+dem+' '+n.head,lexical),choice('sobre '+dem+' '+n.head,lexical)]}
  const relative={...past,forms:[...past.forms]}
  for(const s of past.forms){
    if(!s.s.startsWith('que '))continue
    for(const det of [article,dem])relative.forms.push(choice(det+' '+s.s,s.marks,s.status))
  }
  const named=part('plan','mi tema va a ser','',{plan:'bypassed'},[
    choice('el tema de mi charla va a ser',{plan:'bypassed'}),
    choice('mi tema será',{plan:'bypassed'})])
  const copula=part('plan',n.sp?'van a ser':'va a ser','',{plan:'bypassed'})
  const complement=part('topic','el tema de mi charla','',{},[choice('mi tema')])
  const reference=part('past','ayer mencionaste','',{past:'independent'},[choice('ayer me mencionaste',{past:'independent'})])
  const resume=part('plan','de eso voy a hablar','',{plan:'independent'},[choice('voy a hablar de eso',{plan:'independent'})])
  const yo=part('actor','yo','')
  const structures=[[plan,about,relative],[about,relative,plan],[about,relative,plan,yo],[named,noun,relative],[noun,relative,copula,complement],
    [reference,noun,part('join','y',''),resume]]
  const scene=t.context==='radio'&&part('place','en la radio','',{},[choice('en el programa')])
  for(const nodes of structures){
    yield nodes
    if(scene){
      yield [scene,...nodes]
      yield [...nodes,scene]
      if(nodes[0]===plan)yield [part('time','hoy',''),...nodes]
    }
  }
  yield [plan,about,relative,part('place','en la conversación','')]
}

// Explicit two-turn self-question followed by an assertion. A question
// alone, a mismatched anaphor, or an unparsed tail is never an assertion.
export function recall(t,answer){
  if(t.spec.role!=='discuss'||t.spec.person!=='je'||t.spec.bought!==false||
      t.nodes.map(n=>n.id).join()!=='plan,object,past')return
  const n=features(t.spec.item)
  const pair=/^¿(te acuerdas |recuerdas )([^?]+)\?\s+(?:pues )?(.+)$/iu.exec(answer.trim())
  if(!pair||!n||/[?¿]/.test(pair[3]))return
  const pro=n.sg==='f'?(n.sp?'ellas':'ella'):(n.sp?'ellos':'él')
  const resume=part('plan','de eso voy a hablar','',{plan:'independent'},
    [choice('de '+pro+' voy a hablar',{plan:'independent'}),choice('voy a hablar de eso',{plan:'independent'})])
  const arg=pair[1].trim().toLowerCase()==='recuerdas'?part('object',n.es,'',{lexeme:'independent'}):t.nodes[1]
  const nodes=[part('recall',pair[1].trim(),''),arg,t.nodes[2],resume]
  if(/\?\s+pues /iu.test(answer))nodes.splice(3,0,part('filler','pues',''))
  if(t.context==='radio'&&/ en la radio[.!]?$/iu.test(pair[3]))nodes.push(part('place','en la radio',''))
  return {nodes,assertion:answer.trim().slice(1).replace('?','')}
}
