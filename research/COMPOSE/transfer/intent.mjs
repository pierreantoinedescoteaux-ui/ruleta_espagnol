import {needsArgument,controlledFr} from './predicate.mjs'
import {part,finish,condition,choice,people,words} from './parts.mjs'

// Reducing a card to a noun discards many complete predicates. Recognize
// two-sided infinitive complements, keeping the whole argument structure.
export function predicate(c) {
  if(needsArgument(c)||!/^[a-záéíóúñ]*[aiíe]r (?!.*\b(?:mi|mis|me|te|su|sus|nos|mañana)\b).+/u.test(c.es) ||
      / (a|con|de|en|para|por)$|^(?:estar|tener|ser|haber) /.test(c.es))return false
  if(!/^[a-zàâéèêëîïôùûç]+(?:er|ir|re|oir) /u.test(c.fr)||
    /[()?,/«»]|\b(mon|ma|mes|son|sa|ses|se|ou)\b|s’/.test(c.fr))return false
  return true
}
const modalForms={
  proposal:['me gustaría','j’aimerais','quisiera'],
  advice:['deberíamos','nous devrions','nos convendría'],
  intention:['quiero','je veux','deseo']
}
export function modal(item,mode,context,basis) {
  const [es,fr,alt]=modalForms[mode]
  const nodes=[part(mode,es,fr,{modal:'independent'},[choice(alt,{modal:'bypassed'})]),
    part('activity',item.es,controlledFr(item.fr,mode==='advice'?'nous':'je'),{lexeme:'independent'})]
  if(context)nodes.unshift(condition(context))
  return finish({item,context:context||'negotiation',person:mode==='advice'?'nous':'je',
    basis,target:'modal',keys:[item.key],topic:item.topics[0]},nodes,
    {action:item.es,stance:mode,...(context?{condition:nodes[0].es}:{})})
}
// Compile functional words as independently answerable gaps. Only supplied
// grammar is hidden, and the matched conjunction must serve its catalog sense.
const links=[
  ['porque','parce que','porque','je veux progresser','quiero mejorar'],
  ['para','afin de','para','progresser','mejorar'],
  ['pero','mais','pero','je manque de temps','me falta tiempo'],
  ['aunque','même si','aunque','je manque de temps','me falta tiempo']
]
export function connective(item,activity) {
  const link=links.find(([es,fr])=>es===item.es&&item.fr.startsWith(fr))
  if(!link||!activity)return
  const [es,fr,,frTail,esTail]=link
  const nodes=[part('intention','quiero','je veux',{desireVerb:'independent'}),
    part('activity',activity.es+(es==='pero'?',':''),activity.fr+(es==='pero'?',':''),{lexeme:'independent'}),
    part('link',es,fr,{link:'independent'}),part('motive',esTail,frTail)]
  return finish({context:'negotiation',target:'link',person:'je',topic:item.topics[0],
    keys:[item.key,activity.key],basis:'reviewed link + activity'},nodes,{action:activity.es,link:es,motive:esTail})
}
