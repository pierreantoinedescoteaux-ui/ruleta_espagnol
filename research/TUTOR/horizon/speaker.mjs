// A synthetic speaker given a bilingual lexicon, five grammar choices and
// ONLY the visible invitation. No hidden model, context label, id or key.
// Test elicitation separately from recognition and simulated memory.
import {norm} from '../contract.mjs'
export function speaker(cards,preference='first'){
  const known=cards.filter(c=>/^(el|la|las|los) /.test(c.es))
  return ({opening,cue})=>{
    const topic=cue.match(/^Thème · (.+)\. Réponds avec tes mots\.$/)?.[1]
    const label=cue.split(' · ').at(-1)
    const options=known.filter(c=>topic?c.topics.includes(topic):norm(c.fr)===norm(label))
    const item=preference==='first'?options[0]:options.at(-1)
    if(!item)return
    const noun=item.es,plural=/^(los|las) /.test(noun)
    if(/publicar/.test(opening))return 'Voy a escribir un artículo sobre '+noun+'.'
    if(/historia/.test(opening))return (plural?'Me gustan ':'Me gusta ')+noun+'.'
    if(/exposición/.test(opening))return (plural?'Ayer me gustaron ':'Ayer me gustó ')+noun+'.'
  }
}
