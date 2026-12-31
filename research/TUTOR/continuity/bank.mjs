import {contexts,expand,pairUses} from './enrich.mjs'
// Frozen course adapter. This file supplies fixtures in the absence of live C and B.
// Skills are opaque strings. Decisions below this layer use no topic names.
import {uniqueCards} from '../../../js/catalog.js'
import {keyFor} from '../../../js/stars.js'
import {slot} from '../../../js/word-cue.js'
import {VERBS} from '../../../js/verbs.js'
import {conjugate} from '../../../js/conjugate.js'
import {readFileSync} from 'node:fs'

export const norm=s=>s.normalize('NFC').toLowerCase().replace(/[¿?¡!.,:;]/gu,'').replace(/\s+/gu,' ').trim()
export function task(id,context,opening,cue,model,skills,format='reply',extra={}){
  return {id,context,opening,cue,model,skills,format,...extra}
}
export function index(){
  const echoes=new Map(),surfaces=new Map()
  const tasks=new Map(), choices=new Map(), types=new Map(), order=[], cards=new Map()
  function add(t){
    if(!t.cue||!t.model||tasks.has(t.id)||!t.skills.length)throw Error(t.id)
    tasks.set(t.id,t)
    for(const k of t.skills){
      if(!choices.has(k))choices.set(k,[])
      choices.get(k).push(t)
    }
    return t
  }
  function teach(k,kind,cue,model,tip=''){
    types.set(k,kind)
    // Repeated surface IDs share disclosure risk only. They do not earn
    // each other's scores (homographs and distinct roles remain separate).
    const word=norm(model)
    if(!surfaces.has(word))surfaces.set(word,[])
    const group=surfaces.get(word)
    group.push(k)
    echoes.set(k,group)
    if(kind==='lexical'){
      const head=word.replace(/^(?:el|la|los|las|un|una) /u,'')
      if(head!==word){
        if(!surfaces.has(head))surfaces.set(head,[])
        surfaces.get(head).push(k)
      }
    }
    return add(task('unit/'+k,'study','',cue,model,[k],'recall',{tip}))
  }
  return {echoes,surfaces,tasks,choices,types,order,cards,add,teach}
}
export function conversations(b){
  const parts=[
    ['number','Les gants me plaisent.','Me gustan los guantes.','Une chose → gusta. Plusieurs → gustan.'],
    ['color','les chemises blanches','las camisas blancas','Accorde la couleur en genre et en nombre.'],
    ['pronoun','Je vais mettre la veste.','Voy a ponerme la chaqueta.','Pour l’enfiler, dis me voy a poner ou voy a ponerme.'],
    ['boots','les bottes','las botas'],['plan','Je vais sortir.','Voy a salir.','Voy a + infinitif.'],
    ['condition','s’il fait froid','si hace frío'],['past','que j’ai acheté hier','que compré ayer'],
    ['compare','plus que les bleus','más que los azules'],['reason','parce que je préfère lire','porque prefiero leer'],
    ['desire','J’ai envie de lire.','Tengo ganas de leer.','Tener ganas de + infinitif.'],
    ['link','Nous avons envie de danser.','Tenemos ganas de bailar.','Ganas de, même devant un infinitif.'],
    ['duration','pendant une demi-heure','durante media hora'],['run','courir','correr'],
    ['future','Je sortirai.','Saldré.'],['tense','Hier, j’ai mangé.','Ayer comí.','Action terminée hier → passé simple.']
  ]
  for(const [k,c,a,tip] of parts)b.teach(k,['boots','run'].includes(k)?'word':'pattern',c,a,tip)
  const reply=(...args)=>b.add(task(...args))
  // Very short appointments can still isolate inflection. This exercise
  // can never count as transfer or as an independent sentence.
  b.add(task('micro/number','market','','Les poires me plaisent. · Me ___ las peras.',
    'gustan',['number'],'gap',{frame:'Me gustan las peras.',compact:true}))
  b.add(task('micro/link','park','','Tu as envie de jouer. · Tienes ganas ___ jugar.',
    'de',['link'],'gap',{frame:'Tienes ganas de jugar.',compact:true}))
  const wear=['condition','plan','pronoun','color','past','reason','number','compare']
  const rain=reply('rain','rain','¿Cómo piensas vestirte mañana en caso de lluvia?',
    'Si demain il pleut, je vais mettre les bottes rouges que j’ai achetées hier parce qu’elles me plaisent plus que les noires.',
    'Si mañana llueve, voy a ponerme las botas rojas que compré ayer porque me gustan más que las negras.',
    [...wear,'boots'])
  const swap=(from,to,overrides={})=>({answer:rain.model.replace(from,to),overrides})
  rain.variants=[swap('voy a ponerme','me voy a poner'),swap('gustan','gusta',{number:'miss'}),
    swap('rojas','rojos',{color:'miss'}),swap('ponerme','poner',{pronoun:'probe'}),
    swap('me gustan más que las negras','prefiero las rojas a las negras',{number:'bypassed',compare:'bypassed'})]
  reply('pencils','school','¿Qué necesitas para la escuela?',
    'S’il y a des réductions, je vais acheter les crayons jaunes que j’ai vus hier parce qu’ils me plaisent plus que les bleus.',
    'Si hay descuentos, voy a comprar los lápices amarillos que vi ayer porque me gustan más que los azules.',
    ['condition','plan','color','reason','number','compare'])
  reply('coat','trip','¿Qué ropa escoges para el viaje?',
    'S’il fait froid, je vais mettre le manteau noir que j’ai acheté hier parce qu’il me plaît plus que le rouge.',
    'Si hace frío, voy a ponerme el abrigo negro que compré ayer porque me gusta más que el rojo.',wear)
  reply('dress','walk','¿Cómo piensas vestirte para el paseo?',
    'S’il pleut, je vais mettre la robe blanche que j’ai achetée hier parce qu’elle me plaît plus que la verte.',
    'Si llueve, voy a ponerme el vestido blanco que compré ayer porque me gusta más que el verde.',wear)
  reply('umbrella','race','¿Qué necesitas para la carrera?',
    'S’il pleut, je vais emporter le parapluie rouge que j’ai acheté hier.',
    'Si llueve, voy a llevar el paraguas rojo que compré ayer.', ['condition','plan','color','past'])
  reply('hike','mountain','¿Qué necesitas para la caminata?',
    'J’ai besoin des bottes parce qu’on va marcher.','Necesito las botas porque vamos a caminar.',['boots','reason'])
  reply('after','after work','¿Qué hacemos después del trabajo?',
    'J’ai envie de courir pendant une demi-heure après le travail.',
    'Tengo ganas de correr durante media hora después del trabajo.',['desire','link','duration','run'],'reply',
    {variants:[{answer:'Tengo ganas correr durante media hora después del trabajo.',overrides:{link:'miss'}},
      {answer:'Quiero correr durante media hora después del trabajo.',overrides:{desire:'bypassed',link:'bypassed'}}]})
  reply('coffee','café','¿Qué te provoca tomar?',
    'J’ai envie de prendre un café au lait.','Tengo ganas de tomar un café con leche.',['desire','link'])
  reply('pool','weekend','¿Qué les provoca hacer este fin de semana?',
    'Nous avons envie de nager pendant une heure.','Tenemos ganas de nadar durante una hora.',['desire','link','duration'])
  reply('bus','commute','¿Cuánto tiempo esperaste el bus ayer?',
    'Hier, j’ai attendu le bus pendant vingt minutes.','Ayer esperé el bus durante veinte minutos.',['duration','tense'])
  reply('leave','outdoors','¿Cuándo sales?','Je vais sortir demain.','Voy a salir mañana.',['plan','future'],'reply',
    {optional:['future'],variants:[{answer:'Saldré mañana.',overrides:{plan:'bypassed',future:'independent'}}]})
  reply('contrast','taste','¿Qué fruta prefieres?', 'Les pommes me plaisent.','Me gustan las manzanas.',['number'])
  reply('paint','painting','¿Cómo son las paredes?', 'Elles sont jaunes.','Son amarillas.',['color'])
  reply('shoes','gym','¿Qué necesitas para entrenar?', 'Je vais mettre mes chaussures.','Me voy a poner los zapatos.',['pronoun','plan'])
  reply('yesterday','shop','¿Qué compraste ayer?', 'Hier, j’ai acheté une chemise.','Ayer compré una camisa.',['tense'])
  for(const [k,keys] of Object.entries({desire:['link'],link:['desire'],pronoun:['plan']})){
    b.tasks.get('unit/'+k).alsoShows=keys
  }
  // The miniature fixture promises both positions for this pronoun.
  for(const t of b.choices.get('pronoun')){
    const answer=t.model.replace(/voy a ponerme|me voy a poner/i,m=>
      m.toLowerCase()==='voy a ponerme'?'me voy a poner':'voy a ponerme')
    for(const v of [...t.variants||[]]){
      if(v.answer.includes('voy a ponerme'))
        t.variants.push({...v,answer:v.answer.replace('voy a ponerme','me voy a poner')})
    }
    if(answer!==t.model&&!t.variants?.some(v=>norm(v.answer)===norm(answer)))
      (t.variants??=[]).push({answer,overrides:{}})
  }
  return parts.map(p=>p[0])
}
function verbs(b,n){
  const forms=[]
  const people=['yo','tú','él','nosotros','ustedes']
  for(const v of VERBS.slice(0,n)){
    const lemma='meaning/'+v.inf
    b.teach(lemma,'verb meaning',v.fr+' (infinitif)',v.inf)
    forms.push(lemma)
    for(const [tense,label] of [['pres','présent'],['pret','passé simple']]){
      conjugate(v,tense).forEach((model,i)=>{
        const k=[v.inf,tense,i].join('|')
        const t=b.teach(k,'form',v.inf+' · '+people[i]+' · '+label,model)
        Object.assign(t,{lemma:v.inf,tense,person:i})
        forms.push(k)
        contexts(b,t,v,model,i)
      })
    }
  }
  return forms
}
export function course(rows=[],links='inferred'){
  const b=index(), parts=conversations(b), forms=verbs(b,VERBS.length)
  const allow=new Set(rows.map(r=>r.key))
  if(allow.size!==rows.length)throw Error('duplicate curriculum identity')
  const sameCue=Map.groupBy(rows,r=>norm(r.fr))
  const byKey=new Map(uniqueCards.map(c=>[keyFor(c),c]).filter(([k])=>allow.has(k)))
  const keys=new Map(), sentences=[]
  for(const row of rows){
    const {key:k,fr}=row
    const raw=byKey.get(k)??row
    if(!k||!fr||!row.es||raw.es!==row.es||raw.fr!==row.fr)throw Error('missing or inconsistent catalog identity')
    // One reviewed input repair. Preserve the opaque curriculum identity.
    const c=raw.es==='la calabacín'?{...raw,es:'el calabacín',
      example:raw.example?.replace('la calabacín','el calabacín')}:raw
    const {es}=c
    b.cards.set(k,c)
    b.teach(k,'lexical',fr,es,c.tip||'')
    expand(b,c,k,links,task)
    const e=norm(es)
    keys.set(e,keys.has(e)?null:k)
    const pairs=[[c.example,c.translation],...c.moreExamples||[]]
    pairs.forEach(([a,f],i)=>{
      if(!a||!f)return
      const s=slot({...c,example:a,translation:f},i)
      if(!s)return
      const stem=k+'/'+i
      b.add(task('gap/'+stem,'gap','',f+' · '+s.before+'___'+s.after,s.answer,[k],'gap',{frame:a}))
      sentences.push(task('say/'+stem,'usage '+i,'',f,a,[k],'production',{pos:s.pos}))
    })
  }
  // A second lexical decision needs an unambiguous phrase in both languages.
  // Inferred links can propose practice but are quarantined for credit.
  // If one French line invites two different target decisions, prefer
  // another production or isolate the desired span. Never rename the same cue.
  const byCue=Map.groupBy(sentences,t=>norm(t.cue))
  for(const t of sentences){
    t.collision=byCue.get(norm(t.cue)).length>1
    const es=norm(t.model).split(' '),fr=' '+norm(t.cue)+' '
    const candidates=[]
    if(links!=='missing')for(let i=0;i<es.length;i++){
      for(let j=i+2;j<=Math.min(i+5,es.length);j++){
        const k=keys.get(es.slice(i,j).join(' '))
        if(k&&!t.skills.includes(k)&&fr.includes(' '+norm(b.cards.get(k).fr)+' '))candidates.push(k)
      }
    }
    t.links=[...new Set(candidates)]
    if(links instanceof Set)t.skills.push(...t.links.filter(k=>links.has(JSON.stringify([t.id,k]))))
    b.add(t)
  }
  if(links!=='missing')pairUses(b,task)
  // A French homonym may need the topic to identify its sense.
  // Give the cue explicitly. Never penalize an unlisted translation.
  for(const group of sameCue.values())if(group.length>1){
    for(const row of group){
      const topic=row.topics?.[0]
      for(const t of b.choices.get(row.key)||[]){
        if(!t.source&&t.format!=='recall'&&!t.pair)continue
        const context=topic||'sens à préciser'
        t.cue+=' ('+context+')'
        t.ambiguous=group.some(other=>other!==row&&other.topics?.[0]===topic)
        if(t.ambiguous)t.supplied=[...new Set([...(t.supplied||[]),row.key])]
      }
    }
  }
  let f=0,p=0
  for(let i=0;i<rows.length;i++){
    if(i%5===0&&p<parts.length)b.order.push(parts[p++])
    if(i%4===0&&f<forms.length)b.order.push(forms[f++])
    b.order.push(rows[i].key)
  }
  b.order.push(...parts.slice(p),...forms.slice(f))
  // Rank teachable prerequisites by the opportunities they unlock across the
  // actual pool. Entry halfway through a course cannot assume prior knowledge.
  b.support=parts.filter(k=>b.types.get(k)==='pattern').sort((a,c)=>b.choices.get(c).length-b.choices.get(a).length)
  return b
}
export const readRows=file=>readFileSync(file,'utf8').trim().split('\n').map(JSON.parse)
