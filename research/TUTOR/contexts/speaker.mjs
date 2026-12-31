// Simulated bilingual speaker. The learner sees authored examples, a
// dictionary and partner questions. No compiled task or target ID.
export function speaker(cards){
  const meanings=new Map(),lexicon=new Map(),derived=new Map(),actions=new Map()
  for(const c of cards){
    lexicon.set(c.fr,c.es)
    const m=c.fr.match(/^À partir de « (.+?) », comment dire « (.+?) »/)
    if(m)derived.set(m[1],m[2])
  }
  for(const c of cards)for(const [es,fr] of [[c.example,c.translation],...c.moreExamples??[]]){
    if(!fr||!es)continue
    if(!meanings.has(fr))meanings.set(fr,new Set())
    meanings.get(fr).add(es)
    const predicate=es.match(/^(?:Quiero|Voy a|Me gusta) (.+)\.$/u)
    const meaning=fr.match(/^(?:Je veux |Je vais |J’aime )(.+)\.$/u)
    if(predicate&&meaning)actions.set(meaning[1],predicate[1])
  }
  return function reply(opening,cue){
    if(opening==='¿Por qué no vienes?'){
      const [,action,,wish,,obligation]=cue.split(' · ')
      if(obligation!=='tu vas travailler.'||!actions.has(action)||!lexicon.has(wish))return ''
      const lead=lexicon.get(wish)
      return lead[0].toUpperCase()+lead.slice(1)+' '+actions.get(action)+', pero voy a trabajar.'
    }
    let meaning=cue.split(' · ').at(-1)
    const derivation=meaning.match(/^(.+) Forme l’adverbe à partir de « (.+?) »\.$/)
    if(derivation&&derived.has(derivation[2]))meaning=derivation[1].replace('___',derived.get(derivation[2]))
    const choices=meanings.get(meaning)
    if(choices?.size!==1)return ''
    const [es]=choices
    const clause=es.replace(/^¿/,'').replace(/[.?]$/,'').replace(/^./u,x=>x.toLowerCase())
    if(opening==='¿Qué deberían saber tus amigos?')return 'Voy a contarles que '+clause+'.'
    if(opening==='¿Qué información te falta?')return 'Voy a preguntar '+clause+'.'
    return ''
  }
}
