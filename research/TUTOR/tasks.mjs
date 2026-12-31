// Executable exercise contracts. Only the finite fixtures below interpret text.
// Richer COMPOSE observations can be passed directly to the tutor.
import {infer,conversations} from './conversation.mjs'
import {slot} from '../../js/word-cue.js'
import {VERBS} from '../../js/verbs.js'
import {conjugate} from '../../js/conjugate.js'

import {norm,task} from './contract.mjs'
export {norm,task,observe} from './contract.mjs'

const guidance={
  number:'Ce qui plaît commande le verbe. Une chose, gusta. Plusieurs, gustan.',
  color:'Accorde la couleur avec le nom, au féminin ou au masculin et au pluriel si nécessaire.',
  pronoun:'Pour enfiler, garde le pronom. Me voy a poner et voy a ponerme expriment la même chose.',
  plan:'Pour une intention, ajoute a entre voy et l’infinitif.',
  comparison:'Pour comparer, emploie más puis que devant le second terme.',
  past:'Pour un achat terminé hier, utilise le passé simple espagnol.',
  'gustar-past':'Pour une réaction passée et terminée, choisis gustó ou gustaron selon ce qui a plu.',
  desire:'Pour dire avoir envie de, utilise tener ganas de devant un nom ou un infinitif.',
  duration:'Pour une action qui continue, emploie le présent avec desde hace suivi de la durée.',
  condition:'Pour cette condition possible, emploie si avec le présent.'
}
const contrasts={
  number:[['librairie','Au présent, complète avec gustar. Me ___ los libros.','gustan','gusta'],
          ['musée','Au présent, complète avec gustar. Me ___ el cuadro.','gusta','gustan']],
  color:[['papeterie','Les cahiers rouges · los cuadernos ___','rojos','rojas'],
         ['cuisine','Les tasses rouges · las tazas ___','rojas','rojos']],
  pronoun:[['départ','Tu vas enfiler la veste, pas la poser. ___ vas a poner la chaqueta.','te','me'],
           ['maison','Je vais enfiler le pull. ___ voy a poner el suéter.','me','te']],
  plan:[['bus','Je vais partir. Voy ___ salir.','a'],['sortie','Tu vas danser. Vas ___ bailar.','a']],
  comparison:[['marché','Je préfère les pommes aux poires. Me gustan más las manzanas ___ las peras.','que']],
  past:[['boutique','Hier, j’ai acheté un sac. Ayer ___ un bolso.','compré','compro']],
  condition:[['météo','S’il fait froid… Si ___ frío…','hace','hará']],
  'gustar-past':[['concert','Hier, le concert m’a plu. Ayer me ___ el concierto.','gustó','gusta'],
    ['festival','Hier, les films m’ont plu. Ayer me ___ las películas.','gustaron','gustan']],
  desire:[['soir','J’ai envie de marcher. Tengo ganas ___ caminar.','de','a'],
          ['table','Tu as envie de soupe. Tienes ganas ___ sopa.','de','a']],
  duration:[['bureau','Je travaille ici depuis un an. Trabajo aquí ___ un año.','desde hace','desde'],
            ['études','J’étudie depuis un mois. Estudio ___ un mes.','desde hace','desde']]
}

function gap(k,[context,cue,answer,wrong]){
  const models=[answer]
  if(cue.includes('___')){
    const line=cue.slice(cue.indexOf('. ')+2).replace('___',answer)
    if(k==='pronoun')models.push(line,line.replace(/^(me|te) (voy|vas) a poner /,'$2 a poner$1 '))
  }
  return task(k,context,cue,answer,{format:'gap',models,variants:wrong?
    [{text:wrong,message:'unknown',evidence:{[k]:'miss'}}]:[]})
}

