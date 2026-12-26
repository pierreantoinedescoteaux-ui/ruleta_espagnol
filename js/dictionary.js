// Candidate data has its own license. See docs/DICTIONARY.md.
import { formGroups } from './dictionary-forms.js';
import { entries } from './dictionary-data.js';
import { registerEnrichment } from './library.js';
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
registerEnrichment(entries,categories);
// Distinguish ñ from n even when the learner omits written accents.
const clean = text => text.toLowerCase().normalize('NFC').replace(/[^a-zà-öø-ÿœ]+/gu, ' ').trim();
const fold = text => text.normalize('NFD').replace(/n\u0303/g, 'ñ').replace(/\p{M}/gu, '').replaceAll('œ', 'oe');
// Exact headwords have no display cap, accent folding or reverse translation.
// Keep this index lazy and independent of the order of fuzzy search results.
const spelling = text => text.trim().normalize('NFC').toLowerCase().replace(/\s+/g,' ');
let bySpelling;
export function exactSenses(query){
  if(typeof query!=='string' || !query.trim())return [];
  if(!bySpelling){
    bySpelling=new Map();
    for(const row of entries){
      const key=spelling(row[0]);
      if(!bySpelling.has(key))bySpelling.set(key,[]);
      bySpelling.get(key).push(row);
    }
  }
  return (bySpelling.get(spelling(query)) || []).map(([es,fr,code])=>({es,fr,pos:categories[code]}));
}
let index;

function suggestion([es,fr,code]){
  return {es,fr,pos:categories[code]};
}

// Dico can browse or filter the whole dictionary before paging. The
// notebook's compact suggestions keep their existing cap and relevance.
export function lookup(query,{all=false}={}) {
  if (typeof query !== 'string') return [];
  if (all && !query.trim()) return entries.map(suggestion);
  const raw = clean(query);
  if (!raw) return [];
  const key = fold(raw);
  const bare = key.replace(/^(?:el|la|los|las|una?|unos|unas|le|les|une|des|l) /, '');
  index ??= entries.map(([es, fr]) => [fold(clean(es)), fold(clean(fr.replace(/ \(Colombie\)$/, '')))]);
  const hits = [];
  const bases=new Set(formMatches(raw));
  for (let i = 0; i < entries.length; i++) {
    const [word, sense] = index[i];
    let rank;
    if (word === key) rank = entries[i][0] === raw ? 0 : 1;
    else if (sense === key || word === bare || sense === bare) rank = 2;
    else if (bases.has(i)) rank = 2;
    else if (key.length < 2) continue;
    else if (sense.startsWith(key + ' ')) rank = 3;
    else if (word.startsWith(key) || sense.startsWith(key)) rank = 4;
    else if (key.length >= 3 && (sense.includes(' ' + key) || word.includes(' ' + key))) rank = 5;
    else continue;
    const [es, fr, pos] = entries[i];
    const bonus = rank <= 2 && fr.endsWith('(Colombie)') ? 4 : rank <= 2 && ['v', 'x'].includes(pos) ? 2 : 0;
    hits.push({ i, score: rank * 1000 - bonus * 100 + es.length + fr.length });
  }
  return hits.sort((a, b) => a.score - b.score).slice(0,all ? Infinity : 8).map(({i})=>suggestion(entries[i]));
}

// The reverse index is derived only from forms attested for each lemma in
// the licensed dump. Grouping suffixes saves space. Never apply an ending
// to a new word, strip an accent or rank a guessed stem as a translation.
let inflected;
function formIndex() {
  const stems=new Map();
  for(const [cut,forms,indices] of formGroups){
    const endings=new Set(forms);
    for(const i of indices){
      const [word]=entries[i];
      const stem=word.slice(0,word.length-cut);
      if(!stems.has(stem))stems.set(stem,[]);
      stems.get(stem).push({i,endings});
    }
  }
  return stems;
}
export function formMatches(query) {
  const result=[];
  if(!query || !/^[a-záéíóúñü]+$/.test(query))return result;
  inflected??=formIndex();
  for(let j=0;j<=query.length;j++){
    const matches=inflected.get(query.slice(0,j));
    if(!matches)continue;
    for(const {i,endings} of matches){
      if(!endings.has(query.slice(j)))continue;
      const [word,,code]=entries[i];
      for(let k=i;k<entries.length && entries[k][0]===word;k++){
        if(entries[k][2]===code)result.push(k);
      }
    }
  }
  return result;
}
export function translatedForms(query) {
  return formMatches(query).map(i=>{
    const [es,fr,code]=entries[i];
    return {es,fr,pos:categories[code]};
  });
}
