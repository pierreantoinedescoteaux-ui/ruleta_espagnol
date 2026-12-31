import {topicOrders,recall} from './topic.mjs'
import {inflections} from './paraphrase.mjs'
import {people,choice,part,features} from './parts.mjs'
import {observe} from './read.mjs'

// A second, syntax-sensitive path. Change one constituency at a time,
// then reparse all the words, preserving unaffected evidence. No edit
// distance threshold can turn a close spelling into an accepted intent.
const yes='independent'
function expanded(t) {
  const {person,item,role}=t.spec
  const [cl,go]=people[person]||[]
  return t.nodes.map(n=>{
    const forms=n.forms.concat(inflections(t,n))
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
    if(n.id==='time'&&n.es==='ahora')forms.push(choice('ahora mismo',mark))
    if(n.id==='desire'){
      for(const degree of ['muchas','muchísimas'])forms.push(choice(n.es.replace(' ganas ',' '+degree+' ganas '),mark))
    }
    if(n.id==='preference'&&!t.parts.includes('comparison')&&!t.spec.pastLike){
      forms.push(choice(n.es+' mucho',mark),choice('no '+n.es,{},'changed'))
      if(person==='je')forms.push(choice('a mí sí '+n.es,mark))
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
  yield* topicOrders(t,seq)
  if(seq[0].id==='desire'&&seq[1]?.es.startsWith('del ')){
    const who=people[t.spec.person]
    const marks={desire:'bypassed'}
    const alt=part('desire',who[9],'',marks,[choice(who[0]+' gustaría',marks),choice(who[0]+' apetece',marks)])
    yield [alt,part('object',t.spec.item.es,'',{lexeme:yes}),...seq.slice(2)]
  }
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
  if(why===seq.length-1&&seq[why].es.startsWith('porque ')){
    const n=seq[why]
    const head={...n,forms:n.forms.map(f=>({...f,s:f.s.replace(/^porque /,'como ')}))}
    yield [head,...seq.slice(0,why)]
  }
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
  // Transitive plans can resume either a left-dislocated object or a
  // predicate description with a matching direct object clitic.
  if(p===0&&['carry','buy','eat'].includes(t.spec.role)&&seq[1]?.id==='object'&&
     (seq.length===2||seq.length===3&&seq[2].id==='description')){
    const n=features(t.spec.item)
    if(!n||t.spec.qty)return
    const [refl,go,,,,,,subject]=people[t.spec.person]
    const pro=(n.sg==='f'?'la':'lo')+(n.sp?'s':'')
    const marks={plan:yes}
    const head=seq[0].es
    const resume=part('plan',pro+' '+head,'',marks,[choice(head+pro,marks)])
    yield [...seq.slice(1),resume]
    yield [...seq.slice(1),resume,part('actor',subject,'')]
    if(t.spec.role==='eat')yield [part('plan',refl+' '+head,'',marks,[choice(head+refl,marks)]),...seq.slice(1)]
    if(seq[2]){
      const clause=[seq[1],part('copula',n.sp?'son':'es',''),seq[2]]
      yield [seq[1],part('relative','que',''),seq[0],clause[1],seq[2]]
      yield [...clause,resume]
      yield [...clause,part('join','y',''),resume]
      yield [...clause,part('join','y',''),seq[0],seq[1]]
    }
  }
  if(seq[0].id==='preference'&&seq[1]?.id==='object'&&seq.length===3&&seq[2].id==='description'){
    const n=features(t.spec.item)
    yield [seq[1],part('copula',n.sp?'son':'es',''),seq[2],part('join','y',''),seq[0]]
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
  const pairing=recall(t,answer)
  if(pairing){
    const r=observe({...t,nodes:pairing.nodes},pairing.assertion,help)
    if(r.locations.length)return r
  }
  const seq=expanded(t)
  for(const nodes of reorder(t,seq)) {
    const r=observe({...t,nodes},answer,help)
    if(r.locations.length)return r
  }
}
