import { decomposition, isExpression, wordTokens } from './word-senses.js';
import { reviewedPatternParts, nounLink, timePattern, timeSpans } from './word-parts.js';
import { nounReading } from './sense-context.js';
import { uniqueCards } from './catalog.js';
import { supplemental } from './rule-words.js';
import { sentenceTerms } from './sentence-terms.js';
import { knownCombination, measureComponents } from './measures.js';
import { metadata } from './taxonomy.js';
import { catalogVerbs } from './verb-roster.js';
import { conjugate } from './conjugate.js';
import { TENSES } from './verbs.js';
import { observe, evidenceFor, recordWord, needsMeaning, resting, wordStrength } from './review.js';
import { keyFor } from './stars.js';

const normalize = word => word.toLowerCase().normalize('NFC').trim();
// Expand contractions only after splitting words. A JS word boundary
// between ñ and a would otherwise turn « señal » into « señ a el ».
const tokens=text=>(normalize(text).match(/[\p{L}\p{N}]+/gu)||[])
  .flatMap(w=>w==='del'?['de','el']:w==='al'?['a','el']:[w]);
// Only use the reviewed inflections. In particular, avoid guessing the
// singular of an unfamiliar proper name or a verb ending in -s.
const unitForms=new Map(Object.entries({días:'el día',minutos:'el minuto',kilómetros:'el kilómetro',
  años:'un año',meses:'un mes',amigos:'el amigo',taxis:'el taxi'}));
const maxPhrase=6;
const articles=new Set(['el','la','los','las','un','una','unos','unas']);
const determiners=new Set([...articles,'al','del','mi','tu','su','mis','tus','sus','otra','otro','esta','este']);
// A dictionary entry or a unique conjugation is insufficient for these forms.
const ambiguous=new Set('como paso para bajo vino sobre nada solo cuenta entrada salida trabajo tarde tiempo fui fue era va sale sal llama quiere vuelta mañana ven suave camino ayuda'.split(' '));

// Tap lookup and sentence evidence use the same supported gerunds.
const irregular={ir:'yendo',poder:'pudiendo',decir:'diciendo',venir:'viniendo',dormir:'durmiendo',
  sentir:'sintiendo',preferir:'prefiriendo',seguir:'siguiendo',pedir:'pidiendo',oír:'oyendo',
  leer:'leyendo',creer:'creyendo',traer:'trayendo'};
export function gerundFor(inf){
  const stem=inf.slice(0,-2),suffix=inf.endsWith('ar')?'ando':'iendo';
  return {text:irregular[inf] || stem+suffix,parts:irregular[inf]?'':' ('+stem+' + '+suffix+')'};
}
function build(cards,verbs=[]){
  const terms=new Map(),labels=new Map(),nouns=new Map();
  function put(text,card){
    if(!text)return;
    if(!terms.has(text))terms.set(text,card);
    else if(terms.get(text)!==card)terms.set(text,null);
  }
  for(const card of cards){
    if(!labels.has(card.es))labels.set(card.es,[]);
    labels.get(card.es).push(card);
    if(timePattern(card))continue;
    const {pos}=metadata(card);
    const words=tokens(card.es);
    if(pos==='Nom' && articles.has(words[0]))words.shift();
    if(!words.length || words.length>maxPhrase || /[¿?¡!]/.test(card.es))continue;
    if(words.length===1 && !['Nom','Adjectif','Verbe','Adverbe','Numéral'].includes(pos))continue;
    if(words.length>1 && !['Nom','Expression','Adverbe'].includes(pos))continue;
    if(words.length===1 && pos==='Nom'){
      if(!nouns.has(words[0]))nouns.set(words[0],[]);
      nouns.get(words[0]).push(card);
    }
    put(words.join(' '),card);
  }
  for(const v of verbs){
    const card=terms.get(v.inf);
    if(!card)continue;
    put(gerundFor(v.inf).text,card);
    for(const tense of Object.keys(TENSES))for(const form of conjugate(v,tense)){
      // Resolve the infinitive in « voy a llevar … » with its own context.
      if(!form.includes(' '))put(form,card);
    }
  }
  return {terms,labels,nouns};
}
let index;
function builtins(){
  return index??=build([...new Map([...sentenceTerms,...supplemental,...uniqueCards].map(c=>[keyFor(c),c])).values()],
    [...catalogVerbs,...sentenceTerms.filter(c=>c.pos==='Verbe').map(c=>({inf:c.es}))]);
}
const personalIndex=cards=>cards?.length ? build(cards) : null;
function single(es,fr){
  const matches=builtins().labels.get(es)?.filter(card=>fr===undefined || card.fr===fr);
  return matches?.length===1 ? matches[0] : undefined;
}
function match(term,personal){
  const {terms}=builtins();
  const known=terms.get(term),mine=personal?.terms.get(term);
  if(!terms.has(term))return mine || undefined;
  if(personal?.terms.has(term) && (!mine || !known || keyFor(mine)!==keyFor(known)))return;
  return known || undefined;
}

// A tap and a sentence grade must refer to the same local meaning. Bind
// the reviewed card so a word inside it cannot also teach an unrelated one.
const compounds=new Map([
  ['guion bajo','el guion bajo'], ['partido político','el partido político'],
  ['cocina eléctrica','la cocina eléctrica'], ['mala letra','mala letra']
]);
// Interrogatives retain the accent and the immediately adjacent
// preposition. Do not read « para » as parar or « por » as a cause here.
const questions=new Set(['para qué','para quién','para cuándo','por dónde','por qué',
  'con quién','con qué','hasta cuándo','hasta dónde','desde cuándo','de dónde','qué tan','a cómo']);
const contextualQuestions=new Set(['de quién','de qué','en qué','a quién']);
const pronouns=new Map(uniqueCards.filter(c=>c.pos==='Pronom' &&
  /^(?:(?:me|te|se|nos) l[oa]s?|quiénes|cuáles|conmigo|contigo)$/u.test(c.es)).map(c=>[c.es,c]));

