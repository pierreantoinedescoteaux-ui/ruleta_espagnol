// A small offline scheduler over the same fixed bank. A task can serve more
// than one deadline. Never broadcast a successful answer to its neighbours.
import {next,request} from '../tutor.mjs'
import {column} from '../conversation.mjs'
import {task,norm} from '../contract.mjs'

function before(a,b){
  return !b || a.due<b.due || (a.due===b.due&&a.tie<b.tie)
}
export function prepare(bank){
  const nouns=new Map(), unique=new Map()
  for(const [key,row] of bank.byKey){
    const fact=row.full.find(q=>q.fact?.noun)?.fact
    if(!fact||fact.noun!==row.card?.es||!fact.fr||!fact.source||
      !/^(el|la|las|los) [\p{L} -]+$/u.test(fact.noun)||
      fact.plural!==/^(los|las) /.test(fact.noun))continue
    nouns.set(key,{...fact,topics:row.card.topics})
    for(const x of [fact.noun,fact.fr]){
      const label=norm(x)
      unique.set(label,unique.has(label)?null:key)
    }
  }
  for(const [k,f] of nouns)if(!unique.get(norm(f.noun))||!unique.get(norm(f.fr)))nouns.delete(k)
  return {bank,nouns}
}

// A recalled pair of details in a picture and a new decision for a magazine.
// The former can work without five other prerequisites. Reuse one reviewed
// frame per communicative purpose. No pair table, topic code or stored text.
export function picture(board,k,other){
  const x=board.nouns.get(k),y=board.nouns.get(other)
  if(!x||!y||x.topics.some(t=>y.topics.includes(t)))return
  const cue='Cite deux détails de mémoire · '+x.fr+' et '+y.fr+'.'
  const opening='¿Qué dos detalles recuerdas del dibujo?'
  const shown=board.bank.exposed(cue+' '+opening)
  if([k,other].some(z=>shown.includes(z)))return
  const of=noun=>noun.startsWith('el ')?'del '+noun.slice(3):'de '+noun
  const say=(a,b)=>['Recuerdo '+a+' y '+b+'.',a+' y '+b+'.',
    'Me acuerdo '+of(a)+' y '+of(b)+'.']
  const models=[...say(x.noun,y.noun),...say(y.noun,x.noun)]
  return task(k,'dibujo',cue,models[0],{format:'reply',opening,other,skills:[k,other],models})
}
const decorate=(q,lane,why)=>({...q,lane,scope:'guided',help:[],new:false,why})
const ready=(m,day)=>m?.hits&&!m.issue&&m.lastDay<day&&m.redirectDay==null
const free=(s,k,day)=>day-(s.exposure[k]??-Infinity)>=7
const rested=(s,k,day)=>free(s,k,day)&&day-s.memory[k].lastDay>=7

