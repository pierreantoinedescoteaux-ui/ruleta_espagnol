// Extend disclosure to the ACTUAL possible hidden spans (including inflected
// forms). This lookup only withholds evidence. It never generates a grade.
import {norm} from '../contract.mjs'
const cache=new WeakMap()
function tokens(text){
  return norm(text).split(/[^\p{L}\p{N}]+/u).filter(Boolean)
}
export function guarded(bank){
  if(cache.has(bank))return cache.get(bank)
  const index=new Map()
  const add=(key,parts,extra={})=>{
    if(!parts.length)return
    if(!index.has(parts[0]))index.set(parts[0],[])
    index.get(parts[0]).push({key,parts,...extra})
  }
  // Demand a contrast beyond the stock gap. E.g. singular adjectives may
  // never occur in a gap although the reply tests their agreement too.
  for(const q of bank.replies){
    const answer=tokens(q.models[0])
    for(const v of q.variants??[]){
      const changed=tokens(v.text)
      if(changed.length!==answer.length)continue
      const deltas=answer.filter((x,i)=>x!==changed[i])
      const misses=q.skills.filter(k=>v.evidence[k]==='miss')
      if(misses.length===1&&deltas.length===1){
        add(misses[0],deltas)
        if(misses[0]==='color'&&/[oa]s?$/.test(deltas[0])){
          for(const suffix of ['o','a','os','as'])
            add('color',[deltas[0].replace(/[oa]s?$/,suffix)])
        }
      }
    }
    // In these frames the opening clause is the condition. An identical
    // clause can occur in a different sentence with a moved time adverb.
    if(q.skills.includes('condition')){
      for(const model of q.models){
        const clause=tokens(model.split(',')[0])
        if(clause[0]!=='si')continue
        add('condition',clause)
        add('condition',clause.filter(x=>x!=='mañana'))
      }
    }
    if(q.skills.includes('color')&&q.skills.includes('comparison'))
      add('color',answer.slice(-2))
  }
  for(const row of bank.byKey.values()){
    for(const gap of row.gaps){
      const parts=tokens(gap.models[0])
      if(!parts.length)continue
      // A common short linker or clitic also occurs in unrelated French.
      // Require an adjacent word of this exercise in that case.
      const [left,right='']=gap.cue.split('___')
      const anchor=parts.length===1&&parts[0].length<4
      add(row.key,parts,{anchor,left:tokens(left).at(-1),right:tokens(right)[0]})
    }
  }
  function exposed(text){
    const ids=new Set(bank.exposed(text)),words=tokens(text)
    for(let i=0;i<words.length;i++){
      for(const rule of index.get(words[i])??[]){
        if(rule.anchor&&!(rule.left&&words[i-1]===rule.left||rule.right&&words[i+1]===rule.right))continue
        if(rule.parts.every((v,j)=>words[i+j]===v))ids.add(rule.key)
      }
    }
    return [...ids]
  }
  const result={...bank,exposed}
  cache.set(bank,result)
  cache.set(result,result)
  return result
}
