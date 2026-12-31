// A separate start for each topic, same candidate bank. The sampler sees
// the topic names. The tutor sees ordered skill IDs only.
import {course,readRows} from './bank.mjs'
import {learner} from './learner.mjs'
import {next,submit,start,seconds} from './tutor.mjs'
import {strict as assert} from 'node:assert'
const rows=readRows(process.argv[2])
const bank=course(rows)
const topics=[...new Set(rows.flatMap(x=>x.topics))]
const traces=[]
for(const [i,topic] of topics.entries()){
  const selected=new Set(rows.filter(r=>r.topics.includes(topic)).map(r=>r.key))
  // Keep the fixed grammar and form sequence. Promote the chosen topic
  // inside lexical slots, matching a deliberate choice of unit.
  const stream=[...bank.cards.keys()].sort((a,b)=>Number(selected.has(b))-Number(selected.has(a)))
  let cursor=0
  const b={...bank,order:bank.order.map(k=>bank.cards.has(k)?stream[cursor++]:k)}
  const s=start(),person=learner({seed:1597+i*13,ability:.38})
  const hit=new Set(),traveled=new Set(),partner=new Set(),types=new Set()
  const examples=[]
  let study=0,turns=0,intros=0
  for(let day=1;day<=90;day++){
    let left=100
    while(left>0){
      const p=next(s,b,day,'economy',left)
      if(p.stop)break
      const t=b.tasks.get(p.task)
      const cost=seconds(t,p)
      assert.ok(cost<=left)
      const answer=person.respond(t,p)
      const r=submit(s,b,p.id,answer)
      if(p.new&&selected.has(p.target))intros++
      for(const k of r.credit)if(selected.has(k))hit.add(k)
      for(const k of r.travel)if(selected.has(k)){
        traveled.add(k)
        if(t.opening)partner.add(k)
        if(!examples.length||t.opening&&!examples[0].opening)examples[0]={day,k,opening:t.opening,cue:t.cue,model:t.model}
      }
      if(day>60)types.add(b.types.get(p.target))
      study+=cost;left-=cost;turns++
    }
  }
  const introduced=[...selected].filter(k=>s.facts[k]).length
  traces.push({topic,available:selected.size,turns,study,intros,introduced,unseen:selected.size-introduced,
    independent:hit.size,delayed:traveled.size,partner:partner.size,late:[...types],examples})
}
console.log(JSON.stringify(traces))
