import assert from 'node:assert/strict'
import {exercise,compose,act,link,wrap,check,select} from './engine.mjs'
import {pack} from './pack.mjs'
import {groups,initial,scene,candidates,controls} from './studio.mjs'
import {round,recipes} from './blocks.mjs'
const base=scene(initial).task
const ev=(t,s,help=[])=>check(t,s,help)
const test=(s,t=base)=>ev(t,s)
const valid=(t,s)=>{
  const o=ev(t,s)
  assert.equal(o.message,'met',s)
  assert.equal(o.grammar,'ok',s)
}
valid(base,base.es)
valid(base,base.es.replace('voy a ponerme','yo me voy a poner'))
assert.equal(test(base.es.replace('voy a ponerme','me pondré')).evidence.plan,'bypassed')
const n=test(base.es.replace('gustan','gusta'))
assert.equal(n.evidence.number,'miss')
assert.equal(n.evidence.color,'independent')
assert.equal(n.evidence.past,'independent')
assert.equal(test(base.es.replace('rojas','rojos')).evidence.color,'miss')
assert.equal(test(base.es.replace('voy','no voy')).message,'changed')
assert.equal(test(base.es.replace('voy a ponerme','vas a ponerte')).message,'changed')
assert.equal(test(base.es.replace('voy','tú voy')).message,'unknown')
assert.equal(test(base.es.replace('ponerme','poner')).message,'unknown')
assert.equal(test(base.es.replace('botas','sandalias')).message,'unknown')
assert.equal(test(base.es+' No.').message,'unknown')
assert.equal(test(base.es.replace('voy a','me voy a')).grammar,'error')
assert.equal(test(base.es.replace('botas','zapatos')).message,'unknown')
assert.ok(Object.values(check(base,base.es,['full']).evidence).every(v=>v==='shown'))
const socks=scene({...initial,x:3}).task
const colombia=socks.es.replace('las medias rojas','los calcetines rojos').replace('las negras','los negros')
valid(socks,colombia)
assert.equal(test(colombia,socks).evidence.lexeme,'bypassed')
assert.equal(ev(socks,colombia,['full']).evidence.lexeme,'shown')
assert.equal(test(colombia.replace('rojos','rojas'),socks).evidence.color,'miss')
const pants=scene({...initial,x:5}).task
assert.match(pants.fr,/le pantalon rouge que j’ai acheté hier parce qu’il me plaît/)
assert.match(pants.es,/los pantalones rojos que compré ayer porque me gustan/)
const follow=scene({...initial,recipe:'continuity',x:5}).task
assert.match(follow.es,/guardarlos/)
assert.match(follow.fr,/le ranger/)
valid(follow,follow.es.replace('vas a guardarlos','los vas a guardar'))
assert.equal(test(follow.es.replace('guardarlos','guardarlas'),follow).evidence.reference,'miss')
const at=(index,role)=>({...pack[index],role})
const env={x:at(10,'ride'),y:at(16,'visit'),z:at(23,'talk'),w:at(21,'consult')}
const journey=recipes.handoff({trigger:'travel',person:'je',partner:'tu',mode:'plan',past:'mention'})
const t=exercise(journey,env,'purpose')
assert.equal(t.es,'Si salimos de viaje, voy a tomar el bus que mencionaste ayer para visitar el museo y después puedes hablar con la guía.')
valid(t,t.es.replace('el bus','el autobús').replace('puedes','tú puedes'))
assert.equal(test(t.es.replace('puedes','yo puedes'),t).message,'unknown')
assert.equal(exercise(journey,{...env,z:at(22,'talk')}).skip,'unsupported action talk')
assert.ok(compose(journey,env,'absent').skip)
assert.ok(compose(link('purpose',act('x'),act('y','tu','purpose')),env).skip)
const switched=select([pack[1]],['wear','carry'],'rain')[0]
assert.equal(switched.role,'carry')
assert.equal(select([pack[1]],['wear'],'rain').length,0)
// New construction using four subjects with no changes to the dictionaries.
const conditional={op:'given',test:act('w','nous','can'),body:journey.body}
const compound=exercise(conditional,env)
valid(compound,compound.es)
assert.match(compound.es,/Si podemos consultar el mapa, voy a tomar/)
const sample=[],unique=new Set()
let checks=0,aliases=0
for(const recipe of Object.keys(groups)){
  for(const level of [1,2,3]){
    const pool=k=>candidates({recipe},k)
    for(const x of pool('x'))for(const person of Object.keys(controls.person))for(const mode of Object.keys(controls.mode)){
      const i=checks+7
      const c=scene({...initial,recipe,level,person,mode,x:x.index,y:pool('y')[i%pool('y').length]?.index,
        z:pool('z')[i%pool('z').length]?.index,color:Object.keys(controls.color)[i%6]})
      const a=c.task
      assert.ok(a&&!a.skip,JSON.stringify([recipe,x.es,a?.skip]))
      valid(a,a.es)
      assert.ok(a.spans.every(s=>s.start>=0&&s.end<=a[s.lang].length))
      for(const variant of a.variants){
        valid(a,variant.map(v=>v.es).join(' '))
        aliases++
      }
      assert.notEqual(test(a.es+' todavía',a).grammar,'ok')
      assert.equal(test(a.es,{...a,draft:true}).message,'unknown')
      unique.add(a.es)
      if(recipe==='handoff'&&level===3)sample.push(c)
      checks++
    }
  }
}
const history=new Set()
assert.equal(round(sample,history,10).length,10)
assert.equal(round(sample,history,10).length,10)
round(sample,history,sample.length)
assert.equal(round(sample,history,10).length,0)
console.log({checks,unique:unique.size,aliases,afterExhaustion:0})
console.log(compound.es,compound.fr)
