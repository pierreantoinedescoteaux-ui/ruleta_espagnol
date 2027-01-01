import { decomposition } from './word-senses.js';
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
// Same locative sense, distinct actions. Bañarse never implies nadar.
link('bañarse|en|el mar');
link('aparecer|en|la foto');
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

// Number substitutions are lookup keys only. No generated sentence is
// registered as a new course card or given a review identity.
const times=new Map(), frames=new Set(), origins=new Map();
function time(forms,fr,components,kind){
  const es=forms.join(' ');
  times.set(es,{es,fr,forms,components,kind});
  const source=find(es,fr);
  if(!source)return;
  for(const part of components.filter(c=>frames.has(c))){
    if(!origins.has(part.es))origins.set(part.es,{fr:part.fr,sources:[]});
    origins.get(part.es).sources.push(source);
  }
}
function frame(es){
  const card=find(es);
  frames.add(card);
  return card;
}
const appointment=frame('a las'),clock=frame('son las'),weekly=frame('veces por semana');
const suffixes=['y media','y cuarto','menos cuarto','en punto'].map(frame);
const delays=[find('desde hace'),find('hace'),frame('dentro de')];
const units=[
  ['un minuto','minutos','une minute','minutes','el minuto'],
  ['una hora','horas','une heure','heures','una hora'],
  ['un día','días','un jour','jours','el día'],
  ['una semana','semanas','une semaine','semaines','una semana'],
  ['un mes','meses','un mois','mois','un mes'],
  ['un año','años','un an','ans','un año']
];
for(const [i,value] of [...short,'once','doce'].entries()){
  const n=find(value),one=i===0;
  const hour=one?'una':n.es,fr=one?'une heure':n.fr+' heures';
  for(const [pattern,singular,cue] of [[appointment,'a la','à'],[clock,'es la','il est']]){
    const head=one?singular:pattern.es;
    time([head,hour],cue+' '+fr,[pattern,n],'clock');
    for(const ending of suffixes){
      const detail=ending.es==='en punto'?'pile':ending.fr;
      time([head,hour,ending.es],cue+' '+fr+' '+detail,[pattern,n,ending],'clock');
    }
  }
  if(i<7)time([hour,one?'vez por semana':weekly.es],(one?'une':n.fr)+' '+weekly.fr,[n,weekly],'frequency');
  const half=find('y media');
  time(one?['una hora',half.es]:[n.es,'horas',half.es],fr+' '+half.fr,
    one?[find('una hora'),half]:[n,find('una hora'),half],'duration');
  for(const pattern of delays)for(const [singular,plural,singularFr,pluralFr,unit] of units){
    const cue=pattern.es==='hace'?'il y a':pattern.es==='dentro de'?'dans':'depuis';
    const forms=one?[pattern.es,singular]:[pattern.es,n.es,plural];
    const parts=one?[pattern,find(singular) || find(unit)]:[pattern,n,find(unit)];
    time(forms,cue+' '+(one?singularFr:n.fr+' '+pluralFr),parts,'delay');
  }
}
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
  const pair=measures.get(es) || phrases.get(es) || times.get(es);
  if(pair && pair.fr===fr)return pair;
}

export function reviewedPatternParts(card){
  return combination(card?.source || card)?.components || [];
}

// Keep the reviewed surface boundaries used in repairs, while replacing
// inferred homographs with the exact sense of this bilingual expression.
function legacySpans(card,pair){

  if(!pair)return [];
  const forms=pair.forms || pair.es.split(' ');
  let cursor=card.es.startsWith('¿')?1:0;
  return pair.components.map((part,i)=>{
    const start=cursor,end=start+forms[i].replace(/^¿|\?$/gu,'').length;
    cursor=end+1;
    return {card:part,start,end};
  });
}

// Only exact forms of a supported construction count. "Son las dos
// hermanas" and "a las ocho personas" are not readings of the clock.
export function timeSpans(text,phrases){
  const slots=new Map();
  if(!/\b(?:(?:a|es|son)\s+las?|horas?|veces|vez|hace|dentro)\b/iu.test(text))return slots;
  const words=Array.from(text.matchAll(/\p{L}[\p{L}\p{M}]*/gu));
  for(let i=0;i<words.length;i++){
    const start=words[i].index;
    for(let j=Math.min(words.length,i+5);j>=i+2;j--){
      const end=words[j-1].index+words[j-1][0].length;
      const es=text.slice(start,end).normalize().toLowerCase().replace(/\s+/gu,' ');
      const pair=times.get(es);
      if(!pair)continue;
      const after=text.slice(end).trimStart().toLowerCase();
      if(pair.kind==='clock' && pair.components.length===2 &&
        /^\p{L}/u.test(after) && !/^(?:de la (?:mañana|tarde|noche|madrugada)|en |aquí|hoy|mañana|ayer|ya|está bien|para |del |tengo |o a |y (?:a |nos |me |te |luego |después |vamos ))/u.test(after))continue;
      if(pair.kind==='delay' && pair.forms[0]==='hace' &&
        (/^que\b/u.test(after) || /(?:^| )desde\s+$/iu.test(text.slice(0,start))))continue;
      let index=i;
      phrases?.add(pair);
      for(const [k,form] of pair.forms.entries()){
        const card=pair.components[k];
        // Retain the complete one-o’clock gloss on the singular numeral.
        const fr=pair.kind==='clock' && form==='una'?pair.fr.split(' heure')[0]+' heure':card.fr;
        const reading={card,hint:{es:card.es,fr,pos:card.pos}};
        for(const _ of form.split(' '))slots.set(words[index++].index,reading);
      }
      i=j-1;
      break;
    }
  }
  return slots;
}

