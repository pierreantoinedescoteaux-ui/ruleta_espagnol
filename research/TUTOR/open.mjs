// Small, replaceable observer for three open prompts. Never use these
// readings to pass a directed translation or judge the entire sentence.
import {norm} from './contract.mjs'

export function indexParts(bank){
  const nouns=new Map(), activities=new Set(), durations=new Set()
  for(const r of bank.byKey.values()){
    const narrative=r.full.find(t=>t.fact?.noun&&t.skills.includes('number'))
    if(narrative){
      const noun=norm(narrative.fact.noun)
      const prior=nouns.get(noun)
      // Still possible to test number when a sense is ambiguous.
      nouns.set(noun,{noun,plural:narrative.fact.plural,task:prior?null:narrative})
    }
    if(r.card){
      const x=norm(r.card.es)
      if(/^(?:media hora|un minuto|una hora|(?:dos|tres|cinco|diez|quince|veinte|treinta) (?:minutos|horas|días))$/.test(x))durations.add(x)
      for(const pair of [[r.card.example],...r.card.moreExamples??[]]){
        const v=pair[0]?.match(/^(?:Tengo ganas de|Quiero|Me gusta|Voy a) ([a-záéíóúñ]+(?:ar|er|ir|ír) [^.,!?;:]+)\.$/u)
        if(v&&!/\b(?:nos|junt[oa]s|ayer|anoche)\b/.test(v[1]))activities.add(norm(v[1]))
      }
    }
  }
  for(const t of bank.byKey.get('desire')?.full??[]){
    const action=norm(t.models[0]).match(/^tengo ganas de (.+)$/)
    if(action)activities.add(action[1])
  }
  for(const x of ['comer algo','tomar algo','un té','un jugo','un agua'])activities.add(x)
  for(const x of ['un minuto','media hora','una hora','un día','un mes','un año'])durations.add(x)
  for(const n of ['dos','tres','cuatro','cinco','seis','diez','quince','veinte','treinta'])
    for(const unit of ['minutos','horas','días','meses','años'])durations.add(n+' '+unit)
  // A surface plural is evidence about number alone. Never alias this
  // form to the singular card's lexical memory.
  const heads=new Map()
  for(const [label,{plural}] of nouns){
    const [art,head]=label.split(' ')
    heads.set(art+' '+head,plural)
    if(!plural&&/^[a-záéíóúñ]+(?:[aeiou]|[lrnd])$/u.test(head)){
      const suffix=/[aeiou]$/.test(head)?'s':'es'
      heads.set((art==='el'?'los':'las')+' '+head+suffix,true)
    }
  }
  const mentions=new Map()
  let width=0
  function add(x,k){
    width=Math.max(width,x.split(' ').length)
    mentions.set(x,mentions.has(x)&&mentions.get(x)!==k?null:k)
  }
  for(const row of bank.byKey.values()){
    if(!row.card)continue
    const x=norm(row.card.es)
    if(!/^(el|la|los|las) /.test(x))continue
    const k=row.basic.format==='recall'&&!row.basic.supplied.length?row.key:null
    add(x,k)
    const m=x.match(/^(el|la) ([a-záéíóúñ]+[aeioulrnd])$/u)
    if(m)add((m[1]==='el'?'los ':'las ')+m[2]+(/[aeiou]$/.test(m[2])?'s':'es'),k)
  }
  return {nouns,heads,activities,durations,mentions,width}
}

function intent(parts,t,text){
  const say=(model,signal)=>({
    task:{...t,models:[model],variants:[]},
    observation:{message:'met',evidence:{[t.target]:signal},basis:'finite',member:0}
  })
  if(t.target==='desire'&&t.context==='café'){
    const m=text.match(/^(tengo ganas de|quiero) (.+)$/)
    if(!m||!parts.activities.has(m[2]))return
    return say(m[1]+' '+m[2],m[1]==='quiero'?'bypassed':'independent')
  }
  // Do not attribute a response about waiting to an invitation to run.
  if(t.target==='duration'&&t.context==='station'){
    const m=text.match(/^(espero desde hace|estoy aquí desde hace|llegué hace) (.+)$/)
    if(m&&parts.durations.has(m[2]))
      return say(m[1]+' '+m[2],m[1]==='llegué hace'?'bypassed':'independent')
    const alt=text.match(/^hace (.+) que (espero|estoy aquí)$/)
    if(alt&&parts.durations.has(alt[1]))return say('hace '+alt[1]+' que '+alt[2],'bypassed')
  }
}

