// A recipe requests relations and bindings, not a vocabulary list or a unit.
// Extra roles are draft affordances, not discoveries about the word sense.
import {act,link,wrap,compose,select} from './engine.mjs'
export function expand(item){
  const actions={...item.actions}
  const imply=(from,to,verb)=>{
    const parent=from.find(r=>actions[r])
    if(parent&&!actions[to]) actions[to]={verb,derived:parent,when:actions[parent].when}
  }
  imply(['wear','carry','ride'],'photograph',['fotografiar','photographier'])
  imply(['eat','drink','wear','carry'],'buy',['comprar','acheter'])
  imply(['wear'],'try',['probar','essayer',true])
  imply(['eat','drink'],'order',['pedir','commander'])
  return {...item,actions,reviewed:false}
}
export const recipes={
  // The same program accepts a garment, a bag, a vehicle, etc.
  contrast:({person,mode,trigger,color,other,buyer,past})=>
    wrap('when',trigger,act('x',person,mode,{color,other,buyer,past})),
  purpose:({person,mode,trigger,past,color,secondColor})=>
    wrap('when',trigger,link('purpose',act('x',person,mode,{past,color}),act('y',person,'purpose',{color:secondColor}))),
  sequence:({person,mode,trigger,partner,past,color,secondColor,why})=>
    wrap('when',trigger,link('then',act('x',person,mode,{past,color}),act('y',partner,'can',{color:secondColor,why}))),
  change:({person,partner,time,color,secondColor,why})=>
    link('but',act('x',person,'past',{color}),wrap('time',time,act('y',partner,'must',{color:secondColor,why}))),
  alternative:({person,mode,time,color,secondColor})=>
    wrap('time',time,link('instead',act('x',person,mode,{color}),act('y',person,'purpose',{color:secondColor}))),
  continuity:({person,mode,trigger,partner,past,color})=>
    wrap('when',trigger,wrap('reuse',partner,act('x',person,mode,{past,color}))),
  // One three-argument program: establish a condition, choose a means to
  // reach a goal, hand off to another actor. The goal is itself a predicate.
  handoff:opts=>wrap('when',opts.trigger,link('then',
    link('purpose',act('x',opts.person,opts.mode,{past:opts.past,color:opts.color}),
      act('y',opts.person,'purpose',{color:opts.secondColor})),
    act('z',opts.partner,opts.finalMode||'can',{why:opts.why,past:opts.lastPast})))
}
// Search a catalog per slot without materializing its Cartesian product.
// Hard roles and unique senses first. Then prefer the setting and novel topics.
export function fill(items,request,seed=0){
  const env={},seen=new Set(),topics=new Set()
  for(const [slot,roles] of Object.entries(request.slots)){
    const candidates=select(items,roles,request.trigger,[...seen]).filter(c=>!request.requireVisual?.includes(slot)||c.item.visual)
    if(!candidates.length)return {skip:'no candidate for '+slot}
    const options=candidates.filter(c=>!c.item.topics.some(t=>topics.has(t)))
    const pool=options.length?options:candidates
    const {item,role}=pool[(seed>>>0)%pool.length]
    env[slot]={...item,role}
    for(const t of item.topics)topics.add(t)
    seen.add(item.key)
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
  }
  const program=recipes[request.recipe](request)
  const task=compose(program,env,request.target)
  return task.skip?task:{env,program,task}
}
// Stop at exhaustion. Surface changes to a known pair are not new messages.
export function round(candidates,history,size){
  const selected=[]
  for(const c of candidates){
    if(selected.length>=size)break
    if(!c.task)continue
    const key=JSON.stringify(Object.values(c.env).map(i=>[i.key,i.role]))
    if(history.has(key))continue
    selected.push(c)
    history.add(key)
  }
  return selected
}
// Compile a free-text goal to reusable slot pools ONCE. Browser sees a list
// of possible bindings per variable. Ranking cannot override an action type.
export function prepare(items,route,ranks,limit=10){
  const parts=[]
  for(let i=1;i<route.length;i+=2){
    const role=route[i], query=route[i+1]
    const available=items.filter(x=>x.actions[role]&&!x.clarify?.length)
    const score=x=>ranks?.[x.key]?.[query]??-1
    const sorted=ranks?available.sort((a,b)=>score(b)-score(a)):available
    parts.push(sorted.slice(0,ranks?limit:Infinity).map(x=>({...x,role})))
  }
  return {trigger:route[0],parts}
}
export function instantiate({trigger,parts},seed,options={}){
  const env={},seen=new Set()
  for(const [idx,pool] of parts.entries()){
    const available=pool.filter(v=>!seen.has(v.key))
    if(!available.length)return {skip:'missing role '+idx}
    const item=available[(seed>>>0)%available.length]
    env['xyz'[idx]]=item
    seen.add(item.key)
    seed=(Math.imul(seed,22695477)+1)>>>0
    seed=(seed^(seed>>>16))>>>0
  }
  const program=recipes.handoff({trigger,person:'je',partner:'tu',mode:'plan',...options})
  const task=compose(program,env,options.target)
  return task.skip?task:{program,env,task}
}
