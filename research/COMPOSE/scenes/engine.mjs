// A program contains variables. Its bindings contain sense-specific action
// edges. Neither the clause grammar nor the reader dispatches on topics.
import {features,people,part,choice,norm,plan,desire,build,finish,reference,condition,situations} from '../transfer/parts.mjs'
const ok='independent'
const pair=(id,[es,fr])=>part(id,es,fr,{[id]:ok})
const pick=(p,a,b,c)=>({je:a,tu:b,nous:c})[p]
const requireThat=(v,msg)=>{if(!v)throw new RangeError(msg)}
const visual=new Set(['wearable','boots','portable','warm','container','furniture','transport','rainGear'])
const joiners={instead:['en vez de','au lieu de'],then:['y después','puis'],but:['pero','mais'],also:['y también','et aussi'],or:['o','ou'],purpose:['para','pour']}
const times={morning:['esta mañana','ce matin'],evening:['esta noche','ce soir'],later:['más tarde','plus tard'],saturday:['el sábado','samedi'],next:['la semana que viene','la semaine prochaine'],today:['hoy','aujourd’hui']}
export function bind({card,inferred:f}) {
  const gender={es:f?.features?.esGender||undefined,fr:f?.features?.frGender||undefined}
  const actions={}
  for(const [role,e] of Object.entries(f?.edges||{})){
    if(!f.roles[role]||role==='pain'||role==='wear'&&f.kind==='topical'||role==='photograph'&&f.kind==='person')continue
    if(role==='visit'&&/^(las vacaciones|la temporada|la estación (seca|lluviosa))/.test(card.es))continue
    actions[role]={verb:role==='wear'?['poner','mettre',true]:e.action,when:e.condition,why:e.reason}
  }
  return {...card,gender,actions,rank:f?.rank||{},visual:visual.has(f?.kind)||!!f?.roles.color,
    kind:f?.kind,clarify:f?.clarify||[],source:f?.source,reviewed:false}
}
// Lexical similarity may rank a substitution, never authorize an answer.
// Preserve a requested action when it exists. Otherwise replan using a
// caller-specified preference order, or fail explicitly.
export function select(items,roles,context,avoid=[]) {
  return items.flatMap(item=>{
    const role=roles.find(r=>item.actions[r])
    if(!role||avoid.includes(item.key))return []
    return [{item,role,score:(item.rank?.[context]||0)+1/(10+roles.indexOf(role))}]
  }).sort((a,b)=>b.score-a.score)
}
export const act=(slot,who='je',mode='plan',options={})=>({op:'act',slot,who,mode,...options})
export const link=(relation,left,right)=>({op:'link',relation,left,right})
export const wrap=(op,value,body)=>({op,value,body})
function predicate(item,role,who,mode,edge,climb){
  const [inf,fr,refl]=edge.verb
  const p=people[who]
  requireThat(p&&['plan','desire','must','can','past','purpose'].includes(mode),'actor or stance')
  if(role==='activity'){
    requireThat(['plan','desire'].includes(mode),'free activity requires finite controller')
    const t=build({role,item,person:who,parts:[mode],climb})
    requireThat(t.nodes,t.skip)
    return t.nodes
  }
  requireThat(inf&&fr,'missing predicate')
  if(mode==='past'){
    const stem=inf.split(' ')[0]
    const [root,participle]={
      poner:['pus','mis'], llevar:['llev','emporté'], tomar:['tom','pris'], visitar:['visit','visité'],
      comer:['com','mangé'], fotografiar:['fotografi','photographié'], leer:['le','lu'],
      hablar:['habl','parlé avec'], consultar:['consult','consulté'], caminar:['camin','marché pendant']
    }[stem]||[]
    requireThat(root,'unknown past')
    const ending=stem==='poner'?pick(who,'e','iste','imos'):stem==='leer'?pick(who,'í','íste','ímos'):
      stem.endsWith('ar')?pick(who,'é','aste','amos'):pick(who,'í','iste','imos')
    const es=(refl?p[0]+' ':'')+root+ending+inf.slice(stem.length)
    return [part('pastAction','ayer '+es,'hier, '+p[4]+' '+participle,{pastAction:ok,...(refl?{pronoun:ok}:{})})]
  }
  if(mode==='plan')return [plan(who,edge.verb,climb)]
  const bare=inf+(refl?p[0]:'')
  const verb=part('action',bare,fr,{action:ok,...(refl?{pronoun:ok}:{})})
  if(mode==='purpose')return [verb]
  if(mode==='desire')return [desire(who,{es:bare,fr})[0],verb]
  const head=mode==='must'?[p[8]+' que',pick(who,'je dois','tu dois','nous devons')]:
    [pick(who,'puedo','puedes','podemos'),pick(who,'je peux','tu peux','nous pouvons')]
  const m={[mode]:ok,...(refl?{pronoun:ok}:{})}
  return [part(mode,head[0]+' '+bare,head[1]+' '+fr,m,refl?[choice(p[0]+' '+head[0]+' '+inf,m)]:[])]
}
function clause(x,env,subject){
  const {slot,who,mode,color,other,past,climb,why}=x
  const item=env[slot]
  requireThat(item,'missing binding '+slot)
  const role=x.role||item.role, edge=item.actions[role]
  requireThat(edge,'unsupported action '+role)
  requireThat(!subject||subject===who,'purpose must share its subject')
  requireThat(!!subject===(mode==='purpose'),'unbound purpose')
  const nodes=predicate(item,role,who,mode,edge,climb)
  for(const node of nodes)node.actor=people[who][7]
  const nominal=!['activity','duration'].includes(role)
  const n=nominal&&features(item)
  requireThat(!nominal||n,'unresolved bilingual noun')
  if(role==='duration')nodes.push(pair('duration',[item.es,item.fr]))
  if(n)nodes.push(part('object',n.es,n.fr,{lexeme:ok}))
  requireThat(!other||color,'comparison needs a description')
  const compare=!!other
  if(color)requireThat(n&&item.visual,'no visual attribute')
  if(compare||why==='like')requireThat(n&&n.fg&&role!=='talk','ambiguous preference')
  // Borrow agreement paradigms, not full utterances. A descriptor and
  // an anaphoric comparison can wrap ANY compatible predicate.
  let tail=[]
  if(color||why==='like'){
    const t=build({item,role:'carry',person:who,action:'carry',parts:['plan',...(color?['description']:[]),
      ...(compare?['comparison']:why==='like'?['preference']:[])],colors:[color,other]})
    requireThat(t.nodes,t.skip)
    if(color)nodes.push(t.nodes[2])
    if(compare||why==='like')tail=t.nodes.slice(t.nodes.findIndex(z=>z.id==='reason'))
  }
  if(past){
    requireThat(n&&['mention','bought'].includes(past),'missing antecedent')
    if(past==='bought')requireThat(n.fg&&['carry','wear','read','eat','drink'].includes(role),'purchase incompatible')
    nodes.push(reference(n,x.buyer||who,past==='bought'))
  }
  if(why&&why!=='like'){
    requireThat(!compare,'two competing reasons')
    if(why==='edge'){
      requireThat(who==='je'&&edge.why,'unbound motive')
      const cause=edge.why.slice()
      if(n?.sp&&cause[0]==='me puede servir')cause[0]='me pueden servir'
      nodes.push(pair('reason',['porque '+cause[0],'parce que '+cause[1]]))
    }else{
      requireThat(why==='practical','unknown motive')
      nodes.push(pair('reason',['porque es más práctico','parce que c’est plus pratique']))
    }
  }
  return {nodes:nodes.concat(tail),who,slot,edge,role,used:[slot],meaning:{...x,role,key:item.key}}
}
function joined(a,b,x,j){
  const connector=pair(x.relation,j)
  return {...a,nodes:[...a.nodes,connector,...b.nodes],used:a.used.concat(b.used),
    meaning:{relation:x.relation,left:a.meaning,right:b.meaning}}
}
function compile(x,env,subject){
  if(x.op==='act')return clause(x,env,subject)
  if(x.op==='given'){
    requireThat(!subject&&x.test.op==='act'&&['can','must'].includes(x.test.mode),'conditional needs a present premise')
    const a=compile(x.test,env), b=compile(x.body,env)
    const test=a.nodes.slice(), last=test.at(-1)
    test[test.length-1]={...last,es:last.es+',',fr:last.fr+','}
    return {...b,nodes:[pair('condition',['si','si']),...test,...b.nodes],
      used:a.used.concat(b.used),meaning:{op:'given',test:a.meaning,body:b.meaning}}
  }
  if(x.op==='link'){
    const j=joiners[x.relation]
    requireThat(j&&!subject,'unsupported join')
    const bound=['purpose','instead'].includes(x.relation)
    const a=compile(x.left,env), b=compile(x.right,env,bound?a.who:null)
    requireThat(!bound||x.right.op==='act','infinitive required')
    requireThat(!bound||x.left.op==='act'&&!x.left.why&&!x.left.other,'unclear purpose attachment')
    if(x.relation==='instead'&&/^[aeiouéèêâîôû]/i.test(b.nodes[0].fr))return joined(a,b,x,['en vez de','au lieu d’'])
    return joined(a,b,x,j)
  }
  const a=compile(x.body,env,subject)
  let nodes
  if(x.op==='when'){
    const cond=a.edge.when
    requireThat(!subject&&(x.value==='edge'?cond:Object.hasOwn(situations,x.value)),'condition')
    const before=x.value==='edge'?pair('condition',['si '+cond[0]+',',('si '+cond[1]+',').replace(/^si il /,'s’il ')]):condition(x.value)
    nodes=[before,...a.nodes]
  }else if(x.op==='time'){
    requireThat(Object.hasOwn(times,x.value)&&!subject,'time')
    nodes=[pair('time',times[x.value].map(s=>s+',')),...a.nodes]
  }else if(x.op==='reuse'){
    // Bind a second action to the same entity, without repeating its name.
    const item=env[a.slot], n=features(item), p=people[x.value]
    requireThat(!subject&&p&&n&&a.used.length===1&&item.actions.carry,'unresolved or non-portable antecedent')
    const ref=(n.sg==='f'?'la':'lo')+(n.sp?'s':'')
    requireThat(n.fp||n.fg,'unknown French pronoun')
    const obj=n.fp?'les':n.fg==='f'?'la':'le'
    const m={reference:ok}
    nodes=[...a.nodes,pair('link',['y después','puis']),part('reuse',p[1]+' a guardar'+ref,p[3]+' '+obj+' ranger',m,
      [choice(ref+' '+p[1]+' a guardar',m),...['lo','la','los','las'].filter(l=>l!==ref).map(l=>choice(p[1]+' a guardar'+l,{reference:'miss'}))])]
  }else throw new RangeError('unknown operator')
  return {...a,nodes,meaning:{op:x.op,value:x.value,body:a.meaning}}
}
export function compose(program,env,target){
  try{
    const a=compile(program,env)
    const used=[...new Set(a.used)], bindings=used.map(k=>env[k])
    const draft=bindings.some(i=>!i.reviewed)
    const spec={keys:bindings.map(i=>i.key),topic:bindings[0].topics[0],basis:draft?'draft':'controlled',
      context:program.value||a.role,person:a.who,target}
    const task=finish(spec,a.nodes,a.meaning,{program,used,draft})
    requireThat(!target||task.skills.includes(target),'requested skill absent')
    requireThat(task.spans.every(s=>s.start>=0),'broken span')
    return task
  }catch(e){if(e instanceof RangeError)return {skip:e.message};throw e}
}
// Alternate nouns can change agreement several spans downstream. Recompile
// the entire path. A related concept or a spelling match isn't a licence.
export function exercise(program,env,target){
  const task=compose(program,env,target)
  if(task.skip)return task
  const variants=[]
  function visit(i,refs){
    if(i===task.used.length){
      const alt=compose(program,refs,target)
      if(!alt.skip&&alt.es!==task.es)variants.push(alt.nodes)
      return
    }
    const k=task.used[i], v=refs[k]
    visit(i+1,refs)
    for(const alias of v.aliases||[]){
      if(alias.forKey!==v.key||!alias.reviewed)continue
      visit(i+1,{...refs,[k]:{...v,es:alias.es,gender:{...v.gender,es:alias.gender}}})
    }
  }
  visit(0,env)
  return {...task,variants}
}
const unsure=()=>({v:3,message:'unknown',grammar:'unknown',evidence:{},locations:[],next:'clarify'})
function decode(nodes,tokens,help){
  let i=0, changed=false, uncertain=false, error=false
  const evidence={},locations=[]
  for(const [index,node] of nodes.entries()){
    const at=i
    if(['plan','desire','can','must'].includes(node.id)){
      if(['yo','tú','nosotros','nosotras'].includes(tokens[i])){
        if(tokens[i].replace('nosotras','nosotros')!==node.actor)return
        i++
      }
      if(tokens[i]==='no'){i++;changed=true}
    }
    const hit=node.forms.map(f=>({...f,a:norm(f.s).split(' ')}))
      .filter(f=>f.a.every((w,j)=>tokens[i+j]===w)).sort((a,b)=>b.a.length-a.a.length)[0]
    if(!hit)return
    i+=hit.a.length
    changed ||= hit.status==='changed'
    uncertain ||= hit.status==='unknown'
    const marks={}
    for(const [skill,value] of Object.entries(hit.marks)){
      error ||= value==='miss'
      uncertain ||= value==='probe'
      const mark=help.includes('full')||help.includes(skill)||help.includes(index)?'shown':value
      marks[skill]=mark
      // Keep the individual evidence too. A repeated hit cannot erase a miss.
      const rank=['independent','bypassed','shown','probe','unknown','miss']
      if(rank.indexOf(mark)>rank.indexOf(evidence[skill]))evidence[skill]=mark
    }
    locations.push({index,part:node.id,at,end:i,marks})
  }
  if(i!==tokens.length)return
  if(changed)return {...unsure(),message:'changed'}
  if(uncertain)return unsure()
  const next=Object.keys(evidence).find(k=>evidence[k]==='miss')||Object.keys(evidence).find(k=>evidence[k]!=='independent')
  return {v:3,message:'met',grammar:error?'error':'ok',evidence,locations,next:next||'transfer'}
}
export function check(task,answer,help=[]){
  if(!task?.nodes||typeof answer!=='string'||answer.length>900||/[¿?«»“”";]|[.!]\s*\p{L}/u.test(answer)||/^\s*no,/iu.test(answer))return unsure()
  const tokens=norm(answer).split(' ')
  const shown=[...help,...(task.supplied||[])]
  for(const [index,nodes] of [task.nodes,...(task.variants||[])].entries()){
    const result=decode(nodes,tokens,shown)
    if(!result)continue
    if(task.draft)return {...unsure(),draftMatch:result.message}
    // Another word can express the meaning without demonstrating the target lexeme.
    if(index&&result.evidence.lexeme==='independent'){
      result.evidence.lexeme='bypassed'
      for(const l of result.locations)if(l.marks.lexeme&&nodes[l.index].es!==task.nodes[l.index].es)l.marks.lexeme='bypassed'
      if(result.next==='transfer')result.next='lexeme'
    }
    return {...result,alternate:index}
  }
  return unsure()
}
