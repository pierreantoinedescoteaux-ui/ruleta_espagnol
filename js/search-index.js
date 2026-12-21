import { packs } from './free-data.js';
import { topics, places, activities, uniqueCards } from './catalog.js';
import { goals } from './route-plan.js';
import { collections, metadata, sections, facets, wordClass } from './taxonomy.js';
import { units } from './course.js';
import { VERBS, TENSES } from './verbs.js';
import { conjugate } from './conjugate.js';

const clean = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
  .replace(/[^a-z0-9]+/g, ' ').trim();
const singular = s => s.length > 3 && s !== 'pays' ? s.replace(/s$/, '') : s;
const prefix = (word, term) => term === 'pays' ? word === term : word.startsWith(term);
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

add({kind:'sounds',title:'Prononciation · R et RR',subtitle:'Geste, mots et défi d’écoute'},
  'prononciation|pronunciation|phonétique|sons espagnols|r roulé|rr|rouler les r|pero perro|caro carro|trille|pronunciación', '', 7);

// Show all available subjects when the learner asks for the generator.
for (const {id,title} of packs) {
  const aliases = ['phrases libres','pratique libre','mix','dialogue libre','pratique continue','générateur','générateur de phrases',
    'phrase entière','à trous','freeform','free practice','sentence generator'];
  add({kind:'free', pack:id, title:'Pratique libre · '+title, subtitle:'Mix, mots, phrases et dialogue'},
    [...aliases,'phrases '+title,'phrases '+id].join('|'),'',4);
}

// A specific dialogue query must leave the guided venue route available.
for(const [pack,term] of [['gym','gym'],['salsa','salsa'],['theme-17','café'],['theme-21','animaux'],['theme-26','durée'],['facet-category-Oiseaux','oiseaux']]){
  add({kind:'free',pack,title:'Dialogue libre · '+term[0].toUpperCase()+term.slice(1),subtitle:'Conversation · Pratique libre'},
    ['dialogue libre','conversation','conversation libre'].map(s=>s+' '+term).join('|'),'',12);
}

// Specific queries keep existing generic shortcuts short and leave the venue
// itself first for a plain search such as "gym".
for(const [pack,name] of [['gym','Salle de sport'],['salsa','Salsa']]){
  const aliases=['générateur','pratique libre','à trous','phrase entière','mix','libre']
    .flatMap(term=>[term+' '+pack,pack+' '+term]);
  add({kind:'free',pack,title:'Pratique libre · '+name,subtitle:'Mix, mots et phrases'},aliases.join('|'),'',8);
}

const modeTerms = new Map();
for (const {id, label, aliases} of activities) {
  modeTerms.set(id, words(clean(label + ' ' + aliases)));
  add({kind:'mode', mode:id, title:label, subtitle:'Dernier lieu visité'}, aliases, '', 7);
}
places.forEach(place => {
  const {slug, icon, aliases, label} = place;
  add({kind:'venue', slug, icon, title:label, subtitle:place.title}, aliases, place.note, 15);
  for (const activity of activities) {
    const names = aliases.split('|').map(name => activity.label + ' ' + name);
    if (activity.id === 'talk' && place.talkAliases) names.push(place.talkAliases);
    add({kind:'mode', mode:activity.id, slug, icon, title:activity.label+' · '+label, subtitle:activity.hint},
      names.join('|')+'|'+activity.aliases, '', 6);
  }
  place.rounds.forEach(({title, items, aliases}, round) => {
    add({kind:'venue', slug, icon, round, title, subtitle:label + ' · Objectif ' + (goals(place).indexOf(round) + 1)},
      aliases, items.map(x => x.es + ' ' + x.fr).join(' '), 8);
  });
});

