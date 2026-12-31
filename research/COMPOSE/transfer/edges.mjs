import {part,finish,reason,build,plan,features,desire,reference,norm} from './parts.mjs'
import {interpret} from './lab.mjs'
import {lines,jsonl,flat} from './batch.mjs'
import {join} from 'node:path'

// An optional richer boundary than the closed ladder. Edges supply an
// action, condition and motive ONCE. Two consumers differ in syntax.
export function realize(c,fact,role,mode) {
  const edge=fact?.edges?.[role]
  if(fact?.roles?.[role]!==true||!edge)return {skip:'role'}
  if(!['action','reason','condition'].every(k=>Array.isArray(edge[k])&&edge[k].length===2))return {skip:'incomplete edge'}
  const {action,condition:cond,reason:cause}=edge
  const spec={item:c,keys:[c.key],context:edge.property,role,person:'je',topic:c.topics[0],basis:fact.source||'controlled'}
  const n=features(c)
  const needsNoun=!['activity','duration'].includes(role)
  if(needsNoun&&!n)return {skip:'noun form'}
  if(role==='visit'&&(/^(las vacaciones|la temporada|la estación (seca|lluviosa))/.test(c.es)))return {skip:'time is not a destination'}
  if(role==='pain')return {skip:'symptom is not an intentional action'}
  if(fact.kind==='topical'&&role==='wear')return {skip:'application needs different predicate'}
  if(role==='photograph'&&fact.kind==='person')return {skip:'personal a'}
  let parts
  if(role==='activity'){
    const t=build({...spec,parts:[mode]})
    if(t.skip)return t
    parts=t.nodes
  }else{
    const [inf,fr]=action
    if(!inf||!fr)return {skip:'no predicate'}
    const wear=role==='wear'
    const verb=wear?inf.replace(/me$/,''):inf
    const object=n||c
    if(!object.es||!object.fr||/[()?]/.test(object.fr))return {skip:'unresolved object'}
    const arg=part('object',object.es,object.fr,{lexeme:'independent'})
    if(mode==='plan')parts=[plan('je',[verb,fr,wear]),arg]
    else {
      const [head]=desire('je',{es:inf,fr})
      parts=[head,part('action',inf,fr,wear?{pronoun:'independent'}:{}),arg]
    }
  }
  const before=part('condition','si '+cond[0]+',',('si '+cond[1]+',').replace(/^si il /,'s’il '),{condition:'independent'})
  const after=reason(role==='talk'&&fact.kind==='person'&&/bebé/.test(c.es)?['quiero calmarlo','je veux le calmer']:cause)
  const past=needsNoun?reference(n,'je',false):part('past','como acordamos ayer,','comme convenu hier,',{past:'independent'})
  const nodes=mode==='plan'?[before,...parts,past,after]:[...parts,after]
  return finish({...spec,target:mode},nodes,{object:c.es,action:role,stance:mode,reason:after.es.slice(7),
    ...(mode==='plan'?{condition:cond[0],reference:needsNoun?'mention':'agreement'}:{})})
}
if(process.argv[1]===new URL(import.meta.url).pathname){
  const [src,out]=process.argv.slice(2)
  const rows=lines(src)
  const results={}
  for(const arm of ['reference','inferred','corrupt','missing','masked']){
    const samples=[]
    const counts={all:0,assessed:0,matchingKeys:0,disputedKeys:0,eligible:0,matching:0,disputed:0,blocked:0,
      exercises:0,unreviewedExercises:0,byStage:{}}
    for(const r of rows){
      counts.all++
      const f=arm==='masked'?structuredClone(r.reference):r[arm]
      if(arm==='masked'&&f)for(const edge of Object.values(f.edges))delete edge.reason
      let match=false,disputed=false
      const stat=counts.byStage[r.card.stage]??={reviewed:0,matched:0,disputed:0}
      if(r.reference){
        counts.assessed++;stat.reviewed++
        counts.eligible+=Object.keys(r.reference.edges).length
      }
      for(const role of Object.keys(f?.edges||{})){
        const tasks=['plan','desire'].map(mode=>realize(r.card,f,role,mode))
        if(tasks.some(t=>t.skip)){if(r.reference)counts.blocked++;continue}
        for(const t of tasks){
          const answer=interpret(t,t.es)
          if(answer.evidence[t.target]!=='independent'||t.spans.some(s=>s.start<0))throw Error(t.es)
          samples.push(flat(t))
          counts.exercises++
          if(!r.reference)counts.unreviewedExercises++
        }
        if(r.reference){
          if(r.reference.roles[role]){match=true;counts.matching++}
          else {disputed=true;counts.disputed++}
        }
      }
      if(match){counts.matchingKeys++;stat.matched++}
      if(disputed){counts.disputedKeys++;stat.disputed++}
    }
    results[arm]=counts
    if(arm==='inferred'){
      const seenES=new Set(),seenFR=new Set()
      const surface=s=>norm(s).replace(/[^\p{L}\p{N}]+/gu,' ').trim()
      const tasks=samples.filter(t=>{
        if(t.meaning.stance!=='plan'||seenES.has(surface(t.es))||seenFR.has(surface(t.fr)))return false
        seenES.add(surface(t.es));seenFR.add(surface(t.fr))
        return true
      })
      jsonl(join(out,'edge-stress.jsonl'),tasks.slice(0,1000))
    }
    if(samples.length)jsonl(join(out,arm+'-edges.jsonl'),samples)
  }
  console.log(JSON.stringify(results,null,2))
}
