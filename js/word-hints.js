// Keep labels tied to a meaning. A spelling by itself might be a verb (paso).
import { uniqueCards } from './catalog.js';
// The full dictionary is lazy-loaded by the notebook, glossary or toucan.
let entries=[];
export function registerDictionary(rows){ entries=rows; }
import { genders } from './dictionary-gender.js';
import { wordGroups } from './word-building.js';

const clean = value => (value || '').normalize('NFC').toLowerCase().trim().replace(/\s+/g,' ');
const article = /^(el|la|los|las|un|una|unos|unas) (.+)$/;
const feminineWithEl = /^(?:agua|águila|alma|arma|área|aula|ama|ala|acta|hambre|hacha|haba|hada|ave|ancla|arpa|ágora|asma|alba|aura|alga)(?: |$)/;
const schoolNouns = new Map();
for (const {es,fr} of uniqueCards) {
  const match = clean(es).match(article);
  if (!match || match[2].startsWith('poco ')) continue;
  const [,prefix,word] = match;
  schoolNouns.set(word + '|' + clean(fr), prefix);
}

// The generated dictionary is sorted by Spanish Unicode code point.
// Look up just the relevant rows without a second dictionary in memory.
function dictionaryGender(es, fr, noun) {
  if (genders.length !== entries.length || es === 'guía') return '';
  let lo = 0, hi = entries.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (entries[mid][0] < es) lo = mid + 1;
    else hi = mid;
  }
  const matches = new Set();
  for (let i = lo; entries[i]?.[0] === es; i++) {
    const [,meaning,pos] = entries[i];
    if (pos !== 'n') continue;
    if (fr && clean(meaning) === fr) return genders[i] === '-' ? '' : genders[i];
    matches.add(genders[i]);
  }
  if (!noun || matches.size !== 1 || matches.has('-')) return '';
  return [...matches][0];
}

export function genderFor(item) {
  const {pos} = item;
  if (pos && pos !== 'Nom') return '';
  if (item.gender && item.id?.startsWith('mine-')) return item.gender;
  const es = clean(item.es), fr = clean(item.fr);
  const match = es.match(article);
  if (/^un poco(?: |$)/.test(es)) return '';
  const prefix = match?.[1] || schoolNouns.get(es + '|' + fr);
  const word = match?.[2] || es;
  if (prefix) {
    if (feminineWithEl.test(word)) return 'f';
    return /^(la|las|una|unas)$/.test(prefix) ? 'f' : 'm';
  }
  return dictionaryGender(word,fr,pos === 'Nom');
}

// Recognition clues, not a rule for inventing nouns. The existing word-building
// exercises already supply checked base/target pairs. Expand only reviewed ones.
const meanings = {
  informar:'informer', entrar:'entrer', confirmar:'confirmer', organizar:'organiser', grabar:'enregistrer', repartir:'répartir ou livrer',
  alojar:'héberger', estacionar:'stationner', conocer:'connaître', sentir:'ressentir',
  aterrizar:'atterrir', llegar:'arriver', salir:'sortir', reservar:'réserver',
  comprar:'acheter', vender:'vendre', cargar:'charger', lavar:'laver', comer:'manger',
  mirar:'regarder', caminar:'marcher', repetir:'répéter', bajar:'descendre', subir:'monter',
  lento:'lent', rápido:'rapide', tranquilo:'tranquille', seguro:'sûr', último:'dernier',
  fácil:'facile', normal:'normal', posible:'possible', amable:'aimable',
};
const families = new Map();
function register(word,base) {
  const suffix = word.match(/(?:dora?|ación|ición|amiento|imiento|aje|ada|ida|mente)$/)?.[0];
  if (!suffix || !Object.hasOwn(meanings,base)) return;
  families.set(word,{base,meaning:meanings[base],stem:word.slice(0,-suffix.length),focus:suffix});
}
for (const {items} of wordGroups) {
  for (const {es,base} of items) register(es.replace(article,'$2'),base);
}
register('información','informar');
register('entrada','entrar');
register('caminadora','caminar');
register('repetición','repetir');
register('bajada','bajar');
register('subida','subir');

const chunks = new Map([
  ['voy a viajar',['voy','a','viajar','ir + a + infinitif annonce un projet']],
  ['terminal de transporte',['terminal','de','transporte','gare routière']],
  ['cerca del puente',['cerca','del','puente','del réunit de et el']],
  ['antes de desayunar',['antes','de','desayunar','avant de prendre le déjeuner']],
  ['después del trabajo',['después','del','trabajo','del réunit de et el']],
  ['viajar en avión',['viajar','en','avión','en indique le moyen de transport']],
  ['miedo a equivocarme',['miedo','a','equivocarme','miedo a + infinitif exprime la peur de faire quelque chose']],
  ['pista de baile',['pista','de','baile','piste de danse']],
  ['pareja de baile',['pareja','de','baile','partenaire de danse']],
  ['tenis de correr',['tenis','de','correr','chaussures pour courir']],
  ['botella de agua',['botella','de','agua','bouteille d’eau']],
  ['café con leche',['café','con','leche','café au lait']],
  ['menú del día',['menú','del','día','del réunit de et el']],
  ['a paso suave',['a','paso','suave','paso désigne ici l’allure']],
  ['paraguas',['para','aguas','','parar (arrêter) et agua (eau)']],
  ['sacacorchos',['saca','corchos','','sacar (retirer) et corcho (bouchon)']],
]);

export function wordFamily(item) {
  const word = clean(item.es).replace(article,'$2');
  if (item.pos && !['Nom','Expression','Adverbe'].includes(item.pos)) return null;
  const parts = chunks.get(word);
  if (parts) {
    const [stem,focus,end,meaning] = parts;
    return {stem,focus,end,meaning};
  }
  return families.get(word) || null;
}

export function wordHints(item,{compact=false}={}) {
  const gender = genderFor(item);
  const clue = compact ? null : wordFamily(item);
  if (!gender && !clue) return null;
  const hints = document.createElement('span');
  hints.className = 'word-hints';
  if (gender) {
    const badge = document.createElement('span');
    badge.className = 'word-gender';
    badge.dataset.gender = gender;
    badge.setAttribute('role','img');
    badge.setAttribute('aria-label',gender === 'm' ? 'Nom masculin' : 'Nom féminin');
    hints.append(badge);
  }
  if (clue) {
    const row = document.createElement('span');
    row.className = 'word-origin';
    row.lang = 'fr';
    const split = document.createElement('span');
    split.lang = 'es';
    const focus = document.createElement('mark');
    focus.textContent = clue.focus;
    split.append(clue.stem,' + ',focus);
    if (clue.end) split.append(' + ',clue.end);
    row.append(split,' · ');
    if (clue.base) {
      const base = document.createElement('span');
      base.lang = 'es';
      base.textContent = clue.base;
      row.append(base,' (' + clue.meaning + ')');
      if (clue.stem === 'camina') row.append(' · Ici, -dora désigne un appareil.');
    } else row.append(clue.meaning);
    hints.append(row);
  }
  return hints;
}
