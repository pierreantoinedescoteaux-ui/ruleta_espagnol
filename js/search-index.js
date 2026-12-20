import { topics, places, uniqueCards } from './catalog.js';
import { slugs } from './lesson.js';
import { goals } from './route-plan.js';
import { collections, metadata, sections, facets } from './taxonomy.js';
import { units } from './course.js';
import { VERBS, TENSES } from './verbs.js';
import { conjugate } from './conjugate.js';

const clean = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
  .replace(/[^a-z0-9]+/g, ' ').trim();
const singular = s => s.length > 3 ? s.replace(/s$/, '') : s;
const words = s => s.split(' ').map(singular);
const subjects = [['yo'], ['tú'], ['él','ella','usted'], ['nosotros','nosotras'], ['ellos','ellas','ustedes']];
const index = [];
export const destinations = [];

// Keep the UI payload separate from search-only keywords and examples.
function add(hit, aliases = '', details = '', boost = 0, forms = []) {
  const names = [hit.title, ...aliases.split('|')].map(clean).filter(Boolean);
  const keys = words(names.join(' '));
  destinations.push(hit);
  index.push({ hit, names, keys, boost, forms,
    body: words(clean(hit.subtitle + ' ' + details)) });
}

const venueNames = [
  'café|cafetería|coffee|coffee shop|boisson|prendre un café',
  'bus|autobus|transport|gare routière|terminal|directions|prendre le bus',
  'danse|danser|baile|dance|dancing|salsa|bachata',
  'gym|jim|gimnasio|salle de sport|sport|musculation|workout|fitness|exercise',
];
const gymGoals = {
  0: 'gym equipment|machines|matériel de sport',
  1: 'workout routine|reps|séries',
  2: 'gym conversation|gym conversations|conversation gym|conversation à la salle|parler à la salle|gym talk',
  3: 'running|jogging|courir|course à pied|footing|correr|run',
};
places.forEach((place, i) => {
  const slug = slugs[i];
  add({kind:'venue', slug, title:place.label, subtitle:place.title}, venueNames[i], place.note, 15);
  const talkNames = (venueNames[i] || slug).split('|').flatMap(name=>['dialogue '+name,'conversation '+name,'parler au '+name]);
  if (slug==='gym') talkNames.push('parler de course','running conversation','dialogue sport','discuter au gym');
  add({kind:'mode', mode:'talk',slug,title:'Dialogue · '+place.label, subtitle:'Discuter en espagnol'},talkNames.join('|'),'',6);
  place.rounds.forEach(({title, items}, round) => {
    add({kind:'venue', slug, round, title, subtitle:place.label + ' · Objectif ' + (goals(place).indexOf(round) + 1)},
      slug === 'gym' ? gymGoals[round] : '', items.map(x => x.es + ' ' + x.fr).join(' '), 8);
  });
});

for (const [hash, title, aliases] of [
  ['#carte','Carte de Colombie','carte|aventure|parcours|map|adventure|leçons|grammaire|grammar'],
  ['#plaza','La plaza','plaza|situations|lieux|places'],
  ['#lexique','Lexique','vocabulaire|vocabulary|dictionary|dictionnaire|lexicon'],
  ['#erreurs','Mes erreurs','erreurs|mistakes|errors|fautes'],
  ['#reglages','Réglages','paramètres|settings|son|musique|audio|micro|options'],
]) add({kind:'page', hash, title, subtitle:'Navigation'}, aliases, '', 13);
for (const [mode, title, aliases] of [
  ['talk','Conversation','dialogue|parler|talk|speaking'],
  ['sprint','Sprint','chrono|speed|rapidité'],
  ['phrases','Phrases','phrase|traduction|sentence|production'],
]) add({kind:'mode', mode, title, subtitle:'Dernier lieu visité'}, aliases, '', 7);
add({kind:'roulette', title:'Roulette libre', subtitle:'Conjugaison au hasard'}, 'roulette|ruleta|free play|jeu libre|exercices|practice|pratiquer', '', 10);

for (const [section,[title,icon,aliases]] of sections) {
  add({kind:'section', section, icon, title, subtitle:'Lexique'}, aliases, '', 12);
}
const facetAliases = {
  Oiseaux:'birds|pájaros|aves', Mammifères:'mammals|mamíferos', Insectes:'insects|insectos',
  Invitations:'invite|inviter|invitaciones', 'Haut du corps':'upper body',
  'Jambes et pieds':'legs|feet', Boissons:'drinks|bebidas', 'État physique':'forme physique',
  Paiement:'payer|payment', Préposition:'preposition', Adverbe:'adverb|adverbio',
  Conjonction:'conjunction|conjunción', Questions:'question words|mots interrogatifs',
};
for (const {id,title,intro} of facets) {
  add({kind:'collection',collection:id,title,subtitle:intro},facetAliases[title], '', 1);
}
add({kind:'topic', group:'saved', title:'Mes mots', subtitle:'Lexique · Favoris'}, 'favoris|favorites|saved|étoiles|bookmarks', '', 12);
const topicNames = {
  19: 'body parts|body part|body|corps|parties du corps|partie du corps|cuerpo|partes del cuerpo',
  20: 'paysage|paysages|landscape|landscapes|nature|naturaleza|paisaje|paisajes',
  21: 'animal|animaux|animals|animales|faune|wildlife',
};
for (const {id,title,intro,aliases} of collections) {
  add({kind:'collection', collection:id, title, subtitle:'Lexique · '+intro},aliases.join('|'), '', 7);
}
const cards = new Set(uniqueCards);
topics.forEach((topic, group) => {
  add({kind:'topic', group, title:topic.title, subtitle:'Lexique · ' + topic.items.length + ' fiches'},
    topicNames[group], topic.intro || '', topicNames[group] ? 14 : 4);
  topic.items.forEach((card, item) => {
    if (!cards.has(card)) return;
    const {es, fr, en, example, translation, englishExample, tip} = card;
    const {pos, family, category, tags} = metadata(card);
    add({kind:'card', group, item, title:es, subtitle:fr + ' · ' + topic.title},
      [es.replace(/^(el|la|los|las|un|una) /i,''),fr,en].join('|'),
      [example,translation,englishExample,tip,pos,family,category,...tags].join(' '), 5);
  });
});

