// Build a supplementary practice bank from paired material in OTHER topics.
// No schedule or per-unit branching here. The probe uses the real TUTOR API.
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {VERBS} from '../../../js/verbs.js'
import {conjugate} from '../../../js/conjugate.js'
import {course,task,norm} from '../tasks.mjs'
import {infer} from '../conversation.mjs'
import {retrieve,gloss,pairs,contains} from './providers.mjs'

const discovery='acabar-de'
const basic=task(discovery,'nouvelle','Je viens de voir un taxi. ___ ver un taxi.','Acabo de',{format:'gap'})
const extra={key:discovery,type:'construction',basic,gaps:[basic],full:[],
  tip:'Pour un fait tout récent, emploie acabar de suivi de l’infinitif.'}
const words=s=>new Set(norm(s).split(' ').filter(w=>w.length>2))
function distinct(a,b,c){
  if(a.topic===b.topic||a.source===b.source)return false
  const local=s=>{
    const [left,right]=(' '+norm(s)+' ').split(' '+norm(c.es)+' ')
    return [left.trim().split(' ').slice(-2).join(' '),right?.trim().split(' ').slice(0,2).join(' ')]
  }
  const ax=local(a.es),bx=local(b.es)
  if(ax.some((v,i)=>v&&v===bx[i]&&v.includes(' ')))return false
  // Compare the immediate frame too, including a shared counting unit.
  const neighbors=([l,r])=>[l.split(' ').at(-1),r?.split(' ')[0]]
  const [left,right]=neighbors(ax),[l,r]=neighbors(bx)
  if(left&&left===l&&right&&right===r)return false
  if(c.pos==='Numéral'&&right&&right===r)return false
  const nearest=p=>norm(p.es).replace(norm(c.es),'').split(' ').filter(w=>finite.has(w)||/^(?:\p{L}+)(?:ar|er|ir|ír)$/u.test(w))
  const predicate=nearest(a)
  const next=nearest(b)
  const changedComplement=(right==='de')!==(r==='de')
  if(!changedComplement&&predicate.length&&next.length&&predicate.at(-1)===next.at(-1))return false
  const rest=s=>words(norm(s).replace(norm(c.es),''))
  const one=rest(a.es),two=rest(b.es)
  return [...one].some(w=>!two.has(w))&&[...two].some(w=>!one.has(w))
}
// Restrict statement embedding to finite clauses with supporting signals
// in both languages. In particular an imperative is not a reported fact.
const finite=new Set(['hay','he','has','ha','hemos','han','cuesta','cuestan','dura','tarda','empieza','empiezan','queda','quedan','canta','gasta','viajo','vive','quiero','abre'])
for(const v of VERBS)for(const tense of ['pres','impf','pret','fut','cond']){
  for(const form of conjugate(v,tense))finite.add(form)
}
function statement(p){
  const s=norm(p.es)
  if(!norm(p.fr).match(/^(?:j’|je |moi (?:aussi |non plus )?je |tu |elle |il |elles |ils |nous |vous |on |le |la |l’|les |un |une |ce |c’est |ces |cet|mon |ma |mes |son |sa |ton |ta |dans |pendant |au |pour |demain |en |aujourd’hui |ce soir |ici |maintenant |hier |d’habitude )/))return false
  if(/^(?:si |no (?:te |se |lo |la |me )?[a-záéíóúñ]+[ae]s |vamos a ver |hay que )/.test(s))return false
  // A finite verb inside a dependent clause does not license embedding
  // its parent. Reject instructions whose only verb is in a relative.
  const tokens=s.split(/ (?:que|cuando|porque|si|donde) /u)[0].split(' ')
  return tokens.some(x=>finite.has(x))
}
function clean(c,p){
  if(!c.es||!c.fr||!p.fr||!p.es||!gloss(c))return false
  if(c.fr.includes('(')&&!/(singulier|pluriel|comment dire|tutoiement)/.test(c.fr))return false
  if(/\b(?:y|pero|sino|ni)\b/iu.test(p.es)||/\b(?:et|mais|ni)\b/iu.test(p.fr))return false
  // A longer quantity can contain two individually plausible numerals.
  if(/\b(?:solo|sola|solos|solas)\b/u.test(c.es))return false
  if(c.pos==='Numéral'){
    const other=norm(p.es).replace(norm(c.es),'')
    if(/\b(?:mil|cien|ciento)\b/.test(other)||/\b(?:mil|cien)$/u.test(c.es)&&/\b(?:dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|veinte)\b/.test(other))return false
  }
  if(pairs(c).some(([es])=>contains(es,p.es)||contains(p.es,es)))return false
  // A matching article is no evidence for a clitic. An explicit subject
  // must be in subject position. Leave unclear cases in narrower practice.
  if(/^(?:me|te|se|lo|la|las|los|le|les|nos|a|en|el|del|si|un|una)$/u.test(c.es))return false
  if(/^(él|ella|ellos|ellas|tú|yo|usted|ustedes|nosotros|nosotras)$/.test(c.es)&&!norm(p.es).startsWith(c.es+' '))return false
  if(/^¿/.test(c.es)||p.es.split(' ').length<3)return false
  if(/[«»()…;:]/.test(p.fr+p.es)||!/[.?!]$/.test(p.fr))return false
  if(/^¿(?:Qué|Quién|Quiénes|Dónde|Cuándo|Cómo|Cuánto|Cuántos|Por qué|Con quién) [^,.¿?¡!]+\?$/u.test(p.es))return true
  if(!/^[^,.¿?¡!]+\.$/u.test(p.es))return false
  return statement(p)
}
const cap=s=>s[0].toUpperCase()+s.slice(1)
const lower=s=>s[0].toLowerCase()+s.slice(1)

