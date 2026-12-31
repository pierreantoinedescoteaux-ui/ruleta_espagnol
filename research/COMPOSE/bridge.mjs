import {readFileSync} from 'node:fs'
import {topics} from '../../js/catalog.js'
import {keyFor} from '../../js/stars.js'
import {build,palette} from './transfer/parts.mjs'
import {interpret} from './transfer/lab.mjs'

// Only the color lexicon (in stage 20) is needed. Never decode a catalog ID.
const colors=new Map(topics.find(t=>t.title==='Les couleurs').items.map(c=>[keyFor(c),c.es]))
export function compose({role,item,lexeme,context,parts,colors:keys=[],facts={}}) {
  if(facts[item]?.roles?.[role]!==true||keys.some(k=>facts[k]?.roles?.color!==true))return {skip:'no affirmative role'}
  const shades=keys.map(k=>colors.get(k))
  if(shades.some(c=>!Object.hasOwn(palette,c)))return {skip:'no color paradigm'}
  if(!['wear','carry','eat','ride','activity','drink'].includes(role))return {skip:'unsupported action'}
  return build({item:lexeme,role,context,parts,colors:shades,keys:[item,...keys],basis:facts[item].source||'supplied'})
}
const methods={compose,observe:({task,answer,help})=>{
  const {message,evidence}=interpret(task,answer,help)
  return {message,evidence:Object.fromEntries(['number','color','pronoun'].map(k=>[k,evidence[k]||'unknown']))}
}}
if(process.argv[1]===new URL(import.meta.url).pathname)
  console.log(JSON.stringify(JSON.parse(readFileSync(0,'utf8')).map(methods[process.argv[2]])))
