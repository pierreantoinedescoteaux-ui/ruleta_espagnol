import {support} from './functions.mjs'
import {readFileSync,writeFileSync,mkdtempSync,mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {enrich,factsFor,offers,local,whySkip,hash} from './catalog.mjs'
import {norm} from './parts.mjs'
import {interpret} from './lab.mjs'

export const lines=p=>readFileSync(p,'utf8').trim().split('\n').map(s=>JSON.parse(s))
export const jsonl=(path,rows)=>writeFileSync(path,rows.map(r=>JSON.stringify(r)).join('\n')+'\n')
export function load(stage){
  const file=join(mkdtempSync(join(tmpdir(),'ruleta-')),'catalog.jsonl')
  execFileSync('node',[new URL('../../scale/catalog.mjs',import.meta.url).pathname,String(stage),file])
  return enrich(lines(file))
}
const inc=(o,k,n=1)=>o[k]=(o[k]||0)+n
function bag(s) {
  return new Set(norm(s).replace(/\b(el|la|las|los|le|les|un|une|una) /g,'').split(' ').map(w=>w.replace(/s$/,'')))
}
function near(c,earlier){
  if(c.overlap.length)return true
  // Concept collisions and high overlap, including across gloss notes.
  return ['es','fr'].some(l=>{
    const a=bag(c[l].split(' (')[0])
    return earlier[l].some(b=>[...a].filter(w=>b.has(w)).length/Math.max(a.size,b.size)>=0.8)
  })
}
export function flat(t){
  const {topic,target,es,fr,meaning,parts,keys,basis,context,skills,region,usage}=t
  return {topic,target,es,fr,meaning,parts,keys,basis,context,skills,region,usage}
}
export function batch(stage,out,signals){
  const cards=load(stage)
  const external=new Map(signals?lines(signals).map(r=>[r.key,r]):[])
  if(signals&&(external.size!==cards.length||cards.some(c=>!external.has(c.key))))throw Error('wrong stage')
  const earlier=Object.fromEntries(['es','fr'].map(l=>[l,cards.filter(c=>c.stage<stage).map(c=>bag(c[l].split(' (')[0]))]))
  const fresh=new Set(cards.filter(c=>c.stage===stage&&!near(c,earlier)).map(c=>c.key))
  mkdirSync(out,{recursive:true})
  const report={stage,keys:cards.length,added:cards.filter(c=>c.stage===stage).length,novel:fresh.size,arms:{}}
  for(const arm of ['local','missing','declared','inferred',...(signals?['wide','shared','hybrid']:['hybrid'])]){
    const start=performance.now()
    const rows=[],coverage=[],seen=new Set(),byTopic={},byPart={},byPos={},byRole={},failures={}
    let added=0,novel=0,physical=0,extension=0
    const available=new Map(cards.map(c=>[c.key,factsFor(c,arm,external.get(c.key))]))
    const bank=support(cards,c=>available.get(c.key))
    for(const c of cards){
      const fact=available.get(c.key)
      const tasks=arm==='local'?[local(c)].filter(Boolean):Array.from(offers(c,fact,cards,bank)).filter(t=>t.es)
      const key={key:c.key,batch:c.stage}
      const topic=c.topics[0]
      const cell=byTopic[topic]??={keys:0,served:0,candidates:0,skips:{}}
      cell.keys++
      const bucket=byPos[c.pos]??={keys:0,served:0}
      bucket.keys++
      let result
      for(const t of tasks){
        if(!t.es)continue
        if(arm!=='local'){
          const obs=interpret(t,t.es)
          if(obs.message!=='met'||obs.evidence[t.target]!=='independent'||t.spans.some(s=>s.start<0))throw Error(JSON.stringify(t))
        }
        if(!seen.has(norm(t.es))&&!result){
          result={...key,family:t.family||t.spec.role||t.parts[0],target:t.target,output:t.es}
          seen.add(norm(t.es))
        }
        if(t.parts.includes('plan')&&t.parts.includes('past'))extension++
        if(t.parts.includes('plan')&&!t.parts.includes('past')&&t.parts.includes('condition'))physical++
        cell.candidates++
        inc(byRole,t.family||t.spec.role||t.parts[0])
        for(const p of t.parts)inc(byPart,p)
        rows.push({...flat(t),batch:c.stage,novel:fresh.has(c.key)})
      }
      if(result){
        cell.served++;bucket.served++
        if(c.stage===stage)added++
        if(fresh.has(c.key))novel++
      }else{
        const skip=tasks.length?'duplicate':arm==='local'?'no exact example':whySkip(c)
        result={...key,skip}
        inc(cell.skips,skip);inc(failures,skip)
      }
      coverage.push(result)
    }
    const prefix=join(out,arm)
    jsonl(prefix+'.jsonl',rows)
    jsonl(prefix+'-keys.jsonl',coverage)
    writeFileSync(prefix+'-distribution.json',JSON.stringify({byTopic,byPart,byPos,byRole,failures},null,2))
    report.arms[arm]={served:seen.size,added,novel,activities:physical,information:extension,candidates:rows.length,
      ms:Math.round(performance.now()-start),bytes:Buffer.byteLength(JSON.stringify(rows))}
    if(arm==='hybrid'){
      const primary=rows.filter(r=>r.parts.includes('past'))
      const other=rows.filter(r=>!r.parts.includes('past'))
      const distinct=(pool,limit=Infinity)=>{
        const seen=new Set(),candidates=[]
        for(const r of pool){
          if(seen.has(norm(r.fr))||seen.has(norm(r.es))||seen.has(r.keys[0]))continue
          candidates.push(r)
          seen.add(norm(r.es));seen.add(norm(r.fr));seen.add(r.keys[0])
          if(candidates.length===limit)break
        }
        return candidates
      }
      const stress=distinct(primary.sort((a,b)=>hash(a.fr)-hash(b.fr)),1000)
      jsonl(join(out,'stress.jsonl'),stress)
      jsonl(join(out,'other.jsonl'),other)
      jsonl(join(out,'desire.jsonl'),other.filter(r=>r.parts.includes('desire')))
      jsonl(join(out,'physical.jsonl'),other.filter(r=>r.parts.includes('plan')&&r.parts.includes('condition')))
      jsonl(join(out,'combined.jsonl'),[...stress,...other])
    }
  }
  report.rssKiB=process.resourceUsage().maxRSS
  writeFileSync(join(out,'stats.json'),JSON.stringify(report,null,2))
  console.log(JSON.stringify(report))
}
if(process.argv[1]===new URL(import.meta.url).pathname){
  const [stage,out,signals]=process.argv.slice(2)
  batch(+stage,out,signals)
}
