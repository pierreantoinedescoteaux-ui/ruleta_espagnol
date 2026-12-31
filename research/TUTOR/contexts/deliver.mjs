import {request} from '../tutor.mjs'
import {unseen} from '../novelty.mjs'
// Bind to the actual exchange. A relabelled prompt must not manufacture
// novelty. A partner asking for specific news can accept alternative wording,
// but unrelated news is appropriate only when the invitation is free.
export function deliver(bank,t,{free=false}={}){
  if(!t?.fact?.carrier)return t
  const source=bank.byKey.get(t.target)?.full.find(q=>q.fact?.carrier===t.fact.carrier)
  if(!source)throw Error('No reviewed carrier for this intention')
  // Binding an intent must retain disclosures already attached by a caller.
  const supplied=[...new Set([...source.supplied??[],...t.supplied??[]])]
  const bound={...t,...source,supplied}
  if(!t.open)return bound
  if(free)return {...bound,cue:'Choisis ton sujet. Réponds avec tes mots.'}
  const intent={reportage:'Information à transmettre',enquête:'Question à poser',découverte:'Ce que tu viens de découvrir'}
  const attitude=bank.byKey.get(t.target).card.fr
  const cue=source.cueFromSource?intent[source.context]+' · '+source.cueFromSource:
    'Activité · '+source.fact.action+' · Réaction · '+attitude+(source.context==='souhait'?
      ' · Si tu avais le temps.':' · Empêchement · tu vas travailler.')
  return {...bound,cue,open:false,constraint:true,
    why:'Réponds avec tes mots. Le choix de la tournure est libre.'}
}

// Keep the second situation available when an unrelated prompt just gave
// away the word. Short practice still honors the selected deadline. Allow
// focused work, help and explicit retries to go through unchanged.
export function protect(bank,s,t,day){
  if(!t?.fact?.carrier||t.supplied?.length||t.help?.length||!['first','due','transfer','repair'].includes(t.lane))return t
  const k=t.target,row=bank.byKey.get(k)
  const [first,last]=row.full.filter(q=>q.fact?.carrier)
  if(!last||last.object!==t.object||s.memory[k]?.used.includes(t.context))return t
  const early=day-(s.exposure[k]??-Infinity)<7
  const tried=s.log.some(e=>e.target===k&&e.object===first.object&&e.credit.includes(k))
  if(!early&&tried)return t
  if(!early&&!tried&&first.skills.every(x=>s.memory[x]?.hits)){
    return {...first,scope:t.scope,lane:t.lane,why:'Pratique ce mot dans une première situation.'}
  }
  return {...row.basic,scope:t.scope,lane:t.lane,
    why:'Révision courte. Garde la prochaine situation pour plus tard.'}
}

// Instead of waiting until the next lexical deadline, use an occasional
// established review slot for a ripe conversation. Never move a new
// lesson, a focused choice, a repair or a first independent opportunity.
export function reserve(bank,choices,s,t,day){
  const ordinary=protect(bank,s,t,day)
  if(s.focus||s.follow||!t||t.supplied?.length||t.help?.length||t.lane!=='due'||t.fact?.carrier||
     s.memory[t.target]?.issue||!(s.memory[t.target]?.hits>=2)||
     s.turn-s.lastChallenge<4||s.turn-s.lastDue>=3)return ordinary
  let best
  for(const [key,[first,last]] of choices){
    const m=s.memory[key]
    if(!m||m.issue||m.productionDay==null||m.redirectDay!=null||
       !m.used.includes(first.context)||m.used.includes(last.context)||
       day-m.lastDay<7||day-(s.exposure[key]??-Infinity)<7||
       last.skills.some(k=>!s.memory[k]?.hits)||!unseen(s,last))continue
    if(best&&best.day<=m.lastDay)continue
    if(!s.log.some(e=>e.target===key&&e.object===first.object&&e.credit.includes(key)))continue
    best={key,day:m.lastDay,last}
  }
  if(!best)return ordinary
  const challenge=request(bank,s,best.key,'transfer',day)
  return challenge?.object===best.last.object?challenge:ordinary
}
