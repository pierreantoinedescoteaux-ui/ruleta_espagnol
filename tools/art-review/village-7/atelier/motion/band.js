// One score clock. Subdivisions are quarter beats. A reversal or a string
// contact is a sync point. Do not run the whole band as one repeating strip.
function rhythmCell(part,step){
  const marks=staging.contacts[part]
  const t=((step%64)+64)%64
  const i=marks.findLastIndex(a=>a<=t)
  const span=(marks[i+1]??64)-marks[i],dt=t-marks[i]
  // Hold the return pose on longer rests rather than playing through them.
  const arc=Math.min(1.65,span/2)
  const u=dt<arc ? .5*dt/arc : dt>span-arc ? 1-.5*(span-dt)/arc : .5
  const index=part===2?16+32*u:16*(i%2+u)
  return Math.round(index)%32
}
function hornFrame(beat,frame){
  const u=beat%16
  for(const [a,b] of [[1.6,4.19],[7.62,12.2],[13.74,16]]){
    const depth=Math.min(7,Math.round(15*Math.min(u-a,b-u)))
    if(depth>0)return depth===7?33:33+depth
  }
  return frame
}
function easeIn(x){
  const p=Math.max(0,Math.min(1,x))
  return p*p*(3-2*p)
}
function drawBand(g,art,beat,end,arrivals,reduced){
  const release=bandCell(beat,end,reduced)
  const cuts=[[0,0,74],[74,74,71],[145,145,71],[384,216,112],[496,328,104]]
  for(const [i,[x,s,w]] of cuts.entries()){
    const at=arrivals[Math.max(0,i-1)]
    const age=beat-at
    if(!(age>=-staging.leadBeats))continue
    const opacity=reduced?Number(age>=0):easeIn(1+age/staging.leadBeats)
    if(!opacity)continue
    const t=reduced?0:age<0?at+Math.max(age,-.28):beat
    const f=Math.round(t*16)%32
    let n=i<3?rhythmCell(i,t*4):i===4?hornFrame(t,f):f
    if(end&&!end.compact&&!reduced){
      const left=end.hit-beat
      if(i===4&&end.win&&left<1){
        // Never anticipate the next phrase on the last rest.
        const lower=Math.round(7*easeIn(2*(1-left)))
        if(lower)n=n===33||lower===7?33:Math.max(33+lower,n)
      }
      if(i<3){
        const z=left-(end.win ? .5 : 0)
        if(z>=0&&z<.32)n=Math.round((n>16?n-32:n)*easeIn(z/.32)+32)%32
      }
    }
    g.save()
    g.clearRect(x,132,w,148)
    if(opacity<1){
      g.drawImage(art.deck,x,132,w,148,x,132,w,148)
      g.globalAlpha=opacity
    }
    if(release&&release[0]!=='hold'){
      g.drawImage(art[release[0]],432*release[1]+s,0,w,148,x,132,w,148)
    }else{
      if(release)n=i<3?release[1]:32
      const wing=i<3?art.band:art.keys
      g.drawImage(wing,(n%8)*216+s%216,Math.floor(n/8)*148,w,148,x,132,w,148)
    }
    g.restore()
  }
}
