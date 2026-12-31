// The UI must commit exposure when it displays help, including a model
// abandoned without a submission. Never store the answer or shown text.
export function disclose(bank,s,day,keys,text=''){
  for(const k of bank.exposed(text))s.exposure[k]=day
  for(const k of keys)s.exposure[k]=day
}
export function present(bank,s,t,day,help=[]){
  if(!t||t.skip)return
  disclose(bank,s,day,[...t.exposed??[],...t.supplied??[]],t.model??'')
  // Cover embedded surface answers (e.g. an infinitive in a tense cue).
  // French-only prose can contain homographs. Suppress incidental literal
  // copies conservatively, without detecting Spanish rules in French.
  disclose(bank,s,day,[],[t.opening,t.model?'':t.cue].filter(Boolean).join(' '))
  if(help.includes('full')){
    // Hiding a model does not remove support for a different answer
    // to that open invitation. Keep only identifiers, never the text.
    if(t.open)(s.reveals??={})[JSON.stringify([t.target,t.context])]=day
    disclose(bank,s,day,t.skills,t.models[0])
  }
  else for(const k of help)disclose(bank,s,day,[k],bank.byKey.get(k)?.tip)
}