// A subject pronoun is its own lexical target, even when the exercise
// asks for something else. Keep él/el and tú/tu distinct in the model.
const subjects=new Map(uniqueCards.filter(c=>metadata(c).category==='Sujets').map(c=>[c.es,c]));

// Only the explicitly paired verbs are eligible. Require the right person
// and a positive cue before crediting a reflexive sense such as getting up.
const reflexiveCues={
  levantar:/^(?:$|[.,?!]|temprano|tarde|a las? |todos los |antes de |después de |de la cama)/u,
  lavar:/^(?:$|[.,?!]|las manos|la cara|el pelo)/u,
  sentar:/^(?:en |a la mesa|aquí|allí|junto a )/u,
  casar:/^(?:$|[.,?!]|con |en |el |mañana|pronto)/u,
  probar:/^(?:el |la |los |las |esta |este |esa |ese |unos? |unas? )?(?:camisa|camiseta|pantal|falda|zapato|chaqueta|blusa|vestido)/u,
  poner:/^(?:el |la |los |las |mi |tu |su )?(?:uniforme|camisa|camiseta|pantal|falda|zapato|chaqueta|blusa|vestido)/u
};
const reflexiveForms=new Map();
for(const v of catalogVerbs.filter(v=>Object.hasOwn(reflexiveCues,v.inf))){
  for(const t of Object.keys(TENSES))conjugate(v,t).forEach((form,i)=>{
    if(!form.includes(' '))reflexiveForms.set(['me','te','se','nos','se'][i]+' '+form,v.inf);
  });
}

// A destination needs a positive cue. A suffix check would also accept
// « voy a mudarme », « voy a freír » and « voy a las dos ».
const ir=catalogVerbs.find(v=>v.inf==='ir');
const goForms=new Set(['ir',...Object.keys(TENSES).flatMap(t=>conjugate(ir,t))]);
const destinations=new Set(('casa clase clases escuela colegio universidad trabajo oficina tienda mercado supermercado avenida plaza '+
  'biblioteca farmacia hotel aeropuerto estación centro museo iglesia mezquita sinagoga alcaldía hospital médico teatro cine '+
  'gimnasio concierto fiesta café cafetería bar restaurante discoteca parque barrio pista montaña río isla campo playa cama '+
  'cancha estadio circo bogotá medellín cali cartagena barranquilla salento madrid montreal panamá colombia canadá españa méxico').split(' '));
function destination(after){
  const place=after.match(/^(?:(?:la|las|los|un|una|mi|tu|su|nuestra) )?(\p{L}+)/u)?.[1];
  return destinations.has(place);
}

// The same Spanish noun phrase can mean the museum entrance or a ticket.
// Apply the same local test when reading a token and matching a longer span.
function ticketUse(before,after){
  return /(?:^|[ ¿])(?:compro|compra|comprar|compré|compró|tengo|pagar|pago|pagó|pagué|cuesta|vale|vendo|venden|reservar|incluye) (?:la|una)$/u.test(before)
    || /(?:^| )precio de la$/u.test(before) || /^(?:cuesta|vale|incluye)\b/u.test(after);
}

const runningTrack=after=>!/^de\b/u.test(after) || /^de atletismo\b/u.test(after);

function questionUse(pair,after){
  if(pair==='de quién')return /^(?:es|son|era|eran)\b/u.test(after);
  if(pair==='de qué')return /^(?:\p{L}+ ){0,2}habl/u.test(after);
  if(pair==='en qué')return /^(?:\p{L}+ ){0,2}(?:piens|pens)/u.test(after);
  if(pair==='a quién')return /^(?:le |les )?(?:escrib|mand|enví|envi)/u.test(after);
  return questions.has(pair);
}
// For a non-literal component, point both tap and evidence at the whole
// construction. Other words (e.g. « sopa ») still earn independent credit.
// Key by the ambiguous word so expanding the list doesn't slow every tap.
export const readings=[
  ['pista','la pista de baile'],['correo','el correo electrónico'],
  ['plato','el plato del día','el plato fuerte','el plato combinado','el primer plato','el segundo plato'],
  ['salsa','la salsa de tomate'],['receta','la receta de la sopa'],
  ['regla','la regla de plástico'],['hoja','la hoja del árbol','la hoja de vida'],
  ['director','el director de cine'],['educación','la buena educación'],
  ['programa','el programa del curso','el programa del concierto','el programa informático'],
  ['informático','el programa informático'],
  ['tarjeta','la tarjeta de estudiante','la tarjeta de la biblioteca','la tarjeta telefónica',
    'la tarjeta de presentación','la tarjeta de visita'],
  ['centro','el centro deportivo','el centro comercial','el centro cultural','el centro de salud'],
  ['comercial','el centro comercial','la calle comercial'],
  ['compañero','el compañero de trabajo','el compañero de apartamento','el compañero de piso'],
  ['piso','el compañero de piso','el piso exterior','el piso interior'],
  ['interior','el piso interior'],['mayor','la calle mayor','la plaza mayor'],
  ['bocadillo','el bocadillo de jamón'],['medias','las medias de nailon'],
  ['lata','la lata de cerveza'],['paquete','el paquete de arroz','el paquete de harina'],
  ['billete','el billete de ida y vuelta','el billete de ida','el billete de tren'],
  ['limpias','las manos limpias'],['estar','la sala de estar'],
  ['boca','la boca de metro'],['parada','la parada de metro','la parada de autobús'],
  ['casa','la casa de cambio'],['estación','la estación de policía']
];
const byWord=new Map(readings.map(([word,...names])=>[word,names.map(name=>{
  const parts=tokens(name).slice(1),i=parts.indexOf(word);
  return {name,left:parts.slice(0,i).join(' '),right:parts.slice(i+1).join(' ')};
})]));
function construction(key,before,after){
  const options=byWord.get(key);
  if(!options)return;
  const a=' '+tokens(before.split(/[.,;!?]/u).at(-1)).join(' ');
  const b=tokens(after.split(/[.,;!?]/u)[0]).join(' ')+' ';
  return options.find(o=>(!o.left || a.endsWith(' '+o.left)) && (!o.right || b.startsWith(o.right+' ')))?.name;
}