// Small reviewed dependency fixtures for the same decision under changed intentions.
// Each noun carries both languages' agreement. No literal-use decision from weather.
export const props=[
  ['las botas','les bottes','fp','fp','wear'],
  ['el abrigo','le manteau','ms','ms','wear'],
  ['el vestido','la robe','ms','fs','wear'],
  ['el paraguas','le parapluie','ms','ms','carry'],
  ['los cuadernos','les cahiers','mp','mp','buy'],
  ['las carpetas','les chemises','fp','fp','buy']
]
export function exchange([es,fr,g,h,role],context,open=false){
  const act={
    wear:['ponerme','mettre','ponerte'],carry:['llevar','emporter','llevar'],
    buy:['usar','utiliser','usar']
  }[role]
  if(!act)return
  const [a,b,you]=act
  const p=g[1]==='p', plural=h[1]==='p', fem=h[0]==='f'
  const tail=(g[0]==='f'?'a':'o')+(p?'s':'')
  const end=(fem?'e':'')+(plural?'s':'')
  const art=({ms:'el',mp:'los',fs:'la',fp:'las'})[g],det=({ms:'le',mp:'les',fs:'la',fp:'les'})[h]
  const condition=({
    rain:['llueve','il pleut'],cold:['hace frío','il fait froid'],
    school:['tenemos clase','on a cours'],trip:['salimos','on sort']
    ,office:['vamos a la oficina','on va au bureau']
  })[context]
  if(!Array.isArray(condition)||!art||!det)return
  const [ifEs,ifFr]=condition
  const obj=es+' roj'+tail, other=art+' negr'+tail
  const likes='me gusta'+(p?'n':'')+' más que '+other
  const line='Si mañana '+ifEs+', voy a '+a+' '+obj+' que compré ayer porque '+likes+'.'
  const cue='Si demain '+ifFr+', je vais '+b+' '+fr+' rouge'+(plural?'s':'')+
    ' que j’ai acheté'+end+' hier parce '+(fem?'qu’elle':'qu’il')+(plural?'s':'')+
    ' me plaît'.replace('plaît',plural?'plaisent':'plaît')+' plus que '+det+' noir'+end+'.'
  const skills=['number','color',...(role==='wear'?['pronoun']:[]),'plan','comparison','past','condition']
  const models=[line]
  if(role==='wear')models.push(line.replace('voy a ponerme','me voy a poner'))
  const variants=[]
  for(const model of models){
    const add=(str,replacement,k,signal,message='unknown')=>{
      const evidence=Object.fromEntries(skills.map(x=>[x,x===k?signal:'independent']))
      if(signal==='bypassed')evidence.comparison='bypassed'
      variants.push({text:model.replace(str,replacement),message,evidence})
    }
    add(likes,likes.replace(p?'gustan':'gusta',p?'gusta':'gustan'),'number','miss')
    add(obj,es+' roj'+(g[0]==='f'?'o':'a')+(p?'s':''),'color','miss')
    add(likes,'prefiero '+art+' roj'+tail+(art==='el'?' al '+other.slice(3):' a '+other),'number','bypassed','met')
  }
  if(role==='wear')variants.push({text:line.replace('ponerme','poner'),message:'unknown',
    evidence:{number:'independent',color:'independent',pronoun:'probe'}})
  // Elicit the condition without saying it in Spanish.
  const opening=role==='wear'?'¿Qué ropa elegirás para mañana?':role==='carry'?'¿Qué necesitas para salir?':'¿Qué materiales necesitas?'
  for(const line of [...models]){
    const moved=line.replace('Si mañana '+ifEs,'Si '+ifEs+' mañana')
    models.push(moved)
    for(const version of [line,moved]){
      const paraphrase=version.replace('voy a ','pienso ').replace(' porque ',' pues ')
      variants.push({text:paraphrase,message:'met',evidence:Object.fromEntries(skills.map(k=>[k,k==='plan'?'bypassed':'independent']))})
    }
  }
  return task('number',context,open?'Réponds librement. Explique ton choix.':cue,line,
    {format:'reply',opening,models,skills,variants,open,role,object:es})
}
export function families(){
  const tasks=[exchange(props[0],'rain'),exchange(props[1],'cold',true),exchange(props[2],'rain'),
    exchange(props[3],'trip'),exchange(props[4],'school',true),exchange(props[5],'office',true)]
  for(const [context,opening,cue,object] of [
    ['training','¿Qué hacemos después del trabajo?','J’ai envie de courir.','correr'],
    ['café','¿Qué se te antoja?','J’ai envie d’un café.','un café'],
    ['weekend','¿Qué hacemos el domingo?','J’ai envie de marcher.','caminar']]){
    tasks.push(task('desire',context,cue,'Tengo ganas de '+object+'.',{format:'reply',opening,
      variants:[{text:'Quiero '+object,message:'met',evidence:{desire:'bypassed'}},
        {text:'Tengo ganas '+object,message:'unknown',evidence:{desire:'miss'}}]}))
  }
  for(const [context,opening,cue,verb,span] of [
    ['sport','¿Cuándo empezaste a correr?','Je cours depuis vingt minutes.','Corro','veinte minutos'],
    ['station','¿Cuándo llegaste?','J’attends depuis une heure.','Espero','una hora'],
    ['ville','¿Cuándo te mudaste?','J’habite ici depuis trois ans.','Vivo aquí','tres años']]){
    tasks.push(task('duration',context,cue,verb+' desde hace '+span+'.',{format:'reply',opening,
      variants:[{text:'Hace '+span+' que '+verb,message:'met',evidence:{duration:'bypassed'}},
        {text:verb+' desde '+span,message:'unknown',evidence:{duration:'miss'}}]}))
  }
  tasks.push(task('number','expo','J’aime les tableaux.','Me gustan los cuadros.',{
    opening:'¿Qué destacarías de esta sala?',format:'reply',
    variants:[{text:'Me gusta los cuadros',message:'unknown',evidence:{number:'miss'}}]}))
  tasks.push(task('gustar-past','théâtre','Hier, les comédiens m’ont plu.','Ayer me gustaron los actores.',
    {opening:'¿Qué te pareció la obra?',format:'reply'}))
  return tasks
}
function grammar(k,replies){
  const gaps=contrasts[k].map(row=>gap(k,row))
  return {key:k,type:'construction',tip:guidance[k],basic:gaps[0],gaps,
    full:replies.filter(t=>t.skills.includes(k)).map(t=>({...t,target:k}))}
}

