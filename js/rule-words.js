// A rule can point back to an existing sense, or supply an independently
// reviewed practice card. Do not make a second copy of a catalog word.
import { uniqueCards } from './catalog.js';
import { lessons } from './rule-data.js';
import { evidenceFor } from './word-evidence.js';

const bases=[
  ['seguro','sûr, certain','¿Estás seguro de la hora?','Tu es sûr de l’heure ?'],
  ['tranquilo','calme, tranquille','El barrio es tranquilo.','Le quartier est calme.'],
  ['normal','normal, habituel','Es normal tener dudas.','C’est normal d’avoir des doutes.'],
  ['amable','gentil, aimable','El guía es muy amable.','Le guide est très gentil.'],
  ['último','dernier','Es el último bus.','C’est le dernier bus.']
].map(([es,fr,example,translation])=>({es,fr,example,translation,pos:'Adjectif',category:'Adjectifs'}));
const cards=new Map(uniqueCards.filter(c=>!c.base).map(c=>[c.es,c]));
for(const card of bases)if(!cards.has(card.es))cards.set(card.es,card);
export function ruleWord(lesson,item){
  if(lesson.type==='bridge')return cards.get('la '+item.answer) || cards.get(item.answer);
  if(item.base)return cards.get(item.base);
}
const bridge=lessons.filter(l=>l.type==='bridge').flatMap(l=>l.items.map(i=>({
  es:'la '+i.answer,fr:(/^[aeiouh]/i.test(i.base)?'l’':'la ')+i.base,example:i.es,translation:i.fr,pos:'Nom',category:'Noms'
})));
export const supplemental=bases.filter(c=>cards.get(c.es)===c);
for(const c of bridge){
  if(cards.has(c.es)||cards.has(c.es.slice(3)))continue;
  cards.set(c.es,c);
  supplemental.push(c);
}
export function vocabularyFor(lesson,st){
  const extra=lesson.type==='derive' ? ['lento','difícil','nuevo','bueno'].map(es=>cards.get(es)) : [];
  const pool=[...new Set([...lesson.items.map(i=>ruleWord(lesson,i)),...extra].filter(Boolean))];
  return pool.filter(card=>{
    const e=evidenceFor(st,card);
    return e.missed || !(e.recalled || e.known);
  });
}
