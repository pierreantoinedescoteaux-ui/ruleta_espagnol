// Stress bare-import action identification without the example or POS.
// A positive POS match alone cannot certify that the intended action fits.
import {readRows} from './bank.mjs'
import {resolveVerb} from '../../../js/verb-roster.js'
import {uniqueCards} from '../../../js/catalog.js'
import {keyFor} from '../../../js/stars.js'
const cards=new Map(uniqueCards.map(c=>[keyFor(c),c]))
const glossary=new Set(readRows(process.argv[3]).map(x=>x.head))
const rows=readRows(process.argv[2])
const served=rows.map(row=>{
  const c=cards.get(row.key)
  const es=row.es.split(' ')[0],fr=row.fr.split(' ')[0]
  return {k:row.key,stage:row.stage,truth:c.pos??'unlabelled',
    suffix:/(ar|er|ir)$/u.test(es)&&/(er|ir|re)$/u.test(fr),
    lemma:!!resolveVerb(es),
    paired:!!resolveVerb(es)&&glossary.has(fr)}
})
const stats={}
for(const method of ['suffix','lemma','paired']){
  const keep=served.filter(x=>x[method])
  stats[method]={attempted:keep.length,verb:keep.filter(x=>x.truth==='Verbe').length,
    unlabelled:keep.filter(x=>x.truth==='unlabelled').length,
    missed:served.filter(x=>!x[method]&&x.truth==='Verbe').length,
    discrepancies:keep.filter(x=>!['unlabelled','Verbe'].includes(x.truth)).map(x=>x.k)}
}
console.log(JSON.stringify(stats))