function contextualTarget(key,before,after,prev,next){
  if((key==='qué' && /^tipo de\b/u.test(after)) || (key==='tipo' && prev==='qué' && next==='de') ||
     (key==='de' && /(?:^|[ ¿])qué tipo$/u.test(before)))return 'qué tipo de';
  if(prev && questionUse(prev+' '+key,after))return prev+' '+key;
  if(next && questionUse(key+' '+next,after.slice(next.length).trim()))return key+' '+next;
  const name=construction(key,before,after);
  if(name)return name;
  const compound=compounds.get(key+' '+next) || compounds.get(prev+' '+key);
  if(compound)return compound;
  if(key==='vino' && (next==='tinto' || next==='blanco'))return 'el vino '+next;
  if(key==='tinto' && prev==='vino')return 'el vino tinto';
  if(key==='cerdo' && /\bcarne de$/u.test(before))return 'la carne de cerdo';
  if(key==='gas' && /\b(?:agua|agua mineral|bebidas?) (?:con|sin)$/u.test(before))return prev+' gas';
  if(key==='solo' && prev==='café')return 'un café solo';
  if(key==='cuenta' && prev==='la' && (/^,? ?por favor\b/u.test(after) ||
    /\b(?:trae|tráigame|traer|pago|pagar) la$/u.test(before) && (!after || /^[.,!?]/u.test(after))))return 'la cuenta';
  if((key==='alto' || key==='bajo') && prev==='es' &&
    /(?:^[¿¡]?|(?:^|[ ¿¡])(?:él|usted|papá|padre|hermano|tío|primo|abuelo|hijo|amigo|chico|señor|hombre|niño|vecino) )es$/u.test(before))
    return 'es '+key;
  if((key==='paseo' || key==='juego') && ['el','un','mi','tu','su','este','del','al'].includes(prev))return 'el '+key;
}

