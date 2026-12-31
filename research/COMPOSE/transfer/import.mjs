// Import {key,es,fr,topics,roles} as data, never as grammar. Inputs may
// separately include a reply for a delayed test, never used for compilation.
import {readFileSync} from 'node:fs'
import {indexSenses,exchange} from './dialogue.mjs'
import {lesson,candidates} from './expand.mjs'
const rows=JSON.parse(readFileSync(process.argv[2]))
const source='supplied'
const dictionary=indexSenses(rows.map(({key,es,fr,topics,roles})=>({key,es,fr,topics,roles})))
const packs=candidates(dictionary)
const built=new Map()
for(const choices of Object.values(packs))for(const option of choices){
  const plan=lesson({dictionary,source},option)
  if(plan)built.set(option[0].key,plan)
}
const output=rows.map(c=>{
  const p=built.get(c.key)
  const reply=c.reply?exchange(dictionary,{goal:'information',context:'radio',requirePast:true},c.reply):null
  const foil=c.foil?exchange(dictionary,{goal:'information',context:'radio',requirePast:true},c.foil):null
  const t=p?.steps.find(t=>t.mode==='reply')
  return {key:c.key,...(t?{fr:t.fr,es:t.es}:{skip:'unresolved input'}),
    foil:foil?.message,foilTarget:foil?.evidence.past,message:reply?.message,selected:reply?.keys,past:reply?.evidence.past}
})
console.log(JSON.stringify(output,null,1))
