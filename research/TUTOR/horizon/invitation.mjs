// Clarify the intended meaning, without supplying any Spanish. Preserve
// free topics as a counterfactual. They cannot ground an ambiguous sense.
// A French noun is a constraint. A tutor cannot expect that particular
// response to "tell me anything", even if it privately selected one.
export function invite(bank,s,t,{mode='adaptive'}={}){
  if(!t?.open||!t.fact?.noun||t.scope!=='guided'||s.focus)return t
  const m=s.memory[t.target]
  const card=bank.byKey.get(t.target)?.card
  // Keep regional usage information when it names the intended sense.
  // A derivation question can contain the Spanish root, so never restore
  // the whole formulation in that case.
  const label=card?.fr??''
  const fr=label.startsWith(t.fact.fr+' (')&&label.endsWith(')')?label:t.fact.fr
  if(!m||!fr||bank.exposed(fr).includes(t.target))return t
  if(mode==='free')return {...t,anchor:undefined,constraint:false,
    cue:(t.theme?'Thème · '+t.theme+'. ':'')+'Réponds avec tes mots.'}
  return {...t,anchor:t.target,cue:'Parle de ce sujet en espagnol · '+fr+'.',
    why:'Essaie ce sujet sans traduire une phrase entière.',constraint:true}
}
