import assert from 'node:assert/strict'
import {start,submit,focus,back,next,restore,revise,save,request} from './tutor.mjs'
import {observe,task,form} from './tasks.mjs'

export function scenarios(bank){
  const traces={},observations={}
  let s
  const begin=()=>s=start()
  const play=(t,day=1,o=observe(t,t.models[0]))=>submit(s,t,o,'try'+s.log.length,day)
  const record=(name,fields)=>{observations[name]=fields;traces[name]=s.log}
  const rain=bank.replies[0]
  begin()
  const copy=play(rain,1,observe(rain,rain.models[0],['full']))
  record('hint',{independent_credit:!!copy.credit.length})
  begin()
  const future=task('plan','sortie','Je vais sortir.','Voy a salir.',{skills:['plan','salir|fut|0']})
  const bypass=play(future,1,{message:'met',evidence:{plan:'bypassed','salir|fut|0':'independent'}})
  record('bypass',{ir_a_credit:bypass.credit.includes('plan'),penalizes_meaning:bypass.penalty.length>0})
  const abro=form('abrir','pres',0).basic
  begin()
  play(abro)
  const related=request(bank,s,'abrir|pres|1','new',2,{links:new Map([['abrir|pres|1',abro.target]])})
  assert.equal(related.bridge,abro.target)
  record('transfer',{abres_already_mastered:!!s.memory[related.target]?.hits})
  begin()
  const neutral=play(rain,1,observe(rain,'Una idea distinta.'))
  record('ambiguous',{auto_penalty:!!neutral.penalty.length,auto_credit:!!neutral.credit.length})
  begin()
  play(next(bank,s,1))
  const mark=next(bank,s,1)
  focus(s,['abrir|pret|0','abrir|pret|1'])
  const a=next(bank,s,1)
  play(a,1,{message:'unknown',evidence:{[a.target]:'miss'}})
  const b=next(bank,s,1)
  back(s)
  record('focus',{focus_respected:[a,b].every(t=>t.tense==='pret'),bookmark_restored:next(bank,s,1)?.target===mark.target})
  begin()
  const e=play(abro)
  s=restore(save(s))
  submit(s,abro,observe(abro,'abro'),e.id,1)
  const count=s.memory[abro.target].hits
  const after=revise(s,e.id)
  record('replay',{applications_before_undo:count,credit_after_undo:!!after.memory[abro.target]?.hits})
  const res=['spoken','quiet'].map(practice=>{s=start({practice});return play(rain).credit})
  record('quiet',{same_earned_credit:JSON.stringify(res[0])===JSON.stringify(res[1])})
  begin()
  for(let i=1;i<4;i++)play(abro,i,{message:'unknown',evidence:{[abro.target]:'miss'}})
  s.options.help='off'
  const declined=request(bank,s,abro.target,'repair',4)
  record('hints',{can_continue_unaided:!declined.offer&&play(declined,4).credit.length===1,forced_choice:!!declined.choices})
  const run=(to,helpDays=0)=>{
    begin()
    for(let d=1;d<=to;d++)for(let j=0;j<8;j++){
      const q=next(bank,s,d)
      if(!q)break
      play(q,d,observe(q,q.models[0],d<=helpDays?['full']:[]))
    }
  }
  run(28)
  record('loop',{reaches_new_targets_after_first_week:s.log.some(e=>e.day>7&&e.new),
    old_reviews_served:s.log.some(e=>e.day>7&&e.lane==='due'&&s.log.some(x=>x.day<=7&&x.target===e.target))})
  begin()
  for(let i=1;i<=6;i++)play(rain,i*8)
  record('contexts',{new_context_demonstrated:!!s.memory.number.transfers})
  run(40,12)
  record('reset',{new_learning_resumes:s.log.some(e=>e.day>12&&e.new),
    assisted_answers_mastered_by_default:s.log.some(e=>e.day<=12&&e.credit.length>0)})
  begin()
  const noun=[...bank.byKey.values()].find(r=>r.full.some(t=>t.fact))
  const q=noun.full.find(t=>t.fact)
  const miss=play(q,1,observe(q,q.variants[0].text))
  const follow=next(bank,s,1)
  record('skill',{penalizes_noun:miss.penalty.includes(noun.key),agreement_followup:follow.target==='number'&&follow.format==='gap'})
  return {traces,observations}
}
