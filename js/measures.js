import { quantityTopic } from './quantities.js';
import { dailyTopic } from './daily.js';
import { sentenceTerms } from './sentence-terms.js';
import { practiced } from './review.js';

// Only reviewed units and counting words. In particular, the existing
// « el metro » card means the subway and cannot stand in for a metre.
const numbers=quantityTopic.items.filter(c=>c.pos==='Numéral');
const distances=[];
const measures=new Map();
function register(unit,values,singular,plural,slots){
  for(const value of values){
    const number=numbers.find(c=>c.es===value);
    const [es,fr]=value==='uno' ? singular : [number.es+' '+plural[0],number.fr+' '+plural[1]];
    const pair={es,fr,components:[number,unit]};
    measures.set(es,pair);
    slots?.push(pair);
  }
}
const short=['uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez'];
register(sentenceTerms.find(c=>c.es==='el kilómetro'),short,
  ['un kilómetro','un kilomètre'],['kilómetros','kilomètres'],distances);
register(dailyTopic.items.find(c=>c.es==='el minuto'),[...short,'quince','veinte'],
  ['un minuto','une minute'],['minutos','minutes']);

export function knownCombination(st,card){
  const target=card.source || card;
  const pair=measures.get(target.es);
  return !!(pair && !target.id && target.fr===pair.fr && pair.components.every(c=>practiced(st,c)));
}

// Singular « un » counts as uno only in a reviewed measurement, never
// by itself or as a free-standing article in e.g. « un amigo ».
export function measureComponents(es){
  return measures.get(es)?.components;
}

// Reuse only the distance slot of the running frames. The answer, cue,
// component references and available gap choices change together. The
// authored card and shared sentence bank remain unchanged.
export function varyDistance(st,row,count=0){
  if(row.aim!=='Distance' && !row.slots?.distance)return row;
  const current=distances.find(pair=>row.slots?.distance ? row.slots.distance.es===pair.es :
    row.answer===pair.es || row.inf && row.after.includes(pair.es));
  if(!current || !row.es.includes(current.es) || !row.fr.includes(current.fr) ||
      !knownCombination(st,current))return row;
  const candidates=distances.filter(pair=>knownCombination(st,pair));
  const next=candidates[(candidates.indexOf(current)+count)%candidates.length];
  const primary=row.answer===current.es;
  const replace=text=>text.replace(current.es,next.es);
  const result={...row,es:replace(row.es),fr:row.fr.replace(current.fr,next.fr),
    before:replace(row.before),after:replace(row.after)};
  if(primary){
    result.answer=next.es;
    result.options=row.options.map(option=>option===current.es ? next.es : option);
    result.measure=next.components;
  }
  if(row.slots)result.slots={...row.slots,distance:{es:next.es,fr:next.fr}};
  return result;
}
