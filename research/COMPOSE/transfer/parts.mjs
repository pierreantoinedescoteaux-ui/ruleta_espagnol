import {separate,referent} from './sense.mjs'
import {controlledFr,needsArgument} from './predicate.mjs'
import {purpose} from './extend.mjs'
// Bilingual constituents. The decoder reads alternatives per span, never a list
// of answer sentences. Choices may leave individual decisions unobserved.
export const words = (...xs) => xs.filter(Boolean).join(' ')
export const norm = s => s.normalize('NFC').toLowerCase().replace(/[.,;:¡!…“”"]/gu,' ').trim().replace(/\s+/gu,' ')
export const sentence = s => s[0].toUpperCase()+s.slice(1)+(/[.?!]$/.test(s)?'':'.')
export const people = {
  je:['me','voy','compré','je vais','j’ai','me','je préfère','yo','tengo','quiero'],
  tu:['te','vas','compraste','tu vas','tu as','te','tu préfères','tú','tienes','quieres'],
  nous:['nos','vamos','compramos','nous allons','nous avons','nous','nous préférons','nosotros','tenemos','queremos']
}
const genders = {
  'les bottes':'f','les chaussures':'f','les gants':'m','les chaussettes':'f','les lunettes':'f',
  'l’écharpe':'f','les livres':'m','l’oignon':'m','l’eau':'f','l’eau minérale':'f','l’ananas':'m',
  'l’algue':'f','l’aigle':'m','l’arme':'f','l’âme':'f','l’aire':'f','les échantillons d’eau':'m',
  'les vêtements':'m','les œufs':'m','les biscuits':'m'
}
export function features({es,fr,gender={}}) {
  const clean=separate({fr}).fr
  if(/^(?:un poco más|una más$)/.test(es))return null
  if(es==='el piso exterior'||/ (?:de|à|a|en)$/.test(es)||/ (?:de|à|en)$| ou | et le /.test(clean))return null
  const sp = /^(el|la|los|las|un|una) (.+)$/u.exec(es)
  const fp = /^(le |la |les |un |une |l[’'])(.+)$/u.exec(clean)
  if (!sp || !fp || /[()?,/«»]/.test(es+clean)) return null
  const fem = /^(la|las|una)$/.test(sp[1]) || /^(el|un) (agua|aula|águila|arma|área|hambre|alma|hacha|haba|arpa|alga|ancla|ala|hada|acta|ágora|hampa|ave|asa|haya|arca|aura|asta|ágata)\b/.test(es)
  const f = fp[1].trim()
  const fg = gender.fr ?? (['le','un'].includes(f)?'m':['la','une'].includes(f)?'f':genders[clean])
  const sg = gender.es ?? (fem?'f':'m')
  return {es,fr:clean,sg,fg,sp:sp[1].endsWith('s'),fp:f==='les',head:sp[2],frHead:fp[2],
    det:sp[1],frDet:f}
}
export const palette = {
  rojo:['rouge','rouge'], negro:['noir','noire'], blanco:['blanc','blanche'],
  azul:['bleu','bleue'], amarillo:['jaune','jaune'], verde:['vert','verte']
}
export const adj = (root,gender,plural) => (gender==='f'?root.replace(/o$/,'a'):root)+(plural?root==='azul'?'es':'s':'')
const frAdj = (root,g,p) => palette[root][+(g==='f')]+(p?'s':'')
export const choice = (s, marks={}, status='met') => ({s,marks,status})
export function part(id,es,fr,marks={},others=[]) {
  return {id,es,fr,forms:[choice(es,marks), ...others]}
}
const yes = 'independent'
const either = (who,a,b,c) => ({je:a,tu:b,nous:c})[who]
function adjective(n,root,label='color') {
  const es=adj(root,n.sg,n.sp)
  const variants = new Set(['m','f'].flatMap(g=>[false,true].map(p=>adj(root,g,p))))
  variants.delete(es)
  const ambiguous=/ de | del | con /.test(n.head)
  return part('description',es,frAdj(root,n.fg,n.fp),{[label]:yes},
    [...variants].map(v=>choice(v,{[label]:ambiguous?'probe':'miss'},ambiguous?'unknown':'met')))
}
function article(n) {
  return [n.sg==='f'?'la':'el',n.fg==='f'?'la':'le'].map((d,i)=>
    (i?n.fp:n.sp)?(i?'les':d==='la'?'las':'los'):d)
}
function object(n,qty) {
  if(!qty) return part('object',n.es,n.fr,{lexeme:yes})
  return part('object',words(n.det,qty.es,n.head),words(n.frDet,qty.fr,n.frHead),{quantity:yes,lexeme:yes})
}
function comparison(n,color) {
  const [es,fr]=article(n)
  return [part('comparison','más que '+es,'plus que '+fr,{comparison:yes}),adjective(n,color,'contrastColor')]
}
function liking(n,who,past=false,embedded=false) {
  const [cl,,,,,obj]=people[who]
  const form = p=>past?(p?'gustaron':'gustó'):(p?'gustan':'gusta')
  const pro = (n.fg==='f'?'elle':'il')+(n.fp?'s':'')
  const fr = embedded ? pro+' '+obj+(n.fp?' plaisent':' plaît') :
    past?either(who,'j’ai aimé','tu as aimé','nous avons aimé'):either(who,'j’aime','tu aimes','nous aimons')
  const head = past?'ayer ':''
  const marks = {number:yes,recipient:yes,...(past?{tense:yes}:{})}
  const emph = either(who,'a mí','a ti','a nosotros')
  return part('preference',head+cl+' '+form(n.sp),(past?'hier, ':'')+fr,marks,[
    choice(head+cl+' '+form(!n.sp),{...marks,number:'miss'}),
    choice(head+emph+' '+cl+' '+form(n.sp),marks),
    ...Object.values(people).filter(p=>p[0]!==cl).map(p=>choice(head+p[0]+' '+form(n.sp),{},'changed'))
  ])
}
export const situations = {
  rain:['mañana llueve','demain il pleut','llueve mañana'],
  cold:['mañana hace frío','demain il fait froid','hace frío mañana'],
  run:['salimos a correr','on va courir'],hike:['vamos a la montaña','on va à la montagne'],
  travel:['salimos de viaje','on part en voyage'],work:['tengo que ir a la oficina','je dois aller au bureau'],
  class:['hay clase','on a cours'],market:['abre el mercado','le marché ouvre'],
  restaurant:['hay mesa','une table est libre'],weekend:['tengo tiempo el sábado','j’ai le temps samedi'],
  'after-work':['salgo temprano del trabajo','je sors tôt du travail'],cafe:['vamos al café','on va au café'],
  photo:['hacemos una foto','on prend une photo'],
  kitchen:['cocinamos juntos','on cuisine ensemble'],
  interview:['confirman la entrevista','on confirme l’entretien'],
  call:['me llaman','on m’appelle'],team:['tenemos una reunión','on a une réunion'],
  help:['me lo piden','on me le demande'],letter:['me escriben','on m’écrit'],
  debate:['hay un debate','il y a un débat'],library:['voy a la biblioteca','je vais à la bibliothèque'],
  tour:['viene el guía','le guide vient']
}
export function condition(key) {
  const [es,fr,...variants]=situations[key]
  return part('condition','si '+es+',',('si '+fr+',').replace(/^si il /,'s’il '),{condition:yes},variants.map(v=>choice('si '+v,{condition:yes})))
}
export const actions = {
  wear:['poner','mettre',true],try:['probar','essayer',true],remove:['quitar','enlever',true],
  carry:['llevar','emporter'],eat:['comer','manger'],drink:['tomar','prendre'],
  use:['usar','utiliser'],ride:['tomar','prendre'],buy:['comprar','acheter'],return:['devolver','rendre'],
  mention:['mencionar','mentionner'],discuss:['hablar','parler','de'],
  ask:['preguntar','poser une question','sobre'],research:['buscar información','chercher des renseignements','sobre'],
  write:['escribir','écrire','sobre']
}
export function plan(who,act,climb=false) {
  const [inf,fr,refl]=act
  const [cl,go,,aller]=people[who]
  const reflexive=refl===true
  const es=(p,c)=>reflexive&&c?p[0]+' '+p[1]+' a '+inf:p[1]+' a '+inf+(reflexive?p[0]:'')
  const marks={plan:yes,...(reflexive?{pronoun:yes}:{})}
  const variants=[]
  for(const [id,p] of Object.entries(people)) {
    if(id!==who) for(const c of (reflexive?[true,false]:[false])) variants.push(choice(es(p,c),{},'changed'))
  }
  if(reflexive) {
    variants.push(choice(es(people[who],!climb),marks),
      choice(go+' a '+inf,{plan:yes,pronoun:'probe'},'unknown'),
      choice(cl+' '+go+' a '+inf+cl,{plan:yes,pronoun:'miss'}))
  }
  const future={hablar:'hablar',escribir:'escribir',preguntar:'preguntar',poner:'pondr',devolver:'devolver',comprar:'comprar',llevar:'llevar',correr:'correr',comer:'comer',quitar:'quitar',probar:'probar'}[inf] || (reflexive&&/^[a-záéíóúñ]+ar$/.test(inf)?inf:null)
  if(future) variants.push(choice((reflexive?cl+' ':'')+future+either(who,'é','ás','emos'),
    {plan:'bypassed',...(reflexive?{pronoun:'bypassed'}:{})}))
  return part('plan',es(people[who],climb),aller+' '+fr,marks,variants)
}
export function reference(n,who,bought) {
  if(n.uninflected)return part('past','como acordamos ayer,','comme convenu hier,',{past:yes})
  if(!bought) return part('past','que mencionaste ayer','dont tu m’as parlé hier',{past:yes})
  const [,,b,,have]=people[who]
  return part('past','que '+b+' ayer','que '+have+' acheté'+(n.fg==='f'?'e':'')+(n.fp?'s':'')+' hier',
    {past:yes},[choice('que ayer '+b,{past:yes})])
}
export const motives={
  handyPlural:['me pueden servir','ça peut me servir'],
  handy:['me puede servir','ça peut me servir'],
  available:['por fin tengo tiempo','j’ai enfin le temps'],
  necessary:['tengo que hacerlo hoy','je dois le faire aujourd’hui'],
  curiosity:['quiero saber más','je veux en savoir plus'],
  clarification:['quiero aclarar una duda','je veux éclaircir un point'],
  prepare:['quiero prepararme','je veux me préparer'],
  help:['quiero ayudar','je veux aider'],
  interest:['me interesa el tema','le sujet m’intéresse'],
  explain:['quiero explicarlo bien','je veux bien expliquer tout ça'],
  learn:['quiero aprender más','je veux en apprendre davantage'],
  check:['quiero verificar los datos','je veux vérifier les informations']
}
export function reason(pair) {
  return part('reason','porque '+pair[0],'parce que '+pair[1],{reason:yes})
}
export function desire(who,complement) {
  const p=people[who]
  const plural=complement.sp??/^(las|los) /.test(complement.es)
  const noun=plural||/^(el|un|una|la) /.test(complement.es)
  const fr=noun?complement.fr.replace(/^le /,'du ').replace(/^les /,'des '):complement.fr
  const contracted=noun&&fr!==complement.fr
  const elision=/^[aàâäeéèêëiîïoôöœuùûüy]/iu.test(fr)||/^h(?:abit|ésit|onor|éberg)/iu.test(fr)
  const es=complement.es.replace(/^el /,'del ')
  // A Spanish contraction changes the boundary of the following noun.
  // The uncontracted bypasses are parsed as a pair in align.mjs.
  const variants=es!==complement.es?[]:[
    choice(p[9],{desire:'bypassed'}),choice(p[8]+' ganas',{desire:'miss'}),
    choice(p[0]+(plural?' apetecen':' apetece'),{desire:'bypassed'}),
    choice(p[0]+(plural?' gustarían':' gustaría'),{desire:'bypassed'})]
  const link=contracted?'':elision?' d’':' de'
  return [part('desire',p[8]+(es!==complement.es?' ganas':' ganas de'),p[4]+' envie'+link,
    {desire:yes},variants),part('object',es,fr,{lexeme:yes})]
}
export function finish(spec,nodes,meaning,extra={}) {
  const line = lang=>sentence(nodes.map(n=>n[lang]).join(' ').replace(/’ /gu,'’').replace(/,(?=$)/,''))
  const skills=[...new Set(nodes.flatMap(n=>Object.keys(n.forms[0].marks)))]
  const es=line('es'), fr=line('fr')
  const spans=[]
  for(const lang of ['es','fr']) {
    let at=0
    for(const node of nodes){
      const start=(lang==='es'?es:fr).toLowerCase().indexOf(node[lang].toLowerCase().replace(/,$/,''),at)
      at=start+node[lang].replace(/,$/,'').length
      spans.push({lang,part:node.id,start,end:at})
    }
  }
  return {v:2,kind:'task',context:spec.context,topic:spec.topic||spec.context,keys:spec.keys||[],
    basis:spec.basis||'fixture',target:spec.target||skills[0],parts:[...new Set(nodes.map(n=>n.id))],
    es,fr,meaning,skills,spans,nodes,spec,...extra}
}
function prep(n,p) {
  if(!p) return n
  return {...n,es:(p+' '+n.es).replace(/^de el /,'del '),
    fr:((p==='de'?'de':'sur')+' '+n.fr).replace(/^de le /,'du ').replace(/^de les /,'des ').replace(/^de (un|une) /,'d’$1 ')}
}
export function build(s) {
  const {item,role,context='rain',person='je',parts,colors=[],qty,action=role}=s
  const has=k=>parts.includes(k)
  const who=people[person]
  if(!Array.isArray(parts)||!Object.hasOwn(people,person)||!item?.es || !item?.fr) return {skip:'missing actor or lexeme'}
  const nominal=['discuss','ask','write','research','mention'].includes(role)
  const n=features(item) || (nominal?referent(item):null), activity=role==='activity'
  const [color,other]=colors
  const describe=has('description')||has('comparison'), compare=has('comparison'), like=has('preference')||compare
  const wantsAction=has('plan') || has('desire')
  const {fr:surface,usage}=separate(item)
  if(n?.uninflected&&(like||describe||qty||!has('plan')||has('past')&&s.bought!==false))return {skip:'unresolved noun features'}
  if(activity&&needsArgument({...item,fr:surface}))return {skip:'unresolved argument or gloss'}
  const verb=activity&&/^([a-zéíóúñ]+[aei]r)se( .+)?$/u.exec(item.es)
  const predicate=activity?{...item,es:verb?verb[1]+who[0]+(verb[2]||''):item.es,fr:controlledFr(surface,person)}:null
  const act=activity?[verb?verb[1]:item.es,predicate.fr,!!verb]:actions[action]
  if(parts.some(p=>!['description','comparison','preference','plan','desire','condition','past','reason','purpose'].includes(p)))return {skip:'unknown part'}
  if(activity&&(!wantsAction||like||describe||has('past'))||has('desire')&&(has('plan')||like||describe||has('past')))return {skip:'incompatible predicate'}
  if(has('condition')&&!Object.hasOwn(situations,context)) return {skip:'unknown condition'}
  if(!activity&&!n) return {skip:'unparsed determiner or gloss'}
  const genderFree=c=>palette[c]&&palette[c][0]===palette[c][1]
  if((describe||compare)&&(!palette[color]||compare&&(!palette[other]||other===color)||
      !n?.fg&&(!genderFree(color)||compare&&(!n.fp||!genderFree(other))))) return {skip:'need distinct known colors and gender'}
  if(has('past') && s.bought!==false && (wantsAction||describe||like) && !n?.fg) return {skip:'unknown agreement for past'}
  if(qty && (!n?.sp||!n.fp||!qty.es||!qty.fr)) return {skip:'need plural and quantity'}
  if(wantsAction&&(!act||!activity&&!Object.hasOwn(actions,action))) return {skip:'no action'}
  const nodes=[], add=(...xs)=>nodes.push(...xs)
  const trigger=has('condition')?condition(context):null
  if(trigger&&!s.tail) add(trigger)
  if(has('desire')) add(...desire(person,predicate||n||item))
  else {
    if(has('plan')) {
      const predicate=plan(person,act,s.climb)
      if(verb?.[2]){
        predicate.es+=verb[2]
        predicate.forms.forEach(f=>f.s+=verb[2])
      }
      if(activity)predicate.forms.forEach(f=>f.marks.lexeme=f.status==='met'?yes:'unknown')
      add(predicate)
    }
    else if(like) add(liking(n,person,s.pastLike))
    else if(!describe&&!has('past')) return {skip:'no independent predicate'}
    if(has('past')&&!wantsAction&&!like&&!describe){
      add(part('past',who[2]+' ayer',who[4]+' acheté hier',{past:yes}))
    }
    if(!activity) add(object(prep(n,has('plan')&&typeof act[2]==='string'?act[2]:null),qty))
    if(describe){
      if(s.predicative&&!wantsAction&&!like) add(part('copula',n.sp?'son':'es',n.fp?'sont':'est',{copula:yes}))
      add(adjective(n,color))
    }
    if(has('past')&&(wantsAction||like||describe)) add(reference(n,person,s.bought!==false))
    if(compare&&!wantsAction) add(...comparison(n,other))
  }
  if(s.place) add(part('place',s.place.es,s.place.fr,{place:yes}))
  if(s.time) add(part('time',s.time.es,s.time.fr,{time:yes}))
  if(has('reason')||like&&wantsAction){
    if(like&&wantsAction){
      if(!n?.fg) return {skip:'unknown antecedent'}
      add(part('reason','porque','parce qu’',{reason:yes}),liking(n,person,false,true))
      if(compare) add(...comparison(n,other))
    } else {
      const why=s.motive?motives[s.motive]:[who[0]+' gusta'+(n?.sp?'n':''),people[person][1]==='voy'?'ça me plaît':person==='tu'?'ça te plaît':'ça nous plaît']
      if(!Array.isArray(why))return {skip:'unknown motive'}
      if(!s.motive && n?.fg){
        add(part('reason','porque','parce qu’',{reason:yes}),liking(n,person,false,true))
      } else if(!s.motive) {
        const pref=liking(n||{sg:'m',sp:false},person,false,true)
        add(part('reason','porque','parce que',{reason:yes}),{...pref,fr:why[1]})
      } else add(reason(why))
    }
  }
  if(has('purpose')){
    if(!s.purpose?.es||!s.purpose?.fr||!wantsAction) return {skip:'purpose needs controlled infinitive'}
    add(purpose(s.purpose,part,choice))
  }
  if(trigger&&s.tail) add({...trigger,es:trigger.es.slice(0,-1),fr:trigger.fr.slice(0,-1)})
  const meaning={object:item.es,person,action:has('desire')?'desire':has('plan')?action:like?'like':describe?'describe':'purchase',
    ...(has('purpose')?{purpose:s.purpose.es}:{}),...(s.place?{place:s.place.es}:{}),
    ...(trigger?{condition:situations[context][0]}:{}),...(describe?{color:compare?colors.join(' vs '):color}:{}),
    ...(qty?{quantity:qty.es}:{}),...(s.time?{time:s.time.es}:{}),
    ...(has('past')?{reference:n.uninflected?'agreed':s.bought===false?'mentioned':'purchased'}:{}),
    ...(has('reason')?{reason:s.motive|| (compare?'comparison':'liking')}:{}),
    ...(s.pastLike?{time:'ayer'}:{})}
  const region=/\(Espagne\)/.test(item.fr)?'ES':undefined
  return finish({...s,person,context},nodes,meaning,{region,usage})
}