// A reviewed reading may have a French explanation but no corresponding
// practice card. In that case block the literal fallback for this occurrence.
function resolve({word,before='',after=''},personal){
  const key=normalize(word);
  before=normalize(before).replace(/\s+/g,' ');
  after=normalize(after).replace(/\s+/g,' ');
  const prev=before.match(/\p{L}+$/u)?.[0],next=after.match(/^\p{L}+/u)?.[0];
  // Local readings only. A duration, route and destination cannot stand
  // in for ordinary hacer, por (cause) or another use of the preposition.
  // Punctuation distinguishes a standalone reply from negation or
  // description. One reading serves both tap hints and sentence credit.
  const reply=(!before || /[¿¡.,!?…:;]$/u.test(before)) && (!after || /^[.,!?…:;]/u.test(after));
  if(key==='acabo' && next==='de' && /^de (?:\p{L}+(?:ar|er|ir)|ir)\b/u.test(after))
    return sense('acabo de','je viens de (faire quelque chose)','Expression');
  if(key==='ya' && next==='casi')
    return sense('ya casi','presque · ya casi llego = j’arrive dans un instant','Adverbe',null);
  if(key==='mismo' && prev==='aquí')return sense('aquí mismo','ici même','Expression');
  if(key==='se' && /^(?:la|lo) llev(?:o|as)\b/u.test(after))
    return sense('se','à lui ou à elle · le devient se devant lo ou la','Pronom',null);
  // Resolve the construction before generic pronouns or verb homographs.
  if(key==='se' && /^(?:vive bien|dice eso|come temprano|vende una|venden libros|alquilan dos|ayuda a los|atiende a los|aceptan tarjetas|duerme bien)\b/u.test(after))
    return sense('se','on · ici, sans préciser qui agit','Pronom');
  if(key==='nada' && (/(?:^| )no (?:quiero|veo|funciona|hay)$/u.test(before) || next==='funciona'))
    return sense('nada','rien','Pronom');
  if(key==='como' && /(?:^| )(?:tan|tant[oa]s?) \p{L}+$/u.test(before))
    return sense('como','que · deuxième terme de la comparaison','Conjonction');
  if(['ya','todavía','aún'].includes(key) && next==='no')
    return sense(key+' no',key==='ya'?'ne… plus':'pas encore','Expression');
  if(key==='a' && ['voy','vas','va','vamos','van'].includes(prev) &&
      (['llover','comprarla','llamarte'].includes(next) || catalogVerbs.some(v=>v.inf===next)))
    return sense('ir a','aller + infinitif · futur proche','Expression');
  if(key==='el' && next==='agua')return sense('el agua','l’eau · féminin malgré el','Nom');
  if(key==='qué' && next==='hora' && prev==='a')return sense('a qué hora','à quelle heure','Expression');
  if(key==='qué' && next==='bus')return sense('qué','quel','Interrogatif');
  if(key==='que' && prev==='hay')return sense('hay que','il faut','Expression');
  if(key==='no' && !reply)return sense('no','ne… pas','Adverbe');
  if(key==='claro' && !reply){
    if(next==='que')return sense('claro que','bien sûr que','Expression');
    if(prev==='está')return sense('está claro','c’est clair','Expression');
    return sense('claro','clair','Adjectif');
  }
  if(key==='cerca' && ['la','una','esa'].includes(prev))return sense('la cerca','la clôture');
  if(key==='acuerdo' && /(?:^| )no me$/u.test(before))return sense('no me acuerdo','je ne me souviens pas','Expression');
  if(key==='punto' && prev==='a' && next==='de')return before.endsWith('estoy a')
    ? sense('estoy a punto de','je suis sur le point de','Expression')
    : sense('a punto de','sur le point de','Expression');
  if(key==='pesar' && prev==='a' && next==='de')return sense('a pesar de','malgré','Expression',single('a pesar de'));
  if(key==='vez' && prev==='en' && next==='de')return sense('en vez de','au lieu de','Expression',single('en vez de'));
  if(key==='de' || key==='del'){
    const card=nounLink(before,after,key);
    if(card)return sense(card.es,card.fr,card.pos,card);
  }
  if(key==='y' && !['cuarto','media'].includes(next))return sense('y','et','Conjonction');
  const subject=subjects.get(key);
  if(subject && !determiners.has(prev) && !/^(?:de|a|con|para|por|sin|entre|sobre|según)$/u.test(prev))
    return sense(key,subject.fr,'Pronom',subject);
  const root=reflexiveForms.get(prev+' '+key);
  if(root){
    if(reflexiveCues[root].test(after)){
      const card=single(root+'se');
      if(card)return sense(card.es,card.fr,'Verbe',card);
    }
    // Do not infer levantar (lift) or sentar (seat somebody) from
    // uncertain pronominal usage. Preserve the unambiguous tap fallback.
    if(root!=='sentar' || !/^(?:bien|mal|muy |cansad|feliz|triste)/u.test(after))return {};
  }
  if(key==='desde' && !['hace','cuándo'].includes(next))return sense('desde','depuis (point de départ)','Préposition');
  if((key==='a' || key==='al') && goForms.has(prev) && destination(after))
    return sense('a','à (destination après ir)','Préposition');
  if(key==='por' && prev!=='gracias' && (/^(?:el (?:parque|barrio)|la orilla del río)\b/u.test(after)
      || /^la pista\b/u.test(after) && runningTrack(after.slice('la pista'.length).trim())))
    return sense('por','par / dans (trajet)','Préposition');
  // The full expression is more precise than either reading of bare tenis.
  if(key==='tenis' && /^de correr\b/u.test(after))return sense('los tenis de correr','les chaussures de course');
  if(key==='tenis' && /^de mesa\b/u.test(after))return sense('el tenis de mesa','le tennis de table');
  const reading=nounReading(key,before,after,builtins().nouns,personal?.nouns);
  if(reading)return reading;
  const literal=match(key,personal);
  function sense(es,fr,pos='Nom',card=single(es,fr)){
    return {hint:{es,fr,pos},card};
  }
  if(key==='este' && !['el','al','del'].includes(prev))
    return sense('este',next?'ce / cet':'celui-ci','Démonstratif');
  const pronoun=pronouns.get(prev+' '+key) || pronouns.get(key+' '+next) || pronouns.get(key);
  if(pronoun){
    // « Se lo » may refer to many things. Only attach the book-specific
    // meaning in its reviewed examples, never the standalone passport cue.
    const line=normalize(before+key+after).replaceAll(' ','');
    const known=!pronoun.es.includes(' ') || [pronoun.example,...(pronoun.moreExamples || []).map(e=>e[0])]
      .some(es=>normalize(es).replaceAll(' ','')===line);
    const fr=known?pronoun.fr:pronoun.fr.split(' (')[0];
    return {hint:{es:pronoun.es,fr,pos:'Pronom'},card:known?pronoun:undefined};
  }
  if(key==='letra' && prev==='buena')return sense('buena letra','une belle écriture','Expression');
  if(key==='llama' && /^a los bomberos\b/u.test(after) && (!before || /[¡.!?]$/u.test(before)))
    return sense('llamar','appelle (appeler)','Verbe');
  if(key==='negra' && ['mochila','cartera','billetera'].includes(prev) && !personal?.terms.has(key))
    return sense('negro','noir','Adjectif');
  const target=contextualTarget(key,before,after,prev,next);
  if(target){
    const card=single(target);
    if(card)return sense(card.es,card.fr,metadata(card).pos,card);
  }
  if(key==='pista' && !after.startsWith('de atletismo') && (!/(?:^| )por la$/u.test(before)
    || before.endsWith('gracias por la') || !runningTrack(after)))return {};
  // The spelling alone could be a verb or preposition. Only read the
  // catalog noun in a determiner context. Avoid clitics like « la firma ».
  if(key==='banco' && (/^del (?:parque|jardín)\b/u.test(after) ||
      /(?:sentado|sentada|siento|sentamos|sentarse) en (?:el|un)$/u.test(before)))
    return sense('el banco','le banc');
  if(key==='sal' && !determiners.has(prev) && ['de','del','ahora','con','a'].includes(next))
    return sense('salir','sors (sortir)','Verbe');
  if(key==='sobre' && !determiners.has(prev) && next)
    return sense('sobre','sur / à propos de','Préposition');
  if(key==='limpio' && ['está','muy','más'].includes(prev))return sense('limpio','propre','Adjectif');
  if(determiners.has(prev) && /^(?:regalo|estudio|cocina|sobre|firma|traje|merienda|sal|dibujo)$/u.test(key)){
    if(prev==='la' && /(?:^| )(?:él|ella|usted) la$/u.test(before) && ['cocina','firma'].includes(key))
      return {card:single(key==='firma'?'firmar':'cocinar')};
    const card=single((['cocina','firma','merienda','sal'].includes(key)?'la ':'el ')+key);
    if(card && !(personal?.nouns.get(key)||[]).some(c=>keyFor(c)!==keyFor(card)))return sense(card.es,card.fr,'Nom',card);
  }
  if(key==='pie' && prev==='a')return sense('a pie','à pied','Expression');
  if(key==='juego' && /^(?:al? )?(?:las cartas|fútbol|tenis|baloncesto|voleibol|ajedrez|parqués)\b/u.test(after))
    return {card:single('jugar')};
  if(prev==='está' && (key==='abierta' || key==='cerrada')){
    const card=single(key.slice(0,-1)+'o');
    if(card)return sense(card.es,key==='abierta'?'ouverte':'fermée','Adjectif',card);
  }
  if(unitForms.has(key))return {card:single(unitForms.get(key))};
  if(key==='cara' && ['está','muy','más','demasiado','es'].includes(prev))
    return sense('cara','chère (prix, féminin singulier)','Adjectif');
  if(key==='forma' && prev!=='en' && !determiners.has(prev))return {};
  if(['cara','compra','forma','plaza'].includes(key) && prev==='la' && !/(?:^| )(?:él|ella|usted) la$/u.test(before)){
    const card=single('la '+key);
    if(card)return sense(card.es,card.fr,'Nom',card);
  }
  if(key==='cambio' && prev==='el' && next==='de')return {card:single('el cambio')};
  if(!prev && !next && ['mañana','tarde','vivo','cuánto','seguro'].includes(key))return {};
  if (key==='acuerdo' && prev==='de')return sense('de acuerdo','d’accord','Expression');
  if (key==='queda' && next==='lejos')return sense('quedar lejos','être loin','Expression');
  if (key==='queda' && next==='cerca')return sense('quedar cerca','être près','Expression');
  if(literal?.es==='quedar' && ['me','te','se','nos'].includes(prev)){
    if(['quedo','quedas','queda','quedamos','quedan'].includes(key) && ['aquí','allí','en'].includes(next))
      return sense('quedar','quedarse · rester','Verbe');
    return {};
  }
  if (key==='por' && next==='favor')return sense('por favor','s’il te plaît / s’il vous plaît','Expression');
  if (key==='por' && prev==='gracias')return sense('por','pour · gracias por = merci pour','Préposition');
  if (key==='para' && /^(?:la|las|los|el|un|una|mi|tu|su) /u.test(after))
    return sense('para','pour · indique le but ou le destinataire','Préposition');
  if(literal?.es==='llevar'){
    if(/(?:cuánto tiempo|cuánt[oa]s? (?:horas?|días?|años?|meses|minutos?|semanas?|noches?))$/u.test(before) ||
      /^(?:(?:ya|casi|más de|unos|unas) )?(?:(?:\p{L}+|[0-9]+) )?(?:minutos?|horas?|días?|noches?|semanas?|mes(?:es)?|años?|tiempo)\b/u.test(after))
      return sense('llevar','Avec une durée · ça fait … que / depuis …','Verbe');
    // Keep a conjugation available even when no reviewed object confirms
    // the carrying sense. « Llevo » alone may also introduce a duration.
    if(!/^(?:(?:mi|tu|su|el|la|un|una|los|las|mis|tus|sus) )?(?:mochila|agua|regalo|pasaporte|maleta|equipaje|llaves|toalla|documentos)\b/u.test(after) &&
       !(key==='llevar' && prev==='para'))return {};
  }
  if(key==='llegó')return sense('llegar','il / elle est arrivé(e) ou vous êtes arrivé(e) · llegar, arriver · passé','Verbe',literal);
  if(key==='seguro'){
    if(['el','un','del'].includes(prev))return sense('el seguro','l’assurance');
    return sense('seguro','sûr, certain','Adjectif');
  }
  if(key==='seca' && prev==='garganta')return sense('seco','sèche','Adjectif',single('seco'));
  if(key==="entiendo")return sense("entender","je comprends · entender (comprendre) · présent","Verbe",single("entender"));
  if(["enviando","estudiando"].includes(key)){
    const study=key==="estudiando",inf=study?"estudiar":"enviar",fr=study?"étudier":"envoyer";
    const lead=/\bllev(?:o|as|a|amos|an)\b/u.test(before) ? (study?"étudier depuis…":"envoyer depuis…") :
      prev==="estoy"?"je suis en train d’"+fr:"en train d’"+fr;
    return sense(inf,lead+" · "+inf+" ("+fr+") · gérondif espagnol (gerundio, -ando)","Verbe",single(inf) || literal);
  }
  if(key==='esperando' && /^(?:el|un) bus/u.test(after))return sense('esperar','esperar · attendre · gérondif (esper + ando)','Verbe',literal);
  if(key==='ven'){
    if(!prev && /^(?:,|aquí\b|conmigo\b|para acá\b)/u.test(after))return sense('venir','venir · viens','Verbe',single('venir'));
    if(['se','ellos','ellas','ustedes'].includes(prev))return {card:single('ver')};
  }
  if (key==='pasas' && prev==='me' && /^(?:tu|el) (?:número|contacto|teléfono)\b/u.test(after)) return sense('pasar','pasar · tu me donnes (un contact)','Verbe');
  if ((key==='peso' && next==='muerto') || (key==='muerto' && prev==='peso')) return sense('el peso muerto','le soulevé de terre');
  if ((key==='press' && /^de banca\b/u.test(after)) || (key==='banca' && /press de$/u.test(before))) return sense('el press de banca','le développé couché');
  if (key==='banco' && /usando este$/u.test(before)) return sense('el banco','le banc de musculation');
  if ((key==='gusto' && prev==='mucho') || (key==='mucho' && next==='gusto')) return sense('mucho gusto','enchanté','Expression');
  if (key==='remo' && next==='con') return sense('el remo','le tirage (musculation)');
  if (key==='cuesta' && prev==='me') return sense('me cuesta','j’ai du mal à / ça me coûte','Expression');
  if (key==='media' && next==='hora') return sense('media hora','une demi-heure','Expression');
  if (key==='por' && /^la (?:mañana|tarde|noche)\b/u.test(after)){
    const card=single('por la '+after.split(' ')[1]);
    if(card)return sense(card.es,card.fr,'Expression');
  }
  if (key==='cuánto' && next==='tiempo')return sense('cuánto tiempo','combien de temps','Expression');
  if (key==='tiempo' && /^(?:cuánto|tengo|tienes|tenemos|tienen|tiene)$/u.test(prev))return {card:single('el tiempo')};
  if (key==='hora' && prev!=='una')return sense('la hora','l’heure');
  if (key==='cuánto' && prev==='cada') return sense('cada cuánto','à quelle fréquence','Expression');
  if ((key==='hace' && prev==='desde') || (key==='desde' && next==='hace')) return sense('desde hace','depuis','Expression');
  if (key==='hace'){
    const weather=after.match(/^(?:(?:mucho|poco) )?(calor|frío|viento|sol|buen tiempo|mal tiempo)\b/u);
    if(weather)return {card:single('hace '+weather[1])};
    // « Hace mucho ejercicio » uses hacer, while « hace mucho que… »
    // describes an ongoing duration and « hace dos días » a past event.
    const duration=after.match(/^(?:(?:mucho|poco)(?: tiempo)?(?=$| que\b|[.,?!;:])|(?:\p{L}+|\d+) (?:minutos?|horas?|días?|semanas?|mes(?:es)?|años?))\b/u);
    if(duration){
      if(/^ que\b/u.test(after.slice(duration[0].length)))return sense('hace','ça fait … que','Expression');
      return sense('hace','il y a (durée écoulée)','Expression',single('hace','il y a (durée)'));
    }
  }
  if (key==='en' && /^(?:\p{L}+|\d+) (?:minutos?|horas?)\b/iu.test(after)) return sense('en','dans / en (durée)','Préposition');
  if (key==='dentro' && next==='de') return sense('dentro de','dans (délai ou lieu)','Expression');
  if (key==='cerca' && ['de','del'].includes(next)) return sense('cerca de','près de','Expression');
  if (key==='detrás' && ['de','del'].includes(next)) return sense('detrás de','derrière','Expression');
  if (key==='frente' && ['a','al'].includes(next)) return sense('frente a','devant, en face de','Expression');
  if (key==='lado' && prev==='al' && ['de','del'].includes(next)) return sense('al lado de','à côté de','Expression');
  if (key==='suave'){
    if(['paso','ritmo'].includes(prev))return sense('suave','tranquille / modéré','Adjectif');
    if(/(?:^| )café(?: está| es)?(?: muy)?$/u.test(before))return sense('suave','doux','Adjectif');
  }
  if (key==='paso'){
    if(prev==='a' && !/\bpaso a$/u.test(before))return sense('el paso','l’allure / le rythme');
    if(next==='básico')return sense('el paso','le pas de danse','Nom',single('el paso básico'));
    if(prev==='yo' || (!prev && (next==='por' || /^la noche\b/u.test(after))))return {card:single('pasar')};
  }
  if (key==='entrada'){
    const museum=/^del museo\b/u.test(after);
    const tail=museum?after.slice('del museo'.length).trim():after;
    if(/^para (?:el museo|la visita)\b/u.test(after) || ticketUse(before,tail))return sense('la entrada','le billet d’entrée');
    if(prev==='de' && /^,/u.test(after))return sense('la entrada','l’entrée (premier plat)');
    if(/^del (?:parque|gimnasio|estadio|cine|hotel|metro)\b/u.test(after) || /(?:^| )en la$/u.test(before)
      || museum && (/^(?:está|queda|abre|cierra)(?!\p{L})/u.test(tail) || /(?:está|queda|abre|cierra|junto a|frente a) la$/u.test(before)))
      return sense('la entrada','l’entrée (lieu)');
  }
  if (key==='vuelta' && /hago esa$/u.test(before))return sense('la vuelta','le tour sur soi-même');
  if (key==='vuelta' && next==='más') return sense('la vuelta','le tour (distance)');
  if (key==='vivo' && prev==='en') return sense('en vivo','en direct / en concert','Expression');
  if (key==='ayuda' && ['necesito','pedir','pido','sin','con'].includes(prev)) return sense('la ayuda','l’aide');
  if (key==='bajo' && ['el','la','los','las'].includes(next)) return sense(word,'sous','Préposition');
  if (key==='bajo' && ['es','más','muy'].includes(prev)) return sense('bajo','bas','Adjectif');
  if (key==='tarde' && !determiners.has(prev)) return sense('tarde','tard','Adverbe');
  if (key==='mañana' && !determiners.has(prev)) return sense('mañana','demain','Adverbe');
  if(determiners.has(prev)){
    const noun={camino:'el camino',trabajo:'el trabajo',almuerzo:'el almuerzo',ayuda:'la ayuda',
      pregunta:'la pregunta',visita:'la visita',mañana:'la mañana',tarde:'la tarde',tiempo:'el tiempo'}[key];
    if(noun)return {card:single(noun)};
    // These reviewed noun readings have no matching single-word card.
    if(['encuentro','pago','recuerdo','uso','espera'].includes(key))return {};
  }
  if(prev==='yo' && ['camino','trabajo','almuerzo','descanso'].includes(key)){
    return {card:single({camino:'caminar',trabajo:'trabajar',almuerzo:'almorzar',descanso:'descansar'}[key])};
  }
  return {card:ambiguous.has(key)?undefined:literal};
}

