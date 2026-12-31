import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {load} from './batch.mjs'
import {discuss,aims,hash,factsFor} from './catalog.mjs'
import {interpret} from './lab.mjs'
import {bundle} from './paraphrase.mjs'

const read=k=>JSON.parse(readFileSync(new URL('../evidence/'+k+'.json',import.meta.url)))
const cards=load(63)
const initial=read('brief16')
const manual=read('manual16')
const byMeaning=new Map()
const score={}
for(const c of cards){
  if(!factsFor(c,'hybrid').roles.nominal)continue
  for(const ctx of Object.keys(aims)){
    const t=discuss(c,ctx,'draft')
    if(t.es)byMeaning.set(JSON.stringify(t.meaning),t)
  }
}
function check(t,row,sample){
  const s=score[sample]??={n:0,model:0,alternative:0,changed:0,acceptedFoil:0,unknown:0}
  const [base,alt,foil]=[row.es,row.alt,row.foil].map(a=>interpret(t,a))
  s.n++
  if(base.message==='met')s.model++
  if(alt.message==='met'&&alt.evidence.past==='independent')s.alternative++
  if(foil.message==='changed')s.changed++
  if(foil.message==='met')s.acceptedFoil++
  if(foil.message==='unknown')s.unknown++
}
for(const row of manual){
  const item=initial.find(b=>b.id===row.id)
  const t=byMeaning.get(JSON.stringify(item.meaning))
  assert(t)
  check(t,row,'manualReplay')
  check(t,bundle(t),'revised')
}
const original=new Set(initial.map(b=>b.meaning.object))
const selected=new Set()
const sample=[]
for(const t of [...byMeaning.values()].sort((a,b)=>hash('new'+a.es)-hash('new'+b.es))){
  if(original.has(t.meaning.object)||selected.has(t.meaning.object)||t.meaning.reference!=='mentioned')continue
  const row=bundle(t)
  check(t,row,'broad')
  selected.add(t.meaning.object)
  if(sample.length<32)sample.push({id:1+sample.length,topic:t.topic,meaning:t.meaning,...row})
}
if(process.argv[2])writeFileSync(join(process.argv[2],'new32.json'),JSON.stringify(sample,null,1))
console.log(JSON.stringify(score,null,1))
