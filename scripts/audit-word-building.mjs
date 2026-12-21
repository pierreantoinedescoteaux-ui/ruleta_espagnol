// Offline editorial review. No generated candidate is published automatically.
// Run node scripts/audit-word-building.mjs [--dictionary | --patterns] [--json]
import { pathToFileURL } from 'node:url';
import { entries } from '../js/dictionary-data.js';
import { uniqueCards } from '../js/catalog.js';
import { wordFamily } from '../js/word-hints.js';

const bare = es => es.replace(/^(el|la|los|las|un|una|unos|unas) /,'');
const bases = new Set(entries.filter(([, ,pos]) => pos === 'v').map(([es]) => es));
for (const {es,base} of uniqueCards) {
  if (base) bases.add(base);
  if (/^[a-záéíóúñü]+[aei]r$/u.test(es)) bases.add(es);
}
const nouns = new Set(entries.filter(([, ,pos]) => pos === 'n').map(([es])=>es));
export function auditWordBuilding(dictionary=false) {
  const source = dictionary
    ? entries.filter(([, ,pos]) => ['n','x'].includes(pos)).map(([es]) => es)
    : uniqueCards.map(({es}) => es);
  const candidates = [];
  for (const es of new Set(source)) {
    const word = bare(es);
    const reviewed = !!wordFamily({es});
    const add = (type,parts) => candidates.push({es,type,parts,reviewed});
    if (/^\p{L}+ (?:de|del|en|sin|a|con|por|para) \p{L}+/u.test(word)) {
      add('préposition',word.split(' '));
      continue;
    }
    if (!/^\p{L}+$/u.test(word)) continue;
    const root = word.replace(/(?:dora?|ción|miento|je|da)$/u,'');
    if (root !== word && bases.has(root+'r')) add('suffixe',[root+'r',word.slice(root.length)]);
    // Candidate compounds such as saca + corchos. Only inspect noun heads.
    if (nouns.has(word)) {
      for (let i=3;i<=word.length-3;i++) {
        const first = word.slice(0,i), last = word.slice(i);
        if (bases.has(first+'r') && (nouns.has(last) || nouns.has(last.replace(/s$/,'')))) {
          add('composé',[first+'r',last]);
        }
      }
    }
  }
  return candidates;
}

// Only propose pairs attested in the local dictionary. A suffix match says
// nothing about register, frequency or whether the meanings agree.
const bridges = [
  ['ité','idad','n'], ['tion','ción','n'], ['iser','izar','v'], ['age','aje','n']
];
export function auditPatterns(rows=entries) {
  const adjectives = new Set(rows.filter(([, ,pos])=>pos==='a').map(([es])=>es));
  const candidates = new Map();
  function add(rule,base,es) {
    candidates.set(JSON.stringify([rule,base,es]),{rule,base,es});
  }
  for (const [es,gloss,pos] of rows) {
    if (!/^\p{L}+$/u.test(es)) continue;
    const fr=gloss.toLowerCase();
    if (/^\p{L}+$/u.test(fr)) {
      for (const [from,to,kind] of bridges) {
        if (kind===pos && fr.endsWith(from) && fr.length>from.length &&
            fr.slice(0,-from.length)+to===es) add(from+' → '+to,fr,es);
      }
    }
    if (pos==='d' && es.endsWith('mente')) {
      const stem=es.slice(0,-5);
      const forms=stem.endsWith('a') ? [stem.slice(0,-1)+'o',stem] : [stem];
      for (const form of forms) if (adjectives.has(form)) add('adjectif → -mente',form,es);
    }
  }
  return [...candidates.values()];
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const patterns = process.argv.includes('--patterns');
  const candidates = patterns ? auditPatterns() : auditWordBuilding(process.argv.includes('--dictionary'));
  if (process.argv.includes('--json')) console.log(JSON.stringify(candidates));
  else if (patterns) {
    console.log('Paires candidates à vérifier avant utilisation.');
    for (const rule of new Set(candidates.map(row=>row.rule))) {
      const matches=candidates.filter(row=>row.rule===rule);
      console.log(rule, matches.length, matches.slice(0,3).map(c=>c.base+' → '+c.es).join(', '));
    }
  }
  else {
    console.log('À vérifier en contexte avant toute publication. Les ressemblances peuvent tromper.');
    console.log(candidates.length,'pistes dont',candidates.filter(c=>c.reviewed).length,'déjà annotées.');
    console.table(candidates.filter(c=>!c.reviewed).slice(0,20).map(c=>({
      mot:c.es,type:c.type,piste:c.parts.join(' + '),
    })));
  }
}