// The short history depends on comparable independent attempts. No
// access to learner profiles, predictions or answer-model parameters.
function pressure(s,day){
  let graded=0,hits=0,aided=0,previous=day,back=false
  for(const e of s.log.slice(-24).reverse()){
    if(e.scope!=='guided')continue
    if(previous-e.day>14)back=true
    previous=e.day
    if(e.new)continue
    if(e.shown.includes(e.target)){aided++;continue}
    if(e.credit.includes(e.target)||e.penalty.includes(e.target)){
      graded++
      if(e.credit.includes(e.target))hits++
    }
  }
  return {back,struggle:graded>=10&&hits/graded<.5,dependent:aided>=10&&graded<4}
}
export function choose(board,s,day,{pair=true,links,policy='rehearse'}={}){
  const {bank,nouns}=board
  const f=s.follow
  if(s.focus)return next(bank,s,day,{links})
  if(f?.other&&f.context==='dibujo'&&['return','clarify'].includes(f.kind)){
    const q=picture(board,f.key,f.other)
    if(q)return decorate(q,'return','Reviens aux deux détails.')
    // If a topic was removed, never reinterpret this address as a column.
    return next(bank,{...s,follow:undefined},day,{links})
  }
  // An introduction is already displayed in full. Same-day shadowing can
  // be chosen, but avoid spending half the budget making copies.
  if(s.resume||f&&f.kind!=='fade')return next(bank,s,day,{links})
  let fresh,first,old,repair,change
  const pool=[]
  for(const [i,k] of bank.path.entries()){
    const row=bank.byKey.get(k)
    if(!row)continue
    const m=s.memory[k]
    if(!m?.taught&&!m?.hits&&!fresh)fresh={k,i}
    if(!m||m.due>day||m.lastDay>=day||m.redirectDay===day||s.exposure[k]===day)continue
    const a={k,due:m.due,tie:bank.tie.get(k)}
    if(before(a,old))old=a
    if(m.awaiting&&before(a,first))first=a
    if(m.issue==='miss'&&m.struggle<3&&day-m.lastDay<=2&&before(a,repair))repair=a
    if(!ready(m,day))continue
    if(pair&&nouns.has(k))pool.push(a)
    if(m.productionDay!=null&&rested(s,k,day)&&before(a,change)&&
      row.full.some(t=>t.format==='reply'&&!m.used.includes(t.context)&&
        t.skills.every(x=>s.memory[x]?.hits&&!s.memory[x].issue)))change=a
  }
  const rate=s.scores.length>=10?s.scores.reduce((a,b)=>a+b)/s.scores.length:.7
  const backlog=old?day-old.due:0
  const load=['balanced','rehearse'].includes(policy)?pressure(s,day):{}
  if(policy==='rehearse'&&!old&&f?.kind==='fade'&&s.memory[f.key]?.lastDay===day&&bank.byKey.has(f.key)){
    const q=request(bank,s,f.key,'fade',day)
    return {...q,why:'À toi de jouer. On le vérifiera un autre jour.'}
  }
  const spacing=load.dependent?14:backlog>14?8:rate>.8?4:rate<.6?7:5
  if(fresh&&(!old||s.turn-s.lastNew>=spacing)){
    return {...request(bank,s,fresh.k,'new',day,{links}),position:fresh.i}
  }
  if(!old)return
  let a=old,lane='due'
  if(s.turn-s.lastDue<3){
    if(first&&s.turn-s.lastFirst>=4){a=first;lane='first'}
    else if(repair&&s.turn-s.lastRepair>=4){a=repair;lane='repair'}
    else if(change&&s.turn-s.lastChallenge>=5){a=change;lane='transfer'}
  }
  const k=a.k,m=s.memory[k]
  // A gap alone doesn't erase previous work. Begin with a shorter
  // retrieval, preserving fresh situations until evidence recovers.
  if(lane==='due'&&m.hits&&!m.issue&&(load.back||load.struggle&&m.productionDay!=null))
    return decorate(bank.byKey.get(k).basic,lane,'Retrouve ce point avant de le combiner.')
  if(pair&&nouns.has(k)&&ready(m,day)&&pool.length>1){
    let best
    const topics=nouns.get(k).topics
    for(const b of pool){
      if(b.k===k||nouns.get(b.k).topics.some(t=>topics.includes(t)))continue
      if(before(b,best))best=b
    }
    if(best){
      const j=best.k,n=s.memory[j]
      if(m.productionDay!=null&&n.productionDay!=null&&rested(s,k,day)&&rested(s,j,day)
        &&!m.used.includes('chronique')&&!n.used.includes('chronique')){
        const q=column(bank,k,j)
        if(q&&q.skills.every(x=>ready(s.memory[x],day)&&free(s,x,day)))
          return decorate(q,lane,'Donne ton avis et propose un sujet.')
      }
      if(!m.used.includes('dibujo')&&!n.used.includes('dibujo')){
        const q=picture(board,k,j)
        if(q)return decorate(q,lane,'Rappelle deux détails ensemble.')
      }
    }
  }
  if(lane==='due'&&m.productionDay!=null&&!m.issue&&!rested(s,k,day))
    return decorate(bank.byKey.get(k).basic,lane,'Réactive ce point sans modèle.')
  return request(bank,s,k,lane,day,{links})
}
