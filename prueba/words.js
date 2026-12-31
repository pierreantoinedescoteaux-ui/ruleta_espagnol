// What a typed word can be. Everything comes from the app: its conjugator, its
// verb list and its French dictionary. Built on first use, in about 0.1 s.
import { VERBS } from '../js/verbs.js';
import { conjugate } from '../js/conjugate.js';
import { extraVerb } from '../js/extra-verbs.js';
import { verbBatches } from '../js/extra-verb-data.js';
import { entries } from '../js/dictionary-data.js';

export const fold = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
// The app's table has no weather verbs.
const own = new Map([...VERBS, { inf: 'llover', sc: 'ue' }, { inf: 'nevar', sc: 'ie' }].map(v => [v.inf, v]));
const tenses = ['pres', 'pret', 'impf', 'fut', 'cond'];
const odd = { poner: 'puesto', ver: 'visto', hacer: 'hecho', decir: 'dicho', volver: 'vuelto', escribir: 'escrito', abrir: 'abierto', romper: 'roto' };
export const verb = inf => own.get(inf) ?? extraVerb(inf);
export const forms = inf => {
  const v = verb(inf), stem = inf.slice(0, -2), list = [[inf, 'inf', 0], [odd[inf] ?? stem + (inf.endsWith('ar') ? 'ado' : 'ido'), 'part', 0], [stem + (inf.endsWith('ar') ? 'ando' : 'iendo'), 'ger', 0]];
  if (v) for (const t of tenses) conjugate(v, t).forEach((f, i) => list.push([f, t, i]));
  return list;
};
let index, glosses;
function build() {
  index = new Map(); glosses = new Map();
  for (const [es, fr, kind] of entries) if (/^[^ ]+$/.test(es)) { const k = fold(es); if (!glosses.has(k)) glosses.set(k, []); glosses.get(k).push([fr, kind]); }
  const all = new Set([...own.keys(), ...verbBatches.flatMap(b => b[0].split(' '))].filter(x => own.has(x) || glosses.get(fold(x))?.some(g => g[1] === 'v')));
  for (const inf of [...all, 'haber']) for (const [form, tense, person] of forms(inf)) {
    const k = fold(form); if (!index.has(k)) index.set(k, []);
    index.get(k).push({ inf, tense, person, form });
  }
  if (!index.get('he')?.some(r => r.inf === 'haber')) ['he', 'has', 'ha', 'hemos', 'han'].forEach((f, i) => index.set(f, [{ inf: 'haber', tense: 'pres', person: i, form: f }]));
  if (!index.get('habia')?.some(r => r.inf === 'haber')) index.set('habia', [{ inf: 'haber', tense: 'impf', person: 0, form: 'había' }]);
}
// Every verb a word can be. A pronoun may be stuck to the infinitive.
export function readings(raw) {
  if (!index) build();
  const list = index.get(fold(raw)) ?? [], exact = list.filter(r => r.form === raw);
  if (list.length) return (exact.length ? exact : list).map(r => ({ ...r, stuck: [] }));
  const m = /^(.+[aei]r)((?:me|te|se|nos|las|los|la|lo|les|le)+)$/.exec(fold(raw));
  return m ? (index.get(m[1]) ?? []).filter(r => r.tense === 'inf').map(r => ({ ...r, stuck: m[2].match(/me|te|se|nos|las|los|la|lo|les|le/g) })) : [];
}
const singulars = w => [w, w.replace(/s$/, ''), w.replace(/es$/, ''), w.replace(/ces$/, 'z'), w.replace(/as?$/, 'o'), w.replace(/os$/, 'o')];
export function known(word) {                     // [French, kind] of a word that is not a verb form
  if (!index) build();
  for (const w of new Set(singulars(fold(word)))) { const hits = (glosses.get(w) ?? []).filter(g => g[1] !== 'v'); if (hits.length) return [hits.map(h => h[0]).sort((a, b) => a.split(' ').length - b.split(' ').length)[0], hits[0][1]]; }
}
export const short = fr => fr.replace(/\s*\([^)]*\)/g, '').split(/[,;]/).slice(0, 2).map(x => x.trim()).join(', ').toLowerCase();
export const meaning = inf => { if (!index) build(); const g = glosses.get(fold(inf))?.filter(x => x[1] === 'v').map(x => short(x[0])).sort((a, b) => a.split(' ').length - b.split(' ').length)[0]; return g; };

// Letters changed, added, dropped or swapped.
export function distance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1]));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
export const near = (a, b) => a[0] === b[0] && Math.min(a.length, b.length) > 3 && distance(a, b) <= (Math.max(a.length, b.length) > 6 ? 2 : 1);
