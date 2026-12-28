import { grammarShortcut } from './grammar-order.js';
import { journeys } from './journey-data.js';
import { topicTitle } from './topic-art.js';
import { lessons } from './rule-data.js';
import { packs } from './free-data.js';
import { topics, places, activities, uniqueCards } from './catalog.js';
import { goals } from './route-plan.js';
import { facetAliases, subjectAliases, extraLabels, collections, metadata, sections, facets, wordClass } from './taxonomy.js';
import { units } from './course.js';
import { catalogVerbs, resolveVerb } from './verb-roster.js';
import { TENSES } from './verbs.js';
import { conjugate } from './conjugate.js';
import { verbExchanges } from './sentences.js';

const clean = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
  .replace(/[^a-z0-9]+/g, ' ').trim();
const singular = s => s.length > 3 && s !== 'pays' ? s.replace(/s$/, '') : s;
const prefix = (word, term) => term === 'pays' ? word === term : word.startsWith(term);
const words = s => s.split(' ').map(singular);
const subjects = [['yo'], ['tú'], ['él','ella','usted'], ['nosotros','nosotras'], ['ellos','ellas','ustedes']];
const index = [];
export const destinations = [];

// Keep the UI payload separate from search-only keywords and examples.
function add(hit, aliases = '', details = '', boost = 0, forms = [], destination=index) {
  const names = [hit.title, ...aliases.split('|')].map(clean).filter(Boolean);
  const keys = words(names.join(' '));
  if(destination===index)destinations.push(hit);
  destination.push({ hit, names, keys, boost, forms,
    body: words(clean(hit.subtitle + ' ' + details)) });
}

add({kind:'mywords',title:'Mes mots',subtitle:'Vocabulaire et progression'},
  'mes mots|tous mes mots|mon vocabulaire|my words|mis palabras|mots appris','',8);
for(const j of journeys){
  add({kind:'session',id:j.id,title:j.title,subtitle:'Ma séance · '+j.stages.length+' étapes',art:j.art},
    'ma séance|séance|séance guidée|séance '+j.title+'|'+j.stages.map(s=>s.title).join('|'),'',4);
}
add({kind:'meeting',title:'Se revoir · Dialogue',subtitle:'Proposer une sortie',icon:'chats'},
  'se revoir|se retrouver|retrouver un ami|voir un ami|rendez-vous|prendre rendez-vous|inviter un ami|sortir ensemble|meeting up|meet up|quedar|volver a vernos','',8);
add({kind:'path',title:'Parler à Cali',subtitle:'Rencontre · course · heure · café'},
  'parcours guidé|parler à Cali|construire une phrase|former des phrases|guided path|parcours en phrases|parler espagnol|apprendre à parler','',8);
add({kind:'memory',title:'Mémoire',subtitle:'Tous mes mots vus'},
  'mémoire|mots vus|mes mots vus|révision globale|réviser mes mots|memory|all seen words|repaso global','',7);

add({kind:'rules',section:8,title:'Règles',subtitle:'Grammaire · quiz, mémoire et dialogues'},
  'règles|grammaire|grammar|règles et astuces|rules|astuces|raccourcis|reglas|tips|trucs|hacks', '', 10);