export function word(c,fact){
  const {key,es,fr,topics}=c
  const identical=norm(fr)===norm(es)||norm(fr).startsWith(norm(es)+' (')
  const basic=task(key,topics[0]+' · lexique','Dis en espagnol « '+fr+' ».',es,
    identical?{supplied:[key]}:{})
  const gaps=[],full=conversations(c,fact)
  const examples=[[c.example,c.translation],...c.moreExamples??[]]
  for(const [i,[example,translation]] of examples.entries()){
    if(!example||!translation)continue
    const part=slot({...c,example,translation},i)
    if(!part)continue
    const {before,answer,after}=part
    const contains=(text,span)=>(' '+norm(text).replace(/[«»]/g,' ')+' ').replace(/ +/g,' ').includes(' '+norm(span)+' ')
    if(contains(before+' '+after,answer)||!norm(answer)||contains(translation,answer)||contains(translation,es))continue
    const context=topics[0]+' · '+translation
    const cue=translation+' · '+before+'___'+after
    gaps.push(task(key,context,cue,answer,{format:'gap',models:[answer,example]}))
    full.push(task(key,context,translation,example,{format:'sentence'}))
  }
  // If the translation prints the target, elicit it from a Spanish sentence
  // alone. The task checks contextual completion, not unprompted translation.
  if(identical&&!gaps.length&&c.example&&c.translation){
    const p=slot(c,0)
    if(p&&!norm(p.before+' '+p.after).split(' ').includes(norm(p.answer)))
      gaps.push(task(key,topics[0]+' · contexte','Complète en espagnol. '+p.before+'___'+p.after,p.answer,
        {format:'gap',models:[p.answer,c.example]}))
  }
  return {key,basic:identical&&gaps.length?gaps[0]:basic,full,gaps,tip:c.tip??'Retiens le sens dans cette situation.',
    example:c.example&&c.translation?c.translation+' → '+c.example:'',type:c.pos||'lexique',card:c}
}

export function form(inf,tense,person){
  const verb=VERBS.find(v=>v.inf===inf)
  if(!verb)return
  const k=[inf,tense,person].join('|'), who=['yo','tú','ella','nosotros','ellos'][person]
  const answer=conjugate(verb,tense)[person]
  const time=tense==='pret'?'Hier':'Aujourd’hui'
  const basic=task(k,'forme',time+' · '+who+' · '+inf,answer,{tense,inf})
  const full=verb.cx.slice(0,2).map((cx,i)=>{
    const when=tense==='pret'?'Ayer':'Hoy'
    return task(k,'emploi · '+cx,when+', '+who+' ___ '+cx+'. ('+inf+')',answer,{format:'gap',tense,inf})
  })
  return {key:k,type:'conjugaison',basic,gaps:full,full,tip:time+' · '+verb.fr}
}