export function wordReading(token,cards){
  const prev=normalize(token.before || '').match(/\p{L}+$/u)?.[0];
  const left=(token.before || '').trimEnd()+' ';
  const timed=timeSpans(left+token.word+' '+(token.after || '').trimStart()).get(left.length);
  return {...(timed || resolve(token,personalIndex(cards))),determined:determiners.has(prev)};
}

// Single-word greetings and questions are deliberately excluded from
// free-text inference. A complete reviewed sentence pair identifies its
// own focus, including punctuation, even when there is no verb to resolve.
let examples;
function exampleFocus(text,translation){
  const id=(es,fr)=>JSON.stringify([normalize(es),normalize(fr)]);
  if(!examples){
    examples=new Map();
    for(const card of uniqueCards){
      // The exact pair can also disambiguate a noun, short connector or adjective.
      for(const [es,fr] of [[card.example,card.translation],...(card.moreExamples || [])]){
        if(!es || !fr || !(' '+tokens(es).join(' ')+' ').includes(' '+tokens(card.es).join(' ')+' '))continue;
        const key=id(es,fr);
        examples.set(key,examples.has(key) && examples.get(key)!==card?null:card);
      }
    }
  }
  return examples.get(id(text,translation));
}

// The old calendar/clock grammar identifies a reviewed frame and number.
// For other expressions a pinned bilingual record wins over the prose
// reader, including homographs and prepositions. Keep independently
// practised subphrases, e.g. "cerca de", under their original keys.
function componentCards(card){
  const links=decomposition(card);
  if(links?.fixed)return [];
  if(!links || timePattern(card))return reviewedPatternParts(card);
  return links.parts.map(p=>p.card).filter(Boolean)
    .concat(reviewedPatternParts(card).filter(c=>isExpression(c.es)));
}
export function sentenceCards(st,text,{translation,support,occupied}={}){
  if(typeof text!=='string')return [];
  const personal=personalIndex(st.notebook?.cards);
  const found=new Map();
  function add(card,bilingual=false){
    if(!card)return;
    // Free text has no French cue. Only explicit bilingual slots may
    // expand the larger sense table. Legacy time and route patterns have
    // their own local grammar checks.
    const parts=bilingual?componentCards(card):reviewedPatternParts(card);
    for(const part of parts)found.set(keyFor(part),part);
    if(parts.length && timePattern(card))return;
    if(occupied || !knownCombination(st,card))found.set(keyFor(card),card);
  }
  // A reviewed bilingual slot can identify a bare noun that free text
  // alone cannot. Verify both labels against the catalog independently of
  // the recipe's source ID. Keep resolving any components of longer slots.
  if(typeof translation==='string' && translation){
    const exact=single(text,translation);
    add(exact,true);
    if(exact && decomposition(exact))return [...found.values()];
    add(exampleFocus(text,translation));
  }
  // Keep punctuation and repeated occurrences for the same reading as a tap.
  // A reviewed single-token slot can bind rojos → rojo without guessing a
  // suffix or giving a homonymous notebook entry credit. Multiword slots
  // still need the local sense resolver. Do not bind a repeated surface.
  const bound=new Map();
  if(support?.length){
    const words=tokens(text);
    for(const {surface,card} of support){
      if(!surface || !card)continue;
      const key=normalize(surface);
      if(words.includes(key) && words.indexOf(key)===words.lastIndexOf(key))
        bound.set(key,bound.has(key)?null:card);
    }
  }
  const timed=timeSpans(text);
  for(const token of text.matchAll(/\p{L}[\p{L}\p{M}]*/gu)){
    if(occupied?.has(token.index))continue;
    add(bound.get(normalize(token[0])) || timed.get(token.index)?.card || resolve({word:token[0],before:text.slice(0,token.index),after:text.slice(token.index+token[0].length)},personal).card);
  }
  // Covered slots cannot also supply a different noun or overlapping
  // expression through the free-text scanner. Preserve surrounding context
  // for the single-token resolver above.
  const remainder=occupied?.size?text.replace(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*/gu,
    (word,offset)=>occupied.has(offset)?'.':word):text;
  for(const clause of remainder.split(/[.,?!;:¡¿…]/)){
    const words=tokens(clause);
    for(let i=0;i<words.length;i++)for(let n=Math.min(maxPhrase,words.length-i);n>=2;n--){
      // « Desde hace dos días » is ongoing, not « hace dos días ».
      if(words[i]==='hace' && (words[i-1]==='desde' || words[i+n]==='que'))continue;
      const phrase=words.slice(i,i+n).join(' ');
      if(phrase==='entrada de el museo' && !ticketUse(words.slice(0,i).join(' '),words.slice(i+n).join(' ')))continue;
      if(phrase==='por la pista' && !runningTrack(words.slice(i+n).join(' ')))continue;
      if(words[i]==='por' && words[i-1]==='gracias')continue;
      // A roof can also be low. Only the local subject above can identify
      // a person's height. A bare multiword match must not re-award it.
      if(phrase==='billete de ida' && words[i+n]==='y' && words[i+n+1]==='vuelta')continue;
      if(contextualQuestions.has(phrase) && !questionUse(phrase,words.slice(i+n).join(' ')))continue;
      if(phrase==='es alto' || phrase==='es bajo')continue;
      for(const component of measureComponents(phrase) || [])add(component);
      add(match(phrase,personal));
    }
  }
  return [...found.values()];
}

