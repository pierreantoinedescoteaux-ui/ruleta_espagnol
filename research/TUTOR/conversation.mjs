// A low-dependency alternative to themed action selection. Almost any referent
// can be the subject of an article or a detail someone liked in an illustration.
import {norm,task,observe} from './tasks.mjs'

export function infer(c,level='guarded'){
  const m=c.es.match(/^(el|la|los|las) (\p{L}+(?:[ -]\p{L}+)*)$/u)
  if(!m||level==='missing')return
  if(level==='guarded'&&(c.pos!=='Nom'||! /^(le |la |les |l[’'])/iu.test(c.fr)||
    /[\/;()]/.test(c.fr)||/\b(y|o)\b/.test(c.es)))return
  return {noun:c.es,plural:m[1].endsWith('s'),source:'article+'+level}
}
export function conversations(c,fact){
  if(!fact||fact.noun!==c.es||typeof fact.plural!=='boolean'||
    fact.plural!==/^(las|los) /.test(c.es)||!fact.source)return []
  const k=c.key, {plural}=fact
  const result=[]
  for(const past of [false,true]){
    const skill=past?'gustar-past':'number'
    const verb=past?['gustó','gustaron']:['gusta','gustan']
    const es=(past?'Ayer me ':'Me ')+verb[+plural]+' '+c.es+'.'
    const cue=(past?'Hier, j’ai aimé ':'J’aime ')+c.fr+'.'
    const opening=past?'¿Qué disfrutaste ayer en la exposición?':'¿Qué destacarías del dibujo?'
    const wrong=es.replace(verb[+plural],verb[+!plural])
    result.push(task(k,past?'exposition':'illustration',cue,es,{opening,format:'reply',
      skills:[k,skill],fact,variants:[{text:wrong,message:'unknown',evidence:{[k]:'independent',[skill]:'miss'}}]}))
  }
  result.push(task(k,'rédaction','Je vais écrire un article sur '+c.fr+'.',
    'Voy a escribir un artículo sobre '+c.es+'.',{format:'reply',opening:'¿Qué tienes pensado publicar?',
      skills:[k,'plan'],fact,variants:[{text:'Escribiré un artículo sobre '+c.es,
        message:'met',evidence:{[k]:'independent',plan:'bypassed'}}]}))
  return [result[0],result[2],result[1]]
}

// Open turns can elicit a different, unprompted referent. Resolve it against
// the entire bank, outside scheduling. Never bind its evidence to the request.
export function indexAnswers(bank){
  const index=new Map()
  for(const row of bank.byKey.values()){
    for(const t of row.full.filter(t=>t.fact)){
      for(const text of [...t.models,...t.variants.map(v=>v.text)]){
        const label=t.context+'|'+norm(text)
        index.set(label,index.has(label)?null:t)
      }
    }
  }
  return index
}
export function interpret(index,t,answer,help=[]){
  if(t.fact&&t.open){
    const match=index.get(t.context+'|'+norm(answer))
    if(!match)return [t,{message:'unknown',evidence:{},help}]
    return [{...match,open:true,scope:t.scope,lane:t.lane,supplied:t.supplied},observe(match,answer,help)]
  }
  return [t,observe(t,answer,help)]
}
