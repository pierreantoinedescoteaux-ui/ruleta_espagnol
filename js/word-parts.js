import { quantityTopic } from './quantities.js';
import { dailyTopic } from './daily.js';
import { sentenceTerms } from './sentence-terms.js';
import { uniqueCards } from './catalog.js';

// Only reviewed units and counting words. In particular, the existing
// « el metro » card means the subway and cannot stand in for a metre.
const numbers=quantityTopic.items.filter(c=>c.pos==='Numéral');
export const distances=[];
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

// Singular « un » counts as uno only in a reviewed measurement, never
// by itself or as a free-standing article in e.g. « un amigo ».
export function measureComponents(es){
  return measures.get(es)?.components;
}

// Only an authored bilingual pair can use a recipe. Resolve each constituent
// to its existing card. A new homograph with a different sense disables an
// unqualified link rather than changing it based on catalogue order.
const bySpanish=new Map();
for(const card of [...uniqueCards,...sentenceTerms]){
  if(!bySpanish.has(card.es))bySpanish.set(card.es,new Map());
  const senses=bySpanish.get(card.es);
  if(!senses.has(card.fr))senses.set(card.fr,card);
}
function find(es,fr){
  const senses=bySpanish.get(es);
  if(fr)return senses?.get(fr);
  if(senses?.size===1)return senses.values().next().value;
}

const phrases=new Map();
const nounLinks=new Map();
// Bars delimit the actual Spanish spans, including inflections and articles.
// The optional keys replace surface forms at the same position in the recipe.
function link(pattern,...keys){
  const forms=pattern.split('|'),es=forms.join(' ');
  const target=find(es);
  const components=forms.map((form,i)=>{
    const key=keys[i] ?? form;
    return Array.isArray(key) ? find(...key) : find(key);
  });
  if(!target || components.includes(undefined))return;
  phrases.set(es,{fr:target.fr,forms,components});
  const i=components.findIndex(c=>c.es==='de');
  if(i>0){
    const left=forms[i-1].split(' ').at(-1);
    if(!nounLinks.has(left))nounLinks.set(left,[]);
    nounLinks.get(left).push({card:components[i],word:forms[i],right:forms[i+1]});
  }
}

// Short questions. « para quién » needs a recipient, while the current
// isolated card for para only teaches purpose (« afin de »).
link('¿y|tú?','y','tú');
for(const pair of ['desde|cuándo','hasta|cuándo','hasta|dónde','con|quién','con|qué'])link(pair);

// Ongoing duration, elapsed time and the ordinary verb hacer stay distinct.
link('desde|enero');
link('desde|ayer');
link('desde hace|dos|años','desde hace','dos','un año');
link('desde hace|un mes');
link('hace|dos|días','hace','dos','el día');
link('mañana|por la mañana');
link('por la mañana|temprano');
link('volver|mañana');
for(const n of ['dos','cinco','diez','veinte'])link(n+'|mil');

// Include contractions in the preposition span. « por » for a route is
// distinct from a cause, time of day and « por favor ».
for(const place of ['el parque','el barrio','la pista','dónde'])
  link('por|'+place,['por','par / dans (trajet)']);
link('frente al|estadio','frente a','el estadio');
link('cerca del|puente','cerca de','el puente');
link('cerca del|centro','cerca de','el centro');
link('al lado de|la fuente');
for(const place of ['la terraza','la cafetería','el baño','el avión'])link('en|'+place);
for(const [place,noun] of [['la iglesia'],['la sinagoga'],['un bar','el bar'],['una discoteca','la discoteca'],['clase','la clase']])
  link('ir|a|'+place,'ir','a',noun);
for(const place of ['teatro','hospital'])link('ir|al|'+place,'ir','a','el '+place);

// Only reviewed verb–object pairs. For example, pedir la carta can use
// the menu sense but escribir una carta needs a different noun.
for(const pair of ['visitar|el museo','limpiar|la casa','lavar|el carro','lavar|la ropa',
  'lavarse|el pelo','lavarse|los dientes','pedir|la carta','pedir|la nacionalidad',
  'pedir|el plato del día','traer|el menú del día','tomar|el metro','tomar|el tren',
  'coger|el metro','coger|el tren','coger|el avión'])link(pair);
for(const [verb,surface,noun] of [
  ['escuchar','música','la música'],['escuchar','una canción','la canción'],
  ['buscar','apartamento','el apartamento'],['vender','un apartamento','el apartamento'],
  ['enviar','una postal','la postal'],['recibir','un fax','el fax'],
  ['escribir','una nota','la nota'],['escribir','un correo electrónico','el correo electrónico'],
  ['contestar','una llamada','la llamada'],['hacer','un ejercicio','el ejercicio'],
  ['hacer','un dibujo','el dibujo'],['aprender','una regla','la regla'],
  ['tomar','una sopa','la sopa'],['devolver','un producto','el producto'],
  ['coger','un taxi','el taxi'],['coger','un barco','el barco'],
  ['practicar','un deporte','el deporte'],['robar','una bicicleta','la bicicleta']
])link(verb+'|'+surface,verb,noun);

