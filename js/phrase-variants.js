// Reviewed constructions, never a global thesaurus. Each group needs a
// French sense cue and complete Spanish spans. One substitution per turn.
export const equivalents=[
  [/allure tranquille/iu, 'a paso suave','a un paso suave','a un ritmo suave','a ritmo suave'],
  [/à ton rythme/iu, 'a tu ritmo','a tu paso'],
  [/même allure qu[’']hier/iu, 'al mismo ritmo que ayer','al mismo paso que ayer'],
  [/allure régulière/iu, 'a un ritmo constante','a ritmo constante','a paso constante','a un paso constante'],
  [/gare routière/iu, 'la terminal de transporte','la estación de autobuses'],
  [/arrêt de bus/iu, 'el paradero','la parada de autobús'],
  [/jeune homme/iu, 'el chico','el muchacho'],
  [/place principale/iu, 'la plaza mayor','la plaza principal']
];
export function variants(es,fr){
  if(!es || !fr)return [];
  for(const [sense,...forms] of equivalents){
    if(!sense.test(fr))continue;
    const match=es.match(new RegExp('(?<![\\p{L}\\p{N}])(?:'+forms.join('|')+')(?![\\p{L}\\p{N}])','iu'));
    if(!match)continue;
    const span=match[0],prefix=es.slice(0,match.index),tail=es.slice(match.index+span.length);
    return forms.filter(f=>f!==span.toLowerCase()).map(f=>prefix+
      (span[0]===span[0].toUpperCase()?f[0].toUpperCase()+f.slice(1):f)+tail);
  }
  return [];
}
export function replyForms(option){
  const all=[option.es,...(option.alternatives || [])];
  return [...all,...all.flatMap(es=>variants(es,option.fr))];
}
