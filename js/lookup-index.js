// Search cues for reviewed cards. Keep homonyms and personal notes separate.
// These synonyms help retrieve the card. They never become grading variants.
import { accepts } from './filter-menu.js';
import { metadata } from './taxonomy.js';
import { catalogSense } from './notebook.js';
import { keyFor } from './stars.js';
import { uniqueCards } from './catalog.js';
import { byFrequency } from './frequency.js';
const english=new Map(Object.entries({
  abrir:'open',almorzar:'have lunch',aprender:'learn',ayudar:'help',bailar:'dance',beber:'drink',buscar:'look for|search',
  caminar:'walk',cantar:'sing',cocinar:'cook',comer:'eat',comprar:'buy',conocer:'meet|know',
  creer:'believe',dar:'give',deber:'have to|must|owe',decir:'say|tell',dejar:'leave',descansar:'rest',
  dormir:'sleep',empezar:'start|begin',encontrar:'find',entender:'understand',escribir:'write',escuchar:'listen',
  esperar:'wait|hope',estar:'be',estudiar:'study',hablar:'speak|talk',hacer:'do|make',ir:'go',
  jugar:'play',leer:'read',llamar:'call',llegar:'arrive',llevar:'carry|take',manejar:'drive',
  mirar:'watch|look',nadar:'swim',necesitar:'need',oír:'hear',pagar:'pay',pasar:'pass|spend',
  pedir:'order|ask for',pensar:'think',perder:'lose',poder:'can|be able to',poner:'put',preferir:'prefer',
  preguntar:'ask|ask a question',querer:'want',recordar:'remember',saber:'know',salir:'go out|leave',
  seguir:'follow|continue',sentir:'feel',ser:'be',tener:'have',tomar:'take|drink',trabajar:'work',
  traer:'bring',usar:'use',venir:'come',ver:'see',viajar:'travel',visitar:'visit',vivir:'live',volver:'return|come back',
  correr:'run|running',trotar:'jog|jogging',entrenar:'train|work out',desacelerar:'slow down',
  estirar:'stretch',calentar:'warm up',parar:'stop','a un ritmo suave':'easy pace|pace',
  'los tenis de correr':'running shoes|sneakers','la gorra':'cap','la botella de agua':'water bottle',
  'la distancia':'distance','la velocidad promedio':'average speed','el desnivel':'elevation gain',
  'el tiempo final':'finish time','la alegría':'joy','la rabia':'anger','la tristeza':'sadness',
  'el miedo':'fear',feliz:'happy',nerviosa:'nervous',preocupada:'worried',tranquila:'calm',
  'tu apoyo':'support','un abrazo':'hug','tus consejos':'advice','el cansancio':'fatigue|tiredness',
  'la sorpresa':'surprise','la presión':'pressure','qué alivio':'what a relief','respirar hondo':'take a deep breath',
  'una galleta':'cookie|biscuit','un café con leche':'coffee with milk','una limonada de coco':'coconut lemonade',
  'un chocolate caliente':'hot chocolate','un pan de queso':'cheese bread','un cruasán':'croissant',
  'una porción de torta':'slice of cake','en la terraza':'terrace','junto a la ventana':'by the window',
  'a la sombra':'shade',suave:'mild',amargo:'bitter',dulce:'sweet',fuerte:'strong',
}));
const cues=new Map(uniqueCards.flatMap(card=>{
  const terms=english.get(card.es)?.split('|');
  if(!terms)return [];
  if(/^[a-záéíóúñ]+[aeií]r$/u.test(card.es))terms.push(...terms.map(term=>'to '+term));
  return [[card,terms]];
}));
import { cardAliases } from "./search-index.js";
// Search the learner's own cards, the curated lexicon and optional dictionary
// suggestions together. An omitted accent helps matching but never merges senses.
const clean = s => s.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const strip = s => s.replace(/^(?:el|los|las|un|una|unos|unas|le|la|les|des|une|l|an|a|the) /,'');
const fold = s => s.normalize('NFD').replace(/n\u0303/g,'ñ').replace(/\p{M}/gu,'').replaceAll('œ','oe');
function identity(item){
  const known=catalogSense(item);
  if(known)return keyFor(known);
  return [item.es,item.fr,item.pos || ''].map(s=>s.toLowerCase().normalize('NFC').trim()).join('\n');
}

export function lookupLabels(card) {
  const terms=card.id?.startsWith('mine-') ? null : cardAliases.get(card.es);
  return [card.es,card.fr,card.en,...(cues.get(card) || []),...(terms?.split('|') || [])].filter(Boolean);
}

export function lookupWords(query, cards, suggestions = [], frequency='',{pos=[],exclude=[]}={}) {
  const raw = clean(query);
  const filtered=!!(frequency || pos.length || exclude.length);
  const browse=filtered && !query.trim();
  const fits=card=>accepts(v=>v===(card.pos || metadata(card).pos),pos,exclude);
  if (!raw && !browse) return [];
  const key = fold(raw);
  function rank(value) {
    const text = clean(value);
    if (text===raw || strip(text)===raw) return 0;
    const label = fold(text);
    if (label===key || strip(label)===strip(key)) return 1;
    if (key.length<2) return Infinity;
    if (label.startsWith(key) || strip(label).startsWith(key)) return 2;
    if (label.includes(' '+key)) return 3;
    return Infinity;
  }

  const seen = new Set();
  const rows = [];
  for (const card of cards) {
    if(!fits(card))continue;
    const score = browse ? 0 : Math.min(...lookupLabels(card).map(rank));
    if (!Number.isFinite(score)) continue;
    const source = card.id?.startsWith('mine-') ? 'personal' : 'lexicon';
    const id = identity(card);
    if (seen.has(id)) continue;
    seen.add(id);
    rows.push({card, source, score});
  }
  for (const card of suggestions) {
    if(!fits(card))continue;
    const id = identity(card);
    if (seen.has(id)) continue;
    seen.add(id);
    const score = browse ? 0 : Math.min(rank(card.es), rank(card.fr.replace(/ \(Colombie\)$/,'')), 4);
    rows.push({card, source:'dictionary', score:score+0.5});
  }
  rows.sort((a,b)=>a.score-b.score);
  return filtered ? byFrequency(rows,frequency) : rows.slice(0,8);
}
