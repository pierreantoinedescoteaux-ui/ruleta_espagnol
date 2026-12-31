// Clarify the intended meaning, without supplying any Spanish. Leave an
// occasional genuinely open invitation when the learner has shown range.
// A French noun is a constraint. A tutor cannot expect that particular
// response to "tell me anything", even if it privately selected one.
export function invite(bank,s,t,{mode='adaptive'}={}){
  if(!t?.open||!t.fact?.noun||t.scope!=='guided'||s.focus||mode==='free')return t
  const m=s.memory[t.target]
  const fr=t.fact.fr
  if(!m||!fr||bank.exposed(fr).includes(t.target))return t
  if(mode==='adaptive'&&m.transfers&&!m.redirectDay)return t
  return {...t,cue:'Parle de ce sujet en espagnol · '+fr+'.',
    why:'Essaie ce sujet sans traduire une phrase entière.',constraint:true}
}
