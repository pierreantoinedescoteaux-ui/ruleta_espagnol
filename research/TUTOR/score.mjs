// Compare already recorded decisions with a separate human-authored file.
import {readFileSync} from 'node:fs'
const [output,reference]=process.argv.slice(2)
const {pairs,predictions}=JSON.parse(readFileSync(output))
const truth=readFileSync(reference,'utf8').trim().split('\n').map(x=>JSON.parse(x))
if(predictions.length!==truth.length)throw Error('Mismatched run')
const outcomes={keys:pairs.length,overlap:pairs.filter(r=>r.overlap).length,
  pairs:pairs.filter(r=>!r.skip).length,fresh:pairs.filter(r=>!r.skip&&!r.overlap).length,
  recall:pairs.filter(r=>r.recall).length,loose:pairs.filter(r=>r.loose).length,
  rejected:Object.fromEntries(Object.entries(Object.groupBy(pairs.filter(r=>r.skip),r=>r.skip)).map(([k,g])=>[k,g.length])),
  replies:truth.length,matched:0,unsupported:0,falsePenalty:0,withheld:0,word:0,failures:[]}
for(const r of predictions){
  const ref=truth.find(x=>x.answer===r.answer)
  const number=r.credit.includes('number')?'independent':r.penalty.includes('number')?'miss':
    r.pending.some(([k,v])=>k==='number'&&v==='bypassed')?'bypassed':'probe'
  const words=r.credit.filter(k=>k.startsWith('['))
  const ok=ref.word==='independent'?words.length===1&&JSON.parse(words[0])[0]===ref.es:!words.length
  if(ok)outcomes.word++
  if(number===ref.number)outcomes.matched++
  if(!ok||number!==ref.number){
    outcomes.failures.push({answer:r.answer,number,want:ref.number,words,word:ref.word})
    if(!ok&&words.length||number==='independent'&&number!==ref.number)outcomes.unsupported++
    if(number==='miss'&&number!==ref.number)outcomes.falsePenalty++
    if(number==='probe'||!ok&&!words.length)outcomes.withheld++
  }
}
console.log(JSON.stringify(outcomes,null,1))
