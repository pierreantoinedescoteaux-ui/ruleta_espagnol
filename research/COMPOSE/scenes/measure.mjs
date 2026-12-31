import {weave,draw} from './weave.mjs'
import {bind} from './engine.mjs'
import fs from 'node:fs'
const [src,scores]=process.argv.slice(2)
const items=fs.readFileSync(src,'utf8').trim().split('\n').map(line=>bind(JSON.parse(line)))
const routes=JSON.parse(fs.readFileSync(new URL('intentions.json',import.meta.url)))
const ranks=JSON.parse(fs.readFileSync(scores))
const catalog=weave(items,routes,ranks)
const tries=3000
const unique=new Set(),labels=new Set(),keys=new Set(),topics=new Set(),actions=new Set(),strings=new Set()
let valid=0,cross=0
const start=performance.now()
for(let i=0;i<tries;i++){
  const c=draw(catalog,i)
  if(!c.task)continue
  valid++
  const vars=Object.values(c.env)
  if(vars.every((item,j,arr)=>arr.every((b,k)=>j===k||!b.topics.some(topic=>item.topics.includes(topic)))))cross++
  unique.add(JSON.stringify(c.task.keys))
  actions.add(vars.map(v=>v.role).join('/'))
  labels.add(JSON.stringify(vars.map(i=>i.topics[0])))
  strings.add(c.task.es)
  for(const v of vars){keys.add(v.key);topics.add(v.topics[0])}
  if(i<20)console.log(i,c.task.es)
}
console.log({tries,valid,cross,goals:catalog.length,triples:unique.size,strings:strings.size,topicTriples:labels.size,
  roleTriples:actions.size,keys:keys.size,topics:topics.size,ms:Math.round(performance.now()-start)})