link('sin|carne','sin','la carne');
link('sin|trabajo','sin','el trabajo');
link('sin|IVA','sin','el IVA');
for(const prep of ['con','sin'])link(prep+'|hielo',prep,'el hielo');
link('un café|con|leche','el café','con','la leche');
link('la habitación|con|televisión','la habitación','con','la televisión');

// Here de connects two nouns. Pin the conflicting senses of jugo and
// entrada explicitly. Never infer a recipe from the presence of de alone.
for(const fruit of ['un mango','una piña','una guayaba','la fresa','una sandía','una mandarina','la naranja'])
  link('un jugo|de|'+fruit.split(' ')[1],['el jugo','le jus de fruits'],'de',fruit);
link('el jugo|de|tomate',['el jugo','le jus'],'de','el tomate');
link('un pan|de|queso','el pan','de','el queso');
link('el número|de|la casa');
link('la escuela|de|idiomas','la escuela','de','el idioma');
for(const [head,complement] of [
  ['el número','el teléfono'],['el programa','la televisión'],['la dirección','el correo electrónico'],
  ['la academia','el ballet'],['la escuela','la música'],
  ['la clase','la historia'],['la clase','las matemáticas'],['la ropa','el trabajo'],
  ['el dolor','la cabeza'],['el dolor','la espalda'],
  ['la carne','el pollo'],['la carne','el cordero'],['la lata','el tomate'],['la caja','las galletas'],
  ['la tienda','la ropa'],['la ropa','el hombre'],['la ropa','la mujer'],
  ['la oficina','el turismo'],['la oficina','la información'],
  ['el pasaje','el avión'],['el pasaje','el bus'],['la estación','el metro'],['la estación','el tren'],
  ['el concierto','el rock'],['el concierto','la música clásica']
])link(head+'|de|'+complement.slice(complement.indexOf(' ')+1),head,'de',complement);
link('la entrada|del|metro',['la entrada','l’entrée (lieu)'],'de','el metro');
link('la entrada|del|museo',['la entrada','le billet d’entrée'],'de','el museo');
link('el plano|del|metro','el plano','de','el metro');
link('el viento|del|sur','el viento','de','el sur');
link('en|la entrada|del|parque','en',['la entrada','l’entrée (lieu)'],'de','el parque');
link('por|la orilla|del|río',['por','par / dans (trajet)'],'la orilla','de','el río');

// The plural or feminine form is local to this particular noun. Do not
// infer other colours, gender agreement or alternate senses by suffix.
link('un chocolate|caliente','el chocolate');
link('la calle|principal');
link('la plaza|principal',['la plaza','la place (en ville)']);
link('el restaurante|vegetariano');
link('el pelo|sucio');
link('el tiempo|libre');
link('la ciudad|moderna','la ciudad','moderno');
link('la ciudad|antigua','la ciudad','antiguo');
link('las manos|sucias','la mano','sucio');
link('los ojos|grandes','el ojo','grandes');
link('los ojos|pequeños','el ojo','pequeño');
link('los ojos|marrones','el ojo','marrón');
bySpanish.clear();

// Use the same paired nouns for taps and sentence evidence. A neighbouring
// clause, partial word or unrelated « de » cannot confirm this reading.
export function nounLink(before,after,word){
  const left=before.normalize().trimEnd().toLowerCase().match(/[\p{L}\p{M}\p{N}]+$/u)?.[0];
  const choices=nounLinks.get(left);
  if(!choices)return;
  const tail=after.normalize().trimStart().toLowerCase().replace(/\s+/gu,' ');
  return choices.find(({word:form,right})=>(!word || word===form) && tail.startsWith(right)
    && !/^[\p{L}\p{M}\p{N}]/u.test(tail.slice(right.length)))?.card;
}

function combination(card){
  if(!card || card.id || typeof card.es!=='string')return;
  const {es,fr}=card;
  // The book and running dialogue differ in capitalization and punctuation.
  if(/^(?:¿y tú\?|y tú)$/iu.test(es) && typeof fr==='string' && /^et toi(?: *\?)?$/iu.test(fr))
    return phrases.get('¿y tú?');
  const pair=measures.get(es) || phrases.get(es);
  if(pair && pair.fr===fr)return pair;
}

export function wordParts(card){
  return combination(card?.source || card)?.components || [];
}

export function phraseSpans(card){
  const pair=combination(card);
  if(!pair)return [];
  const forms=pair.forms || pair.es.split(' ');
  let cursor=card.es.startsWith('¿')?1:0;
  return pair.components.map((part,i)=>{
    const start=cursor,end=start+forms[i].replace(/^¿|\?$/gu,'').length;
    cursor=end+1;
    return {card:part,start,end};
  });
}
