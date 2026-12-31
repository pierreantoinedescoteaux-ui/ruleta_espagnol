// A simulated bilingual speaker. Only the authored parallel examples and
// two partner questions are available here. No compiled tasks or target IDs.
export function speaker(cards){
  const meanings=new Map()
  for(const c of cards)for(const [es,fr] of [[c.example,c.translation],...c.moreExamples??[]]){
    if(!fr||!es)continue
    if(!meanings.has(fr))meanings.set(fr,new Set())
    meanings.get(fr).add(es)
  }
  return function reply(opening,cue){
    const meaning=cue.split(' · ').at(-1)
    const choices=meanings.get(meaning)
    if(choices?.size!==1)return ''
    const [es]=choices
    const clause=es.replace(/^¿/,'').replace(/[.?]$/,'').replace(/^./u,x=>x.toLowerCase())
    if(opening==='¿Qué deberían saber tus amigos?')return 'Voy a contarles que '+clause+'.'
    if(opening==='¿Qué información te falta?')return 'Voy a preguntar '+clause+'.'
    return ''
  }
}
