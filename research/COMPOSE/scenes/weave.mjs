// Recombine independently ranked subgoals. A join constrains the relation,
// not topic membership. A recreational journey may lead to several goals.
import {instantiate,prepare} from './blocks.mjs'
export function weave(items,routes,ranks){
  const inputs=routes.map(r=>prepare(items,r,ranks,5))
  const join={ride:['visit','photograph','talk','drink','read'],visit:['photograph','read','drink','talk']}
  const combinations=[]
  for(const start of inputs)for(const goal of inputs)for(const follow of inputs){
    const [x]=start.parts, [,y]=goal.parts, [,,z]=follow.parts
    if(!x.length||!y.length||!z.length||!join[x[0].role]?.includes(y[0].role))continue
    // A destination is already specific. Transport can lead to any purpose.
    if(x[0].role==='visit'&&start!==goal)continue
    if(y[0].role===z[0].role)continue
    combinations.push({trigger:start.trigger,parts:[x,y,z]})
  }
  return combinations
}
export function draw(pool,n){
  const h=Math.imul(n+43,2654435761)>>>0
  return instantiate(pool[h%pool.length],Math.imul(h^(h>>>16),0x45d9f3b)>>>0)
}
