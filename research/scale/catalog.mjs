// Shared, read-only scale denominator. The slices measure expansion, not course order.
import {createHash} from 'node:crypto'
import {writeFileSync} from 'node:fs'
import {topics,uniqueCards} from '../../js/catalog.js'
import {keyFor} from '../../js/stars.js'

const [limit='63', output, ...extra] = process.argv.slice(2)
const stages = [5,20,51,57,63]
if (!stages.map(String).includes(limit) || extra.length) throw Error('node research/scale/catalog.mjs [5|20|51|57|63] [output.jsonl]')
const seed = 'Ruleta-build-2'
const rank = t => createHash('sha256').update(seed+'|'+t.title).digest('hex')
const exposed = ['Vêtements et boutiques','Au marché','Heure et durée','Course à pied','Dans les transports']
const first = exposed.map(title=>topics.find(t=>t.title===title))
const pool = topics.filter(t=>!first.includes(t)).sort((a,b)=>rank(a)<rank(b)?-1:1)
const ordered = [...first,...pool]
if (first.some(t=>!t) || topics.length!==63 || new Set(topics.map(t=>t.title)).size!==63)
  throw Error('Topic inventory changed since aa4dee4. Version a new comparison before using it.')
const rows = new Map()
const surface = s => s.normalize('NFC').toLowerCase().trim().replace(/\s+/g,' ')
const seen = {es:new Map(), fr:new Map()}
const counts = []
for(const [i,t] of ordered.slice(0,Number(limit)).entries()){
  const stage = stages.find(n=>n>i)
  for (const c of t.items) {
    const key = keyFor(c)
    if(!rows.has(key)){
      const overlap = ['es','fr'].filter(lang=>(seen[lang].get(surface(c[lang]))??stage)<stage)
      rows.set(key,{key,es:c.es,fr:c.fr,stage,overlap,topics:[]})
      for(const lang of ['es','fr']) if(!seen[lang].has(surface(c[lang])))seen[lang].set(surface(c[lang]),stage)
    }
    const row = rows.get(key)
    if(!row.topics.includes(t.title))row.topics.push(t.title)
  }
  if(stages.includes(i+1)){
    const added=[...rows.values()].filter(x=>x.stage===stage)
    counts.push({topics:i+1,keys:rows.size,added:added.length,noEarlierExactSurface:added.filter(x=>!x.overlap.length).length})
  }
}
if(limit==='63' && (rows.size!==2520 || uniqueCards.length!==rows.size || uniqueCards.some(c=>!rows.has(keyFor(c)))))
  throw Error('Reconcile the baseline inventory before comparing results.')
if(output)writeFileSync(output,[...rows.values()].map(x=>JSON.stringify(x)).join('\n')+'\n',{flag:'wx'})
console.log(JSON.stringify({seed,counts}))