function utterance(c,p,i){
  const interrogative=p.es.startsWith('¿')
  const clause=lower(p.es.replace(/^¿/,'').slice(0,-1))
  const k=c.key,frame=i?'plan':discovery
  const topic=p.topic
  const join=interrogative?' ':' que '
  const head=i?(interrogative?'Voy a preguntar':'Voy a contarles'):'Acabo de descubrir'
  const alt=i?(interrogative?'Preguntaré':'Les contaré'):'Hace un momento descubrí'
  const model=head+join+clause+'.'
  // A different future in the reporting clause can coexist with
  // independent ir a + infinitive in what the learner reports.
  const embedded=i&&/\b(?:voy|vas|va|vamos|vais|van) a \p{L}+(?:ar|er|ir|ír)(?:me|se|te|nos)?\b/u.test(clause)
  const opening=i?(interrogative?'¿Qué información te falta?':'¿Qué deberían saber tus amigos?'):'¿Qué has descubierto hace un momento?'
  const cue=(i?(interrogative?'Dis ce que tu vas demander. ':'Dis ce que tu vas leur raconter. '):'Dis ce que tu viens de découvrir. ')+p.fr
  return task(k,i?(interrogative?'enquête':'reportage'):'découverte',cue,model,{
    format:'reply',opening,object:p.source,theme:topic,skills:[k,frame],
    fact:{source:'aligned clause',carrier:p.source},variants:[
      {text:alt+join+clause+'.',message:'met',evidence:{[k]:'independent',[frame]:embedded?'independent':'bypassed'}}
    ]})
}

// Two modal predicates have no second complete clause elsewhere. Draw
// fresh bilingual arguments from aligned first-person activity phrases.
function wish(c,p,i){
  const k=c.key,verb=p.verb,phrase=p.phrase
  const lead=c.es+' '+verb
  const desire=c.es==='me gustaría'?'J’aimerais ':'Ça me ferait très plaisir '+(/^[aeioué]/.test(phrase)?'d’':'de ')
  const es=i?cap(lead)+', pero voy a trabajar.':'Si tuviera tiempo, '+lead+'.'
  const fr=i?desire+phrase+', mais je vais travailler.':'Si j’avais le temps, '+lower(desire)+phrase+'.'
  return task(k,i?'excuse':'souhait',fr,es,{format:'reply',
    opening:i?'¿Por qué no vienes?':'¿Qué harías con más tiempo libre?',
    skills:[k,p.source,...i?['plan']:[]],object:p.source,theme:p.topic,
    fact:{source:'modal complement',carrier:p.source,action:phrase},
    variants:i?[{text:es.replace('voy a trabajar','trabajaré'),message:'met',
      evidence:{[k]:'independent',[p.source]:'independent',plan:'bypassed'}}]:[]})
}

