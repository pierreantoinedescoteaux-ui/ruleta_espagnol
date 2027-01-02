// Review adapter. Pure beat-space calculations. Score and timer live outside it.
function planEnding(win,beat,soloStart,unit,remaining=Infinity,reduced=false){
  // A solo reaches the first handoff pose on count 2 of every four-count loop.
  const join=soloStart+2+4*Math.max(0,Math.ceil((beat+.1/unit-soloStart-2)/4))
  const turn=join+2, hit=turn+(win?8:5.75)
  const compact=reduced||!Number.isFinite(hit)||(hit-beat)*unit>remaining
  return compact?{win,compact,join:Infinity,turn:Infinity,hit:beat+Math.min(.35,remaining)/unit}:
    {win,compact,join,turn,hit}
}
function pairCell(age,beat,end,reduced){
  if(age<0)return null
  const solo=['solos',reduced?0:Math.round(age*8)%32]
  if(!end)return solo
  if(end.compact)return [end.win?'turn':'stumble',64]
  if(beat<end.join)return solo
  if(beat<end.turn)return ['join',Math.min(31,Math.round((beat-end.join)*16))]
  const frame=Math.min(64,Math.round((beat-end.turn)*8))
  if(end.win&&beat>end.hit&&!reduced){
    const lift=Math.round(3-3*Math.cos(Math.PI*(beat-end.hit)/2))
    if(lift)return ['turn',80+lift]
  }
  return [end.win?'turn':'stumble',frame]
}
function bandCell(beat,end,reduced){
  if(!end)return null
  const d=beat-end.hit
  if(end.compact)return [end.win?'raise':'rest',7]
  if(end.win){
    if(d<-.5)return null
    if(d<0)return ['raise',Math.round(14*(d+.5))]
    return ['hold',reduced?32:32+Math.round(3.5-3.5*Math.cos(Math.PI*d/2))]
  }
  return d<0?null:['rest',Math.min(7,Math.round(8*d))]
}
