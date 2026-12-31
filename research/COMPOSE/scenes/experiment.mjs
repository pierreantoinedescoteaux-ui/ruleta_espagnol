import fs from 'node:fs'
import {bind} from './engine.mjs'
import {prepare,instantiate} from './blocks.mjs'
const [src,scores,dir]=process.argv.slice(2)
const items=fs.readFileSync(src,'utf8').trim().split('\n').map(line=>bind(JSON.parse(line)))
const routes=JSON.parse(fs.readFileSync(new URL('intentions.json',import.meta.url)))
const ranks=JSON.parse(fs.readFileSync(scores))
const examples=[]
for(const strategy of ['roles','ranked']){
  const catalog=routes.map(r=>prepare(items,r,strategy==='ranked'?ranks:null,Number(process.env.LIMIT||10)))
  const unique=new Set(),triples=new Set(),keys=new Set(),topics=new Set()
  let attempts=0, successes=0,cross=0
  for(const [j,pools] of catalog.entries()){
    let shown=0
    for(let i=0;i<600;i++){
      attempts++
      const seed=Math.imul(i+43,2654435761)>>>0
      const c=instantiate(pools,seed)
      if(!c.task)continue
      successes++
      const vars=Object.values(c.env)
      const labels=vars.map(x=>x.topics[0])
      if(vars.every((item,j,arr)=>arr.every((b,k)=>j===k||!b.topics.some(topic=>item.topics.includes(topic)))))cross++
      unique.add(JSON.stringify(c.task.keys))
      triples.add(JSON.stringify(labels))
      for(const x of vars){keys.add(x.key);topics.add(x.topics[0])}
      if(i>=Number(process.env.OFFSET||0)&&shown++<4)examples.push({strategy,j,i,es:c.task.es,fr:c.task.fr})
    }
  }
  console.log({strategy,attempts,successes,cross,unique:unique.size,topicTriples:triples.size,keys:keys.size,topics:topics.size})
}
let state=479
for(let i=examples.length-1;i>0;i--){
  state=(Math.imul(state,1664525)+1013904223)>>>0
  const j=state%(i+1)
  ;[examples[i],examples[j]]=[examples[j],examples[i]]
}
fs.writeFileSync(dir+'/audit.json',JSON.stringify(examples))
