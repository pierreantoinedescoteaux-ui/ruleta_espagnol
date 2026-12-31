// Fallback for imported, reviewed cards. Keep a parenthesis as part of
// the intended sense. A complete future phrase stays a single lexical
// decision, never a license to award separate vocabulary or plan skills.
import {infer} from './conversation.mjs'
import {norm} from './contract.mjs'

export function imported(c){
  const basic=infer(c)
  if(basic)return basic
  // A field such as "le ressort (mécanique)" has a usable noun and an
  // author-supplied disambiguator. No inference about a verb's arguments.
  const gloss=c.fr.match(/^((?:l['’]|le |la |les )[\p{L}’' -]+) \(([\p{L}’' -]+)\)$/u)
  if(gloss){
    const fact=infer({...c,fr:gloss[1]})
    if(fact?.noun)return {...fact,fr:c.fr,source:'qualified gloss'}
  }
  // Require an aligned example as corroboration and a complete action.
  const es=norm(c.es),fr=norm(c.fr)
  if(!/^voy a [a-záéíóúñ]+(?:ar|er|ir|ír) (?:un|una|el|la|las|los|mi|mis) [a-záéíóúñ]+$/u.test(es)||
     !/^je vais \p{L}+ .+/u.test(fr)||!c.example||!c.translation||
     !(' '+norm(c.example)+' ').includes(' '+es+' ')||
     !(' '+norm(c.translation)+' ').includes(' '+fr+' '))return
  return {plan:es,fr,source:'aligned future phrase'}
}
