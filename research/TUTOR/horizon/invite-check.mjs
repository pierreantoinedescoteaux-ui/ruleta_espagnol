import {material} from "./dependencies.mjs"
import {catalog} from '../catalog.mjs'
import {course,observe} from '../tasks.mjs'
import {indexAnswers,interpret} from '../conversation.mjs'
import {request,submit,start,next} from '../tutor.mjs'
import {present} from '../present.mjs'
import {invite} from './invitation.mjs'
import {speaker} from './speaker.mjs'
import assert from 'node:assert/strict'

const cards=catalog(process.argv[2]),bank=material(course(cards)),index=indexAnswers(bank)
for(const preference of ['first','last']){
  const speak=speaker(cards,preference)
  for(const mode of ['free','adaptive']){
    const stats={}
    for(const card of cards){
      const k=card.key
      const r=stats[card.stage]??={cards:0,eligible:0,offered:0,uttered:0,elicited:0,changed:0,other:0,unknown:0,absent:0,unsupported:0}
      r.cards++
      if(!bank.byKey.get(k)?.full.some(t=>t.fact?.noun))continue
      r.eligible++
      const s=start()
      const model=(t,day)=>{
        present(bank,s,t,day)
        return submit(s,t,observe(t,t.models[0]),'a'+s.log.length,day)
      }
      for(const x of [k,'number','plan','gustar-past'])model(bank.byKey.get(x).basic,1)
      const initial=request(bank,s,k,'due',3)
      if(initial.format!=='reply'||!model(initial,3).credit.includes(k))continue
      const q=invite(bank,s,request(bank,s,k,'transfer',12),{mode})
      if(!q?.open||!q.fact?.noun)continue
      r.offered++
      present(bank,s,q,12)
      const answer=speak({opening:q.opening,cue:q.cue})
      if(!answer){r.absent++;continue}
      if(answer.endsWith(' '+card.es+'.'))r.uttered++
      const [actual,o]=interpret(index,q,answer)
      const e=submit(s,actual,o,'voice',12)
      if(e.credit.includes(k)){
        r.elicited++
        if(s.memory[k].transfers)r.changed++
        if(!answer.includes(card.es))r.unsupported++
      }else if(e.credit.length){
        r.other++
        if(!r.redirect)r.redirect=[card.fr,q.cue,answer,next(bank,s,13)?.cue]
      }else r.unknown++
      assert.equal(r.unsupported,0)
      assert.equal(e.penalty.length,0)
    }
    console.log(JSON.stringify({mode,preference,stats}))
  }
}