// Review decisions attach to data, never to a whole topic. Adding a new
// card need not revoke approval for unrelated, unchanged pairs.
const reviewed=new Set(JSON.parse(readFileSync(new URL('reviewed.json',import.meta.url),'utf8')))
function identity(card,turns,base){
  const labels=({key,es,fr,topics,pos})=>[key,es,fr,topics,pos]
  const origins=turns.map(t=>labels(base.byKey.get(t.object).card))
  return createHash('sha256').update(JSON.stringify([labels(card),origins,turns])).digest('hex')
}
export function candidates(cards,{evidence=true}={}){
  const base=course(cards,[extra])
  // Do not take away a carrier's only hidden recall, or restate a
  // generated reply or accepted paraphrase as a brand new proposition.
  const reserved=new Set()
  for(const row of base.byKey.values()){
    if(row.basic.format==='gap')for(const text of row.basic.models)reserved.add(norm(text))
    for(const t of row.full)if(t.fact){
      for(const text of [...t.models,...(t.variants??[]).map(x=>x.text)])reserved.add(norm(text))
    }
  }
  const lookup=retrieve(cards)
  const actions=cards.flatMap(c=>{
    const f=infer(c)
    return f?.verb&& !/^(h|y)/.test(f.phrase)&&!/(?:mañana|ayer|hoy|anoche|trabajar|contigo|tu |su )/.test(f.verb)?
      [{...f,es:f.verb,source:c.key,topic:c.topics[0]}]:[]
  })
  const assigned=new Set(),choices=new Map(),excluded={},checks=new Map()
  for(const card of cards){
    const {key:k}=card
    const row=base.byKey.get(k)
    if(!row||row.full.some(q=>q.fact))continue
    const modal=['me encantaría','me gustaría'].includes(card.es)
    const options=!evidence?[]:modal?actions.filter(p=>p.topic!==card.topics[0]&&!assigned.has(norm(p.es))):
      lookup(card).filter(p=>!reserved.has(norm(p.es))&&clean(card,p)&&!assigned.has(norm(p.es)))
    // Rotate activity partners across compatible uses.
    if(modal&&options.length){
      const shift=card.es.length%options.length
      options.push(...options.splice(0,shift))
    }
    const pair=options.flatMap((p,i)=>{
      const other=options.slice(i+1).find(q=>distinct(p,q,card))
      return other?[[p,other]]:[]
    })[0]
    if(!pair){excluded[k]='no independent pair';continue}
    const turns=pair.map((p,i)=>(modal?wish:utterance)(card,p,i))
    if(turns.some(t=>t.skills.some(id=>base.exposed(t.opening).includes(id)))){
      excluded[k]='visible in question';continue
    }
    for(const turn of turns){
      if(!base.exposed(turn.cue).includes(k))continue
      const root=card.fr.match(/^À partir de « ([^»]+) »/)?.[1]
      if(!root)continue
      const form=new RegExp('(?<!\\p{L})'+RegExp.escape(gloss(card))+'(?!\\p{L})','giu')
      turn.cue=turn.cue.replace(form,'___')+' Forme l’adverbe à partir de « '+root+' ».'
    }
    if(turns.some(t=>base.exposed(t.cue).includes(k))){excluded[k]='visible in cue';continue}
    for(const p of pair)assigned.add(norm(p.es))
    for(const t of turns)if(!modal){
      t.cueFromSource=t.cue.replace(/^Dis ce que tu (?:viens de découvrir|vas demander|vas leur raconter)\. /u,'')
    }
    choices.set(k,turns)
    checks.set(k,identity(card,turns,base))
  }
  return {choices,checks,excluded}
}
export function compile(cards,options={}){
  const {choices,excluded,checks}=candidates(cards,options)
  const withheld=new Set()
  for(const [key,turns] of choices){
    if(!reviewed.has(checks.get(key))){
      choices.delete(key)
      excluded[key]='needs review'
    }else for(const t of turns)if(t.fact.source==='aligned clause')withheld.add(t.object)
  }
  if(!choices.size)return {bank:course(cards),choices,withheld,excluded,hidden:new Set()}
  // Keep unrelated examples and other uses of an extracted predicate.
  const facts=new Map(cards.map(c=>[c.key,infer(c)]))
  const hidden=new Set()
  for(const c of cards)if(withheld.has(c.key)){
    for(const [es] of pairs(c))if([...choices.values()].some(ts=>ts.some(t=>t.object===c.key&&contains(t.models[0],es))))hidden.add(norm(es))
  }
  // A carrier can also occur on another card. Remove copies everywhere.
  const bank=course(cards.map(c=>{
    const kept=pairs(c).filter(([es])=>!hidden.has(norm(es)))
    if(kept.length===pairs(c).length)return c
    const [example,translation]=kept[0]??[]
    return {...c,example,translation,moreExamples:kept.slice(1),tip:undefined}
  }),[extra],c=>facts.get(c.key))
  // Keep the catalog sequence intact, teach the common construction early.
  bank.path.splice(bank.path.indexOf(discovery),1)
  bank.path.splice(2,0,discovery)
  for(const [key,turns] of choices){
    const row=bank.byKey.get(key)
    row.full.unshift(...turns)
  }
  return {bank,choices,withheld,excluded,hidden}
}
