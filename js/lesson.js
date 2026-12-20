// One short application for each vocabulary set. Every answer is a word or phrase
// from the same set. Keep the full French intention visible throughout.
import { places } from './catalog.js';
import { VERBS } from './verbs.js';
import { family, conjugate, regular } from './conjugate.js';

export const slugs = ['cafe','bus','salsa','gym'];
const tasks = [
  [
    ['Un café noir sans sucre, s’il vous plaît.', 'Un tinto ___ azúcar, por favor.', 'sin'],
    ['Vous me passez les glaçons, s’il vous plaît ?', '¿Me pasa ___, por favor?', 'el hielo'],
    ['Une galette de maïs, s’il vous plaît.', '___, por favor.', 'una arepa'],
    ['Vous m’apportez l’addition, s’il vous plaît ?', '¿Me trae ___, por favor?', 'la cuenta'],
  ],
  [
    ['Où est l’arrêt de bus ?', '¿___ está el paradero?', 'dónde'],
    ['Je cherche le guichet.', 'Busco ___.', 'la taquilla'],
    ['Où dois-je changer de bus ?', '¿Dónde hago ___?', 'el transbordo'],
  ],
  [
    ['On va sur la piste de danse ?', '¿Vamos a ___?', 'la pista de baile'],
    ['Comment s’appelle la chanson ?', '¿Cómo se llama ___?', 'la canción'],
  ],
  [
    ['Les poids sont libres ?', '¿Están libres ___?', 'las pesas'],
    ['Où ai-je laissé la serviette ?', '¿Dónde dejé ___?', 'la toalla'],
    ['Je m’entraîne trois fois par semaine.', 'Entreno ___.', 'tres veces por semana'],
    ['On se retrouve à l’entrée du parc.', 'Nos vemos ___.', 'en la entrada del parque'],
  ],
];
// On replay, vary the target using a reviewed bilingual example. Only
// mask a whole headword, including its article, when the spelling fits.
export function application(place, round, attempt = 0) {
  const [fr, sentence, es] = tasks[place][round];
  const completed = sentence.replace('___',es).replace(/^(¿?)(\p{L})/u,(_,q,c)=>q+c.toUpperCase());
  const items = places[place].rounds[round].items;
  const choices = [{fr, es, example:completed, cue:sentence}];
  for (const card of items) {
    if (card.es === es) continue;
    const index = card.example.toLowerCase().indexOf(card.es.toLowerCase());
    if (index < 0) continue;
    const before = card.example.slice(0,index);
    const after = card.example.slice(index+card.es.length);
    if (/\p{L}$/u.test(before) || /^\p{L}/u.test(after)) continue;
    choices.push({fr:card.translation, es:card.es, example:card.example, cue:before+'___'+after});
  }
  return {...choices[attempt % choices.length], options:items.map(c=>c.es)};
}

export function readPlace(settings, slug) {
  const index = Math.max(0, slugs.indexOf(slug));
  const place = places[index];
  const cursor = settings['round.' + slugs[index]];
  const round = Number.isInteger(cursor) && place.rounds[cursor] ? cursor : (place.defaultRound ?? 0);
  return {place,index,slug:slugs[index],round};
}

// A learner can encounter a family via the course OR demonstrate it in drills.
// Check the particular form before fading help (e.g. llegar → llegué).
export function guidance(st, inf, tense, person) {
  const verb = VERBS.find(v=>v.inf===inf) || {inf};
  if (regular(verb,tense)[person] !== conjugate(verb,tense)[person]) return 'exception';
  const ending = family(verb);
  const round = ['ar','er','ir'].indexOf(ending);
  const threshold = {pres:1+round,pret:13+round,irA:9,fut:21}[tense];
  if (st.course >= threshold) return 'known';
  const forms = new Set(), verbs = new Set();
  for(const [key, row] of Object.entries(st.items)){
    const [base,time,f] = key.split('|');
    if (time!==tense || row?.g!==3 || !/^[0-4]$/.test(f)) continue;
    const v = VERBS.find(entry=>entry.inf===base);
    if (!v || family(v)!==ending || regular(v,tense)[+f]!==conjugate(v,tense)[+f]) continue;
    forms.add(f);
    verbs.add(base);
  }
  return forms.size>=3 && verbs.size>=2 ? 'known' : 'new';
}
