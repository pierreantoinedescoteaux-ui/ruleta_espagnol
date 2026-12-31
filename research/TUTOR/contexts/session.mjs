// Multiple grammatical replies to the same piece of news form one opportunity.
// Keep which wording the speaker actually used. Only novelty is shared.
import {present as display} from '../present.mjs'
import {interpret} from '../conversation.mjs'
import {submit} from '../tutor.mjs'
import {surface} from '../novelty.mjs'
function seenTogether(s,t){
  if(!t?.fact?.carrier)return
  const family=[...t.models,...t.variants.map(v=>v.text)].map(surface)
  if(family.some(id=>s.displays[id]||s.encountered[id])){
    for(const id of family)s.displays[id]=true
  }
}
export function present(bank,s,q,day,help=[]){
  display(bank,s,q,day,help)
  seenTogether(s,q)
}
export function answer(index,s,q,text,day,help=[]){
  const [actual,o]=interpret(index,q,text,help)
  // An open response may have taken up a different, already revealed offer.
  seenTogether(s,actual)
  return submit(s,actual,o,'e'+s.log.length,day)
}
