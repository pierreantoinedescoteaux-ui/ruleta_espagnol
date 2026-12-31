import {indexSenses} from './dialogue.mjs'
import {conjugate} from '../../../js/conjugate.js'
import {VERBS} from '../../../js/verbs.js'
import {factsFor,hash} from './catalog.mjs'
import {build,part,finish,norm,features,condition,reason,motives} from './parts.mjs'
import {full,tomorrow} from './lab.mjs'
import {routine} from './open.mjs'

export function focused(cards,scope){
  const [verb,tense,index]=scope.split('|')
  const v=VERBS.find(v=>v.inf===verb)
  const role={comer:'eat',comprar:'wear'}[verb]
  if(!v||!role||tense!=='pret'||index!=='3')return []
  const form=conjugate(v,tense)[Number(index)]
  const fr={comer:'nous avons mangé',comprar:'nous avons acheté'}[verb]
  const settings=[['ayer','hier'],['el sábado pasado','samedi dernier'],['el mes pasado','le mois dernier']]
  const candidates=cards.filter(c=>factsFor(c,'declared').roles[role]&&features(c)).slice(0,9)
  return candidates.map((c,i)=>{
    const time=settings[i%settings.length]
    const nodes=[part('time',...time),part('focus',form,fr,{[scope]:'independent'}),
      part('object',c.es,features(c).fr,{lexeme:'independent'})]
    return finish({keys:[c.key],target:scope,person:'nous',context:c.es,topic:c.topics[0],basis:'reviewed relation'},nodes,
      {action:verb,object:c.es,time:time[0],person:'nous'})
  })
}
export function concept(cards,es) {
  const c=cards.find(c=>c.es===es)
  if(!c)throw Error('Missing '+es)
  return {es:c.es,fr:c.fr,key:c.key,topics:c.topics}
}
export function opportunities(cards,known,limit=30){
  const pool=cards.filter(c=>known.has(c.key)&&factsFor(c,'declared').roles.wear===true)
    .sort((a,b)=>hash(a.es)-hash(b.es))
  const seen=new Set(),out=[]
  for(const c of pool){
    const n=features(c)
    if(!n||seen.has(n.fr))continue
    const i=out.length
    const role=['wear','remove','try'][i%3]
    const context=['rain','cold','run','travel','hike','class','weekend','cafe'][i%8]
    const person=['je','nous','tu'][Math.floor(i/3)%3]
    const t=build({item:{es:c.es,fr:c.fr},keys:[c.key],context,role,person,topic:c.topics[0],
      parts:['condition','plan'],target:'pronoun',basis:'reviewed wear + assumed removal/try-on'})
    if(t.es){seen.add(n.fr);out.push(t)}
    if(out.length===limit)break
  }
  return out
}
export function gap(t,node,key,segment){
  const text=segment||t.nodes.find(n=>n.id===node).es
  const start=t.es.toLowerCase().indexOf(text.toLowerCase())
  if(start<0)throw Error('No span for '+key)
  return {...t,mode:'gap',gap:t.es.slice(0,start)+'___'+t.es.slice(start+text.length),
    expected:text,target:key,skills:[key],supplied:t.skills.filter(k=>k!==key)}
}
export function contrast(cards) {
  const items=['el abrigo','las botas'].map(es=>concept(cards,es))
  return items.flatMap((item,i)=>[false,true].map(pastLike=>{
    const t=build({item,role:'wear',keys:[item.key],pastLike,parts:['preference'],target:'number',context:'reaction'})
    const form=t.nodes.find(n=>n.id==='preference').es.split(' ').at(-1)
    return gap(t,'preference','gustar-time-number',form)
  }))
}
const teach=(title,body,model)=>({mode:'teach',title,body,model})
const reply=(t,opening)=>({...t,mode:'reply',opening})
function open(pool,opening,body,day){
  return {mode:'free',pool,opening,body,context:pool[0].context,target:pool[0].target,day,es:pool[0].es,keys:pool[0].keys}
}
export function course(cards){
  const get=es=>concept(cards,es)
  const ask=(es,role,parts,target,opts={})=>{
    const item=get(es)
    const t=build({item,keys:[item.key],role,parts,target,topic:item.topics[0],...opts})
    if(!t.es||!t.skills.includes(target))throw Error(es+' '+JSON.stringify(t))
    return t
  }
  const boot=ask('las botas','wear',full,'pronoun',{colors:['rojo','negro'],context:'rain'})
  const walk=ask('caminar','activity',['desire'],'desire',{context:'park',time:{es:'esta noche',fr:'ce soir'}})
  const run=ask('correr','activity',['desire'],'desire',{context:'run',time:tomorrow})
  const want=es=>ask(es,'drink',['desire'],'desire',{context:'cafe'})
  const starter=ask('el abrigo','wear',['plan'],'pronoun',{person:'tu',climb:true})
  const shop=ask('el cuaderno','buy',['description','plan','preference','comparison','past','reason'],'number',
    {colors:['azul','verde'],context:'class',bought:false})
  const routineSet=['ducharse','levantarse','afeitarse','lavarse el pelo','cepillarse los dientes','peinarse'].map(es=>
    routine(get(es),'je',{es:'temprano',fr:'tôt'}))
  const wardrobe=opportunities(cards,new Set(cards.map(c=>c.key)))
  const mission=(goal,day,opening,body,t)=>({...t,mode:'mission',goal,day,opening,body,fr:null})
  const steps=[
    teach('Se préparer','Poner veut dire poser. Pour mettre un vêtement, le petit mot suit la personne. Il peut aussi se coller à l’infinitif.','Me voy a poner la chaqueta. · Voy a ponerme la chaqueta.'),
    gap(starter,'plan','pronoun','te'),
    ask('las medias','wear',['plan','description'],'pronoun',{colors:['blanco']}),
    teach('Une ou plusieurs choses','Ce qui plaît commande la fin du verbe. Hier, pour un événement terminé, le temps change aussi.','Me gusta el vestido. · Me gustan las botas. · Me gustó el vestido. · Me gustaron las botas.'),
    ...contrast(cards),
    reply(boot,'¿Qué vas a ponerte si llueve mañana?'),
    reply(shop,'¿Qué vas a comprar para la clase?'),
    teach('Une envie','Pour dire « avoir envie de », garde de devant une action ou un nom.','Tengo ganas de correr mañana.'),
    gap(run,'desire','desire','de'),
    walk,
    reply(ask('trotar','activity',['desire'],'desire',{context:'after-work'}),'¿Qué te apetece hacer después del trabajo?'),
    open(routineSet,'¿Qué vas a hacer temprano en casa?','Demain, avant le départ. Dis ce que tu vas faire tôt pour te préparer.',4),
    open(['un café con leche','el agua mineral','un café solo'].map(want),'¿Qué se te antoja?','Au café, dis ce qui te fait envie. Choisis une boisson.',8),
    teach('Expliquer le but','Para suivi de l’infinitif indique le but de ton action.','Voy a caminar para descansar.'),
    ask('el mapa','carry',['plan','purpose'],'purpose',{context:'hike',purpose:{es:'encontrar el camino',fr:'trouver le chemin'}}),
    teach('Parler d’un sujet','Avec hablar de, de et el deviennent del. Devant la, garde les deux mots.','Voy a hablar del parque. · Voy a hablar de la música.'),
    mission('information',12,'La revista busca ideas. ¿De qué vas a hablar?',
      'Pour le journal, annonce ton sujet. Choisis librement un nom que tu connais.',
      ask('el paisaje','discuss',['plan'],'plan',{context:'letter'})),
    mission('desire',15,'Tenemos la tarde libre. ¿Qué quieres hacer?',
      'Dis ce que tu as envie de faire. Choisis une activité.',run)
  ]
  const repairs={
    number:gap(ask('los zapatos','wear',['preference'],'number'),'preference','number','gustan'),
    pronoun:gap(ask('la camisa','wear',['plan'],'pronoun',{person:'nous',climb:true}),'plan','pronoun','nos'),
    color:gap(ask('la falda','wear',['description'],'color',{colors:['negro']}),'description','color'),
    desire:gap(ask('dibujar','activity',['desire'],'desire'),'desire','desire','de'),
    plan:gap(ask('el mapa','carry',['plan'],'plan'),'plan','plan','voy a')
  }
  const dictionary=indexSenses(cards.map(c=>{
    const f=factsFor(c,'hybrid')
    return {...c,roles:{nominal:f.roles.nominal,activity:f.roles.activity}}
  }))
  const answer=(node,context,target)=>finish({context,target},[node],{answer:node.es})
  const follow={
    information:open(Object.values(motives).map(m=>answer(reason(m),'letter','reason')),
      '¿Por qué te interesa este tema?','Donne une raison. Tu peux expliquer que tu veux en savoir plus.',12),
    desire:open([tomorrow,{es:'esta noche',fr:'ce soir'},{es:'ahora',fr:'maintenant'}].map(when=>
      answer(part('time',when.es,when.fr,{time:'independent'}),'park','time')),
      '¿Cuándo te gustaría hacerlo?','Précise le moment. Par exemple, propose ce soir.',15)
  }
  return {steps,dictionary,follow,repairs,focus:{'comer|pret|3':focused(cards,'comer|pret|3'),'comprar|pret|3':focused(cards,'comprar|pret|3'),pronoun:wardrobe}}
}
