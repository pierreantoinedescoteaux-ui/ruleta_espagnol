// Equivalence is attached to decisions. The dependent article in a relative
// belongs to the head noun, not to the preposition of the main verb.
import {features,choice,people,sentence} from './parts.mjs'

const paraphrases={
  ask:['hacer una pregunta'],research:['investigar','averiguar','buscar datos'],
  write:['redactar un texto'],discuss:['conversar']
}
const motivation={
  learn:['quiero aprender más sobre el tema'],explain:['quiero explicar el tema con claridad','quiero explicar bien el tema'],
  clarification:['quiero salir de una duda'],prepare:['me quiero preparar'],
  curiosity:['quiero saber más al respecto','quiero saber más del tema'],
  check:['quiero comprobar la información','quiero verificar la información'],help:['quiero dar una mano']
}
export function inflections(t,n) {
  const {role,person,motive,item}=t.spec
  const marks=n.forms[0].marks
  const out=[]
  const same=s=>out.push(choice(s,marks))
  const changed=s=>out.push(choice(s,{},'changed'))
  if(n.id==='plan'&&people[person]){
    const [,go]=people[person]
    const think={je:'pienso',tu:'piensas',nous:'pensamos'}[person]
    if(n.es.startsWith(go+' a ')){
      const infinitive=n.es.slice(go.length+3)
      out.push(choice(think+' '+infinitive,{...marks,plan:'bypassed'}))
      for(const syn of paraphrases[role]||[])same(go+' a '+syn)
    }
  }
  if(n.id==='condition'&&n.es==='si viene el guía,')same('si el guía viene')
  if(n.id==='reason'&&n.es.startsWith('porque ')){
    for(const syn of motivation[motive]||[])same('porque '+syn)
  }
  if(n.id==='object'&&paraphrases[role]&&t.parts.includes('plan')){
    if(role==='discuss')same('sobre '+item.es)
    if(role!=='discuss')same('acerca '+('de '+item.es).replace(/^de el /,'del '))
  }
  if(n.id==='past'&&n.es==='que mencionaste ayer'){
    same('que ayer mencionaste')
    same('que tú mencionaste ayer')
    same('que me mencionaste ayer')
    changed('que mencioné ayer')
    changed('que mencionaste hoy')
    const f=features(item)
    if(f&&/^(el|la|las|los)$/.test(f.det)){
      const article=(f.sg==='f'?'la':'el')+(f.sp?'s':'')
      const rel=('de '+article).replace(/^de el$/,'del')+' que '
      same(rel+'hablaste ayer')
      same(rel+'me hablaste ayer')
    }
  }
  return out
}
// Produce a new order with a fronted subordinate clause, plus a negation
// contrast. Keep the authoring operation independent of answer evaluation.
export function bundle(t){
  const why=t.nodes.at(-1)
  const p=t.nodes.find(n=>n.id==='plan')
  if(!p||!why.es.startsWith('porque ')||t.nodes[0].id!=='condition')return
  const lead='como '+why.es.slice(7)+','
  const tail=t.nodes.slice(0,-1).map(n=>n.es).join(' ')
  const foil=t.nodes.map(n=>n===p?'no '+p.es:n.es).join(' ')
  return {es:t.es,fr:t.fr,alt:sentence(lead+' '+tail),foil:sentence(foil)}
}
