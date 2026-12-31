// One local file. Each module keeps its own lexical scope. Include the same
// decoder and synthetic sequence as the batch tests, no online imports.
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {labels} from './role-audit.mjs'
import {indexSenses} from './dialogue.mjs'
import {course} from './course.mjs'
import {load} from './batch.mjs'
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8')
const cards=load(63)
const reviewed=indexSenses(cards.map(c=>({...c,roles:Object.fromEntries(Object.entries(labels(c)).filter(([k,v])=>v===true&&k!=='activity'))})))
const data=JSON.stringify({...course(cards),reviewed}).replaceAll('<','\\u003c')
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