for(const lesson of lessons)add({kind:'rules',lesson:lesson.id,title:lesson.title,subtitle:lesson.group},
  lesson.aliases.join('|'),lesson.summary,4);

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
for(const [pack,term,...aliases] of [
  ['gym','gym'],['salsa','salsa'],['theme-17','café'],['theme-21','animaux'],['theme-26','durée'],
  ['theme-27','nombres'],['theme-28','quartier'],['facet-category-Famille et amis','famille'],
  ['facet-category-Oiseaux','oiseaux'],['theme-15','bus'],
  ['theme-29','randonnée','rando','hiking','senderismo','randonnée en groupe'],
  ['theme-30','faire connaissance','rencontres','meeting people','conocer gente','faire connaissance à Cali'],
  ['facet-category-Premier rendez-vous','premier rendez-vous','first date','primera cita'],
]){
  const prefixes=['dialogue libre','conversation','conversation libre'];
  // Leave “dialogue bus” and the other guided venue shortcuts intact.
  if(!places.some(place=>place.slug===pack || place.slug===clean(term)))prefixes.push('dialogue');
  add({kind:'free',pack,title:'Dialogue libre · '+term[0].toUpperCase()+term.slice(1),subtitle:'Conversation · Pratique libre'},
    [term,...aliases].flatMap(name=>prefixes.map(s=>s+' '+name)).join('|'),'',12);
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
  ['#carte','Carte de Colombie','carte|aventure|parcours|map|adventure|leçons'],
  ['#plaza','La plaza','plaza|situations|lieux|places'],
  ['#lexique','Lexique','vocabulaire|vocabulary|dictionary|dictionnaire|lexicon'],
  ['#erreurs','Mes erreurs','erreurs|mistakes|errors|fautes'],
  ['#reglages','Réglages','paramètres|settings|son|musique de fond|audio|micro|options'],
]) add({kind:'page', hash, title, subtitle:'Navigation'}, aliases, '', 13);
for(const [id,title,subtitle,icon,aliases] of [
  ['welcome','Découvrir Ruleta','Essai et point de départ','lightbulb','guide|aide|bienvenue|comment ça marche|onboarding|démarrer'],
  ['words','Mes acquis en vocabulaire','Indiquer les mots déjà connus','book-open','acquis|acquis mots|mots connus|coches'],
  ['verbs','Mes acquis en conjugaison','Choisir les temps déjà connus','pencil','acquis|acquis verbes|temps connus'],
  ['goal','Mon objectif','Choisir un rythme ou une date','clock-countdown','objectif|mon plan|plan de voyage|objectif quotidien']
]) add({kind:'tool',id,title,subtitle,icon},aliases,'',6);
add({kind:'page',hash:'#reglages',offline:true,title:'Hors ligne',subtitle:'Réglages · Télécharger et installer Ruleta'},
  'hors connexion|sans internet|hors ligne|mode avion|offline|installer|installer ruleta|télécharger ruleta|mode hors ligne|voix hors ligne|micro hors ligne|dictée|télécharger une voix|reconnaissance vocale','',2);
add({kind:'roulette', title:'Roulette libre', subtitle:'Conjugaison au hasard'}, 'roulette|ruleta|free play|jeu libre|exercices|practice|pratiquer', '', 10);

