// Exploratory judgments by implementer on the central ES action chain.
// 2 plausible, 1 needs unusual background, 0 would discard. No grammar labels.
import fs from 'node:fs'
const labels=[
 2,1,0,2,1,1,2,1,1,2,
 0,1,1,0,1,2,1,1,0,1,
 0,2,2,1,2,0,1,1,2,2,
 1,1,0,0,0,1,2,1,2,0
]
const rows=JSON.parse(fs.readFileSync(process.argv[2]))
for(const arm of ['roles','ranked']){
  const count=[0,0,0]
  rows.forEach((t,i)=>{if(t.strategy===arm)count[labels[i]]++})
  console.log(arm,count)
}
