import {withParadigm} from './bind.mjs'
import {load} from './batch.mjs'
import {readFileSync} from 'node:fs'
import {build} from './parts.mjs'
import {freeReply,routine} from './open.mjs'
import {interpret} from './lab.mjs'

const dictionary=load(63)
function probe(spec){
  return spec.routine?routine(...spec.routine):build({...spec,item:withParadigm(spec.item,dictionary)})
}
export function attack(rows) {
  const results={}
  for(const {spec,es,help,group,message,grammar,target,state} of rows){
    const p=spec.open?freeReply(spec.open.map(probe),es,help):interpret(probe(spec),es,help)
    for(const cell of [group,'all',...(spec.open?['open']:[])]){
      const o=results[cell]??={n:0,positive:0,met:0,negative:0,changed:0,unknown:0,falseAccept:0,falseReject:0,
        errors:0,identified:0,wrongGrammar:0,unsafeGrammar:0,credit:0,falseCredit:0,unlicensed:0,overreach:0}
      o.n++
      if(message==='met')o.positive++
      if(message==='changed')o.negative++
      if(p.message==='met')message==='met'?o.met++:o.falseAccept++
      if(p.message==='changed')message==='changed'?o.changed++:o.falseReject++
      if(p.message==='unknown')o.unknown++
      if(grammar==='error')o.errors++
      if(p.grammar==='error')grammar==='error'?o.identified++:o.wrongGrammar++
      if(p.grammar==='ok'&&grammar==='error')o.unsafeGrammar++
      if(p.evidence[target]==='independent')state==='independent'?o.credit++:o.falseCredit++
      if(state!=='independent')o.unlicensed++
      if(p.evidence[target]==='miss'&&state!=='miss')o.overreach++
    }
  }
  return results
}
if(process.argv[1]===new URL(import.meta.url).pathname){
  const rows=readFileSync(new URL(process.argv[2]?.startsWith('/')?'file://'+process.argv[2]:process.argv[2]||'../evidence/attacks.jsonl',import.meta.url),'utf8').trim().split('\n').map(s=>JSON.parse(s))
  console.log(JSON.stringify({sealed:attack(rows.slice(0,96)),explored:attack(rows.slice(96)),both:attack(rows)},null,2))
}
