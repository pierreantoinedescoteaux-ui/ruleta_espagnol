// Exploratory judgments by implementer on the central ES action chain.
// 2 plausible, 1 needs unusual background, 0 would discard. No grammar labels.
import fs from 'node:fs'
const labels=process.argv[3]==='narrow'?[
 2,1,0,2,2,0,2,2,0,2,
 0,1,0,0,2,1,2,2,0,2,
 0,2,2,2,0,2,2,1,2,0,
 1,2,0,2,2,0,2,1,2,2
]:[
 2,1,0,2,1,1,2,1,1,2,
 0,1,1,0,1,2,1,1,0,1,
 0,2,2,1,2,0,1,1,2,2,
 1,1,0,0,0,1,2,1,2,0
]
import {createHash} from 'node:crypto'
const bytes=fs.readFileSync(process.argv[2])
const expected=process.argv[3]==='narrow'?'8e671dfa4223c42339960a67f4626bf6d56ed93662e1c4c79c1b335ed321f55d':
  'dc20b366ca7abb993e1195e9beed9fbf83b18e330b5e390a2fcb2e66cd4e1f44'
if(createHash('sha256').update(bytes).digest('hex')!==expected)throw Error('Sample changed. Re-rate before applying labels.')
const rows=JSON.parse(bytes)
for(const arm of ['roles','ranked']){
  const count=[0,0,0]
  rows.forEach((t,i)=>{if(t.strategy===arm)count[labels[i]]++})
  console.log(arm,count)
}
