import {reconsider} from './return.mjs'
import {material} from "./dependencies.mjs"
// One route for practice and replay. Render the public prompt only. The
// caller supplies dates, unique event ids and synthetic storage.
import {choose,prepare} from './board.mjs'
import {indexAnswers,interpret} from '../conversation.mjs'
import {submit,start,restore,save,focus,back,revise} from '../tutor.mjs'
import {mission} from '../mission.mjs'
import {present,disclose} from '../present.mjs'
import {invite} from './invitation.mjs'

export function route(board,s,day,options={}){
  const follow=(!options.policy||['balanced','rehearse'].includes(options.policy))&&s.turn-s.lastNew<8&&
    reconsider(board.bank,s,day)
  const t=follow||choose(board,s,day,options)
  if(options.policy==='joint'||options.policy==='solo')return t
  return invite(board.bank,s,t)
}

export function read(index,q,text,help=[]){
  const [a,o]=interpret(index,q,text,help)
  // Partial heads can stand for coordinated lists or a second clause.
  // They invite clarification. Don't judge the learner from one head.
  if(o.basis==='partial')return [q,{message:'unknown',help,evidence:{}}]
  // A valid volunteered alternative does not complete a named constraint.
  // Keep direct observations and retry the requested idea later.
  if(q.constraint&&a.target!==q.target)return [a,{...o,message:'unknown',redirect:true}]
  return [a,o]
}

export function session(bank,json){
  bank=material(bank)
  const board=prepare(bank),index=indexAnswers(bank)
  const data=json?JSON.parse(json):{}
  let s=json?restore(data.state):start(),day=data.day??1,help=data.help??[]
  // Retain the authored exercise, never a learner answer. Re-picking after
  // disclosure could move the pending model or its help to another task.
  let wanted=data.wanted,active=data.active,passed=data.passed
  const followId=()=>s.log.findLast(e=>e.scope==='guided')?.id
  const skipDetour=()=>{
    if(s.follow){passed=followId();delete s.follow}
  }
  if(passed&&passed===followId())delete s.follow
  if(active&&!active.skills?.every(k=>bank.byKey.has(k))){active=undefined;help=[]}
  const snapshot=()=>JSON.stringify({state:save(s),day,help,wanted,active,passed})
  const goal=()=>{
    const row=bank.byKey.get(wanted?.target)
    return row?.full.find(t=>t.context===wanted.context&&t.object===wanted.object)
  }
  function pick(){
    const q=wanted&&goal()
    if(q&&!s.focus&&(!s.follow||s.follow.kind==='fade')){
      // Return from temporary focus or an introduction to the chosen intention.
      // A short hidden-dependency practice is available even on the first day.
      if(s.follow?.kind==='fade'&&q.skills.includes(s.follow.key))return mission(bank,s,q,day)
      return mission(bank,{...s,resume:false,follow:undefined},q,day)
    }
    return route(board,s,day)
  }
  function show(){
    const q=active??=pick()
    if(!q||q.skip)return {day,end:q?.skip??'Fin de série pour aujourd’hui.'}
    present(bank,s,q,day,help)
    return {day,why:q.why,scope:q.scope,opening:q.opening,cue:q.model??q.cue,teach:!!q.new,
      tip:help.includes('full')?q.models[0]:help.length?bank.byKey.get(q.target)?.tip:undefined,
      mode:s.options.practice??'quiet'}
  }
  function reset(){active=undefined;help=[]}
  function answer(text,id){
    const q=active
    if(!q||q.skip||!id||(!q.new&&!text.trim()))return
    const [actual,o]=read(index,q,text,help)
    const e=submit(s,actual,o,id,day)
    if(!e)return
    if(!s.focus&&q.scope==='guided'&&(q.lane==='mission'||q.lane==='transfer'||q.lane==='revisit'))wanted=undefined
    const problem=e.penalty[0]??e.diagnostic?.[0]
    const tip=bank.byKey.get(problem)?.tip
    if(tip)disclose(bank,s,day,[problem],tip)
    reset()
    const feedback=q.new?'Essaie plus tard sans modèle.':tip??(o.redirect?'Autre sujet. Reviens au sujet proposé.':
      e.message==='met'?'Message compris.':'Je ne peux pas vérifier toute la réponse.')
    return {feedback,event:e}
  }
  function act(action,value){
    if(action==='hint'||action==='model'){
      if(active&&!active.skip)help=action==='model'?['full']:help.includes('full')?help:[active.target]
    }else if(action==='decline'){
      s.options.help='off';help=[]
    }else if(action==='quiet')s.options.practice=s.options.practice==='spoken'?'quiet':'spoken'
    else{
      if(action==='advance'){
        if(!Number.isSafeInteger(value)||value<1||!Number.isSafeInteger(day+value))throw RangeError('Date invalide')
        day+=value
      }else if(action==='undo'&&s.log.length)s=revise(s,s.log.at(-1).id)
      else if(action==='focus'){
        if(!value?.length||!value.every(k=>bank.byKey.has(k)))throw Error('Sélection indisponible')
        focus(s,value,'révision')
      }else if(action==='back'||action==='pass'){
        if(s.focus)back(s)
        else{wanted=undefined;skipDetour()}
      }
      else if(action==='goal'){
        if(!bank.byKey.get(value)?.full.length)throw Error('Situation indisponible')
        back(s)
        const {context,object}=bank.byKey.get(value).full[0]
        if(s.follow&&(s.follow.context!==context||s.follow.object!==object))skipDetour()
        wanted={target:value,context,object}
      }
      reset()
    }
    return show()
  }
  return {show,act,answer,snapshot}
}
