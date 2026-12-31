// Compare a licensed generator with cross-catalog search on identical keys.
// Requires a local reviewed COMPOSE checkout, read-only.
import {catalog} from '../catalog.mjs'
import {course,norm} from '../tasks.mjs'

export function group(cards){
  const bank=course(cards)
  const topics=new Map()
  for(const c of cards){
    const t=c.topics[0]
    if(!topics.has(t))topics.set(t,[])
    topics.get(t).push(c)
  }
  return [...topics].filter(([,items])=>!items.some(c=>bank.byKey.get(c.key).full.some(t=>t.fact)))
}
export const gloss=c=>c.fr.match(/comment dire « ([^»]+) »/u)?.[1]??c.fr.split(/ \(|,| \/ /u)[0]
export const contains=(s,value)=>(' '+norm(s)+' ').includes(' '+norm(value)+' ')
export const pairs=c=>[[c.example,c.translation],...c.moreExamples??[]].filter(([x,y])=>x&&y)
export function retrieve(cards){
  const index=new Map()
  for(const c of cards)for(const [es,fr] of pairs(c)){
    const pair={es,fr,topic:c.topics[0],source:c.key}
    for(const word of new Set(norm(es).split(' '))){
      if(!index.has(word))index.set(word,[])
      index.get(word).push(pair)
    }
  }
  return c=>(index.get(norm(c.es).split(' ')[0])??[]).filter(p=>p.topic!==c.topics[0]&&contains(p.es,c.es)&&contains(p.fr,gloss(c)))
}
if(process.argv[1]===new URL(import.meta.url).pathname){
  const root=process.argv[2]+'/research/COMPOSE/transfer/'
  const {offers,factsFor}=await import(root+'catalog.mjs')
  const {support}=await import(root+'functions.mjs')
  const cards=catalog(63)
  const lookup=retrieve(cards)
  const report=[]
  for(const [topic,items] of group(cards)){
    const result={topic,items:items.length}
    const count=items.map(c=>new Set(lookup(c).map(x=>x.topic)).size)
    result.one=count.filter(x=>x>=1).length
    result.two=count.filter(x=>x>=2).length
    for(const mode of ['declared','inferred','hybrid','missing']){
      const f=c=>factsFor({...c,pos:c.pos??'untyped'},mode),base=support(cards,f)
      const spans=items.map(c=>new Set([...offers(c,f(c),cards,base)].filter(t=>t.es&&t.fr&&t.skills.length).map(t=>t.context)).size)
      result[mode]=[spans.filter(x=>x>0).length,spans.filter(x=>x>=2).length]
    }
    report.push(result)
  }
  console.log(JSON.stringify(report,null,1))
}
