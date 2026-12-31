import {features,build,norm} from './parts.mjs'
import {load} from './batch.mjs'
const rows=[]
for(const c of load(+process.argv[2])){
  const n=features(c)
  if(!n || !n.fg || n.sp!==n.fp || !/^(el|la|las|los)$/.test(n.det))continue
  if(!/^\p{L}+$/u.test(n.head)||!/^\p{L}+$/u.test(n.frHead))continue
  const t=build({item:c,role:'mention',parts:['description'],colors:['rojo']})
  if(!t.es)continue
  rows.push({...n,key:c.key,pair:[norm(t.es),norm(t.fr)]})
}
console.log(JSON.stringify(rows))