// Fixed path. Incoming units append stable keys. One policy also serves external exercises.
export function course(cards=[],extras=[],discover=infer){
  const rejected=[]
  const replies=families()
  const patterns=Object.keys(guidance).map(k=>grammar(k,replies))
  const forms=['abrir','comprar','salir','correr','tener','hacer'].flatMap(v=>
    ['pres','pret'].flatMap(t=>[0,1].map(p=>form(v,t,p)))).filter(Boolean)
  const entries=[...patterns,...forms,...extras]
  const byKey=new Map(entries.map(x=>[x.key,x]))
  const path=[...patterns.map(x=>x.key)]
  for(const [i,c] of cards.entries()){
    if(![c?.key,c?.es,c?.fr].every(x=>typeof x==='string'&&x.trim())||byKey.has(c.key)){
      rejected.push({key:c?.key,reason:'missing bilingual identity or duplicate'})
      continue
    }
    const source=Array.isArray(c.topics)&&c.topics[0]?c:{...c,topics:['Lexique']}
    const e=word(source,discover(source))
    byKey.set(c.key,e)
    path.push(c.key)
    if(i%5===0&&forms[i/5])path.push(forms[i/5].key)
  }
  for(const e of [...forms,...extras])if(!path.includes(e.key))path.push(e.key)
  // Ambiguous translations should not silently turn synonyms into errors.
  // Prefer the catalog's situated cue on both sides of each collision.
  const labels=new Map()
  for(const entry of byKey.values())if(entry.card){
    for(const t of entry.full){
      const label=norm(t.cue)
      if(!labels.has(label))labels.set(label,[])
      labels.get(label).push([entry,t])
    }
  }
  for(const matches of labels.values())if(matches.length>1){
    for(const [entry,t] of matches){
      if(t.fact)entry.full=entry.full.filter(x=>x!==t)
      else if(entry.full.length>1)entry.full.push(...entry.full.splice(entry.full.indexOf(t),1))
      else if(entry.gaps.length)entry.full=[entry.gaps[0]]
    }
  }
  // Index reusable spans once. Incidental display is a disclosure, never
  // a lesson, a review event or evidence of familiarity.
  const lexicon=new Map()
  let longest=0
  for(const row of byKey.values()){
    // Grammar evidence needs aligned decisions. A surface like me, que or
    // hace can play several unrelated roles. Keep exact verb forms indexed.
    if(row.type==='construction')continue
    const labels=row.card?[row.card.es,row.card.es.replace(/^(el|la|los|las|un|una) /,'')]:
      row.gaps.map(q=>q.models[0])
    for(const label of labels){
      const span=norm(label)
      if(span.length<2)continue
      if(!lexicon.has(span))lexicon.set(span,new Set())
      lexicon.get(span).add(row.key)
      longest=Math.max(longest,span.split(' ').length)
    }
  }
  // Only disclosure flows across labels. A phrase shown on a vocabulary
  // card can solve a construction, but recalling that card never credits it.
  const chunks=[
    ['desire',/\b(?:tengo|tienes?|tenemos|tienen|tener) ganas de\b/],
    ['duration',/\bdesde hace\b/],
    ['plan',/\b(?:voy|vas|va|vamos|van|ir) a [a-záéíóúñ]+(?:ar|er|ir|ír)(?:me|te|se|nos)?\b/u],
    ['number',/\bgustan?\b/],
    ['gustar-past',/(?:^| )gust(?:ó|aron)(?: |$)/],
    ['comparison',/\bmás (?:[^.?!]* )?que\b/],
    ['past',/(?:^| )compré(?: |$)/],
    ['pronoun',/\b(?:(?:me|te|se|nos) (?:voy|vas|va|vamos|van) a poner|poner(?:me|te|se|nos))\b/]
  ]
  function exposed(text){
    const tokens=norm(text).replace(/[«»·]/g,' ').split(/\s+/)
    const keys=new Set()
    const line=tokens.join(' ')
    for(const [k,re] of chunks)if(re.test(line))keys.add(k)
    for(let i=0;i<tokens.length;i++){
      let span=''
      for(let j=i;j<Math.min(tokens.length,i+longest);j++){
        span+=(span?' ':'')+tokens[j]
        for(const k of lexicon.get(span)??[])keys.add(k)
      }
    }
    return [...keys]
  }
  for(const row of byKey.values())if(row.card){
    const {card:c,key}=row
    row.incidental=exposed([c.es,c.example,row.tip].join(' '))
    // A bilingual prompt can print the noun even when its article differs.
    // Remove the translation and verify that the remaining Spanish really
    // hides the decision. Never turn an exposed form into a recall success.
    const leaks=t=>exposed([t.opening,t.cue].filter(Boolean).join(' ')).includes(key)
    const full=row.full.filter(t=>!leaks(t)),gaps=row.gaps.filter(t=>!leaks(t))
    if(gaps.length===row.gaps.length&&full.length===row.full.length&&!leaks(row.basic))continue
    let hidden
    const pairs=[[c.example,c.translation],...c.moreExamples??[]]
    for(const [i,[example,translation]] of pairs.entries()){
      if(!example||!translation)continue
      const p=slot({...c,example,translation},i)
      if(!p)continue
      const cue='Complète. '+p.before+'___'+p.after
      if(exposed(cue).includes(key)||!norm(p.answer))continue
      hidden=task(key,c.topics[0]+' · contexte',cue,p.answer,{format:'gap',models:[p.answer,example]})
      break
    }
    if(hidden)gaps.unshift(hidden)
    if(leaks(row.basic)&&gaps.length)row.basic=gaps[0]
    row.gaps=gaps
    row.full=full
  }
  // Stable dispersion only for exactly tied deadlines. Course order itself
  // never changes. Large restored batches shouldn't favor the earliest unit.
  const tie=new Map(path.map((k,i)=>[k,((i+1)*0.6180339887498949)%1]))
  return {byKey,path,replies,rejected,exposed,tie}
}