// A partial parse can identify the governing number without proving which
// sense of a noun the speaker intended. Keep that question open.
function narrative(parts,t,text){
  if(!t.fact?.noun||!t.skills.includes('number'))return
  // Accept a single explicit experiencer, including a joint experiencer.
  // Never split a coordinated subject into two independent controls.
  const clause=text.replace(/^(?:pues |bueno |sí |yo )+/u,'')
    .replace(/^(?:a (?:[a-záéíóúñ]+ ){1,7}(?:y a (?:[a-záéíóúñ]+ ){1,4})?|de (?:[a-záéíóúñ]+ ){1,3})(?=(?:no )?(?:me|te|le|les|nos) gustan? )/u,'')
  if(/\b(?:y|o|ni|sino|excepto|salvo|aunque|pero)\b/.test(clause)||
     (text.match(/\bgust(?:a|an|aba|aban|aron|ó)\b/g)??[]).length>1)return
  const main='(?:no )?(?:me|te|le|les|nos) (gustan?)(?: (?:mucho|muchísimo|bastante|más|nada|especialmente|un montón|sobre todo))?'
  const after=clause.match(new RegExp('^'+main+' (.+)$'))
  const before=clause.match(new RegExp('^(.+?) '+main+'(?: por .+)?$'))
  const alternate=clause.match(/^(?:destacaría|prefiero|resaltaría|me quedo con|me encantan?) (.+)$/)
  const subject=after?.[2]??before?.[1]??alternate?.[1]
  if(!subject)return
  const tokens=subject.split(' ')
  let match
  for(let i=Math.min(10,tokens.length);i>=2;i--){
    const head=tokens.slice(0,i).join(' ')
    const tail=tokens.slice(i).join(' ')
    if(tail&&!/^(?:(?:de|del|por|que|en|con|para) .+|mucho|muchísimo|bastante)$/.test(tail))continue
    if(parts.nouns.has(head)){match=parts.nouns.get(head);break}
  }
  if(!match){
    const head=tokens.slice(0,2).join(' ')
    // Allow an adjective or modifier. A coordinated subject, competing
    // clauses and implicit subjects have already been excluded above.
    const plural=parts.heads.get(head)
    if(plural===undefined)return
    match={plural}
  }
  const verb=after?.[1]??before?.[2]
  const number=alternate?'bypassed':verb.endsWith('n')===match.plural?'independent':'miss'
  const actual=match.task??{...t,target:'number',skills:['number'],object:undefined,fact:undefined}
  const evidence={number}
  if(match.task)evidence[actual.target]='probe'
  // This narrow reading does not certify any extra clause, a new setting
  // or even a new sentence. Keep novel-use credit for aligned responses.
  return {task:actual,observation:{evidence,message:'unknown',basis:'partial',member:-1}}
}

export function openReading(parts,t,answer){
  if(!parts||!t.open||/[¿?"«»:;]/.test(answer))return
  const text=norm(answer)
  if(!text||text.length>280)return
  if(/(?:^| )(?:perdón|perdona|quise decir|quiero decir|mejor dicho|en realidad|digo|rectifico|o sea)(?: |$)/u.test(text)||
     (text.match(/(?:^| )gust(?:a|an|aba|aban|aron|ó)(?= |$)/gu)??[]).length>1)return
  if(t.fact){
    if(/,\s*(?:el|la|las|los|un|una|unos|unas)\s/iu.test(answer)&&
      /(?:^| )(?:el|la|las|los|un|una|unos|unas) .+,/iu.test(answer))return
    const first=answer.trim().split(/[.!]/u)[0]
    return narrative(parts,t,norm(first))
  }
  if(t.skills.length===1)return intent(parts,t,text)
}

// Suggest a separate lexical check on an otherwise unresolved open
// response. Inflection is a search hint, never an interpretation.
export function suggest(parts,answer){
  if(!parts?.mentions||answer.length>280)return
  const words=norm(answer).split(' ')
  const matches=new Set()
  for(let i=0;i<words.length;i++){
    if(!/^(?:el|la|las|los)$/.test(words[i]))continue
    let found
    for(let j=i+2;j<=Math.min(i+parts.width,words.length);j++){
      const phrase=words.slice(i,j).join(' ')
      if(parts.mentions.has(phrase))found=parts.mentions.get(phrase)
    }
    if(!found)return
    matches.add(found)
  }
  if(matches.size===1)return matches.values().next().value
}
