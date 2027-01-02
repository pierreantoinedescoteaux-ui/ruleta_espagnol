// Three independent, original listening drafts. A row spans two dancer counts.
// Only the local review instruments are used. No UI, applause or ending policy.
function choice(name,bus,when,unit,measures=4){
  const sunny=name==='plaza', soft=name==='patio', dark=name==='teatro'
  if(!sunny&&!soft&&!dark)throw new RangeError('Unknown listening draft')
  const dt=unit/4000, end=16*measures
  // Bass root, approach note, four piano voices from bottom to top.
  const rows=sunny?[
    [41,36,57,60,62,65], [36,31,58,62,64,67],
    [38,33,57,60,65,69], [34,41,58,62,65,67],
    [31,38,58,62,65,69], [36,31,58,62,64,67],
    [41,36,57,60,62,67], [41,36,57,60,62,65]
  ]:soft?[
    [39,34,55,62,65,70], [31,38,58,62,65,69],
    [32,39,55,60,63,70], [34,41,56,60,62,65],
    [36,31,58,63,67,74], [41,36,56,60,63,67],
    [34,41,56,60,62,65], [39,34,55,62,65,70]
  ]:[
    [38,33,53,57,62,64], [33,40,55,58,61,64],
    [38,33,53,57,60,62], [36,31,52,55,58,62],
    [34,41,53,57,62,65], [31,38,53,58,62,69],
    [33,40,55,58,61,64], [38,33,53,57,59,62]
  ]

  // Attacks stay attached to the beat. Let the longer trombone sample
  // breathe in early and soften held notes as the next player takes over.
  function voice(part,pitch,tick,duration,level,delay=0){
    if(tick>=end)return
    const root=roots[part].reduce((a,b)=>Math.abs(a-pitch)<=Math.abs(b-pitch)?a:b)
    const rate=2**((pitch-root)/12)
    const at=when+Math.max(0,tick*dt+delay-(part==='low'?.022:0))
    const span=Math.min(duration*dt,when+dt*end-at)
    if(span<.018)return
    const channel=ctx.createGain()
    channel.connect(bus)
    const gain=channel.gain
    gain.setValueAtTime(level,at)
    gain.linearRampToValueAtTime(level*(duration>2?.84:.96),at+span*.71)
    gain.exponentialRampToValueAtTime(.0001,at+span)
    const src=play(channel,at,part+root,1,span,rate)
    if(src)src.stop(at+span+.003)
  }

  // Each brass gesture has an onset, sounding pitch, length and optional
  // lower answer. Rests separate calls, with fresh material in the return.
  const phrases=sunny?[
    [0,77,1.5,57],[2,74,1],[3,72,2.7,57],[7,76,1],
    [9,79,1.7,58],[12,76,1],[13,74,1],[14,72,1.6,55],
    [18,69,1.4],[20,72,1],[21,77,3.8,62],
    [26,74,1.4,58],[29,70,1.6],[31,69,1],
    [35,70,1],[36,74,1.6,55],[39,77,2.8,58],
    [43,76,1,55],[45,79,1.7,58],
    [48,77,1.4,57],[50,74,1],[51,72,1.9,60],
    [54,69,1],[55,72,1],[57,74,1.5,58],[60,77,3.55,57]
  ]:soft?[
    [2,70,3.85],[6,74,1.6],[9,72,3.5],[13,69,1.7],
    [16,67,3.8],[21,70,2.6],[24,72,2],[27,70,3.6,62],
    [34,75,3.45],[38,74,1.2],[40,72,4.1],
    [46,68,1.4],[49,70,1.6],[51,72,2.7,56],
    [54,74,1.7],[56,70,1.35],[58,67,1.65],[60,70,3.6,55]
  ]:[
    [0,0,3.6,57],[5,0,1.5,53],[7,0,1,55],[9,0,3.9,61],
    [14,0,1.8,57],[16,0,2.9,62],[19,0,1.15,60],[22,0,1.6,57],
    [24,67,3,52],[27,70,1.3,55],
    [32,0,2.9,53],[35,0,1.2,57],[37,0,1.9,62],
    [40,70,1.2,55],[42,69,1],[43,67,2.85,58],
    [47,0,1,57],[48,73,3.2,55],[52,76,1,58],[53,73,1.65,57],
    [56,74,1.6,62],[58,69,1.45,53],[60,74,3.8,62]
  ]
  // Piano fingering patterns rotate independently of the brass entries.
  // Each digit is a voice index into the current voicing.
  const comp=sunny?[
    ['03','','','12','','03','','12'],['','12','03','','','12','03','']
  ]:soft?[
    ['012','','3','','','12','','3'],['','03','','2','','','13','']
  ]:[
    ['01','','','','2','','03',''],['','','12','03','','1','','2']
  ]
  for(let start=0;start<end;start+=64){
    for(const [t,top,length,bottom] of phrases){
      const held=length>2, at=start+t
      if(bottom)voice(held?'low':'trombone',bottom,at,length,
        (dark?.24:soft?.105:.154)*(held?.83:1))
      if(top)voice(held?'lead':'trumpet',top,at,length,
        (sunny?.206:soft?.143:.179)*(held?.86:1)*(top>=77?.91:1),.004)
    }
    for(let t=0;t<=60&&start+t<end;t++){
      const k=start+t, row=t>>3, i=t%8, c=t%16
      const [bass,fifth,...keys]=rows[row], rise=t>=32
      const hit=(id,gain,speed=1,lag=0)=>play(bus,when+k*dt+lag,id,gain,.3,speed)
      if(t===60){
        voice('bass',bass,k,3.7,.41)
        keys.forEach((n,j)=>voice('piano',n,k,3,.103,.005*j))
        hit('conga',.195,.96)
        continue
      }
      if((dark&&t>=28&&t<32)||(sunny&&t>=46&&t<48))continue
      const energy=soft?.72:dark&&!rise?.63:1
      const wood=soft?[2,4,8,11,14]:[0,3,6,10,12]
      if(wood.includes(c))hit('wood',energy*(i===0?2.8:2.15),i===6?.89:.96)
      if(!dark||rise||i%2)hit('maracas',energy*(i%2?.084:.049),[.96,1.02,.91,1][i%4],i%2?.006:0)
      if(i===2||i===0)hit('muted',energy*(i?.18:.082),i?1.07:.92)
      if(i===6||i===7)hit('conga',energy*(i===6?.24:.17),i===6?.96:1.08,.003)
      if((sunny||rise)&&(i===1||i===4))hit('bongo',energy*(i===1?.096:.121),i===1?1.19:.91,.005)
      if(!soft&&rise&&[0,4,5].includes(i))hit(i===5?'bell2':'bell4',i===5?.026:.049)
      if(t===0||(dark&&t===32)||(sunny&&t===48))voice('bass',bass,k,2.75,.37)
      if(i===3&&!(soft&&row%2))voice('bass',fifth,k,2.55,soft?.24:.31)
      if(i===6)voice('bass',rows[row+1][0],k,4.6,.39)
      const fingers=comp[row%2][i]
      for(const [j,digit] of [...fingers].entries()){
        voice('piano',keys[+digit],k,soft?2.7:1.72,
          (soft?.144:dark&&!rise?.095:.113)*(j?.91:1),j*(soft?.014:.003))
      }
    }
  }
}
