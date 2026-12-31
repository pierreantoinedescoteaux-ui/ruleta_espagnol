import {imported} from './import-forms.mjs'
import {infer} from './conversation.mjs'
// A small author-side importer for reviewed first-person frames. No evaluation
// of code and no scheduling instructions in the file. New infinitives must
// retain their arguments and actor in a previously aligned bilingual example.
import {keyFor} from '../../js/stars.js'
import {course,task} from './tasks.mjs'

const text=x=>typeof x==='string'&&x.trim().length>0
const initial=x=>x[0].toUpperCase()+x.slice(1)
export function extend(cards,lines){
  const rows=lines.trim().split('\n').filter(Boolean).map(x=>JSON.parse(x))
  const added=rows.filter(x=>x.kind==='card').map(c=>{
    if(![c.topic,c.es,c.fr].every(text))throw Error('Missing topic or lexeme')
    return {...c,key:keyFor(c),topics:[c.topic]}
  })
  const more=[...cards,...added]
  const fresh=new Set(added)
  const discover=c=>fresh.has(c)?imported(c):infer(c)
  const bank=course(more,[],discover)
  if(bank.rejected.length)throw Error('Invalid or duplicate key')
  const actions=[]
  for(const row of bank.byKey.values()){
    const f=row.full.find(t=>t.fact?.verb)?.fact
    if(f)actions.push([row.key,f])
  }
  const extras=[],ids=new Set(bank.byKey.keys())
  for(const r of rows){
    if(r.kind==='card')continue
    if(r.kind!=='infinitive'||![r.id,r.gap,r.answer,r.tip,r.es,r.fr,r.alternate].every(text)||
       !/^[a-z][a-z-]*$/.test(r.id)||ids.has(r.id)||!Array.isArray(r.uses)||!r.gap.includes('___'))
      throw Error('Invalid or duplicate construction')
    ids.add(r.id)
    const k=r.id
    const basic=task(k,k+' · forme',r.gap,r.answer,{format:'gap'})
    const full=[]
    // Change the purpose of the dialogue. Prefer different vocabulary on
    // each use. Partner questions and frame meanings come from the author.
    for(const [i,[label,opening,es,fr]] of r.uses.entries()){
      if(!text(label)||!text(opening)||typeof es!=='string'||typeof fr!=='string')throw Error('Invalid turn')
      for(const [key,fact] of [...actions.slice(i),...actions.slice(0,i)]){
        const say=x=>initial(es+x+' '+fact.verb+'.')
        const cue=initial(fr+r.fr+' '+fact.phrase+'.')
        full.push(task(k,k+' · '+label,cue,say(r.es),{format:'reply',opening,skills:[k,key],
          object:key,fact,variants:[{text:say(r.alternate),message:'met',
            evidence:{[k]:'bypassed',[key]:'independent'}}]}))
      }
    }
    extras.push({key:k,type:'construction',basic,tip:r.tip,gaps:[basic],full})
  }
  return {bank:course(more,extras,discover),added,extras}
}