for (const [section,[title,icon,aliases]] of sections) {
  if(section===8)continue; // Direct launch for the shared rule index.
  add({kind:'section', section, icon, title, subtitle:'Lexique'}, aliases, '', 12);
}
for (const {id,title,intro} of facets) {
  add({kind:'collection',collection:id,title,subtitle:intro},facetAliases[title], '', 1);
}
add({kind:'topic', group:'saved', title:'Favoris', subtitle:'Lexique · Mots enregistrés'}, 'favorites|saved|étoiles|bookmarks', '', 12);
for (const {id,title,intro,aliases} of collections) {
  add({kind:'collection', collection:id, title, subtitle:'Lexique · '+intro},aliases.join('|'), '', 7);
}
export const cardAliases = new Map([['el pie', 'feet|pies|pieds|los pies|les pieds']]);
const cards = new Set(uniqueCards);
topics.forEach((topic, group) => {
  add({kind:'topic', group, title:topic.title, subtitle:'Lexique · ' + topic.items.length + ' fiches'},
    subjectAliases[group] || topic.aliases || (group===7 ? extraLabels[group] : undefined), topic.intro || '', subjectAliases[group] || topic.aliases ? 14 : 4);
  topic.items.forEach((card, item) => {
    // A shared card can now occur in two topics by reference.
    if (!cards.delete(card)) return;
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
  impf:'imparfait|imperfecto|pretérito imperfecto|imperfect',
  cond:'conditionnel|condicional|conditional',
};
const tenseQueries=new Map(Object.entries(tenseNames).flatMap(([id,labels])=>
  labels.split('|').map(label=>[clean(label),id])));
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
  u.rounds.forEach(({title,verbs}, round) => {
    add({kind:'unit',unit,round,title,subtitle:u.title + ' · Étape ' + (round+1)}, '', verbs.join(' '));
  });
  add({kind:'unit',unit,round:3,title:'Défi · ' + u.title,subtitle},
    ['défi','boss','challenge','défi '+(unit+1),'défi '+u.title.split(' ')[0],'challenge '+u.title].join('|'));
});

const verbAliases = {
  ser:'to be', estar:'to be', tener:'to have', hacer:'to do|to make', ir:'to go', poder:'can|to be able',
  decir:'to say', querer:'to want', saber:'to know', venir:'to come', dar:'to give', ver:'to see',
  salir:'to leave|to go out', llegar:'to arrive', hablar:'to speak', comer:'to eat', vivir:'to live',
  beber:'to drink|drink', tomar:'to take|to drink', bailar:'to dance', pagar:'to pay', pedir:'to order', viajar:'to travel',
  aprender:'to learn', leer:'to read', dormir:'to sleep', escribir:'to write', trabajar:'to work',
};
const verbs = new Map(catalogVerbs.map(v => [v.inf, v]));
function addVerb(v,destination=index,card) {
  const forms = Object.keys(TENSES).flatMap(tense => conjugate(v,tense).map((text,i) =>
    ({text:clean(text), original:text, tense, person:i})));
  const exchange=verbExchanges[v.inf];
  exchange?.lines.forEach(({subject,before,after,aliases},i)=>{
    const person=subjects.findIndex(names=>names.includes(subject));
    const form=forms.find(f=>f.tense===exchange.tense && f.person===person);
    const text=before+form.original+after;
    form.model=text;
    form.aliases=[text,...aliases,...(i===0?[exchange.label,exchange.fr]:[])].map(clean);
  });
  add({kind:'verb', ...(card ? {card} : {}), inf:v.inf, tense:'pres', title:v.inf, subtitle:v.fr + ' · Conjugaison'},
    [v.fr.split(' (')[0],verbAliases[v.inf]].join('|'), 'verbe verb', 13, forms,destination);
}

for(const v of verbs.values())addVerb(v);

// Private additions use the exact same form lookup and ranking. Replacing
// the notebook array on save or deletion invalidates the local view.
const privateIndex=new WeakMap();
function entries(cards){
  if(!cards?.length)return index;
  if(privateIndex.has(cards))return privateIndex.get(cards);
  const joined=index.slice(),known=new Set(verbs.keys());
  for(const card of cards){
    if(card.pos!=='Verbe')continue;
    const v=resolveVerb(card.es,card);
    if(v && !known.has(v.inf)){
      known.add(v.inf);
      addVerb(v,joined,card);
    }
  }
  privateIndex.set(cards,joined);
  return joined;
}

function ranked(query,cards) {
  const text = clean(query || '');
  if (!text) return [];
  const terms = words(text);
  const original = query.trim().toLowerCase().normalize();
  const subject = subjects.findIndex(names => names.some(name => text.startsWith(clean(name) + ' ')));
  const predicate = text.slice(text.indexOf(' ') + 1);
  const results = [];
  // An explicit infinitive with a supported tense goes to its own table.
  const parts=text.split(' ');
  const following=tenseQueries.get(parts.slice(1).join(' ').replace(/^(au|en|al) /,''));
  const preceding=tenseQueries.get(parts.slice(0,-1).join(' ').replace(/ (de|du)$/,''));
  for (const {hit, names, keys, body, boost, forms} of entries(cards)) {
    if(hit.kind==='session' && !names.includes(text) && !terms.some(t=>'seance'.startsWith(t) && t.length>=3))continue;
    if(hit.kind==='session'){
      const scenes=journeys.find(j=>j.id===hit.id).stages;
      const stage=scenes.findIndex(s=>clean(s.title)===text);
      if(stage>=0){
        results.push({score:118,hit:{...hit,stage,subtitle:scenes[stage].title}});
        continue;
      }
    }
    if(hit.kind==='verb' && (following || preceding)){
      const tense=parts[0]===clean(hit.inf)?following:parts.at(-1)===clean(hit.inf)?preceding:null;
      if(tense){
        results.push({score:118,hit:{...hit,tense,explicitTense:true,subtitle:TENSES[tense].fr+' · '+hit.subtitle}});
        continue;
      }
    }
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
      const exact = forms.find(f => f.aliases?.includes(text)) || forms.find(f => f.original === original) || forms.find(f => f.text === text)
        || forms.find(f => f.person === subject && (f.text === predicate || f.aliases?.includes(predicate)));
      const form = exact || (text.length >= 3 && forms.find(f => prefix(f.text,text)));
      if (form && (exact || score < 60)) {
        results.push({score:exact ? 109 : 60, hit:{...hit, tense:form.tense, person:form.person,
          ...(exact && form.model ? {model:form.model} : {}),
          subtitle:(form.model || form.original) + ' · ' + TENSES[form.tense].fr + ' · ' + hit.subtitle}});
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

// Resolve aliases before deduplicating the compact list. Keep the original
// catalog, filtered lists and exact card indices available to the lexicon.
const subjectHits=new Map(topics.map((topic,i)=>[topic.pack || 'theme-'+i,topicHits.get(i)]));
// A new subject may lend its name to a narrower category. Exact title
// searches should open the complete subject. Explicit filters stay available.
const titledTopics=new Map(topics.flatMap((t,i)=>t.aliases?[[clean(t.title),topicHits.get(i)]]:[]));
function subjectResult(hit,text){
  if(hit.item!=null || hit.pos)return hit;
  if(hit.kind==='collection' && clean(hit.title)===text && titledTopics.has(text))hit=titledTopics.get(text);
  let id=groups.get(hit.collection)?.pack || topics[hit.group]?.pack;
  if(hit.group===19 || hit.group===29 || topics[hit.group]?.aliases ||
     (hit.group===21 && text===clean(topics[21].title)))id='theme-'+hit.group;
  // Courir ensemble is also a step in the old Gym itinerary. Its next
  // step is strength training, so generic running searches use the topic.
  const talk=hit.kind==='mode' && hit.mode==='talk' && hit.slug==='gym' && /\b(running|course)\b/.test(text);
  if(talk || (hit.kind==='venue' && hit.slug==='gym' && hit.round===3))id='run';
  const owner=subjectHits.get(id);
  if(!owner)return hit;
  const title=topicTitle(id,owner.title);
  const subtitle=talk ? 'Dialogues' : 'Progression · '+topics[owner.group].items.length+' fiches';
  return {...owner,topicId:id,title,subtitle,...(talk?{view:'talk'}:{})};
}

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

export function suggestions(query,cards) {
  const text = clean(query || '');
  if (!text) return [];
  const rule=grammarShortcut(text);
  if(rule?.mode)return [rule];
  const filtered = typedTopic(text);
  if (filtered) return [filtered];
  const results = ranked(query,cards);
  const jump = wordJump(results, text);
  const shortlist = [];
  const add = hit => {
    if (shortlist.length >= 4) return;
    // An exact word and its topic can share a book but open different views.
    if (shortlist.some(row=>{
      if (row.topicId && hit.item!=null || hit.topicId && row.item!=null) return false;
      return row.title===hit.title && row.kind===hit.kind || sameCards(cardsFor(row),cardsFor(hit));
    })) return;
    shortlist.push(hit);
  };
  // An exact destination should not compete with a long tail of prefix hits.
  const best = results[0]?.score || 0;
  const threshold = best>=100 ? 100 : best>=80 ? 80 : 65;
  // Prioritize named themes and actions. Exact verb forms can open their
  // table, but fragments and examples should never flood the list.
  for (const {hit:source,score} of results) {
    if (score < threshold) break;
    if (source.kind==='card') continue;
    const hit=subjectResult(source,text);
    // Exact topics and exchanges lead. Keep matching word lookups next.
    if ((hit.kind==='verb' && (hit.model || hit.explicitTense)) || (hit.topicId && score>=100)) add(hit);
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
  // An exact unit title keeps precedence over a matching grammar intent.
  if (rule) add(rule);
  // A specific word points to its parent topic. Highlight a precise match
  // inside the book, never put a stack of individual words in global results.
  if (!shortlist.length) {
    for (const {hit,score} of results) {
      if (score < threshold) break;
      if (hit.kind!=='card') continue;
      const topic = topicHits.get(hit.group);
      add(score>=100 ? {...topic, item:hit.item} : subjectResult(topic,text));
    }
  }
  return shortlist.map(hit => {
    if (hit.item!=null && shortlist.some(row=>row.topicId &&
        (row.group===hit.group || row.topicId===groups.get(hit.collection)?.pack))) {
      return {...hit,title:'Fiche · '+cardsFor(hit)[hit.item].es};
    }
    if (hit.kind==='topic' && topics[hit.group]?.pack && shortlist.some(row=>row.kind==='venue' && row.title===hit.title)) {
      return {...hit,title:'Conversation · '+hit.title};
    }
    if (hit.kind==='collection' && shortlist.some(row=>row.kind==='venue' && row.title===hit.title)) {
      return {...hit, title:'Vocabulaire · '+hit.title};
    }
    return hit;
  });
}
