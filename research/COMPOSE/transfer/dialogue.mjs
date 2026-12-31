// A mission specifies a communicative purpose, with no preselected answer.
// Index bilingual senses once. Parse the speaker's choice first. Compose only
// compatible candidates, use a separate reader, then bind the next question.
import {build,features,norm} from './parts.mjs'
import {freeReply} from './open.mjs'

const offers={
  information:['discuss','ask','research','write'],
  outing:['buy','carry'],
  food:['eat','drink'],
  outfit:['wear','remove','try']
}
const authorize={wear:'wear',remove:'wear',try:'wear',eat:'eat',drink:'drink',buy:'buy',carry:'carry'}
export function indexSenses(cards){
  const index=Object.create(null)
  for(const c of cards){
    if(!Object.values(c.roles).some(Boolean))continue
    const n=features(c)
    const label=norm(n?.head||c.es)
    const entry={key:c.key,es:c.es,fr:c.fr,roles:c.roles,topic:c.topics[0]}
    ;(index[label]??=[]).push(entry)
  }
  return index
}
function* relevant(index,reply){
  const tokens=norm(reply).split(' ')
  const seen=new Set()
  for(let i=0;i<tokens.length;i++)for(let j=i+1;j<=Math.min(tokens.length,i+7);j++){
    for(const sense of index[tokens.slice(i,j).join(' ')]||[]){
      if(!seen.has(sense.key))yield sense
      seen.add(sense.key)
    }
  }
}
export function exchange(index,mission,answer,help=[]){
  const pool=[]
  if(typeof answer!=='string'||answer.length>500)return freeReply([], '',help)
  for(const c of relevant(index,answer)){
    const params={item:c,context:mission.context,keys:[c.key],topic:c.topic,basis:'indexed'}
    if(mission.goal==='desire'&&c.roles.activity){
      for(const time of [null,{es:'mañana',fr:'demain'},{es:'esta noche',fr:'ce soir'}]){
        pool.push(build({...params,role:'activity',time,parts:['desire'],target:'desire'}))
      }
    }
    for(const role of (mission.requirePast?['discuss']:offers[mission.goal]||[])){
      if(!c.roles[authorize[role]||'nominal'])continue
      for(const parts of (mission.requirePast?[['plan','past']]:[['plan'],['condition','plan']])){
        const t=build({...params,role,parts,bought:false,target:mission.requirePast?'past':'plan'})
        if(t.es)pool.push(t)
      }
    }
  }
  // A constrained mission cannot cross-assign a role from another sense.
  const hit=freeReply(pool.filter(t=>t.es),answer,help,false)
  if(hit.message!=='met')return {...hit,follow:'¿Puedes decirlo de otra manera?'}
  const ref=hit.meaning.object
  const next=mission.goal==='information'?'¿Por qué te interesa este tema?':
    mission.goal==='desire'?'¿Cuándo te gustaría hacerlo?':'¿Por qué elegiste eso?'
  const chosen=pool.find(t=>hit.keys?.includes(t.keys[0]))
  const transferred=mission.requirePast&&chosen?.topic!==mission.previousTopic&&hit.evidence.past==='independent'&&hit.evidence.lexeme==='independent'
  return {...hit,referent:ref,follow:next,...(mission.requirePast?{transferred}: {})}
}
