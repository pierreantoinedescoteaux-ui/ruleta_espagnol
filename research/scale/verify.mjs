// Run from any checkout of the build brief. No network or package installs.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync, readFileSync, rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {uniqueCards} from '../../js/catalog.js'
import {keyFor} from '../../js/stars.js'

const dir=mkdtempSync(join(tmpdir(),'ruleta-scale-'))
const lines=path=>readFileSync(path,'utf8').trimEnd().split('\n').map(line=>JSON.parse(line))
const generate=fileURLToPath(new URL('catalog.mjs',import.meta.url))
const inventory=new Map(uniqueCards.map(card=>[keyFor(card),card]))
try {
  let previous=new Map()
  for(const [stage,count] of [[5,231],[20,824],[51,2182],[57,2324],[63,2520]]){
    const path=join(dir,stage+'.jsonl')
    const result=JSON.parse(execFileSync(process.execPath,[generate,String(stage),path],{encoding:'utf8'}))
    const rows=lines(path)
    const keys=new Set(rows.map(r=>r.key))
    assert.equal(keys.size,count)
    assert.equal(rows.length,count)
    assert.equal(result.counts.at(-1).keys,count)
    assert.equal(new Set(rows.flatMap(r=>r.topics)).size,stage)
    for(const row of rows){
      const card=inventory.get(row.key)
      assert.ok(card)
      assert.equal(card.es,row.es)
      assert.equal(card.fr,row.fr)
      const old=previous.get(row.key)
      if(old){
        assert.equal(row.stage,old.stage)
        assert.ok(old.topics.every(x=>row.topics.includes(x)))
      }else assert.equal(row.stage,stage)
    }
    for(const key of previous.keys())assert.ok(keys.has(key))
    previous=new Map(rows.map(r=>[r.key,r]))
  }
  const [relation,task,observation,next]=lines(new URL('example.jsonl',import.meta.url))
  assert.ok(inventory.has(relation.key) && task.keys.includes(relation.key))
  assert.equal(task.id,observation.task)
  assert.equal(observation.id,next.observation)
  assert.equal(observation.evidence[next.skill],'bypassed')
  console.log('Five nested slices, 2,520 identities and four linked fixture records passed.')
}finally{rmSync(dir,{recursive:true,force:true})}
