// One local file. Each module keeps its own lexical scope. Include the same
// decoder and synthetic sequence as the batch tests, no online imports.
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {labels} from './role-audit.mjs'
import {indexSenses} from './dialogue.mjs'
import {candidates,lesson} from './expand.mjs'
import {course} from './course.mjs'
import {load} from './batch.mjs'
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8')
const cards=load(63)
const base=cards.map(c=>({...c,roles:Object.fromEntries(Object.entries(labels(c)).filter(([k,v])=>v===true&&k!=='activity'))}))
const indexKeys=new Set(cards.map(c=>c.key))
const extra=[]
// An author can send public practice data straight to an offline lesson.
// Use an allowlist so replies, foils, examples and unrelated fields never ship.
const valid=s=>typeof s==='string'&&s.trim().length&&s.length<=180&&!/[<>\r\n]/u.test(s)
for(const path of process.argv.slice(3)){
  const input=JSON.parse(readFileSync(path,'utf8'))
  if(!Array.isArray(input))throw Error('Expected an array of bilingual records')
  for(const {key,es,fr,topics,roles} of input){
    if(!Array.isArray(topics)||![key,es,fr,topics[0]].every(valid)||indexKeys.has(key)||!roles)throw Error('Invalid card or duplicate key')
    indexKeys.add(key)
    const positive=Object.fromEntries(['nominal','wear','carry','ride','eat','drink'].filter(k=>roles[k]===true).map(k=>[k,true]))
    extra.push({key,es,fr,topics:[topics[0]],roles:positive})
  }
}
const reviewed=indexSenses([...base,...extra])
const supplement={}
if(extra.length){
  const units=candidates(indexSenses(extra))
  const available=Object.values(units).flat().filter(entry=>lesson({dictionary:reviewed,source:'supplied'},entry))
  if(!available.length)throw Error('No usable nominal lessons. Check paired articles and nominal permission.')
  supplement.additions=extra.map(c=>c.key)
  console.log(JSON.stringify({supplied:extra.length,compiled:available.length,topics:Object.keys(units)}))
}
const data=JSON.stringify({...course(cards),reviewed,...supplement}).replaceAll('<','\\u003c')
const modules=['extend','predicate','sense','parts','read','paraphrase','topic','align','lab','open','dialogue','expand','session','client']
function inline(name){
  const source=read(name+'.mjs')
  const exports=[...source.matchAll(/^export (?:function\*?|const) (\w+)/gm)].map(m=>m[1])
  const code=source.replace(/^import (\{.*?\}) from '\.\/(\w+)\.mjs'$/gm,'const $1 = module_$2').replace(/^export /gm,'')
  return 'const module_'+name+'=(()=>{\n'+code+'\nreturn {'+exports.join(',')+'}\n})();'
}
const code='const courseData='+data+';\n'+modules.map(inline).join('\n')
const id=createHash('sha256').update(code).digest('hex').slice(0,12)
writeFileSync(process.argv[2],read('page.html').replace('// SOURCE',()=>'const versionId="'+id+'";\n'+code))