// Align a reviewed meaning to words actually submitted. A missing, repeated
// or partially matched surface cannot establish an intended meaning. Explicit
// offsets allow two different senses of the same spelling in one sentence.
const lexicalTokens=text=>wordTokens(text).map(t=>({word:normalize(t.word),offset:t.start}));
// Questions, interjections and conjugated examples are intentionally absent
// from the free-text phrase index. Only an entire utterance can identify
// one (e.g. the farewell "¡Nos vemos!" vs. "nos vemos el sábado").
let utterances;
const surfaceLabel=words=>words.map(t=>t.word).join(' ');
function completeUtterance(spoken,personal){
  if(!utterances){
    utterances=new Map();
    for(const card of uniqueCards){
      if(!isExpression(card.es) || !(/[¡!¿?,]/.test(card.es) || metadata(card).pos==='Verbe conjugué'))continue;
      const key=surfaceLabel(lexicalTokens(card.es));
      utterances.set(key,utterances.has(key)?null:card);
    }
  }
  const key=surfaceLabel(spoken);
  const found=utterances.get(key);
  if(found && !personal?.some(c=>c.es && surfaceLabel(lexicalTokens(c.es))===key && c.fr!==found.fr))return found;
}
function productionCards(st,text,{focus,targets=[],support=[],translation,helped}){
  if(!text?.trim())return [];
  const spoken=lexicalTokens(text);
  const occupied=new Set(),found=new Map();
  function add(card){
    if(!card)return;
    const key=keyFor(card);
    if(!helped?.has(key) && !helped?.has('hint:'+card.es))found.set(key,card);
  }
  function bind(card,surface=card.es,start,repeat=false){
    if(!surface)return;
    const words=lexicalTokens(surface);
    if(!words.length)return;
    const hits=[];
    for(const [i,token] of spoken.entries()){
      if(start!=null && token.offset!==start)continue;
      if(words.every(({word},j)=>spoken[i+j]?.word===word))hits.push(i);
    }
    // Accepted alternatives can omit the article. Keep the same noun or
    // expression sense, never credit the missing article (e.g. "sala de estar").
    if(!hits.length && start==null && surface===card.es && words.length>1 &&
        articles.has(words[0].word))return bind(card,words.slice(1).map(t=>t.word).join(' '));
    if(!hits.length)return;
    const spans=hits.map(i=>spoken.slice(i,i+words.length));
    if(spans.some(span=>span.some(t=>occupied.has(t.offset))))return;
    for(const span of spans)for(const t of span)occupied.add(t.offset);
    // Withhold a repeated, unaligned slot, including fallback guesses.
    if((!repeat && hits.length!==1) || helped?.has(keyFor(card)) || helped?.has('hint:'+card.es))return;
    // A reusable frame (a las) is a real target. Only the complete
    // generated clock reading (a las ocho) delegates to its parts.
    if(!timePattern(card) || !reviewedPatternParts(card).length)add(card);
    // A different accepted surface may omit some words. It can identify
    // the slot, but is not proof of the original components.
    const original=lexicalTokens(card.es);
    if(original.length===words.length && original.every(({word},i)=>word===words[i].word)){
      for(const part of componentCards(card))add(part);
    }else if(original.length===words.length+1 && articles.has(original[0].word) &&
        words.every(({word},i)=>word===original[i+1].word)){
      const links=decomposition(card);
      if(links && !links.fixed && links.parts[0].card?.pos==='Article')
        for(const part of links.parts.slice(1))add(part.card);
    }
  }
  // A generated/support slot takes precedence over a spelling match. Its
  // bilingual identity was selected by the author, not by the prose reader.
  for(const slot of support || [])if(slot.card && slot.surface)
    bind(slot.card.source || slot.card,slot.surface,slot.start);
  if(focus && (decomposition(focus) || reviewedPatternParts(focus).length))bind(focus.source || focus);
  for(const target of targets){
    const card=target.source || target;
    bind(card);
    for(const [surface] of card.agreement || [])bind(card,surface);
  }
  if(translation){
    const exact=single(text,translation);
    if(exact)bind(exact);
  }
  if(!occupied.size && !translation){
    const whole=completeUtterance(spoken,st.notebook?.cards);
    if(whole)bind(whole);
  }
  // A reviewed phrase embedded in running text must supersede conflicting
  // readings for its constituent tokens. Retain the scanner's checks for
  // negation, time and ambiguous uses such as "la entrada del museo".
  const read=()=>sentenceCards(st,text,{occupied});
  if(occupied.size<spoken.length){
    let loose=read();
    const before=occupied.size;
    const phrases=loose.filter(c=>c.es.includes(' ') && decomposition(c));
    for(const card of phrases.sort((a,b)=>b.es.length-a.es.length))bind(card,card.es,undefined,true);
    if(occupied.size!==before)loose=read();
    for(const card of loose)add(card);
  }
  return [...found.values()];
}

