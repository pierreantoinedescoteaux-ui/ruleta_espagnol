// Fresh reviewer replies are inputs to the bounded observer. Keep the same
// question when testing a later C correction. Never infer word use from meaning.
import {readFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {course,readRows} from './bank.mjs'
import {start,offer,observe,submit,next,revise} from './tutor.mjs'
const b=course(readRows(process.argv[2]),'catalog')
const rows=JSON.parse(readFileSync(new URL('evidence/reread.json',import.meta.url))).rows
const out=[]
for(const [line,reply,reading] of [
  [189,'¿Puedes situar la ciudad de Cali en el mapa?','independent'],
  [100,'¿A qué hora tienes que tomar tu medicamento?','bypassed'],
  [1155,'Miro la carta.','independent'],
  [156,'Llevo la cuenta.','probe'],
  [1119,'Me bajo del bus.','independent'],
  [1137,'Entro en el gimnasio.','independent']
]){
  const row=rows.find(r=>r.line===line)
  const t=b.choices.get(row.k).find(x=>x.model===row.spanish&&x.cue&&row.cue.endsWith(x.cue))
  assert.ok(t,row.k)
  const s=start(),p=offer(s,b,t,1)
  const r=submit(s,b,p.id,observe(t,reply))
  assert.ok(!r.penalty.length&&!r.credit.length)
  const q=next(s,b,1)
  assert.equal(q.target,row.k)
  // Independent labels below are a conditional caller experiment. They
  // are neither automatic interpretations nor learner utterances.
  const supplied={task:t.id,message:reading==='probe'?'unknown':'met',evidence:{[row.k]:reading}}
  assert.ok(revise(s,b,p.id,supplied))
  assert.equal(!!s.facts[row.k]?.hits,reading==='independent')
  out.push({key:row.k,reply,automatic:r.message,followup:b.tasks.get(q.task).cue,
    conditionalMark:reading,conditionalHits:s.facts[row.k]?.hits||0})
}
console.log(JSON.stringify(out,null,2))
