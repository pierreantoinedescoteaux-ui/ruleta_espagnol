// Compare authored models, never hash a learner's reply. A collision can
// only withhold novelty. A different model alone is insufficient for transfer.
import {norm} from './contract.mjs'

export function surface(text){
  if(!text)return
  const canonical=norm(text)
  if(!canonical)return
  let id=2166136261
  for(let i=0;i<canonical.length;i++)id=Math.imul(id^canonical.charCodeAt(i),16777619)
  return (id>>>0).toString(36)
}

// An observed alternative can itself be a previously taught example.
export function response(t,o){
  if(!t.models?.length)return
  const i=o?.member
  if(!Number.isInteger(i))return surface(t.models[0])
  return surface(t.models[i]??t.variants?.[i-t.models.length]?.text)
}

export function unseen(s,t,o){
  const id=response(t,o)
  return !!id&&!s.encountered[id]&&!s.displays[id]
}
