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
  const structures=[[plan,about,relative],[named,noun,relative],[noun,relative,copula,complement],
    [reference,noun,part('join','y',''),resume]]
  const scene=t.context==='radio'&&part('place','en la radio','',{},[choice('en el programa')])
  for(const nodes of structures){
    yield nodes
    if(scene){yield [scene,...nodes];yield [...nodes,scene]}
  }
  yield [plan,about,relative,part('place','en la conversación','')]
}
