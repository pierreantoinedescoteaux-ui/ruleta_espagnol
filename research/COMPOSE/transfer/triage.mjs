// A proposed editorial queue. Make decisions *before* consulting the label.
// Silence and a negative vote both count as no positive proposal, never as
// an instruction about what the learner can say.
import {factsFor,hash} from './catalog.mjs'
export function queue(c,names,external,upstream){
  const votes=[factsFor(c,'declared').roles,factsFor(c,'hybrid').roles]
  if(external)votes.push(factsFor(c,'wide',external).roles)
  if(upstream)votes.push(upstream)
  return names.map(role=>{
    const count=votes.filter(v=>v[role]===true||role==='activity'&&v.routine).length
    const concur=count===votes.length
    const disputed=count>0&&!concur
    const audit=hash('blind/'+role+'/'+c.key)%100===0
    return {role,count,concur,disputed,audit}
  })
}
