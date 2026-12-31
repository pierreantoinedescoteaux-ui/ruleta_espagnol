import {people,choice,part,features,adj,norm} from './parts.mjs'
import {observe} from './read.mjs'

// A second, syntax-sensitive path. Change one constituency at a time,
// then reparse all the words, preserving unaffected evidence. No edit
// distance threshold can turn a close spelling into an accepted intent.
const yes='independent'
function expanded(t) {
  const {person,item,role}=t.spec
  const [cl,go]=people[person]||[]
  return t.nodes.map(n=>{
    const forms=n.forms.slice()
    const mark=forms[0].marks
    if(n.id==='plan'&&go){
      for(const f of n.forms){
        if(f.status!=='met'||f.marks.plan!==yes||f.marks.pronoun==='miss')continue
        const text=f.s.replace(go+' a ',go+' ')
        if(text!==f.s)forms.push(choice(text,{...f.marks,plan:'miss'}))
      }
      if(mark.pronoun&&n.es.startsWith(go+' a ')){
        const suffix=n.es.slice((go+' a ').length)
        const bare=suffix.replace(new RegExp(cl+'(?= |$)'),'')
        for(const faulty of [go+' a '+cl+' '+bare,go+' '+cl+' a '+bare,go+' a '+bare+' '+cl])
          forms.push(choice(faulty,{...mark,pronoun:'miss'}))
        if(role==='wear')forms.push(choice(go+' a usar',{...mark,pronoun:'bypassed'}))
      }
    }
    if(n.id==='desire'){
      forms.push(choice(n.es.replace(' ganas ',' muchas ganas '),mark))
    }
    if(n.id==='preference'&&!t.parts.includes('comparison')&&!t.spec.pastLike){
      forms.push(choice(n.es+' mucho',mark))
      if(/^\w+ gustan?$/.test(n.es))forms.push(choice(n.es.replace('gusta','encanta'),{number:'bypassed'}))
    }
    if(n.id==='description'&&mark.color)forms.push(choice('de color '+t.spec.colors[0],{color:'bypassed'}))
    if(n.id==='duration'&&mark.duration){
      const q=t.spec.span.es
      for(const pre of ['desde','desde hacen'])forms.push(choice(pre+' '+q,{...mark,duration:'miss'}))
      forms.push(choice('desde hace ya '+q,mark))
    }
    if(n.id==='object'&&t.parts.includes('desire')&&role==='activity'&&/^[a-z]+ar$|^[a-z]+er$/.test(n.es)){
      const attempt=n.es.slice(0,-2)+({je:'o',tu:n.es.endsWith('ar')?'as':'es',nous:n.es.endsWith('ar')?'amos':'emos'})[person]
      forms.push(choice(attempt,{desire:'miss',lexeme:'probe'}))
    }
    return {...n,forms}
  })
}
function* reorder(t,seq) {
  yield seq
  if(seq[0].id==='preference'&&!t.parts.includes('comparison')&&!t.spec.pastLike&&seq[1]?.id==='object'){
    const first=seq[0]
    const focus={...first,forms:first.forms.flatMap(f=>[f,...['sí','sí que'].map(h=>choice(h+' '+f.s,f.marks,f.status))])}
    yield [...seq.slice(1),focus]
  }
  if(seq.at(-1).id==='condition')return
  const p=seq.findIndex(n=>n.id==='plan')
  const when=seq.find(n=>n.id==='time')
  if(p>=0&&when)yield [...seq.slice(0,p+1),when,...seq.slice(p+1).filter(n=>n!==when)]
  const why=seq.findIndex(n=>n.id==='reason')
  if(why>0&&seq[why].es==='porque'){
    const reason=part('reason','como','comme',{reason:yes})
    yield [reason,...seq.slice(why+1),...seq.slice(0,why)]
  }
  const link=seq.findIndex(n=>n.id==='comparison')
  if(why>0&&link>why&&seq[link+1]){
    const right=seq[link].es.split(' ').at(-1)
    yield [...seq.slice(0,why+1),part('article',right,''),seq[link+1],seq[why+1],
      part('comparison','menos','',{comparison:yes})]
  }
  // Front the direct object. Its clitic, like the adjective, depends on
  // the chosen noun. Never authorize a new actor or negation by moving it.
  if(p===0&&t.spec.role==='wear'&&seq[1]?.id==='object'&&seq.length<=3){
    const n=features(t.spec.item)
    const cl=n.sg==='f'?'la':'lo'
    const [refl,go]=people[t.spec.person]
    const verb=refl+' '+cl+(n.sp?'s':'')+' '+go+' a poner'
    const marks={plan:yes,pronoun:yes}
    yield [...seq.slice(1),part('plan',verb,'',marks,[choice('sí '+verb,marks)])]
  }
}
export function aligned(t,answer,help) {
  if(!t?.nodes||answer.length>800)return
  const seq=expanded(t)
  for(const nodes of reorder(t,seq)) {
    const r=observe({...t,nodes},answer,help)
    if(r.locations.length)return r
  }
}
