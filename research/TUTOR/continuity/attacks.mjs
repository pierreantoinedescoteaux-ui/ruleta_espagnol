import {readFileSync} from 'node:fs'
import {index} from './bank.mjs'
import {start,offer,observe,reveal,abandon,submit,next,save,restore,revise,intent} from './tutor.mjs'
import assert from 'node:assert/strict'
const data=JSON.parse(readFileSync(new URL('./blind.json',import.meta.url)))
const b=index()
for(const t of data)b.add(t)
// Withhold quoted completions when no supply map is available. Then
// re-run the exact same content with reviewed decision boundaries.
const quoted=data.filter(t=>t.cue.includes('«'))
for(const t of quoted){
  const state=start(),p=offer(state,b,t,1)
  assert.equal(submit(state,b,p.id,observe(t,t.model)).credit.length,0)
  t.supplied=t.id==='tuning'?['accidental_se']:[]
}
const lookup=id=>b.tasks.get(id)
const trial=(s,id,day,text,keys)=>{
  const t=lookup(id),p=offer(s,b,t,day)
  if(keys)reveal(s,b,keys)
  return submit(s,b,p.id,observe(t,text??t.model))
}
let r={exact:0,altUnknown:0,errorUnknown:0,pairs:[]}
const variations=[
 ['haya terminado','haya acabado','haya','habrá'],
 ['todas las tortugas hayan salido del nido','hayan salido del nido todas las tortugas','hayan','haya'],
 ['Antes de las obras había tres esclusas en este tramo del canal','En este tramo del canal había tres esclusas antes de las obras','había','habían'],
 ['El domingo habrá dos funciones más','Habrá dos funciones más el domingo','habrá','habrán'],
 ['mientras afinaba el violonchelo','cuando estaba afinando el violonchelo','rompieron','rompió'],
 ['Se me cayó el cuenco de las manos mientras lo pintaba','Mientras lo pintaba, se me cayó el cuenco de las manos','mientras lo','mientras la'],
 ['justo antes de la curva','inmediatamente antes de la curva','se lo','se la'],
 ['Se las enseñé ayer','Ayer se las enseñé','Se las','Se los'],
 ['hubiéramos','hubiésemos','hubiéramos','habríamos'],
 ['hubiera','hubiese','habría','habré'],
 ['todavía','aún','faltan','falta'],
 ['todavía','aún','les','le']
]
for(const [i,t] of data.entries()){
 const [a,z,c,d]=variations[i]
 const exact=trial(start(),t.id,1)
 assert.deepEqual(exact.credit,t.skills.filter(k=>!t.supplied?.includes(k)))
 r.exact++
 const v=t.model.replace(a,z), bad=t.model.replace(c,d)
 for(const [text,type] of [[v,'altUnknown'],[bad,'errorUnknown']]){
   assert.notEqual(text,t.model)
   const res=trial(start(),t.id,1,text)
   if(!res.credit.length&&!res.penalty.length && res.message==='unknown')r[type]++
 }
 if(i%2===1){
   const s=start()
   trial(s,data[i-1].id,1)
   const day8=trial(restore(save(s)),t.id,8)
   const expected=t.skills.filter(k=>data[i-1].skills.includes(k)&&!data[i-1].supplied?.includes(k))
   assert.deepEqual(day8.travel,expected)
   r.pairs.push([t.id,...day8.travel])
 }
}
{
 const s=start()
 const x=trial(s,'stencils',1,'Se los enseñé ayer.')
 const p=next(s,b,1)
 r.cliticWrong={...x,next:[p.mode,p.task,p.target]}
}
{
 const s=start()
 const x=trial(s,'relay',1,undefined,['full'])
 let t=restore(save(s))
 const y=trial(t,'relay',1)
 const z=trial(t,'stencils',8)
 r.copyAfterSubmission={immediate:x.credit,reopen:y.credit,day8transfer:z.travel}
}
{
 const s=start(),p=offer(s,b,lookup('relay'),1)
 const displayed=reveal(s,b,['dative_before_accusative'])
 const x=submit(s,b,p.id,observe(lookup('relay'),displayed))
 r.partial={displayed,marked:p.help,copyCredit:x.credit}
}
{
 let s=start()
 trial(s,'relay',1)
 offer(s,b,lookup('stencils'),7)
 reveal(s,b)
 abandon(s)
 s=restore(save(s))
 const x=trial(s,'stencils',8)
 const before=s.facts.direct_object_clitic.transfers
 revise(s,b,1,observe(lookup('relay'),lookup('relay').model))
 r.replay={before,after:s.facts.direct_object_clitic.transfers,shown:s.shown.direct_object_clitic,travel:x.travel}
}
{
 const s=start()
 trial(s,'relay',1)
 offer(s,b,lookup('stencils'),8)
 reveal(s,b)
 abandon(s)
 const x=trial(restore(save(s)),'stencils',8)
 r.abandonCopy={credit:x.credit,travel:x.travel}
}
{
 const s=start()
 const a=trial(s,'eclipse',1,'Si hubiésemos llegado antes, lo habríamos visto.')
 const p=next(s,b,1)
 r.paraphrase={...a,next:[p.mode,p.task,p.target]}
}
{
 const s=start()
 trial(s,'stencils',1)
 const t=lookup('relay'),p=offer(s,b,t,8)
 const x=submit(s,b,p.id,{...observe(t,t.model),help:['direct_object_clitic']})
 r.externalHelp={...x}
}
assert.deepEqual(r.copyAfterSubmission,{immediate:[],reopen:[],day8transfer:[]})
assert.deepEqual(r.partial.copyCredit,[])
assert.deepEqual(r.abandonCopy.credit,[])
assert.equal(r.replay.before,r.replay.after)
assert.deepEqual(r.externalHelp.travel,[])
console.log(JSON.stringify(r))
{
 const s=start()
 const x=trial(s,'tuning',1)
 const y=trial(s,'wheel',8)
 console.log("supplied by cue",lookup('tuning').cue,x.credit,y.travel)
}
{
 const s=start()
 const t=lookup('relay'),t2={...t,id:'sameRelay',model:'Sí, se lo di inmediatamente antes de la curva.'}
 b.add(t2)
 trial(s,'relay',1)
 const x=trial(s,'sameRelay',8)
 assert.deepEqual(x.travel,[])
}
