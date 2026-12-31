// Bind to the actual exchange. A relabelled prompt must not manufacture
// novelty. A partner asking for specific news can accept alternative wording,
// but unrelated news is appropriate only when the invitation is free.
export function deliver(bank,t,{free=false}={}){
  if(!t?.fact?.carrier)return t
  const source=bank.byKey.get(t.target)?.full.find(q=>q.fact?.carrier===t.fact.carrier)
  if(!source)throw Error('No reviewed carrier for this intention')
  const bound={...t,...source}
  if(!t.open)return bound
  if(free)return {...bound,cue:'Choisis ton sujet. Réponds avec tes mots.'}
  const intent={reportage:'Information à transmettre',enquête:'Question à poser',découverte:'Ce que tu viens de découvrir'}
  const cue=source.cueFromSource?intent[source.context]+' · '+source.cueFromSource:
    'Activité proposée · '+source.fact.action+'. '+(source.context==='souhait'?
      'Imagine ce que tu aimerais faire.':'Exprime ton envie et explique que tu dois travailler.')
  return {...bound,cue,open:false,constraint:true,
    why:'Réponds avec tes mots. Le choix de la tournure est libre.'}
}
