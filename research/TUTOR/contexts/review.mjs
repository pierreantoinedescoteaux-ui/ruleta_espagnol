// Print proposals for inspection. Never promote new items just by running a build.
import {catalog} from '../catalog.mjs'
import {candidates} from './bank.mjs'
const cards=catalog(63)
const {choices,checks}=candidates(cards)
for(const [key,ts] of choices){
  console.log(JSON.stringify({key,check:checks.get(key),proposals:ts.map(t=>({
    opening:t.opening,cue:t.cue,answer:t.models[0],alternative:t.variants?.[0],
    source:t.object,topic:t.theme
  }))}))
}