const tenseNames = {
  pres:'présent|presente|present tense', pret:'passé|pasado|pretérito|preterite|past|past tense|passé simple',
  fut:'futur simple|futuro|future|futur', irA:'futur proche|near future|ir a',
  cond:'conditionnel|condicional|conditional',
};
for (const irregular of [false,true]) {
  const title = irregular ? 'Verbes irréguliers' : 'Conjugaison';
  add({kind:'drill', irregular, title, subtitle:'Choisir un temps'}, irregular
    ? 'irrégulier|irréguliers|irregular|irregular verbs|irregulares'
    : 'conjuguer|conjugación|conjugation|conjugate|réviser les verbes', '', 16);
  for (const [tense, data] of Object.entries(TENSES)) {
    if (irregular && tense === 'irA') continue;
    const label = data.fr.split(' (')[0];
    const aliases = tenseNames[tense].split('|').map(name => irregular ? name + ' irréguliers' : name);
    add({kind:'drill', irregular, tense, title:title + ' · ' + label, subtitle:'Pratique ciblée'},
      aliases.join('|'), irregular ? 'irregular verbs' : 'regular verbs réguliers', 8);
  }
}
units.forEach((u, unit) => {
  const subtitle = 'Parcours · Unité ' + (unit + 1);
  add({kind:'unit', unit, title:u.title, subtitle}, 'unité ' + (unit+1), u.tip, 6);
  [...u.rounds, {title:'Défi',verbs:[]}].forEach(({title,verbs}, round) => {
    add({kind:'unit',unit,round,title,subtitle:u.title + ' · Étape ' + (round+1)},
      round === 3 ? 'boss|challenge' : '', verbs.join(' '));
  });
});

const verbAliases = {
  ser:'to be', estar:'to be', tener:'to have', hacer:'to do|to make', ir:'to go', poder:'can|to be able',
  decir:'to say', querer:'to want', saber:'to know', venir:'to come', dar:'to give', ver:'to see',
  salir:'to leave|to go out', llegar:'to arrive', hablar:'to speak', comer:'to eat', vivir:'to live',
  tomar:'to take|to drink', bailar:'to dance', pagar:'to pay', pedir:'to order', viajar:'to travel',
  aprender:'to learn', leer:'to read', dormir:'to sleep', escribir:'to write', trabajar:'to work',
};
// The gym sheet also teaches entrenar, outside the free roulette pool.
const verbs = new Map(VERBS.map(v => [v.inf, v]));
for (const {verb, verbFr} of places) {
  if (!verbs.has(verb)) verbs.set(verb, {inf:verb, fr:verbFr});
}
for (const v of verbs.values()) {
  const forms = Object.keys(TENSES).flatMap(tense => conjugate(v,tense).map((text,i) =>
    ({text:clean(text), original:text, tense, person:i})));
  add({kind:'verb', inf:v.inf, tense:'pres', title:v.inf, subtitle:v.fr + ' · Conjugaison'},
    [v.fr.split(' (')[0],verbAliases[v.inf]].join('|'), 'verbe verb', 13, forms);
}

export function search(query) {
  const text = clean(query || '');
  if (!text) return [];
  const terms = words(text);
  const original = query.trim().toLowerCase().normalize();
  const subject = subjects.findIndex(names => names.some(name => text.startsWith(clean(name) + ' ')));
  const predicate = text.slice(text.indexOf(' ') + 1);
  const results = [];
  for (const {hit, names, keys, body, boost, forms} of index) {
    const match = terms.every(term => keys.includes(term));
    let score = names.includes(text) ? 100 : match ? 80 :
      terms.every(term => keys.some(k => k.startsWith(term))) ? 65 :
      terms.every(term => keys.some(k => k.startsWith(term)) || body.some(k => k.startsWith(term))) ? 25 : 0;
    if (forms.length && score < 100) {
      const exact = forms.find(f => f.original === original) || forms.find(f => f.text === text)
        || forms.find(f => f.person === subject && f.text === predicate);
      const form = exact || (text.length >= 3 && forms.find(f => f.text.startsWith(text)));
      if (form && (exact || score < 60)) {
        results.push({score:exact ? 109 : 60, hit:{...hit, tense:form.tense, person:form.person,
          subtitle:form.original + ' · ' + TENSES[form.tense].fr + ' · ' + hit.subtitle}});
        continue;
      }
    }
    if (score) results.push({score:score + boost, hit});
  }
  return results.sort((a,b) => b.score - a.score).map(result => result.hit);
}
