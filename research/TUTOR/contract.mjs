export const norm=s=>s.normalize('NFC').toLowerCase().replace(/[¡!¿?.,…"]/gu,' ').trim().replace(/\s+/g,' ')
export function task(target,context,cue,model,extra={}){
  return {target,context,cue,models:[model],skills:[target],format:'recall',supplied:[],...extra}
}
export function observe(t,answer,help=[]){
  const same=x=>norm(x)===norm(answer)&&(!/[¿?]/.test(answer)||/[¿?]/.test(x))
  const evidence={}
  let message='unknown'
  const matched=t.models.findIndex(same)
  let member=matched
  if(matched!==-1){
    message='met'
    for(const k of t.skills)evidence[k]='independent'
  }else{
    const alt=t.variants?.find(v=>same(v.text))
    if(alt){
      member=t.models.length+t.variants.indexOf(alt)
      message=alt.message
      Object.assign(evidence,alt.evidence)
    }
  }
  return {evidence,message,help,basis:'finite',member}
}
