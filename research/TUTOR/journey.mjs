// A separate text-level integration replay. Deterministic synthetic answers,
// not the memory model. Exercise the actual finite observer and Continue,
// including a safe save, a missed turn, a change of intent and an opt-out.
import assert from 'node:assert/strict'
import {course,observe} from './tasks.mjs'
import {present} from './present.mjs'
import {catalog} from './catalog.mjs'
import {indexAnswers,interpret} from './conversation.mjs'
import {start,submit,focus,save,restore,next} from './tutor.mjs'

const bank=course(catalog(63)),index=indexAnswers(bank)
const trace=(q,e)=>({day:e.day,lane:e.lane,opening:q.opening,cue:q.cue,context:q.context,
  shown:e.shown,credit:e.credit,penalty:e.penalty,message:e.message})
function run(offset,pathTies=false,stagger=false){
  let s=start({practice:'quiet',pathTies}),id=0
  const months=[],events=[],decisions=[],families=new Set()
  // Synthetic placement by observed responses, no fabricated medals.
  for(const [i,k] of bank.path.slice(0,offset).entries()){
    const q=bank.byKey.get(k).basic
    const e=submit(s,q,observe(q,q.models[0]),'pre'+id++,0)
    if(stagger)s.memory[k].due=e.delay=1+i%120
  }
  const byStage={},totals={attempts:0,exposed:0,open:0,delayed:0,novel:0,columns:0,repairs:0,returns:0,unknown:0}
  for(let day=1;day<=180;day++){
    if(day>82&&day<=93)continue
    if(day===42)focus(s,['abrir|pret|0','abrir|pret|1'],'focused-past')
    if(day===60)s.options.help='off'
    for(let j=0;j<12;j++){
      const q=next(bank,s,day)
      if(!q)break
      if(s.focus)assert.equal(q.tense,'pret')
      const was=s.memory[q.target]
      const prior=was?.transfers??0
      const help=id%53===0?['full']:[]
      present(bank,s,q,day,help)
      const wrong=q.variants?.find(v=>Object.values(v.evidence).includes('miss'))
      const alternative=q.variants?.find(v=>Object.values(v.evidence).includes('bypassed'))
      const answer=id%71===0?'Quizá mañana, no sé.':id%7===0&&wrong?wrong.text:
        id%11===0&&alternative?alternative.text:q.models.at(-1)
      const [actual,o]=interpret(index,q,answer,help)
      const e=submit(s,actual,o,'text'+id++,day)
      assert.ok(e)
      if(help.length||q.new)assert.equal(e.credit.length,0)
      totals.attempts++
      if(q.new)totals.novel++
      if(e.shown.length)totals.exposed++
      if(q.open)totals.open++
      if(!e.credit.length&&!e.penalty.length&&!e.shown.length)totals.unknown++
      if(q.context==='chronique')totals.columns++
      if(q.lane==='contrast')totals.repairs++
      if(q.lane==='return')totals.returns++
      if((s.memory[q.target].transfers??0)>prior)totals.delayed++
      const row=bank.byKey.get(q.target)
      if(row.card){
        const m=byStage[row.card.stage]??={new:0,reply:0,credit:0}
        if(q.new)m.new++
        if(q.format==='reply')m.reply++
        if(e.credit.includes(q.target))m.credit++
      }
      const label=q.lane==='focus'?'focus':q.context==='chronique'?'joined':
        q.open&&q.fact?'open':q.lane==='return'?'return':q.lane==='contrast'?'contrast':
        row.type==='conjugaison'?'verb':q.new&&row.card?'word':null
      if(label&&!families.has(label)){events.push(trace(q,e));families.add(label)}
    }
    if(day%30===0){
      const before=next(bank,s,day+1)
      s=restore(save(s))
      assert.deepEqual(next(bank,s,day+1),before)
      months.push({day,...totals})
      // Same goal at each checkpoint. Branches share identical state, time,
      // eligible course and prompt. Only evidence and support vary.
      const goal=bank.replies[0]
      for(const [label,answer,help] of [
        ['exact',goal.models[0],[]],['revealed',goal.models[0],['full']],
        ['miss',goal.models[0].replace('gustan','gusta'),[]],
        ['alternative',goal.variants.find(x=>x.message==='met'&&x.evidence.number==='bypassed').text,[]]
      ]){
        const copy=restore(save(s))
        const e=submit(copy,goal,observe(goal,answer,help),'branch',day)
        const follow=next(bank,copy,day)
        decisions.push({day,label,credit:e.credit,penalty:e.penalty,follow:follow?.cue})
      }
    }
  }
  assert.ok(totals.novel&&totals.delayed&&totals.open&&totals.columns)
  return {offset,pathTies,stagger,totals,months,byStage,events,decisions}
}
const offset=bank.path.length-120
console.log(JSON.stringify([run(0),run(offset,true),run(offset),run(offset,true,true),run(offset,false,true)],null,1))
