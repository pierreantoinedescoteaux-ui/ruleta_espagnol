// A low-dependency alternative to themed action selection. Almost any referent
// can be the subject of an article or a detail someone liked in an illustration.
import {norm,task,observe} from './contract.mjs'

export function infer(c,level='guarded'){
  const m=c.es.match(/^(el|la|los|las) (\p{L}+(?:[ -]\p{L}+)*)$/u)
  if(level==='missing')return
  if(!m)return action(c)
  const fr=gloss(c.fr)
  if(level==='guarded'&&(norm(fr)===norm(c.es)||c.pos&&c.pos!=='Nom'||! /^(le |la |les |l[’'])/iu.test(fr)||
    /[\/;()]/.test(fr)||/\b(y|o)\b/.test(c.es)))return
  return {noun:c.es,fr,plural:m[1].endsWith('s'),source:'article+'+level}
}
function gloss(fr){
  // A formation prompt embeds the gloss as its final quotation.
  return fr.match(/comment dire « ([^»]+) »/u)?.[1]??fr.replace(/ \((?:Colombie|en Espagne|Espagne)\)$/u,'')
}

// Recover an action with its arguments from an aligned pair. Don't guess
// whether a bare verb takes an object, a pronoun or a specific preposition.
function action(c){
  if(!/^[a-záéíóúñ]+(?:ar|er|ir|ír)$/u.test(c.es))return
  const pairs=[[c.example,c.translation],...c.moreExamples??[]]
  const frames=[['Quiero ','Je veux '],['Voy a ','Je vais '],['Me gusta ','J’aime ']]
  for(const [es,fr] of pairs)for(const [a,b] of frames){
    if(!es?.startsWith(a+c.es+' ')||!fr?.startsWith(b)||!es.endsWith('.')||!fr.endsWith('.'))continue
    const verb=es.slice(a.length,-1),phrase=fr.slice(b.length,-1)
    if(/[,:;?!]/.test(verb+phrase)||/\b(nos|juntos|juntas)\b/.test(verb)||/^(me |m’|nous )/.test(phrase))continue
    return {verb,phrase,source:'paired predicate',given:a}
  }
}
function activities(c,{verb,phrase,given,...info}){
  if(!info.source||!verb.startsWith(c.es+' ')||!phrase)return []
  const k=c.key,fact={verb,phrase,given,...info}
  const de=/^[aeiouéêèâîôùû]/i.test(phrase)?'d’':'de '
  const desire=/^h/i.test(phrase)?'Ce qui me tente, c’est ':'J’ai envie '+de
  const rows=[
    task(k,'envie',desire+phrase+'.','Tengo ganas de '+verb+'.',
      {opening:'¿Qué te gustaría hacer?',format:'reply',skills:[k,'desire'],fact,
       variants:[{text:'Quiero '+verb,message:'met',evidence:{[k]:'independent',desire:'bypassed'}}]}),
    task(k,'projet','Je vais '+phrase+'.','Voy a '+verb+'.',
      {opening:'¿Qué tienes previsto?',format:'reply',skills:[k,'plan'],fact}),
    task(k,'préférence','J’aime '+phrase+'.','Me gusta '+verb+'.',
      {opening:'¿Qué disfrutas hacer?',format:'reply',skills:[k,'number'],fact})
  ]
  return rows.filter(t=>!t.models[0].startsWith(given)&&!(t.context==='préférence'&&/\b(mañana|hoy|ayer|esta noche|el (lunes|martes|miércoles|jueves|viernes|sábado|domingo))\b/.test(verb)))
}
export function conversations(c,fact){
  if(typeof fact?.verb==='string')return activities(c,fact)
  if(!fact||fact.noun!==c.es||typeof fact.plural!=='boolean'||
    fact.plural!==/^(las|los) /.test(c.es)||!fact.source)return []
  const k=c.key, {plural}=fact, fr=gloss(c.fr)
  if(norm(fr)===norm(c.es))return []
  const theme=c.topics?.[0]
  const result=[]
  for(const past of [false,true]){
    const skill=past?'gustar-past':'number'
    const verb=past?['gustó','gustaron']:['gusta','gustan']
    const es=(past?'Ayer me ':'Me ')+verb[+plural]+' '+c.es+'.'
    const cue=(past?'Hier, j’ai aimé ':'J’aime ')+fr+'.'
    const opening=past?'¿Qué disfrutaste ayer en la exposición?':'¿Qué destacarías de esta historia?'
    const wrong=es.replace(verb[+plural],verb[+!plural])
    result.push(task(k,past?'exposition':'récit',cue,es,{opening,format:'reply',
      skills:[k,skill],fact,theme,variants:[{text:wrong,message:'unknown',evidence:{[k]:'independent',[skill]:'miss'}}]}))
  }
  result.push(task(k,'rédaction','Je vais écrire un article sur '+fr+'.',
    'Voy a escribir un artículo sobre '+c.es+'.',{format:'reply',opening:'¿Qué tienes pensado publicar?',
      skills:[k,'plan'],fact,theme,variants:[{text:'Escribiré un artículo sobre '+c.es,
        message:'met',evidence:{[k]:'independent',plan:'bypassed'}}]}))
  return [result[0],result[2],result[1]]
}

// Open turns can elicit a different, unprompted referent. Resolve it against
// the entire bank, outside scheduling. Never bind its evidence to the request.
export function indexAnswers(bank){
  const index=new Map()
  for(const row of bank.byKey.values()){
    for(const t of row.full.filter(t=>t.fact)){
      for(const text of [...t.models,...(t.variants??[]).map(v=>v.text)]){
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
    const disclosed=help.includes('full')?t.skills:help.filter(k=>t.skills.includes(k))
    return [{...match,open:true,scope:t.scope,lane:t.lane,supplied:t.supplied,
      exposed:[...t.exposed??[],...disclosed]},observe(match,answer,help)]
  }
  return [t,observe(t,answer,help)]
}

// A new assignment for a magazine. Recombine two independently encountered
// referents across topics. Keep this one context even when the objects vary.
export function column(bank,k,other){
  const a=bank.byKey.get(k), b=bank.byKey.get(other)
  const x=a?.full.find(t=>t.fact?.noun)?.fact,y=b?.full.find(t=>t.fact?.noun)?.fact
  if(!x||!y||!x.fr||!y.fr||x.noun===y.noun||x.fr===y.fr||
    a.card.topics.some(topic=>b.card.topics.includes(topic)))return
  const skills=[k,other,'condition','plan','number','comparison','gustar-past']
  const first='Ayer me '+(y.plural?'gustaron':'gustó')+' '+y.noun
  const reason=(x.plural?'gustan':'gusta')+' más que '+y.noun
  const model=first+', pero si mañana tengo tiempo, voy a escribir sobre '+x.noun+' porque me '+reason+'.'
  const cue='Hier, j’ai aimé '+y.fr+', mais si demain j’ai le temps, je vais écrire sur '+x.fr+
    ' parce que j’aime mieux '+x.fr+' que '+y.fr+'.'
  function variant(text,flags,message='unknown'){
    const evidence=Object.fromEntries(skills.map(k=>[k,'independent']))
    return {text,message,evidence:{...evidence,...flags}}
  }
  return task(k,'chronique',cue,model,{opening:'¿Qué te pareció la exposición? ¿Qué tema escogerás para la revista y por qué?',
    format:'reply',skills,other,variants:[
      variant(model.replace(reason,(x.plural?'gusta':'gustan')+' más que '+y.noun),{number:'miss'}),
      variant(model.replace('voy a escribir','escribiré'),{plan:'bypassed'},'met'),
      variant(model.replace(y.plural?'gustaron':'gustó',y.plural?'gustan':'gusta'),{'gustar-past':'probe'})
    ]})
}
export function combine(bank,s,k,day){
  const m=s.memory[k]
  if(m?.productionDay==null||m.used.includes('chronique')||m.issue||day-m.lastDay<7)return
  if(!bank.byKey.get(k)?.full.some(t=>t.fact?.noun))return
  for(const key of ['condition','plan','number','comparison','gustar-past'])
    if(!s.memory[key]?.hits||s.memory[key].issue)return
  for(const other of Object.keys(s.memory)){
    const b=s.memory[other]
    if(b.issue||b.productionDay==null||day-b.lastDay<7)continue
    const q=column(bank,k,other)
    if(q)return q
  }
}
