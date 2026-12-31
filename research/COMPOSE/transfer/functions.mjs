// A course request can target the operator itself. Pick supporting material
// by a property it actually needs. No lookup by topic, test or row number.
import {part,finish,condition,features,palette,plan,build,choice} from './parts.mjs'
import {controlledFr} from './predicate.mjs'
const yes='independent'
const questions={
  'cuándo':'quand','a qué hora':'à quelle heure','dónde':'où',
  'con quién':'avec qui','por qué':'pourquoi','para qué':'dans quel but'
}
const heads={
  'me gustaría':['j’aimerais','je'],'me encantaría':['j’adorerais','je'],
  'deberíamos':['nous devrions','nous'],'deberías':['tu devrais','tu'],
  'debí haber':null
}
const comitatives={'contigo':'avec toi','conmigo':'avec moi','sin ti':'sans toi'}
const adjectives={
  barato:['bon marché','ser','m',false],cara:['chère','ser','f',false],
  grandes:['grandes','ser','f',true],libre:['libre','estar','m',false]
}
const travel=/^(?:viaj(?:o|é|aba|aré|aría)|estoy viajando|voy a viajar)$/
const manner=/^(?:lentamente|rápidamente|tranquilamente|normalmente|bien)$/
export function operators(c){
  const word=c.es
  if(Object.hasOwn(palette,word)&&palette[word][0]===c.fr)return 'color'
  if(Object.hasOwn(questions,word))return 'question'
  if(heads[word]&&Object.hasOwn(heads,word))return 'modal'
  if(Object.hasOwn(comitatives,word))return 'partner'
  if(['yo','tú','nosotros','nosotras'].includes(word))return 'actor'
  if(travel.test(word))return 'viewpoint'
  if(manner.test(word)&&c.fr.includes('comment dire'))return 'manner'
  if(c.pos==='Numéral'&&!/^(?:cuánt|cero|una )/.test(word))return 'quantity'
  if(Object.hasOwn(adjectives,word)&&/singulier|pluriel/.test(c.fr))return 'adjective'
}
export function support(cards,allow){
  const bank={actions:[],clothes:[],motion:[]}
  for(const c of cards){
    const f=allow(c)
    if(f.roles.activity&&/^(?:correr|caminar|trabajar|dibujar|trotar|estudiar|bailar)$/.test(c.es)){
      bank.actions.push(c)
      if(/^(correr|caminar|trotar)$/.test(c.es))bank.motion.push(c)
    }
    const n=features(c)
    if(f.roles.wear&&n&&n.fg&&n.sp===n.fp&&!n.head.includes(' ')&&!n.frHead.includes(' '))bank.clothes.push(c)
    
  }
  return bank
}
function linked(t,c,name){
  t.target=name
  t.keys=[c.key,...t.keys]
  t.topic=c.topics[0]
  t.family=name
  return t
}
export function* practice(c,name,bank){
  const term=c.es
  const target=(es,fr)=>part(name,es,fr,{[name]:yes})
  const task=(nodes,context,card,meaning,opts={})=>finish({keys:[c.key,...(card?[card.key]:[])],topic:c.topics[0],
    context,target:name,basis:'operator + licensed argument'},nodes,meaning,{family:name,...opts})
  const take=(items,n=2)=>items.slice(0,n)
  if(name==='quantity'){
    // A numeral controls both languages. Avoid promising a unit after a
    // number that needs an unknown apocope.
    if(!/^[a-záéíóúñ ]+$/.test(term)||/[(),?]/.test(c.fr))return
    const singular=term==='uno'
    const amount=term.replace(/uno$/,'ún').replace(/^ún$/,'un')
    const price=/mil|cien/.test(term)
    const units=price?['pesos','pesos']:singular?['minuto','minute']:['minutos','minutes']
    for(const a of take(bank.motion)){
      if(price) {
        yield task([part('fee','la inscripción para '+a.es+' cuesta','l’inscription pour '+a.fr+' coûte'),
          target(amount,c.fr),part('currency',...units)],'race',a,{action:a.es,goal:'fee',quantity:term})
      }else{
        yield task([plan('je',[a.es,a.fr]),part('duration','durante','pendant'),target(amount,c.fr.replace(/\bun$/, 'une')),
          part('unit',...units)],'training',a,{action:a.es,goal:'duration',quantity:term})
      }
    }
    return
  }
  if(name==='color'){
    for(const n of take(bank.clothes)){
      const t=build({role:'wear',item:n,keys:[n.key],context:'travel',parts:['plan','description'],
        colors:[term],basis:'reviewed shade + garment'})
      if(t.es)yield linked(t,c,name)
    }
    return
  }
  if(name==='adjective'){
    const [fr,verb,g,p]=adjectives[term]
    const pool=bank.clothes.filter(k=>{
      const n=features(k)
      return n.fg===g&&n.sg===g&&p===n.sp
    })
    for(const n of take(pool))yield task([part('object',n.es,features(n).fr),
      part('copula',verb==='ser'?p?'son':'es':p?'están':'está',p?'sont':'est'),target(term,fr)],
    'shop',n,{object:n.es,property:term})
    return
  }
  if(name==='viewpoint'){
    const starter=term==='viajaría'?[part('condition','si pudiera,','si je pouvais,')]:[]
    for(const [es,fr] of [['en tren','en train'],['en avión','en avion']])
      yield task([...starter,target(term,c.fr),part('transport',es,fr)],'travel',null,{action:term,transport:es})
    return
  }
  for(const a of take(name==='manner'?bank.motion:bank.actions)){
    const sem={action:a.es}
    const act=[a.es,a.fr]
    if(name==='manner'){
      const fr=c.fr.match(/comment dire « ([^»]+) »/)?.[1]
      if(fr)yield task([plan('je',act),target(term,fr)],'training',a,{...sem,manner:term})
    }
    if(name==='question'){
      const q=task([target(term,questions[term]+' est-ce que'),plan('tu',act)],'invitation',a,{...sem,question:term},{question:true})
      q.es='¿'+q.es.slice(0,-1)+'?'
      q.fr=q.fr.slice(0,-1)+' ?'
      for(const s of q.spans)if(s.lang==='es'){s.start++;s.end++}
      yield q
    }
    if(name==='partner'){
      const who=term==='conmigo'?'tu':'je'
      yield task([plan(who,act),target(term,comitatives[term])],'invitation',a,{...sem,partner:term})
    }
    if(name==='modal'){
      const [fr,who]=heads[term]
      yield task([target(term,fr),part('activity',a.es,controlledFr(a.fr,who))],'invitation',a,{...sem,stance:term})
    }
    if(name==='actor'){
      const who=term==='yo'?'je':term==='tú'?'tu':'nous'
      const emph={yo:'moi',tú:'toi',nosotros:'nous',nosotras:'nous (entre femmes)'}[term]
      yield task([target(term,emph+','),plan(who,act)],'contrast',a,{...sem,person:term,goal:'emphasis'})
    }
  }
}
