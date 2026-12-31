// Material in parentheses often identifies the intended sense or region.
// Preserve it as metadata, separately from the sentence a learner might say.
export function separate(item){
  const fr=item.fr.match(/comment dire « ([^»]+) »/u)?.[1]??item.fr
  const pair=/^([^()]+) \(([^()]+)\)$/.exec(fr)
  const gloss=item.es==='el número de referencia'&&fr==='le numéro de dossier'?'le numéro de référence':fr
  const surface=(pair?.[1]||gloss).replace(/^l’itinéraire de la visite$/,'l’itinéraire')
  return {fr:surface,usage:pair?.[2]||null}
}
export function referent(item){
  const {es}=item
  const {fr}=separate(item)
  if(/[()?,/«»]| ou /.test(es+fr)||/ (de|en|à|a)$/.test(es))return null
  const marked=/^(?:mis?|tus?|sus?|nuestros?|nuestras?|est[ae]s?|es[ae]s?) /.test(es)&&
    /^(?:m[ao]n?|mes|t[ao]n?|tes|s[ao]n?|ses|ce|cet|cette|ces|notre|nos) /.test(fr)
  const amount=/^(?:un|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|quince|veinte|quinientos|cien|medi[oa]) (?:minutos?|horas?|meses|años|semanas|kilómetros|metros|kilos?|gramos)$/u.test(es)
    &&/(?: |-)(?:minutes?|heures?|mois|ans?|semaines?|kilomètres?|mètres?|kilos?|grammes?)$/.test(fr)
  const place=/^\p{Lu}\p{L}+$/u.test(es)&&/^(?:l[’']|la |le |les )\p{Lu}/u.test(fr)
  const bare=/^(?:el (?:próximo )?)?(?:lunes|martes|miércoles|jueves|viernes|sábado|domingo)$/.test(es)&&
    /^(?:lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)(?: prochain)?$/.test(fr)
  const proper=/^\p{L}+$/u.test(es)&&fr.toLowerCase()===es.toLowerCase()&&/^\p{Lu}/u.test(fr)
  const quantifier=/^todo el /.test(es)&&/^tout le /.test(fr)
  return marked||amount||place||bare||proper||quantifier?{es,fr,uninflected:true}:null
}
