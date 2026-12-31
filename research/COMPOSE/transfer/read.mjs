import {build,features,adj,people,part,choice,norm} from './parts.mjs'

const valid='independent'
const socks=['las medias','los calcetines']
function* readings(t) {
  const {item}=t.spec
  yield t.nodes
  if(socks.includes(item?.es) && /^les chaussettes( \(Colombie\))?$/.test(item.fr)){
    const es=socks.find(x=>x!==item.es)
    const alt=build({...t.spec,item:{es,fr:'les chaussettes'}})
    if(alt.nodes) yield alt.nodes
  }
}
function* orders(t,nodes) {
  const versions=[nodes]
  const reason=nodes.findIndex(n=>n.id==='reason')
  const cmp=nodes.findIndex(n=>n.id==='comparison')
  if(reason>=0&&cmp>reason&&nodes[reason+1]?.id==='preference'){
    const who=t.spec.person, n=features(t.spec.item)
    const pref={je:'prefiero',tu:'prefieres',nous:'preferimos'}[who]
    const article=n.sp?(n.sg==='f'?'las':'los'):n.det
    const left=article+' '+adj(t.spec.colors[0],n.sg,n.sp)
    const right=article+' '+adj(t.spec.colors[1],n.sg,n.sp)
    const marks={number:'bypassed',comparison:valid,contrastColor:valid}
    versions.push([...nodes.slice(0,reason+1),part('preference',pref+' '+left+' a '+right,'',marks,
      [choice(pref+' '+left+' antes que '+right,marks)]),...nodes.slice(cmp+2)])
  }
  for(const seq of versions){
    yield seq
    if(seq[0].id==='preference'&&seq.at(-2)?.id==='comparison'){
      const link=seq.at(-2)
      yield [seq[0],part('comparison','más','',{comparison:valid}),...seq.slice(1,-2),
        part('contrast',link.es.slice(4),''),seq.at(-1)]
    }
    for(const id of ['time','condition','duration','place']){
      const k=seq.findIndex(n=>n.id===id)
      if(k>0) yield [seq[k],...seq.slice(0,k),...seq.slice(k+1)]
      if(k===0) yield [...seq.slice(1),seq[0]]
    }
  }
}
// Full consumption is required, including the subordinate clauses. A span
// alignment can suggest a clarification but never licenses a mark by itself.
function read(seq,tokens,person) {
  const traces=[], marks={}
  let status='met',i=0,subject=null
  for(const n of seq) {
    if(['plan','desire','ongoing','focus'].includes(n.id)){
      if(seq[0].id!=='actor'&&['yo','tú','nosotros','nosotras'].includes(tokens[i]))subject=tokens[i++]
      if(tokens[i]==='sí'){i++;if(tokens[i]==='que')i++}
      if(tokens[i]==='no') {status='changed';i++}
    }
    const hit=n.forms.map(f=>({...f,a:norm(f.s).split(' ')}))
      .filter(f=>f.a.every((w,j)=>tokens[i+j]===w)).sort((a,b)=>b.a.length-a.a.length)[0]
    if(!hit)return
    if(subject && (subject.replace(/^nosotras$/,'nosotros')!==people[person]?.[7] || hit.status==='changed'))return
    if(hit.status!=='met'&&status!=='changed') status=hit.status
    traces.push({part:n.id,at:i,end:i+hit.a.length,observed:Object.keys(hit.marks)})
    Object.assign(marks,hit.marks)
    i+=hit.a.length
  }
  if(i===tokens.length)return {status,marks,traces}
}
const neutral=()=>({message:'unknown',grammar:'unknown',evidence:{},locations:[],next:'clarify'})
export function observe(t,answer,help=[]) {
  if(!t?.nodes||typeof answer!=='string'||answer.length>800||(!t.question&&/[¿?]/.test(answer)))return neutral()
  // A discourse response and a negator have different scope.
  if(/[«»“”"]/.test(answer))return neutral()
  const lead=/^\s*no[.,!;]\s+/iu.test(answer)
  if(t.question&&!answer.trim().endsWith('?'))return neutral()
  const raw=norm(t.question?answer.trim().replace(/^¿|\?$/g,''):answer)
  if(!raw)return neutral()
  const all=raw.split(' ')
  let start=lead?1:0
  while(['bueno','pues','claro','vale','listo','sí','mira','eh','entonces'].includes(all[start])) start++
  const tokens=all.slice(start)
  for(const nodes of readings(t))for(const seq of orders(t,nodes)){
    const result=read(seq,tokens,t.spec.person)
    if(!result)continue
    const {status,marks,traces}=result
    const uncertainty=Object.values(marks).includes('probe')
    const grammar=status==='changed'?'unknown':Object.values(marks).includes('miss')?'error':uncertainty?'unknown':'ok'
    const evidence={}
    for(const [skill,value] of Object.entries(marks)){
      const supplied=[...help,...(t.supplied||[])]
      const exposed=supplied.includes('full')||supplied.includes(skill)||traces.some(p=>p.observed.includes(skill)&&supplied.includes(p.part))
      evidence[skill]=exposed?'shown':status==='changed'?'unknown':value
    }
    const locations=traces.map(p=>({...p,at:p.at+start,end:p.end+start}))
    const next=Object.keys(evidence).find(k=>['miss','probe','bypassed','shown'].includes(evidence[k]))
    return {message:status,grammar,evidence,locations,next:next|| (status==='met'?'transfer':'clarify')}
  }
  return neutral()
}
