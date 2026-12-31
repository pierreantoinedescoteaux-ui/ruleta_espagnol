// Carry the agreement evidence from the corresponding singular on *both*
// sides. No transfer across a homograph or conflicting paradigms.
export function withParadigm(item,lexicon){
  if(!/^(las|los) /.test(item.es)||!/^les /.test(item.fr)||item.gender?.fr)return item
  const es=item.es.replace(/^las /,'la ').replace(/^los /,'el ')
  const fr=item.fr.slice(4)
  const gender=new Set()
  for(const c of lexicon){
    if(![c.es+'s',c.es+'es'].includes(es)||!/^l[ea] /.test(c.fr))continue
    if(c.fr.slice(3)+'s'===fr)gender.add(c.fr.startsWith('la ')?'f':'m')
  }
  return gender.size===1?{...item,gender:{...item.gender,fr:[...gender][0]},source:'paired singular'}:item
}
