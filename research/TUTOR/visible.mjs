// An intentionally limited synthetic speaker. The test supplies a bilingual
// dictionary and assumes the learner knows the reason and number rule.
// Infer the other phrases only from previously worked examples. No exercise
// key, lesson position or hidden answer enters respond().
import {norm} from './contract.mjs'
export function speaker(cards=[]){
  const words=new Map(),conditions=new Map(),moves=new Map()
  const add=(map,k,v)=>{
    if(k&&v)map.set(k,map.has(k)&&map.get(k)!==v?null:v)
  }
  for(const c of cards)add(words,norm(c.fr),c.es)
  return {
    lesson(shown){
      // Read the displayed teaching line. No key or catalog lookup.
      const match=shown.match(/Dis en espagnol « ([^»]+) »\. · ([^·]+)/u)
      if(!match)return
      add(words,norm(match[1]),match[2].trim())
      return match.slice(1).map(x=>x.trim())
    },
    study(opening,fr,es){
      const a=fr.split(',')[0]
      const m=es.match(/^([^,]+), (voy a(?: [a-záéíóúñ]+)?) (.+) porque me gustan?\.$/iu)
      if(!m||!fr.includes(','))return
      add(conditions,norm(a),m[1])
      add(moves,opening,m[2])
    },
    respond(opening,cue){
      const parts=cue.split(' · ')
      if(parts.length!==2)return
      const condition=conditions.get(norm(parts[0]))
      const phrase=moves.get(opening)
      const noun=words.get(norm(parts[1]))
      if(!condition||!phrase||!noun||! /^(?:el|la|los|las|un|una|unos|unas) /u.test(noun))return
      const plural=/^(los|las|unos|unas) /.test(noun)
      return condition+', '+phrase+' '+noun+' porque me '+(plural?'gustan':'gusta')+'.'
    }
  }
}
