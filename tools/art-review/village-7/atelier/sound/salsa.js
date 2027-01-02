// Original instrumental cue for the Village study. Four subdivisions per
// displayed count, eight per fast bar. No network, recording or baked tempo.
const roots={piano:[53,61,69,77],bass:[31,36,40],trumpet:[67,70,74,77],trombone:[53,58,62]}
function salsa(bus,when,unit,cutMs,measures,finale){
  const dt=unit/4000, steps=measures*16
  const harmony=[
    [36,43,[55,63,69,72]], [41,36,[56,60,65,74]],
    [31,38,[53,62,65,71]], [36,43,[55,63,67,72]]]
  function key(part,n,at,level,span){
    const base=roots[part].reduce((a,b)=>Math.abs(n-a)<Math.abs(n-b)?a:b)
    const src=play(bus,at,part+base,1,.4,2**((n-base)/12))
    if(!src)return
    const gain=ctx.createGain()
    src.disconnect()
    src.connect(gain).connect(bus)
    gain.gain.setValueAtTime(level,at)
    gain.gain.setValueAtTime(level,at+span*.71)
    gain.gain.exponentialRampToValueAtTime(.0001,at+span)
    src.stop(at+span+.005)
  }
  // Two short brass answers over the piano. The last stab is reserved
  // for a full win. Leave a breath before the audience.
  const replies=new Map([[10,[69,60]],[11,[72,65]],[13,[68,60]],
    [17,[67,59]],[19,[71,62]],[20,[74,65]],[22,[77,59]],
    [25,[75,60]],[26,[72,55]],[28,[69,63]],[31,[67,60]]])
  for(let tick=0;tick<steps&&tick*unit/4<cutMs;tick++){
    const at=when+tick*dt, i=tick%8, c=tick%16, t=tick%32
    const bright=measures<=2||tick>=steps-32
    const last=finale&&tick===steps-2
    if(finale&&tick===steps-1)break
    const [root,fifth,chord]=harmony[t>>3]
    const drum=(name,v,rate=1)=>play(bus,at,name,v,.3,rate)
    drum('maracas',i%2?.087:.062,[1,.97,1.03,.94][i%4])
    if([0,3,6,10,12].includes(c))drum('clave',.135)
    if(i===0||i===2)drum('muted',i?.21:.095,i?1.11:.91)
    if(i===6||i===7)drum('conga',bright?.285:.18,i===7?1.03:.94)
    if(i===1||i===4)drum('bongo',i===1?.117:.141,i===1?1.21:.91)
    if(bright&&[0,2,4,5,7].includes(i))drum(i%4?'bell2':'bell4',i%4?.044:.095)
    if(!tick||i===3||i===6){
      const note=last?36:!tick?root:i===3?fifth:harmony[(1+(t>>3))%4][0]
      key('bass',note,at,.58,(i===6?4.6:2.65)*dt)
    }
    if([0,3,5,7,10,11,13,15].includes(c)||last){
      const voicing=last?[55,63,69,72]:chord
      const fingers=last?[0,1,2,3]:[0,5,10,13].includes(c)?[0,3]:[1,2]
      for(const j of fingers)key('piano',voicing[j],at+.0017*j,bright?.112:.135,(last?2:1.73)*dt)
    }
    const answer=last?[72,63]:replies.get(t)
    if(answer&&by('horns').checked&&(bright||t===25||t===26)){
      const length=(last?2:t===22||t===13?1.65:1.16)*dt
      key('trombone',answer[1],at,.208,length)
      key('trumpet',answer[0],at+.006,.186,length)
    }
  }
}
function applause(bus,at){
  return play(bus,at,'crowd',.77)
}
