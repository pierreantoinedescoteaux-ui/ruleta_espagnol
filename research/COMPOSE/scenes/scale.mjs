import fs from 'node:fs'
import {bind,compose,check,act,wrap} from './engine.mjs'
import {recipes,fill,expand,round} from './blocks.mjs'
import {realize} from '../transfer/edges.mjs'
import assert from 'node:assert/strict'
const lines=f=>fs.readFileSync(f,'utf8').trim().split('\n')
const [path,other]=process.argv.slice(2)
const rows=lines(path).map(JSON.parse), items=rows.map(bind)
const counts={}
const report=(k,i,role)=>{
  let stat=counts[k]??={calls:0,keys:new Set(),topics:new Set(),roles:new Set()}
  stat.calls++;stat.keys.add(i.key);stat.roles.add(role);i.topics.forEach(t=>stat.topics.add(t))
}
const skips={},coverage={},topics=new Set()
for(const [idx,i] of items.entries()){
  const {card,inferred,reference}=rows[idx]
  i.topics.forEach(t=>topics.add(t))
  for(const role of Object.keys(inferred.edges)){
    report('inferred',i,role)
    if(['plan','desire'].every(m=>realize(card,inferred,role,m).es))report('old',i,role)
    const outcomes=['plan','desire'].map(mode=>compose(act('x','je',mode),{x:{...i,role}}))
    const fail=outcomes.find(t=>t.skip)
    if(fail){skips[fail.skip]=(skips[fail.skip]||0)+1;continue}
    report('new',i,role)
    if(reference)report(reference.roles[role]?'matched':'disputed',i,role)
    const env={x:{...i,role}}
    for(const t of outcomes)assert.deepEqual(check(t,t.es).evidence,{})
    if(!compose(wrap('when','weekend',act('x','nous','must',{past:'mention',why:'practical'})),env).skip)
      report('obligation+relative+reason',i,role)
    if(!compose(recipes.contrast({person:'tu',mode:'can',trigger:'travel',past:'mention',color:'negro',other:'azul'}),env).skip)
      report('compare',i,role)
  }
}
const summary=Object.fromEntries(Object.entries(counts).map(([k,v])=>[k,[v.calls,v.keys.size,v.topics.size,v.roles.size]]))
console.log({entries:rows.length,topics:topics.size,summary,skips})
const slots={x:['ride','visit','carry'],y:['visit','photograph','talk'],z:['drink','eat','read','consult','talk']}
const opts={recipe:'handoff',slots,trigger:'travel',person:'je',partner:'tu',mode:'plan',past:'mention',why:'practical'}
const fresh=lines(other).map(JSON.parse).map(bind)
const goals=lines(new URL('new.tsv',import.meta.url)).map(s=>s.split('\t').at(-1))
for(const [method,all] of [['base',fresh],['derived',fresh.map(expand)]]){
  const ok=[],extra=[],miss=[]
  for(const [i,x] of all.entries()){
    const role=goals[i],env={x:{...x,role}}
    const task=compose(wrap('when','weekend',act('x','nous','must',{past:'mention',why:'practical'})),env)
    if(task.skip)miss.push(x.es)
    else ok.push(x)
    if(Object.keys(x.actions).length)extra.push(x)
  }
  console.log(method,{any:extra.length,requested:ok.length,miss})
}
function trial(all,budget,method){
  const start=performance.now(),structures=new Set(),triples=new Set(),unique=new Set(),keys=new Set(),used=new Set()
  let attempts=0,valid=0,different=0,allDifferent=0,first
  const examples=[]
  const pool=all.filter(i=>!i.clarify?.length)
  for(let n=0;n<budget;n++){
    const r={...opts,person:['je','tu','nous'][n%3],partner:['tu','nous','je'][n%3],mode:['plan','desire','must','can'][n%4]}
    const seed=Math.imul(n+43,2654435761)>>>0
    // Select the same roles and seed in both arms. Rank uses only structural
    // feasibility, pragmatic relation and potential ambiguity. No labels.
    const c=fill(method==='raw'?all:pool,r,seed)
    attempts++
    if(!c.task)continue
    const {task:t,env:{x,y,z}}=c
    valid++
    assert.equal(check(t,t.es).draftMatch,'met')
    const labels=[x,y,z].map(i=>i.topics[0])
    if(new Set(labels).size===3)different++
    if([x,y,z].every((item,j,arr)=>arr.every((b,k)=>j===k||!b.topics.some(topic=>item.topics.includes(topic)))))allDifferent++
    unique.add(t.es)
    triples.add(JSON.stringify(labels))
    structures.add([x.role,y.role,z.role].join('/'))
    for(const item of [x,y,z]){keys.add(item.key);used.add(item.topics[0])}
    first??=t.es
    if(examples.length<12)examples.push([t.es,t.fr])
  }
  console.log({method,attempts,valid,different,allDifferent,unique:unique.size,triples:triples.size,
    roleTriples:structures.size,keys:keys.size,topics:used.size,ms:Math.round(performance.now()-start)})
  if(process.env.SAMPLES)fs.writeFileSync(process.env.SAMPLES+'-'+method,examples.map(x=>x.join(' | ')).join('\n'))
}
trial(items,3000,'raw')
trial(items,3000,'filtered')
trial(fresh,300,'new')
