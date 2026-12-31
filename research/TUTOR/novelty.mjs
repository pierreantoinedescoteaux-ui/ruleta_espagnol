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

export function unseen(s,t){
  const id=surface(t.models?.[0])
  return !!id&&!s.encountered[id]&&!s.displays[id]
}
