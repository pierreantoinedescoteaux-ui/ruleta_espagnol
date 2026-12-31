import {surface} from './novelty.mjs'
// The UI must commit exposure when it displays help, including a model
// abandoned without a submission. Never store the answer or shown text.
export function disclose(bank,s,day,keys,text=''){
  if(!Number.isSafeInteger(day)||day<0)throw Error('Date invalide')
  s.displayDay=Math.max(day,s.displayDay??0)
  for(const k of [...keys,...bank.exposed(text)])s.exposure[k]=Math.max(day,s.exposure[k]??0)
}
export function present(bank,s,t,day,help=[]){
  if(!t||t.skip)return
  disclose(bank,s,day,[...t.exposed??[],...t.supplied??[]],t.model??'')
  // Cover embedded surface answers (e.g. an infinitive in a tense cue).
  // French-only prose can contain homographs. Suppress incidental literal
  // copies conservatively, without detecting Spanish rules in French.
  disclose(bank,s,day,[],[t.opening,t.model?'':t.cue].filter(Boolean).join(' '))
  if(t.new&&bank.byKey.get(t.target)?.card?.example)
    s.displays[surface(bank.byKey.get(t.target).card.example)]=true
  if(help.includes('full')){
    s.displays[surface(t.models[0])]=true
    // Hiding a model does not remove support for a different answer
    // to that open invitation. Keep only identifiers, never the text.
    if(t.open){
      const key=JSON.stringify([t.target,t.context])
      s.reveals??={}
      s.reveals[key]=Math.max(s.reveals[key]??0,day)
    }
    disclose(bank,s,day,t.skills,t.models[0])
  }
  else for(const k of help)disclose(bank,s,day,[k],bank.byKey.get(k)?.tip)
}