// Standalone frame fragments and whole clock strings are not free-text
// targets. The local time parser above supplies their reviewed readings.
export function timePattern(card){
  return frames.has(card) || !!card.fr && times.get(card.es)?.fr===card.fr && !card.id;
}
export function patternSources(card){
  const origin=origins.get(card.es);
  if(!card.id && origin && origin.fr===card.fr)return origin.sources;
}

// A number change can also change agreement: a la una → a las ocho.
// Compare slots only for two complete, reviewed members of the same family.
export function timeDifference(card,text){
  if(!timePattern(card))return;
  const model=times.get(card.es);
  const actual=times.get(text.toLowerCase().normalize().trim().replace(/[.!?]$/u,'').replace(/\s+/gu,' '));
  if(!model || actual?.kind!==model.kind || actual.components.length>model.components.length)return;
  const changes=model.components.filter((part,i)=>part!==actual.components[i]);
  if(changes.length===1)return changes[0];
}

// A learner can write two words where Spanish requires a contraction.
// Preserve raw spans for feedback. Only collapse a unique, isolated pair.
export function contractionIndex(attempt,model){
  if(attempt.length!==model.length+1)return -1;
  const i=model.findIndex((t,j)=>t.value!==attempt[j].value);
  if(i<0 || attempt[i+1].value!=='el' ||
     !((model[i].value==='al' && attempt[i].value==='a') ||
       (model[i].value==='del' && attempt[i].value==='de')))return -1;
  return model.every((t,j)=>j<=i || t.value===attempt[j+1].value)?i:-1;
}

// Inside a larger expression these words need their own cloze. The spelling
// alone cannot identify a sense of « por », a noun or a direct object.
const grammar=/^(el|la|los|las|un|una|unos|unas|a|al|con|contra|de|del|desde|durante|en|entre|hacia|hasta|para|por|sin|sobre|tras|o|y|que)$/iu;
export const grammarWord=word=>grammar.test(word);

// The caller has aligned one token by position, or two complete reviewed
// time models. Translate that position back to the card, independently of
// capitalization, punctuation, spacing and the width of the highlighted diff.
export function componentChange(card,text,index){
  const spans=phraseSpans(card);
  const changed=spans.length && timeDifference(card,text);
  if(!changed && (index==null || !card.es.includes(' ') || frames.has(card)))return;
  const tokens=[...card.es.matchAll(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*/gu)];
  const token=tokens[index];
  const slot=spans.find(s=>changed ? s.card===changed :
    token && s.start<=token.index && s.end>=token.index+token[0].length);
  // An article inside « el parque » does not test the noun. In contrast,
  // « las » in « son las » tests the reviewed clock frame, and « al » in
  // « ir al hospital » has a specific one-word destination reading.
  const componentSurface=slot && card.es.slice(slot.start,slot.end);
  const repairOnly=!changed && token && tokens.length>1 && grammarWord(token[0]) &&
    (!slot || (!frames.has(slot.card) && componentSurface.includes(' ')));
  if(!slot && !repairOnly)return;
  return {localized:true,repairOnly:!!repairOnly,componentSurface,component:repairOnly?undefined:slot.card,
    intact:spans.filter(s=>s!==slot).map(s=>s.card),affected:slot?.card};
}

// Time frames and reviewed multiword subunits keep their original
// scheduling keys. The detailed decomposition always exposes all words.
export function phraseSpans(card){
  if(!card?.es)return [];
  const pair=combination(card);
  const spans=legacySpans(card,pair);
  const recipe=decomposition(card);
  if(!recipe || timePattern(card))return spans;
  if(recipe.fixed || !recipe.reviewed || recipe.parts.some(p=>!p.card))return [];
  if(spans.length){
    return spans.map(span=>{
      const covered=recipe.parts.filter(p=>p.start>=span.start && p.end<=span.end && p.card.pos!=='Article');
      return covered.length===1 ? {...span,card:covered[0].card} : span;
    });
  }
  // Group a noun's article into its repair span. A pronoun with the
  // same spelling remains an independent word.
  const out=[];
  let start;
  for(const part of recipe.parts){
    if(part.card.pos==='Article' && part!==recipe.parts.at(-1)){
      start=part.start;
      continue;
    }
    out.push({start:start??part.start,end:part.end,card:part.card});
    start=undefined;
  }
  return out;
}

const contentParts=new WeakMap();
export function wordParts(item){
  const card=item?.source || item;
  if(!card?.es || !card.es.includes(' '))return [];
  // The catalogue is immutable. Never cache mutable notebook drafts or
  // unrecognised bilingual pairs across edits.
  const cached=contentParts.get(card);
  if(cached && card.es===cached.es && card.fr===cached.fr && card.id===cached.id)return cached.parts;
  const parts=phraseSpans(card).map(span=>span.card);
  if(!card.id?.startsWith('mine-'))contentParts.set(card,{es:card.es,fr:card.fr,id:card.id,parts});
  return parts;
}
