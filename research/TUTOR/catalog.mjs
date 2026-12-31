import {readFileSync,mkdtempSync,unlinkSync,rmdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {uniqueCards} from '../../js/catalog.js'
import {keyFor} from '../../js/stars.js'

// Only the selected slice enters the bank. Rejoin existing authored examples by exact ID.
export function catalog(stage){
  const dir=mkdtempSync(tmpdir()+'/ruleta-')
  const path=dir+'/catalog.jsonl'
  execFileSync(process.execPath,[fileURLToPath(new URL('../scale/catalog.mjs',import.meta.url)),stage,path])
  const cards=new Map(uniqueCards.map(c=>[keyFor(c),c]))
  const rows=readFileSync(path,'utf8').trim().split('\n').map(x=>JSON.parse(x))
  unlinkSync(path)
  rmdirSync(dir)
  return rows.map(r=>({...cards.get(r.key),...r}))
}
