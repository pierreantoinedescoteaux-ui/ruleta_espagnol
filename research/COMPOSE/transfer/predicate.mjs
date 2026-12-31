// Paired predicate morphology for plans, simple desires and routines.
// Infinitive subjects are bound separately in the two languages.
export function controlledFr(fr,who) {
  return fr.replace(/ à quelqu’un$/u,'').replace(/^se /,{je:'me ',tu:'te ',nous:'nous '}[who])
    .replace(/^s[’']/,{je:'m’',tu:'t’',nous:'nous '}[who])
}
export function needsArgument(item){
  return / (?:de|à|en|pour|avec)$|[,/()«»]/.test(item.fr)||
    /^(?:situar|ubicar|poner|colocar) (?:en|sobre) |^(?:visitar|incluir|conectar|convertir|guardar|mostrar|situar)$/.test(item.es)
}
