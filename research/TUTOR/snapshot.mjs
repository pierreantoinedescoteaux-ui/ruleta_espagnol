import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const [dir,stage,revision]=process.argv.slice(2)
const read=name=>readFileSync(dir+'/'+name,'utf8')
const sha=name=>createHash('sha256').update(read(name)).digest('hex')
const samples=read('samples.jsonl').trim().split('\n').map(x=>JSON.parse(x)).filter(r=>r.batch===+stage)
const metrics=JSON.parse(read('reach.json')).metrics[stage]
const topics=Object.entries(Object.groupBy(samples,x=>x.topic)).map(([topic,xs])=>[topic,xs.length,
  xs.filter(x=>x.reply).length,xs.filter(x=>x.open).length,xs.filter(x=>x.reason).length])
console.log(JSON.stringify({revision,stage,metrics,topics,unseenOpen:samples.filter(x=>x.novel&&x.open).length,
  raw:['coverage.jsonl','observations.json','samples.jsonl','transfer.json'].map(f=>[f,sha(f)])},null,2))
