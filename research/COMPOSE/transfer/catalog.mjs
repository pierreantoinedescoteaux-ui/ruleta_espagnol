import {referent} from './sense.mjs'
import {operators,practice,support} from './functions.mjs'
import {routine} from './open.mjs'
import {predicate,modal,connective} from './intent.mjs'
import {topics} from '../../../js/catalog.js'
import {keyFor} from '../../../js/stars.js'
import {fits} from '../relations.mjs'
import {build,features,norm,finish,part} from './parts.mjs'

export const enrich = rows=>{
  const known=new Set(rows.map(r=>r.topics[0]))
  const lookup=new Map(topics.filter(t=>known.has(t.title)).map(t=>[t.title,new Map(t.items.map(c=>[keyFor(c),c]))]))
  return rows.map(c=>{
    const card=lookup.get(c.topics[0]).get(c.key)
    return {...c,pos:card.pos||'untyped',example:card.example,translation:card.translation}
  })
}
export const contexts={
  wear:['rain','cold','run'],carry:['rain','travel','class'],eat:['restaurant','market'],
  ride:['work','travel'],drink:['run','cafe'],activity:['weekend','after-work']
}
// Intent settings are constraints on the conversation, never object lists.
// The noun can be the subject of a question even when its physical uses are unknown.
export const aims={
  interview:['discuss','prepare'],call:['ask','clarification'],team:['write','explain'],
  help:['research','help'],letter:['write','interest'],debate:['discuss','check'],
  library:['research','learn'],tour:['ask','curiosity']
}
const topicsForRole={'Vêtements et boutiques':'wear','Au marché':'eat','Dans les transports':'ride'}
const safeActivities=/^(caminar|correr|trotar|dormir|beber|entrenar|pasear|bailar|nadar|viajar|cantar|cocinar|trabajar|estudiar|leer|jugar|escribir|salir|pagar|dibujar)$/
export function factsFor(c,arm,external={}) {
  const n=features(c)
  const prior=topicsForRole[c.topics[0]]
  const roles={},source=[]
  if(arm==='missing') return {roles,source:'missing'}
  if(arm==='declared'||arm==='hybrid') {
    if(n&&c.pos==='Nom'){roles.nominal=true;source.push('catalog POS')}
    if(['Verbe','untyped'].includes(c.pos)&&safeActivities.test(c.es)&&!/[(),]/.test(c.fr)){
      roles.activity=true;source.push('reviewed activity class')
    }
    if(n&&['wear','eat'].includes(prior)) {
      roles[prior]=fits({es:c.es,role:prior==='wear'?'wear':'produce'})
      source.push('first study review')
    }
  }
  if(arm==='inferred'||arm==='hybrid'||arm==='wide'||arm==='shared'){
    if(n) { roles.nominal=true;source.push('paired articles') }
    if(arm==='inferred'&&prior&&n) roles[prior]=true
    for(const r of (arm==='inferred'?[]:external[arm==='wide'?'wide':'shared']||[])){
      if(n&&roles[r]===undefined){roles[r]=true;source.push('OMW candidate')}
    }
  }
  if(arm==='hybrid'){
    if(referent(c)){roles.nominal=true;source.push('closed reference')}
    if(operators(c))roles.operator=operators(c)
    if(routine(c)&&!/^(llamarse|apellidarse)$/.test(c.es)){ roles.routine=true;source.push('reflexive predicate') }
    if(predicate(c)){ roles.activity=true;source.push('infinitive phrase') }
    if(/^(?:porque|para|pero|aunque)$/.test(c.es))roles.link=true
    if(c.es==='la calabacín')return {roles:{},source:'article conflict'}
    // A lexicon sense alone doesn't identify the card's sense.
    if(c.topics[0]==='Le corps en mouvement'||c.topics[0]==='Animaux de Colombie') delete roles.eat
    if(c.topics[0]==='Chez moi') delete roles.drink
    // Transfer only to a drafting queue. A wearable article can commonly be
    // carried. A catalog sense can explicitly veto the suggestion on import.
    if(roles.wear||roles.eat||roles.drink){roles.carry=true;source.push('portable proposal')}
  }
  return {roles,source:source.join(' + ')||'none'}
}
function binding(c,basis){
  return {item:{es:c.es,fr:c.fr},keys:[c.key],topic:c.topics[0],basis}
}
export function discuss(c,context,basis){
  const [role,motive]=aims[context]
  return build({...binding(c,basis),context,role,motive,bought:false,
    parts:['condition','plan','past','reason'],target:'past'})
}
export function physical(c,role,context,basis){
  const motive=role==='activity'?(context==='weekend'?'available':'necessary'):null
  return build({...binding(c,basis),role,context,motive,parts:['condition','plan','reason'],
    target:role==='wear'?'pronoun':'plan'})
}
// Deterministic balancing. Select a purpose from semantic settings, independently
// of label, record order or the example containing this sense.
export const hash = text=>Array.from(text).reduce((h,x)=>(Math.imul(31,h)+x.codePointAt(0))>>>0,0)
export function* offers(c,facts,known=[],bank=null){
  if(facts.roles.routine===true){
    yield routine(c,'je',{es:'mañana',fr:'demain'})
    yield routine(c,'nous',null,'weekend')
  }
  if(facts.roles.operator&&bank)yield* practice(c,facts.roles.operator,bank)
  if(facts.roles.link===true){
    for(const activity of known.filter(k=>k.es==='correr'||k.es==='caminar')){
      const t=connective(c,activity)
      if(t)yield t
    }
  }
  if(facts.roles.activity===true){
    yield modal(c,'advice',null,facts.source)
    yield modal(c,'proposal','weekend',facts.source)
  }
  for(const role of Object.keys(contexts)){
    if(facts.roles[role]!==true)continue
    for(const context of contexts[role]){
      const t=physical(c,role,context,facts.source)
      if(t.es)yield t
    }
    if(role==='activity')yield build({...binding(c,facts.source),role,context:'weekend',
      parts:['desire'],time:{es:'mañana',fr:'demain'},target:'desire'})
  }
  if(facts.roles.nominal===true&&(features(c)||referent(c))){
    const goals=Object.keys(aims)
    const index=hash(c.es)%goals.length
    yield discuss(c,goals[index],facts.source)
    yield discuss(c,goals[(index+3)%goals.length],facts.source)
    yield build({...binding(c,facts.source),role:'mention',context:'debate',parts:['plan'],target:'plan'})
  }
}
// The caller supplies the actual unit, known senses, new senses and goal.
// A manual goal narrows the pool. It never silently relaxes constraints.
export function select(cards,{unit,known,newKeys=[],goal,context,facts,limit=1,avoid=[]}){
  const out=[]
  const familiar=cards.filter(x=>known.includes(x.key))
  const bank=support(familiar,k=>facts?.[k.key]??factsFor(k,'declared'))
  for(const c of cards){
    if(unit&&!c.topics.includes(unit)||!known.includes(c.key)&&!newKeys.includes(c.key))continue
    const f=facts ? facts[c.key]??{roles:{}} : factsFor(c,'declared')
    for(const t of offers(c,f,familiar,bank)){
      if(t.skip||!t.skills.includes(goal)||context&&context!==t.context||avoid.includes(norm(t.es)))continue
      out.push({...t,goal,newKeys:newKeys.filter(k=>t.keys.includes(k)),rank:f.rank?.[t.context]??0})
    }
  }
  return out.sort((a,b)=>b.newKeys.length-a.newKeys.length||b.rank-a.rank).slice(0,limit)
}
export function whySkip(c) {
  return !/^(el|la|las|los|un|una) /.test(c.es)?'no licensed argument for '+c.pos:
    !features(c)?'unresolved gloss or article':'missing role'
}
export function local(c){
  if(!c.example||!c.translation||!norm(c.example).includes(norm(c.es)))return
  return finish({...binding(c,'retrieved'),context:'example',target:'lexeme'},
    [part('example',c.example,c.translation,{})],{action:'quote',object:c.es})
}