// Store no transcript. Repeated mentions within one turn count only once.
// A supporting word shares the review clock but keeps its own production channel.
export function observeSentence(st,text,{kind='shown',exclude,matched,helped,targets=[],support,translation}={}){
  const focus=typeof exclude==='object' && matched==null?exclude:null;
  const options={focus,targets,support,translation,helped};
  const whole=focus?.es && text && normalize(text)===normalize(focus.es) && decomposition(focus);
  const cards=kind==='context' || whole?productionCards(st,text,options):sentenceCards(st,text,{support,translation});
  // A partially correct answer can contain several independent successes.
  // Require the same reviewed sense in the model and in the actual answer.
  const keys=matched!=null && new Set(productionCards(st,matched,options).map(keyFor));
  const skip=exclude && (typeof exclude==='string'?exclude:keyFor(exclude.source||exclude));
  for(const card of cards){
    if(helped?.has(keyFor(card)) || keyFor(card)===skip || (keys && !keys.has(keyFor(card))))continue;
    if(kind==='context')recordContext(st,card);
    else observe(st,card,kind==='guided'?'guided':'mention');
  }
  return cards;
}
export function recordContext(st,card){
  recordWord(st,card,'context',Date.now(),true);
}
export { wordStrength };

// Weight one opportunity per alternative. Common words cannot influence
// this choice, and longer replies don't win just for having more words.
export function contextWeight(st,cards){
  let best=1;
  for(const card of cards){
    if(needsMeaning(st,card) || resting(st,card))continue;
    const e=evidenceFor(st,card);
    if(e.missed && !e.knownDue)return 5;
    // Reserve the highest priority for an actual miss. An exposure earns
    // no points, but it does not outrank a word the learner just missed.
    best=Math.max(best,Math.min(4.5,5-wordStrength(st,card)/20));
  }
  return best;
}
export function contextWeights(st,groups){
  const counts=new Map();
  for(const group of groups)for(const key of new Set(group.map(keyFor))){
    counts.set(key,(counts.get(key)||0)+1);
  }
  return groups.map(group=>contextWeight(st,group.filter(c=>counts.get(keyFor(c))<groups.length)));
}
