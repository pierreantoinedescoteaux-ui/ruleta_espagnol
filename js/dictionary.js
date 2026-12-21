// Candidate data has its own license. See docs/DICTIONARY.md.
import { entries } from './dictionary-data.js';
import { registerDictionary } from './word-hints.js';
registerDictionary(entries);

export const credits = 'Wiktionnaire et ses contributeurs · extrait et adapté via Kaikki · CC BY-SA 4.0';
export const licenseURL = 'https://creativecommons.org/licenses/by-sa/4.0/deed.fr';
const title = es => encodeURIComponent(es.trim().replace(/ +/g, '_'));
export const sourceURL = es => 'https://fr.wiktionary.org/wiki/' + title(es) + '#es';
export const historyURL = es => 'https://fr.wiktionary.org/w/index.php?title=' + title(es) + '&action=history';

const categories = {
  n: 'Nom', v: 'Verbe', a: 'Adjectif', d: 'Adverbe', p: 'Pronom',
  r: 'Préposition', c: 'Conjonction', x: 'Expression',
};
// Distinguish ñ from n even when the learner omits written accents.
const clean = text => text.toLowerCase().normalize('NFC').replace(/[^a-zà-öø-ÿœ]+/gu, ' ').trim();
const fold = text => text.normalize('NFD').replace(/n\u0303/g, 'ñ').replace(/\p{M}/gu, '').replaceAll('œ', 'oe');
let index;

export function lookup(query) {
  if (typeof query !== 'string') return [];
  const raw = clean(query);
  if (!raw) return [];
  const key = fold(raw);
  const bare = key.replace(/^(?:el|la|los|las|una?|unos|unas|le|les|une|des|l) /, '');
  index ??= entries.map(([es, fr]) => [fold(clean(es)), fold(clean(fr.replace(/ \(Colombie\)$/, '')))]);
  const hits = [];
  for (let i = 0; i < entries.length; i++) {
    const [word, sense] = index[i];
    let rank;
    if (word === key) rank = entries[i][0] === raw ? 0 : 1;
    else if (sense === key || word === bare || sense === bare) rank = 2;
    else if (key.length < 2) continue;
    else if (sense.startsWith(key + ' ')) rank = 3;
    else if (word.startsWith(key) || sense.startsWith(key)) rank = 4;
    else if (key.length >= 3 && (sense.includes(' ' + key) || word.includes(' ' + key))) rank = 5;
    else continue;
    const [es, fr, pos] = entries[i];
    const bonus = rank <= 2 && fr.endsWith('(Colombie)') ? 4 : rank <= 2 && ['v', 'x'].includes(pos) ? 2 : 0;
    hits.push({ i, score: rank * 1000 - bonus * 100 + es.length + fr.length });
  }
  return hits.sort((a, b) => a.score - b.score).slice(0, 8).map(({i}) => {
    const [es, fr, code] = entries[i];
    return { es, fr, pos: categories[code] };
  });
}
