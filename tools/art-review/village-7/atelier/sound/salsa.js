// Original instrumental cue for the Village study. Four subdivisions per
// displayed count, eight per fast bar. No network, recording or baked tempo.
const roots={lead:[70,74,77],low:[60],piano:[53,61,69,77],bass:[31,36,40],trumpet:[67,70,74,77],trombone:[53,58,62]}
function salsa(bus,when,unit,cutMs,measures,finale){
  const layers=+by('layers').value
  if(!layers)return
  const wide=by('mix').value==='salsa'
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
  const replies=new Map([[0,[75,60]],[2,[72,55]],[3,[69,63]],[6,[67,60]],
    [10,[69,60]],[11,[72,65]],[13,[68,60]],
    [17,[67,59]],[19,[71,62]],[20,[74,65]],[22,[77,59]],
    [25,[75,60]],[26,[72,55]],[28,[69,63]],[31,[67,60]]])
  // Original sustained call and low reply. Each entry sets the top,
  // lower and inner parts plus a path length in subdivisions. Null rests.
  const calls=new Map([
    [0,[72,55,63,3.35]],[3,[75,null,null,1.2]],[5,[74,59,null,1]],
    [6,[72,60,63,1.5]],[9,[null,56,null,2.6]],[12,[null,60,null,1.25]],
    [14,[68,65,null,1.75]],[17,[71,53,62,2.55]],[20,[74,59,null,1.1]],
    [21,[77,62,null,1.2]],[23,[74,53,null,1.5]],[25,[75,55,60,2.8]]])
  const chorus=new Map([
    [0,[75,60,67,3.18]],[3,[72,55,63,1.14]],[5,[79,63,72,2.5]],
    [8,[77,56,65,3.6]],[12,[74,60,null,1.16]],[13,[72,56,null,1.22]],
    [15,[68,53,null,1.22]],[17,[71,55,62,2.64]],[20,[74,53,59,1]],
    [22,[77,59,67,1.8]],[24,[75,60,67,2.85]],[27,[72,55,63,1.26]],
    [30,[72,60,63,1.93]]])
  function section(notes,at){
    if(!notes||layers!==4||!by('horns').checked)return
    const [top,low,mid,d]=notes, held=d>2
    const length=Math.min(.63,d*dt)
    if(low)key(held?'low':'trombone',low,at,held?.151:.209,length)
    if(top)key(held?'lead':'trumpet',top,at+.008,held?.157:.194,length)
    if(mid)key('trumpet',mid,at+.014,.096,Math.min(.25,length))
  }
  for(let tick=0;tick<steps&&tick*unit/4<cutMs;tick++){
    const at=when+tick*dt, i=tick%8, c=tick%16, t=tick%32
    const bright=measures<=2||tick>=steps-32
    // Last complete pair of bars lifts into the turn. Keep the
    // opening brass clear, with room to hear both sides of the call.
    const lift=bright&&(measures>2||tick>=16)
    const breath=wide&&layers===4&&!bright&&t>=28
    const last=finale&&tick===steps-2
    if(finale&&tick===steps-1)break
    const [root,fifth,chord]=harmony[t>>3]
    const drum=(name,v,rate=1)=>play(bus,at,name,v,.3,rate)
    if(breath){
      if(i===6)key('bass',36,at,.51,2.8*dt)
      if(i===7)drum('conga',.23,1.05)
      continue
    }
    if(layers>=3)drum('maracas',i%2?.087:.062,[1,.97,1.03,.94][i%4])
    if([0,3,6,10,12].includes(c))drum('wood',c%2?2.6:3.1,c===6?.95:1)
    if(layers>=1&&(i===0||i===2))drum('muted',i?.21:.095,i?1.11:.91)
    if(layers>=1&&(i===6||i===7))drum('conga',bright?.285:.18,i===7?1.03:.94)
    if(layers>=4&&(i===1||i===4))drum('bongo',i===1?.117:.141,i===1?1.21:.91)
    if(layers>=4&&bright&&[0,4,5].includes(i))drum(i%4?'bell2':'bell4',i%4?.023:.054)
    if(layers>=2&&(!tick||i===3||i===6)){
      const note=last?36:!tick?root:i===3?fifth:harmony[(1+(t>>3))%4][0]
      key('bass',note,at,.58,(i===6?4.6:2.65)*dt)
    }
    if(wide&&layers===4&&lift&&[2,7].includes(i))drum('bell2',.042,1.06)
    if([0,3,5,7,10,11,13,15].includes(c)||last){
      const voicing=last?[55,63,69,72]:chord
      const fingers=last?[0,1,2,3]:[0,5,10,13].includes(c)?[0,3]:[1,2]
      for(const j of fingers)key('piano',voicing[j],at+.0017*j,bright?.112:.135,(last?2:1.73)*dt)
    }
    if(wide){
      section(last?[72,60,63,1.94]:(lift?chorus:calls).get(t),at)
      continue
    }
    const answer=last?[72,63]:replies.get(t)
    if(answer&&layers===4&&by('horns').checked&&(bright||t<14||t===25||t===26)){
      const length=(last?2:t===0||t===6?1.91:t===22||t===13?1.65:1.16)*dt
      key('trombone',answer[1],at,.24,length)
      key('trumpet',answer[0],at+.006,.214,length)
    }
  }
}
function applause(bus,at){
  if(by('calls').checked){
    play(bus,at+.18,'bravo',2.35)
    play(bus,at+1.40,'ole',1.93)
  }
  return play(bus,at,'crowd',by('calls').checked?.63:.77)
}
