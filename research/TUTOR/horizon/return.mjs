// Follow the repaired decision across settings. Follow-ups are derived
// from the reversible event log, not another grade or a unit script.
import {unseen} from '../novelty.mjs'
const prompts={
  color:'Indique la couleur et compare deux possibilités.',
  number:'Dis ce qui te plaît. Compare deux possibilités.',
  pronoun:'Explique ce que tu vas enfiler et pourquoi.',
  plan:'Explique ce que tu comptes faire.',
  comparison:'Compare les deux possibilités.',
  condition:'Explique de quoi dépend ton choix.',
  past:'Précise ce que tu as acheté hier.',
  'gustar-past':'Dis ce qui t’a plu hier.'
}
export function reconsider(bank,s,day){
  if(s.focus||s.follow||s.resume)return
  const considered=new Set()
  // A bounded look-back across active turns. An unresolved attempt remains
  // in the ordinary deadline queue even after this priority expires.
  for(let i=s.log.length-1;i>=Math.max(0,s.log.length-256);i--){
    const e=s.log[i],k=e.target,via=e.returnTo
    if(e.lane==='revisit')considered.add(k)
    if(e.lane!=='contrast'||!via||considered.has(k)||day-e.day<7)continue
    considered.add(k)
    const m=s.memory[k],row=bank.byKey.get(k)
    if(!row||!m?.hits||m.issue||day-m.lastDay<7||day-(s.exposure[k]??-Infinity)<7)continue
    const original=bank.byKey.get(via.key)?.full.find(q=>q.context===via.context&&q.object===via.object)
    const choices=row.full.filter(t=>t.format==='reply'&&t.context!==via.context&&
      t.opening&&t.skills.includes(k)&&t.skills.every(x=>s.memory[x]?.hits&&s.exposure[x]!==day))
    if(!choices.length)continue
    const isFresh=t=>!m.used.includes(t.context)&&unseen(s,t)
    const score=t=>8*Number(isFresh(t))+4*Number(t.opening!==original?.opening)+
      2*Number(t.role!==original?.role)+Number(t.object!=null&&t.object!==via.object)
    const q=choices.reduce((a,b)=>score(a)>score(b)?a:b)
    const activity=q.fact?.verb&&q.object&&q.fact?.phrase
    const free=prompts[k]&&q.role
    return {...q,scope:'guided',new:false,help:[],lane:'revisit',open:free||activity?true:q.open,
      cue:activity?'Utilise cette idée · '+activity+'.':free?prompts[k]:q.cue,why:isFresh(q)?'Réutilise le point travaillé dans une autre situation.':
        'Reprends ce point dans une situation déjà vue.'}
  }
}
