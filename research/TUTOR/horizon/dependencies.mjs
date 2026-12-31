// Recover a missing vocabulary prerequisite from a reviewed bilingual
// exercise. A word in an answer does not award its neighbours any credit.
// Only exact aligned noun spans in both languages qualify.
import {norm} from '../contract.mjs'
import {guarded} from './display.mjs'
const contains=(text,phrase)=>(' '+norm(text)+' ').includes(' '+norm(phrase)+' ')
export function material(source){
  const bank=guarded(source)
  const nouns=new Map()
  for(const row of bank.byKey.values()){
    const c=row.card
    if(!c||!/^(el|la|los|las) /.test(c.es))continue
    nouns.set(c.es,nouns.has(c.es)?null:c)
  }
  const enrich=t=>{
    const c=t.role&&nouns.get(t.object)
    if(!c||t.open||t.skills.includes(c.key)||!contains(t.cue,c.fr)||
      !t.models.every(s=>contains(s,c.es))||bank.exposed(t.cue+' '+t.opening).includes(c.key))return t
    const variants=t.variants.map(v=>({...v,evidence:{...v.evidence,
      [c.key]:contains(v.text,c.es)?'independent':'unknown'}}))
    return {...t,skills:[...t.skills,c.key],variants}
  }
  const byKey=new Map()
  for(const [k,row] of bank.byKey){
    let tip=row.tip
    if(row.card&&tip==='Retiens le sens dans cette situation.'){
      const begin=row.card.es.match(/^(?:(?:las?|los|el|una?|unos|unas) )?\p{L}/u)
      if(begin&&row.card.es.length>begin[0].length)tip='Commence par « '+begin[0]+'… ».'
    }
    byKey.set(k,{...row,tip,full:row.full.map(enrich)})
  }
  return {...bank,byKey,replies:bank.replies.map(enrich)}
}
