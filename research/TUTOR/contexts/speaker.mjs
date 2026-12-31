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
  const prefixEs='Si tuviera tiempo, '
  return function reply(opening,cue){
    if(opening==='¿Qué harías con más tiempo libre?'){
      const prefix='Si j’avais le temps, '
      if(cue.startsWith(prefix)){
        for(const [wish,lead] of lexicon){
          if(!lead.startsWith('me ')||!cue.startsWith(prefix+wish+' '))continue
          const action=cue.slice(prefix.length+wish.length+1,-1).replace(/^(?:de |d’)/,'')
          if(actions.has(action))return prefixEs+lead+' '+actions.get(action)+'.'
        }
        return ''
      }
      const [,action,,wish]=cue.split(' · ')
      if(actions.has(action)&&lexicon.has(wish))return prefixEs+lexicon.get(wish)+' '+actions.get(action)+'.'
      return ''
    }
    if(opening==='¿Por qué no vienes?'){
      if(cue.endsWith(', mais je vais travailler.')){
        const wish=reply('¿Qué harías con más tiempo libre?', 'Si j’avais le temps, '+cue.toLowerCase().split(', mais ')[0]+'.')
        if(!wish)return ''
        const lead=wish.slice(prefixEs.length,-1)
        return lead[0].toUpperCase()+lead.slice(1)+', pero voy a trabajar.'
      }
      const [,action,,wish,,obligation]=cue.split(' · ')
      if(obligation!=='tu vas travailler.'||!actions.has(action)||!lexicon.has(wish))return ''
      const lead=lexicon.get(wish)
      return lead[0].toUpperCase()+lead.slice(1)+' '+actions.get(action)+', pero voy a trabajar.'
    }
    let meaning=cue.split(' · ').at(-1).replace(/^Dis ce que tu (?:viens de découvrir|vas demander|vas leur raconter)\. /,'')
    const derivation=meaning.match(/^(.+) Forme l’adverbe à partir de « (.+?) »\.$/)
    if(derivation&&derived.has(derivation[2]))meaning=derivation[1].replace('___',derived.get(derivation[2]))
    const choices=meanings.get(meaning)
    if(choices?.size!==1)return ''
    const [es]=choices
    const clause=es.replace(/^¿/,'').replace(/[.?]$/,'').replace(/^./u,x=>x.toLowerCase())
    if(opening==='¿Qué has descubierto hace un momento?')return 'Acabo de descubrir'+(es.startsWith('¿')?' ':' que ')+clause+'.'
    if(opening==='¿Qué deberían saber tus amigos?')return 'Voy a contarles que '+clause+'.'
    if(opening==='¿Qué información te falta?')return 'Voy a preguntar '+clause+'.'
    return ''
  }
}