for (const [hash, title, aliases] of [
  ['#carte','Carte de Colombie','carte|aventure|parcours|map|adventure|leçons|grammaire|grammar'],
  ['#plaza','La plaza','plaza|situations|lieux|places'],
  ['#lexique','Lexique','vocabulaire|vocabulary|dictionary|dictionnaire|lexicon'],
  ['#erreurs','Mes erreurs','erreurs|mistakes|errors|fautes'],
  ['#reglages','Réglages','paramètres|settings|son|musique de fond|audio|micro|options'],
]) add({kind:'page', hash, title, subtitle:'Navigation'}, aliases, '', 13);
add({kind:'roulette', title:'Roulette libre', subtitle:'Conjugaison au hasard'}, 'roulette|ruleta|free play|jeu libre|exercices|practice|pratiquer', '', 10);

for (const [section,[title,icon,aliases]] of sections) {
  add({kind:'section', section, icon, title, subtitle:'Lexique'}, aliases, '', 12);
}
const facetAliases = {
  Nom:'noms|nouns|noun|sustantivos', Verbe:'verb|verbs|verbos',
  Adjectif:'adjectifs|adjective|adjectives', Pronom:'pronouns|pronombres',
  'Repas et boissons':'food|food and drink|alimentation|nourriture|comida',
  'Sport et santé':'sport|health|santé|salud',
  'Musique et danse':'music and dance|musique|music|música',
  Musique:'música|music', Danse:'baile|dance',
  Durées:'durations|duraciones', Calendrier:'calendar|calendario', Oiseaux:'birds|bird|oiseau|pájaro|pájaros|aves', Mammifères:'mammals|mamíferos', Insectes:'insects|insectos',
  Invitations:'invite|inviter|invitaciones', 'Haut du corps':'upper body',
  'Jambes et pieds':'legs|feet', Boissons:'drinks|bebidas', 'État physique':'forme physique',
  Paiement:'payer|payment', Préposition:'preposition', Adverbe:'adverb|adverbio',
  Conjonction:'conjunction|conjunción', Questions:'question words|mots interrogatifs',
};
for (const {id,title,intro} of facets) {
  add({kind:'collection',collection:id,title,subtitle:intro},facetAliases[title], '', 1);
}
add({kind:'topic', group:'saved', title:'Favoris', subtitle:'Lexique · Mots enregistrés'}, 'mes mots|favorites|saved|étoiles|bookmarks', '', 12);
const topicNames = {
  [topics.findIndex(t=>t.title==='Les couleurs')]: 'couleurs|couleur|colors|colours|colores',
  19: 'body parts|body part|body|corps|parties du corps|partie du corps|cuerpo|partes del cuerpo',
  20: 'paysage|paysages|landscape|landscapes|nature|naturaleza|paisaje|paisajes',
  26: 'heure|durée|heure et durée|time|time and duration|tiempo|horas|minutos|minutes',
  21: 'animal|animaux|animals|animales|faune|wildlife',
};
for (const {id,title,intro,aliases} of collections) {
  add({kind:'collection', collection:id, title, subtitle:'Lexique · '+intro},aliases.join('|'), '', 7);
}
export const cardAliases = new Map([['el pie', 'feet|pies|pieds|los pies|les pieds']]);
const cards = new Set(uniqueCards);
topics.forEach((topic, group) => {
  add({kind:'topic', group, title:topic.title, subtitle:'Lexique · ' + topic.items.length + ' fiches'},
    topicNames[group], topic.intro || '', topicNames[group] ? 14 : 4);
  topic.items.forEach((card, item) => {
    if (!cards.has(card)) return;
    const {es, fr, en, example, translation, englishExample, tip} = card;
    const {pos, family, category, tags} = metadata(card);
    add({kind:'card', group, item, title:es, subtitle:fr + ' · ' + topic.title},
      [es.replace(/^(el|la|los|las|un|una) /i,''),fr,fr.replace(/^(?:(?:le|la|les|un|une|des) |l[’'])/i,''),en,cardAliases.get(es)].join('|'),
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

function ranked(query) {
  const text = clean(query || '');
  if (!text) return [];
  const terms = words(text);
  const original = query.trim().toLowerCase().normalize();
  const subject = subjects.findIndex(names => names.some(name => text.startsWith(clean(name) + ' ')));
  const predicate = text.slice(text.indexOf(' ') + 1);
  const results = [];
  for (const {hit, names, keys, body, boost, forms} of index) {
    if(hit.kind==='free' && !packs.some(p=>p.id===hit.pack) && !names.includes(text))continue;
    if (hit.kind==='free' && !names.includes(text) &&
        !terms.some(t=>['libre','generateur','freeform','generator','phrase'].includes(t))) continue;
    // Keep plain venue searches focused even as more activities are added.
    if (hit.kind === 'mode' && hit.slug) {
      const modes = modeTerms.get(hit.mode);
      if (terms.every(term => modes.includes(term))) continue;
      if (!names.includes(text) && !terms.some(term => modes.includes(term))) continue;
    }
    const match = terms.every(term => keys.includes(term));
    let score = names.includes(text) ? 100 : match ? 80 :
      terms.every(term => keys.some(k => prefix(k,term))) ? 65 :
      terms.every(term => keys.some(k => prefix(k,term)) || body.some(k => prefix(k,term))) ? 25 : 0;
    if (forms.length && score < 100) {
      const exact = forms.find(f => f.original === original) || forms.find(f => f.text === text)
        || forms.find(f => f.person === subject && f.text === predicate);
      const form = exact || (text.length >= 3 && forms.find(f => prefix(f.text,text)));
      if (form && (exact || score < 60)) {
        results.push({score:exact ? 109 : 60, hit:{...hit, tense:form.tense, person:form.person,
          subtitle:form.original + ' · ' + TENSES[form.tense].fr + ' · ' + hit.subtitle}});
        continue;
      }
    }
    if (score && hit.kind==='free') {
      const mode = text.includes('dialogue') || text.includes('conversation') ? 'talk' : text.includes('entiere') ? 'full' :
        text.includes('trous') ? 'gap' : 'mix';
      results.push({score:score + boost, hit:{...hit,mode}});
    } else if (score) results.push({score:score + boost, hit});
  }
  return results.sort((a,b) => b.score - a.score);
}

// Keep full matches available to catalog checks. Only suggestions reach global search.
export function search(query) {
  return ranked(query).map(result => result.hit);
}

const groups = new Map([...collections, ...facets].map(group => [group.id, group]));
const topicHits = new Map(destinations.filter(h=>h.kind==='topic').map(h=>[h.group,h]));
const cardsFor = hit => groups.get(hit.collection)?.items || topics[hit.group]?.items;
const sameCards = (a,b) => a && b && a.length===b.length && a.every(item=>b.includes(item));

// Resolve a grammatical filter against an existing theme. Keep just the IDs
// in history so the same subset drives browsing and practice after Back.
function typedTopic(text) {
  const parts = text.split(' ');
  if (parts.length < 2) return;
  for (const i of [0,parts.length-1]) {
    const pos = wordClass(parts[i]);
    if (!pos) continue;
    const theme = parts.filter((_,j)=>j!==i).join(' ');
    for (const {hit,score} of ranked(theme)) {
      if (score < 100) break;
      if (!['topic','collection'].includes(hit.kind)) continue;
      const items = cardsFor(hit)?.filter(item=>metadata(item).pos===pos);
      if (!items?.length) continue;
      return {...hit, pos, subtitle:pos+' · '+items.length+(items.length===1?' fiche':' fiches')};
    }
  }
}

const verbCards = new Map(destinations.filter(hit => hit.kind==='card' && verbs.has(hit.title))
  .map(hit => [hit.title, hit]));

// An item index is local to its destination. Recompute it when a matching
// facet is more specific than the source topic. Never pick a verb for fui.
function wordJump(results, text) {
  const exact = results.filter(row => row.score >= 100);
  const verbsFound = exact.filter(row => row.hit.kind === 'verb');
  if (verbsFound.length > 1) return;
  let card = verbCards.get(verbsFound[0]?.hit.inf);
  if (!card) {
    const candidates = (exact.length ? exact : results.filter(row => row.score >= 65))
      .filter(row => row.hit.kind === 'card');
    if (!exact.length && text.length >= 3 && candidates.length > 1) {
      // A specific headword prefix outranks incidental text inside a longer chunk.
      const heads=candidates.filter(({hit})=>{
        const {es,fr}=topics[hit.group].items[hit.item];
        return [es,fr].some(label=>clean(label).replace(/^(el|la|los|las|le|les|un|une|des|l) /,'').startsWith(text));
      });
      if(heads.length===1)return {...topicHits.get(heads[0].hit.group),item:heads[0].hit.item};
    }
    if (candidates.length !== 1 || (!exact.length && text.length < 3)) return;
    card = candidates[0].hit;
  }
  const item = topics[card.group].items[card.item];
  for (const {hit} of exact) {
    if (hit.kind !== 'topic' && hit.kind !== 'collection') continue;
    const i = cardsFor(hit)?.indexOf(item);
    if (i >= 0) return {...hit, item:i};
  }
  return {...topicHits.get(card.group), item:card.item};
}

export function suggestions(query) {
  const text = clean(query || '');
  if (!text) return [];
  const filtered = typedTopic(text);
  if (filtered) return [filtered];
  const results = ranked(query);
  if (['running','jogging','course a pied','correr'].includes(text)) {
    results.sort((a,b)=>Number(b.hit.collection==='course')-Number(a.hit.collection==='course'));
  }
  const jump = wordJump(results, text);
  const shortlist = [];
  const add = hit => {
    if (shortlist.length >= 4) return;
    if (hit.kind==='topic' && hit.item==null && topics[hit.group]?.pack &&
        shortlist.some(other=>cardsFor(other)?.length && collections.some(c=>
          c.id===other.collection && c.pack===topics[hit.group].pack))) return;
    if (shortlist.some(row=>row.title===hit.title && row.kind===hit.kind ||
        sameCards(cardsFor(row),cardsFor(hit)))) return;
    shortlist.push(hit);
  };
  // An exact destination should not compete with a long tail of prefix hits.
  const best = results[0]?.score || 0;
  const threshold = best>=100 ? 100 : best>=80 ? 80 : 65;
  // Prioritize named themes and actions. Exact verb forms can open their
  // table, but fragments and examples should never flood the list.
  for (const {hit,score} of results) {
    if (score < threshold) break;
    if (hit.kind==='card') continue;
    if (jump && ['topic','collection','verb'].includes(hit.kind)) add(jump);
    if (hit.kind==='verb' && score<100) continue;
    if (hit.kind==='drill' && hit.tense && score<100 &&
        shortlist.some(row=>row.kind==='drill' && row.irregular===hit.irregular && !row.tense)) continue;
    if (hit.kind==='unit' && hit.round!=null && score<100) continue;
    if (hit.kind==='venue' && hit.round!=null && score<100 &&
        shortlist.some(row=>row.kind==='venue' && hit.slug===row.slug)) continue;
    add(hit);
  }
  if (jump) add(jump);
  // A specific word points to its parent topic. Highlight a precise match
  // inside the book, never put a stack of individual words in global results.
  if (!shortlist.length) {
    for (const {hit,score} of results) {
      if (score < threshold) break;
      if (hit.kind!=='card') continue;
      const topic = topicHits.get(hit.group);
      add(score>=100 ? {...topic, item:hit.item} : topic);
    }
  }
  return shortlist.map(hit => {
    if (hit.kind==='topic' && topics[hit.group]?.pack && shortlist.some(row=>row.kind==='venue' && row.title===hit.title)) {
      return {...hit,title:'Conversation · '+hit.title};
    }
    if (hit.kind==='collection' && shortlist.some(row=>row.kind==='venue' && row.title===hit.title)) {
      return {...hit, title:'Vocabulaire · '+hit.title};
    }
    return hit;
  });
}
