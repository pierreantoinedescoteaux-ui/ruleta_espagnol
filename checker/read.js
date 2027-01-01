// read(turn, text, {help}) says whether the intended message came through and
// what the reply shows about each tested skill. It compares the reply with the
// model and every listed alternative, word by word, in both directions: what
// does this word stand for, and which expected part is still missing.
// Nothing here knows a particular question. No storage, no network.
// Frozen for Stage 1A.
export const VERSION = '1a.3';

import { fold, verb, forms, invented, readings, nounsOf, adjsOf, advsOf, gloss, glosses, distance, near, sound, core, written } from './words.js';
import { parse as parseLine, tokenize, third, articles, determiners, preps, states } from './parse.js';
import { alike, opposite, rivals, onlyEstar, onlySer, colours, mixed, mixWhy, requests, thingVerbs, strictReflexive, modes, hedge, turnaround, light, joinedAlike, decoys, plain, days, months, places, place, sameWith, doing, ways } from './senses.js';
import { conjugate, regular } from '../js/conjugate.js';

const parse = (s, hint) => name(parseLine(s, hint));
const norm = s => fold(s ?? '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const uniq = l => [...new Set(l)];
const finite = r => !['inf', 'part', 'ger'].includes(r.tense);
const cut = (s, x) => s.text.slice(x.start, x.end);
const femaleA = new Set('agua aguila alma arma hambre area aula ala hacha ama ave'.split(' '));

// ---- the turn, prepared once
const cache = new WeakMap();
function prepare(turn) {
  if (cache.has(turn)) return cache.get(turn);
  const told = new Set([...(turn.verbs ?? []), ...(turn.verb ? [turn.verb] : [])].map(v => fold(v.inf)));
  const list = [{ es: turn.model, avoids: turn.modelAvoids ?? [], first: true }, ...(turn.alternatives ?? []).map(a => typeof a === 'string' ? { es: a, avoids: [] } : a), ...(turn.notes ?? []).map(n => ({ es: n.es, avoids: [], note: n.why })), ...(turn.changed ?? []).map(n => ({ ...(typeof n === 'string' ? { es: n } : { es: n.es }), avoids: [], other: true }))].filter(a => a.es);
  const own = exact(parse(turn.model ?? '', { told }));
  if (turn.model) for (const x of rephrase(turn.model, own, turn.tests ?? [])) if (!list.some(y => norm(y.es) === norm(x.es))) list.push({ ...x, made: true });
  const refs = list.map(a => ({ ...a, avoids: a.avoids ?? [], p: exact(parse(a.es, { told })) }));
  const hint = { verb: new Set(), word: new Set(), told };
  for (const { p, made } of refs) if (!made) { for (const v of p.verbs) { v.read.forEach(r => hint.verb.add(fold(r.inf))); v.chain.forEach(c => c.readings.forEach(r => hint.verb.add(fold(r.inf)))); } for (const o of p.words) if (o.lemma) { hint.word.add(fold(o.lemma)); hint.word.add(o.tok.w); } }
  const ask = exact(parse(turn.ask ?? '', {})); refs.forEach(x => { settleTense(turn, x.p, ask); x.p.words.forEach(o => { o.trusted = true; }); x.p.verbs.forEach(v => { if (!v.read.length) { const cut = v.enc.map(c => c.w).join('').length, inf = v.tok.lc.slice(0, v.tok.lc.length - cut); v.read = [{ inf, tense: 'inf', person: 0, form: inf, stuck: [] }]; } }); });
  const asked = new Set([...ask.verbs.flatMap(v => [...v.read, ...v.chain.flatMap(c => c.readings)].map(r => fold(r.inf))), ...ask.words.filter(o => o.lemma).flatMap(o => [fold(o.lemma), o.tok.w]), ...ask.words.filter(o => o.value !== undefined).map(o => '#' + o.value)]);
  const cue = new Set(tokenize(turn.cue ?? '').map(t => t.w).filter(w => w.length > 3));
  // The gender the turn itself shows wins over the dictionary.
  const gender = new Map();
  for (const p of [...refs.map(r => r.p), ask, ...(turn.focus ? [parse(turn.focus, { word: new Set() })] : [])]) for (const o of p.words) if (o.kind === 'noun' || o.kind === 'unknown') { const g = o.det && determiners[o.det.w]?.[0]; if (g && g !== 'n' && !femaleA.has(o.tok.w)) spelt(o).forEach(l => gender.set(l, g)); }
  const line = tokenize(turn.cue ?? '').map(t => t.w), toYou = !line.length || line.some(w => ['tu', 'te', 't', 'toi', 'ton', 'ta', 'tes', 'vous', 'votre', 'vos'].includes(w)) || /[!]/.test(turn.cue) , out = { toYou, text: turn.cue ?? '', refs, hint, asked, ask, cue, line, inside: line.includes('dans') && !line.includes('sur'), onTop: line.includes('sur') && !line.includes('dans'), gender, plural: ask.words.filter(o => o.kind === 'noun') };
  out.thingsSeen = new Set([...refs.filter(x => !x.other).map(x => x.p), ask, parse(turn.focus ?? '', {})].flatMap(p => p.words.flatMap(o => o.names().map(fold))));
  out.verbsSeen = new Set([...refs.filter(x => !x.other).map(x => x.p), ask].flatMap(p => p.verbs.flatMap(v => [...v.read, ...v.chain.flatMap(c => c.readings)].map(q => q.inf))));
  cache.set(turn, out); return out;
}
// The model said another way. General patterns only: soler, resulta fácil,
// disfrutar de, con facilidad, antes de almorzar, al mediodía.
function rephrase(es, p, tests) {
  const out = [], mente = tests.filter(k => k === 'mente'), endings = tests.filter(k => k.startsWith('ending-')), thing = tests.filter(k => k === 'gustar-number' || k === 'gustar');
  const swap = (a, b, x) => (es.slice(0, a) + x + es.slice(b)).replace(/\s+/g, ' ').replace(/ ([,.;!?])/g, '$1').replace(/^([¿¡]?)[ ,]*(\p{L})/u, (m, q, c) => q + c.toUpperCase());
  const add = (text, avoids) => out.push({ es: text, avoids });
  const lone = v => v && !v.chain.length && !v.guess && v.finite.length && !v.finite.some(q => ['imp', 'sub'].includes(q.tense) && q.form === v.tok.lc && !v.finite.some(z => z.tense === 'pres')), nameOf = v => p.words.filter(o => o.kind === 'noun' && o.det && !o.prep && o.tok.i < v.from && !p.verbs.some(x => x.from < v.from && x.to > o.tok.i))[0];
  for (const o of p.words) if (o.kind === 'adv' && /mente$/.test(o.tok.w)) {
    const w = o.tok.w, v = p.verbs.find(x => lone(x) && !x.neg && !p.tok.slice(Math.min(x.to, o.tok.i) + 1, Math.max(x.from, o.tok.i)).some(t => /[.;]/.test(t.gap) || ['pero', 'que', 'mientras', 'cuando', 'porque'].includes(t.w)) && !p.verbs.some(z => z !== x && z.from > Math.min(x.from, o.tok.i) && z.from < Math.max(x.from, o.tok.i)));
    for (const x of ways[w] ?? []) add(swap(o.start, o.end, x), mente);
    const adj = adjsOf(w.slice(0, -5))[0]; if (adj && !['mas', 'menos', 'muy', 'tan'].includes(p.tok[o.tok.i - 1]?.w) && !['normal', 'general', 'usual', 'habitual', 'probable', 'seguro', 'solo', 'final', 'real', 'actual', 'reciente'].includes(fold(adj.lemma))) { const a = o.tok.lc.slice(0, -5); for (const m of ['manera', 'forma']) add(swap(o.start, o.end, `de ${m} ${a}`), mente); }
    if (v && ['normalmente', 'generalmente', 'usualmente', 'habitualmente'].includes(w) && v.finite.some(q => q.tense === 'pres')) {
      const s = conj('soler', 'pres', v.finite[0].person), a = v.pre[0]?.start ?? v.head.start, text = es.slice(0, a) + (v.pre.length ? v.pre.map(c => c.lc).join(' ') + ' ' : '') + s + ' ' + v.finite[0].inf + es.slice(v.tok.end), k = o.start < a ? 0 : text.length - es.length;
      if (s) { const cutOut = text.slice(0, o.start + k) + text.slice(o.end + k); add(cutOut.replace(/\s+/g, ' ').replace(/^([¿¡]?)[ ,]*(\p{L})/u, (m, q, c) => q + c.toUpperCase()), [...mente, ...endings]); }
    }
    if (v && ['facilmente', 'dificilmente'].includes(w) && v.finite[0].tense === 'pres' && !v.pre.length) {
      const q = v.finite[0].person, n = nameOf(v), c = ['me', 'te', 'le', 'nos', 'les'][q], a = o.tok.lc.slice(0, -5), from = n && [2, 4].includes(q) ? n.det.start : v.subject?.start ?? v.head.start, body = es.slice(Math.max(v.tok.end, o.start > v.tok.end && o.start - v.tok.end < 2 ? o.end : 0));
      for (const x of ['resulta', 'es']) add((es.slice(0, from) + (n && [2, 4].includes(q) ? (from ? 'a ' : 'A ') + (from ? es.slice(n.det.start, v.head.start) : es[n.det.start].toLowerCase() + es.slice(n.det.start + 1, v.head.start)).trim() + ' ' : '') + `${c} ${x} ${a} ${v.finite[0].inf} ` + body).replace(/\s+/g, ' '), [...mente, ...endings]);
    }
  }
  for (const v of p.verbs) if (lone(v) && !v.neg && ['gustar', 'encantar', 'fascinar'].includes(v.finite[0].inf) && v.pre.length === 1) {
    const c = v.pre[0], q = { me: 0, te: 1, le: 2, nos: 3, les: 4 }[c.w], d = q !== undefined && conj('disfrutar', v.finite[0].tense, q); const y = p.tok[v.to + 1]; if (!d || !y || ['de', 'que', 'mas', 'mucho'].includes(y.w) || /[.,;?!]/.test(y.gap) || /^(?:est|es|aquel)/.test(y.w) || !(y.verbs.some(z => z.tense === 'inf') || ['los', 'las'].includes(y.w))) continue;
    const n = p.words.find(o => o.prep?.w === 'a' && o.kind === 'noun' && o.det && o.tok.i < v.from), from = n ? n.prep.start : c.start, who = n ? es.slice(n.det.start, n.end) + ' ' : '';
    for (const x of [' de', '']) add(swap(from, v.tok.end, who + d + x), thing);
  }
  for (const o of p.words) {
    if (o.kind === 'noun' && doing[fold(o.lemma)] && o.prep && o.det && ['de', 'del', 'para'].includes(o.prep.w) && (o.prep.w === 'para' || ['antes', 'despues'].includes(p.tok[o.prep.i - 1]?.w))) add(swap(o.prep.start, o.end, (o.prep.w === 'para' ? 'para ' : 'de ') + doing[fold(o.lemma)]), tests.filter(k => k === 'article'));
    if (/^(?:mediodia|medianoche)$/.test(o.tok.w) && o.prep) for (const x of o.tok.w === 'mediodia' ? ['a mediodía', 'al mediodía', 'a las doce', 'a las doce del día'] : ['a medianoche', 'a la medianoche', 'a las doce', 'a las doce de la noche']) add(swap(o.prep.start, o.end, x), tests.filter(k => k === 'article'));
    if (o.kind === 'noun' && ['persona', 'personas'].includes(o.tok.w) && p.tok[o.tok.i - 1]?.num !== undefined) add(swap(p.tok[o.tok.i - 1].end, o.end, ''), []);
  }
  p.tok.forEach((t, i) => { const d = p.tok[i + 1], n = p.tok[i + 2]; if (/^tod[oa]s$/.test(t.w) && ['los', 'las'].includes(d?.w) && n && /s$/.test(n.w)) add(swap(t.start, n.end, 'cada ' + (n.nouns.find(x => x.plural)?.lemma ?? n.lc.replace(/s$/, n.w === 'lunes' || /[^aeiou]es$/.test(n.w) ? 's' : ''))), tests.filter(k => ['article', 'plural'].includes(k))); });
  // Everyday frames: me duele, tengo dolor de; necesito, me hace falta; recibí, me llegó; desde hace, llevo.
  const dat = q => ['me', 'te', 'le', 'nos', 'les'][q];
  for (const v of p.verbs) if (lone(v)) {
    const q = v.finite[0], b = q.inf, y = p.words.find(o => o.kind === 'noun' && !o.prep && o.tok.i > v.to && o.tok.i <= v.to + 4), no = v.neg ? 'no ' : '', a = v.pre[0]?.start ?? v.head.start, many = y && plural(y);
    if (b === 'doler' && y && v.pre.length === 1) { const t = conj('tener', q.tense, { me: 0, te: 1, le: 2, nos: 3, les: 4 }[v.pre[0].w]); if (t) for (const x of ['en', 'de']) add(swap(a, v.tok.end, `${t} dolor ${x}`).replace(' de el ', ' del '), [...thing, ...endings]); }
    if (b === 'necesitar' && y && !v.pre.length && !p.verbs.some(x => x.from === v.to + 1)) { for (const t of [conj('hacer', q.tense, many ? 4 : 2)]) add(swap(v.subject?.start ?? a, v.tok.end, `${dat(q.person)} ${t} falta`), endings); }
    if (b === 'recibir' && y && !v.pre.length && !nameOf(v)) add(swap(v.subject?.start ?? a, v.tok.end, `${dat(q.person)} ${conj('llegar', q.tense, many ? 4 : 2)}`), endings);
    if (b === 'interesar' && v.pre.length === 1) add(swap(v.tok.start, v.tok.end, `${conj('llamar', q.tense, q.person)} la atención`), thing);
    const since = p.tok.findIndex((t, i) => t.w === 'desde_hace' || t.w === 'desde' && p.tok[i + 1]?.w === 'hace'), last = p.tok.at(-1);
    if (since > v.to && v.finite.some(z => z.tense === 'pres') && !v.pre.length && !v.neg) {
      const s0 = p.tok[since].w === 'desde' ? since + 2 : since + 1, stretch = es.slice(p.tok[s0].start, last.end), middle = es.slice(v.tok.end, p.tok[since].start).trim(), head = es.slice(0, v.head.start), q2 = v.finite.find(z => z.tense === 'pres'), ger = forms(b).find(f => f[1] === 'ger')?.[0];
      if (p.tok.length - s0 < 5) { add(swap(v.head.start, last.end, `${conj('llevar', 'pres', q2.person)} ${stretch} ${ger} ${middle}`), endings); add(swap(0, last.end, `hace ${stretch} que ${head}${v.tok.lc} ${middle}`), []); }
    }
  }
  const m = p.verbs.find(v => lone(v) && v.finite[0].inf === 'medir'), by = m && p.words.find(o => /^(?:ancho|largo|alto)$/.test(o.tok.w) && o.prep?.w === 'de'), n = m && nameOf(m);
  if (by && n && n.tok.i < m.from) { const size = es.slice(m.tok.end, by.prep.start).trim(), who = es.slice(n.det.start, m.head.start).trim(); for (const x of ['es de', 'es']) add(`El ${by.tok.lc} de ${who.toLowerCase()} ${x} ${size}.`.replace(' de el ', ' del '), tests.filter(k => k === 'article')); }
  return out;
}
// Reviewed text has its accents, so keep only the exact reading.
function exact(p) {
  for (const v of p.verbs) { const f = l => { const e = l.filter(r => !r.stuck?.length ? r.form === (l === v.read ? v.tok.lc : undefined) : true); return e.length ? e : l; }; v.read = prefer(f(v.read)); if (v.chain.length) { const h = v.chain[0]; const e = h.readings.filter(r => r.form === h.tok.lc); if (e.length) h.readings = e; v.finite = prefer(h.readings.filter(finite)); } else v.finite = v.read.filter(finite); }
  return p;
}
// comimos, bailamos: present or past? The other verbs decide.
function settleTense(turn, p, ask) {
  const sure = v => { const t = uniq(v.finite.filter(r => ['pres', 'pret'].includes(r.tense)).map(r => r.tense)); return t.length === 1 ? t[0] : undefined; };
  const toMe = ask.verbs.some(v => v.finite.some(r => r.person === 1)) || ask.tok.some(t => ['te', 'tu', 'usted'].includes(t.w));
  for (const v of p.verbs) if (v.finite.some(r => r.person === 0) && v.finite.some(r => r.person === 2) && v.finite.every(r => r.form === v.finite[0].form)) { const me = v.person !== undefined ? v.person === 0 : v.pre.some(c => c.w === 'me') && !v.read.some(r => thingVerbs.has(r.inf)) || toMe && !p.words.some(o => o.kind === 'noun' && o.det && !o.prep && o.tok.i < v.from); v.finite.sort((a, b) => ((b.person === 0) === me) - ((a.person === 0) === me)); }
  for (const v of p.verbs) for (const x of [...(turn.verbs ?? []), ...(turn.verb ? [turn.verb] : [])]) if (v.finite.some(r => r.inf === x.inf && r.tense === x.tense && r.person === +x.f)) v.finite.sort((a, b) => (b.tense === x.tense && b.person === +x.f) - (a.tense === x.tense && a.person === +x.f));
  for (const v of p.verbs) {
    const two = v.finite.filter(r => r.person === 3 && ['pres', 'pret'].includes(r.tense)); if (new Set(two.map(r => r.tense)).size < 2) continue;
    const said = [...(turn.verbs ?? []), ...(turn.verb ? [turn.verb] : [])].find(x => two.some(r => r.inf === x.inf))?.tense, past = p.tok.some(t => ['ayer', 'anoche', 'anteayer', 'antier'].includes(t.w)) || ask.tok?.some(t => ['ayer', 'anoche', 'anteayer', 'antier'].includes(t.w));
    const want = said ?? p.verbs.map(sure).find(Boolean) ?? (past ? 'pret' : undefined) ?? ask.verbs.map(sure).find(Boolean) ?? 'pres';
    v.finite.sort((a, b) => (b.tense === want) - (a.tense === want));
  }
}
// The noun the learner's verb goes with: before it, before « que », or after it.
function ownSubject(L, v, lw) {
  const lo = Math.max(-1, ...L.verbs.filter(x => x.to < v.from).map(x => x.to)), que = L.tok[v.from - 1]?.w === 'que' || L.tok[(v.neg?.[0] ?? v.head).i - 1]?.w === 'que';
  const own = o => v.pre.some(c => third.has(c.w) && (d => d && (d[0] === (/a/.test(c.w) ? 'f' : 'm')) && !!d[1] === /s$/.test(c.w))(determiners[o.det?.w]));
  const before = lw.filter(o => !own(o) && ['noun', 'unknown'].includes(o.kind) && (!o.prep || que) && !isTime(o) && o.tok.i > (que ? -1 : lo) && o.tok.i < v.from); if (before.length) return que ? before.at(-1) : before[0];
}
// Is the tense wrong in itself? A time word or the French past says so, and the
// subjunctive needs something that calls for it.
const callsSub = /(?:^| )(?:quier[eo]\w*|esper\w+|necesit\w+|pid[eo]\w*|para|ojala|antes de|es (?:mejor|necesario|importante|posible)|prefier\w+|hasta|dudo) que |(?:^| )ojala /;
function tenseShown(T, L, v, want, got) {
  const before = norm(L.text.slice(0, v.head.start)) + ' ', words = L.tok.map(t => t.w), was = words.some(w => ['ayer', 'anoche', 'anteayer', 'antier', 'antenoche', 'pasado', 'pasada'].includes(w)), willBe = words.some(w => ['manana', 'proximo', 'proxima'].includes(w)) && !words.includes('la');
  if ([want, got].includes('sub')) return want === 'sub' ? got === 'pres' && callsSub.test(before) : !/ que | cuando | ojala | aunque | como | donde | si /.test(' ' + before) && !['imp'].includes(want) && L.verbs[0] === v && v.person !== undefined;
  if ([want, got].includes('imp')) return false;
  if (got === 'pres' && ['past', 'impf'].includes(want)) return was || frPast.test(' ' + T.line.join(' ') + ' ');
  if (want === 'pres') return willBe;
  return was && got === 'impf' && false;
}
const frPast = / (?:ai|as|a|avons|avez|ont|suis|es|est|sommes|etes|sont) (?:(?:pas|deja|bien|tout|jamais|beaucoup|mal|enfin|toujours|vraiment) )?(?!(?:tres|ici|joli|petit|petite|gratuit|cru|nu|tu|ami|midi|lundi|mardi|jeudi|vendredi|samedi)\b)\w{2,}(?:e|ee|es|ees|i|is|it|ie|u|us|ue|ues|ert|int)(?: |$)| (?!(?:fait|lait|parfait|trait|extrait|souhait|satisfait|bait) )\w{2,}(?:ait|aient) /;
// se le, se lo: not an impersonal se
const v2me = v => v.pre.some(c => c.w !== 'se');
// se me perdió
const rr0 = v => v.finite[0];
const slipped = v => v.pre.some(c => c.w === 'se') && v.pre.some(c => ['me', 'te', 'le', 'nos', 'les'].includes(c.w));
const rank = r => (r.variety ? 4 : 0) + (r.tense === 'sub' ? 2 : r.tense === 'imp' ? 1 : 0) - (core.has(r.inf) ? .5 : 0);
const prefer = l => [...l].sort((a, b) => rank(a) - rank(b));

// ---- meaning of a verb phrase
const orderTo = (P, v) => {
  const q = v.finite.find(q => q.tense === 'imp' && !q.variety && (v.enc.length || !v.finite.some(z => z.tense === 'pres'))) ?? v.finite.find(q => q.tense === 'sub' && ([2, 4].includes(q.person) || q.person === 1 && v.neg) && !v.finite.some(z => z.tense === 'pres' && z.form === q.form)), before = P.tok[(v.pre[0] ?? v.neg?.[0] ?? v.head).i - 1], from = P.tok[(v.pre[0] ?? v.neg?.[0] ?? v.head).i];
  if (!q || P.question || v.person !== undefined || v.finite.some(z => z.tense === 'pret' && z.form === v.tok.lc)) return;
  return !before || /[.,;:!¡]/.test(from.gap) || light.has(before.w) || ['y', 'pero', 'o', 'no'].includes(before.w) ? q.person : undefined;
};
const personOf = v => {
  const wish = v.chain[0]?.wish; if (wish) { const c = [...v.pre].map(x => x.w).find(x => ['me', 'te', 'le', 'nos', 'les'].includes(x)); return { me: 0, te: 1, le: 2, nos: 3, les: 4 }[c]; }
  return undefined;
};
function meaningOf(v, r) {
  const helpers = v.chain.map(c => c.inf), first = helpers[0];
  let time = r ? { pres: 'pres', pret: 'past', impf: 'impf', fut: 'fut', cond: 'cond', sub: 'sub', sub2: 'sub2', imp: 'imp' }[r.tense] : 'none';
  if (first === 'ir' && time === 'pres') time = 'fut'; if (first === 'perf' && time === 'pres') time = 'perf';
  const modal = uniq(helpers.filter(h => !['ir', 'perf', 'prog'].includes(h)).map(h => modes[h] ?? h));
  if (modal[0] === 'want' && (time === 'cond' || time === 'impf')) time = 'pres';
  const polite = r && ['querer', 'poder', 'deber', 'gustar'].includes(fold(r.inf)) && ['cond', 'sub'].includes(r.tense) && r.tense !== 'pres' && !/^(?:quiera|pueda|deba|guste)/.test(fold(r.form));
  return { time, modal, plan: first === 'ir', polite, us: r?.person === 3 };
}

// ---- one reference against the reply
function compare(turn, T, ref, L, tests) {
  const R = ref.p, facts = [], doubts = [], swaps = [], errors = [], notes = [], show = {};
  const fact = (said, right) => facts.push({ said, right }), doubt = (said, right) => doubts.push({ said, right });
  const err = (key, said, right, why, x, hidden) => otherForm(said, right, why) ? doubts.push({ said, right, weak: true }) : errors.push({ key, said, right, why, ...(x && x.start !== undefined ? { start: x.start, end: x.end } : {}), hidden });
  const mark = (key, value) => { (show[key] ??= []).push(value); };
  const say = x => x ? cut(L, x) : '', want = x => x ? cut(R, x) : '';
  const span = v => ({ start: v.pre[0]?.start ?? v.head.start, end: (v.loose.at(-1) ?? v.tok).end });

  // Another word in the same place. Certain only for opposites, colours and,
  // when all the rest is there, for one thing named instead of another.
  const swap = (said, right, a, b, thing) => opposite(a, b) || isColour(a) && isColour(b) ? fact(said, right) : swaps.push({ said, right, thing, sure: sureOther(T, a, b) });

  let spare = 0;
  // ¿Cuánto cuestan?, ¿A cómo están?, ¿Qué precio tienen? ask the same thing.
  const price = priced(R) && priced(L);
  // ------ verbs: which of mine is which of yours
  const pairs = [], lv = L.verbs, rv = R.verbs;
  const lemmas = v => uniq(v.read.map(r => r.inf));
  const size = Math.max(rv.length, lv.length, 1);
  for (const r of rv) for (const l of lv) {
    const a = lemmas(r)[0]; let s = 0, how;
    if (lemmas(l).includes(a)) { s = 10; how = 'same'; }
    else if ((l.unknown || !l.read.length) && l.tok.w === r.tok.w) { s = 10; how = 'same'; l.read = r.read; l.unknown = undefined; }
    else if (l.unknown || !l.read.length) { const m = misspelt(l.tok.lc, [a, ...(near(l.tok.w, a) ? [] : [])]); if (m) { const set = m.all.filter(h => h.same); if (set.length) { s = 10; how = 'same'; l.read = set.map(h => ({ inf: h.inf, tense: h.tense, person: h.person, form: l.tok.lc, stuck: [] })); l.finite = l.read.filter(finite); l.unknown = undefined; } else { s = 7; how = 'spelling'; l.guess = m; } } }
    else if (lemmas(l).some(b => alike(a, b) && !keepsNot(a, b, R))) { s = 8; how = 'alike'; }
    else if (lemmas(l).some(b => sameWith(a, b, L.words.filter(o => o.kind === 'noun' || o.kind === 'adj').flatMap(o => o.names()).filter(x => R.words.some(q => q.names().includes(x)))))) { s = 8; how = 'alike'; }
    else if (['quedar', 'estar', 'permanecer', 'mantener'].includes(a) && lemmas(l).some(b => ['quedar', 'estar', 'permanecer', 'mantener'].includes(b)) && [[L, l], [R, r]].every(([P, v]) => P.tok[v.to + 1]?.word?.kind === 'adj') && r.finite.some(q => q.tense === 'pret')) { s = 8; how = 'alike'; }
    else if ([[a, r, lemmas(l)], [lemmas(l)[0], l, [a]]].some(([x, v, o]) => x === 'ir' && v.pre.some(c => c.w === ['me', 'te', 'se', 'nos', 'se'][v.finite[0]?.person]) && o.some(b => ['salir', 'partir', 'marchar', 'retirar'].includes(b)))) { s = 8; how = 'alike'; }
    else if (r.neg && l.neg && [a, ...lemmas(l)].every(x => ['haber', 'quedar'].includes(x)) && !l.pre.length) { s = 8; how = 'alike'; }
    else if (['ver', 'encontrar', 'reunir', 'juntar'].includes(a) && lemmas(l).some(b => ['ver', 'encontrar', 'reunir', 'juntar'].includes(b)) && [l, r].every(v => [...v.pre, ...v.enc].some(c => c.w === 'nos'))) { s = 8; how = 'alike'; }
    else if (requests.has(a) && lemmas(l).some(b => requests.has(b)) && request(r) && request(l)) { s = 7; how = 'request'; }
    else if (lemmas(l).some(b => mixed(a, b) || keepsNot(a, b, R))) { s = 5; how = 'mixed'; }
    if ((!s || how === 'mixed') && lemmas(l).length && !lemmas(l).some(b => core.has(b)) && !l.chain.length) { const m = misspelt(l.tok.lc, [a], true) ?? (r.finite.length && !r.chain.length && stem(l.tok.w) === stem(r.tok.w) ? { inf: a } : undefined); if (m) { s = 6.5; how = 'spelling'; l.guess = m; } }
    if (price && (!s || how === 'mixed')) { s = 6; how = 'request'; }
    if (!s) continue;
    if (!!r.neg !== !!l.neg) s -= 4;
    s -= 3 * Math.abs(r.i - l.i) / size + (r.chain.length !== l.chain.length ? .3 : 0);
    pairs.push({ r, l, s, how });
  }
  const verbOf = new Map(), usedV = new Set();
  pairs.sort((x, y) => y.s - x.s); for (const p of pairs) if (!verbOf.has(p.r) && !usedV.has(p.l)) { verbOf.set(p.r, p); usedV.add(p.l); }

  // ------ other words
  const lw = L.words.filter(o => !o.gone), rw = R.words, wordOf = new Map(), usedW = new Set();
  const scores = [];
  rw.forEach((r, i) => lw.forEach((l, j) => { const s = price && [r, l].every(o => o.kind === 'wh' || o.names().some(x => ['precio', 'valor'].includes(x))) ? { s: r.kind === l.kind && r.lemma === l.lemma ? 10 : 6, how: 'alike' } : match(turn, T, r, l); if (s) scores.push({ r, l, ...s, s: s.s - 2 * Math.abs(i / Math.max(rw.length, 1) - j / Math.max(lw.length, 1)) - (r.prep && l.prep && r.prep.w !== l.prep.w ? .3 : 0) }); }));
  scores.sort((x, y) => y.s - x.s);
  for (const p of scores) if (p.how !== 'swap' && !wordOf.has(p.r) && !usedW.has(p.l)) { wordOf.set(p.r, p); usedW.add(p.l); }
  const asVerb = new Set();
  // A word nobody knows may be a verb of the model, misspelt or invented.
  for (const r of rv) if (!verbOf.has(r)) for (const l of lw) if (!usedW.has(l) && ['unknown', 'other', 'noun', 'adj'].includes(l.kind) && !verbOf.has(r) && !(l.det && ['un', 'una', 'unos', 'unas', 'mi', 'tu', 'su'].includes(l.det.w)) && !(l.det && l.nouns?.length && l.kind === 'noun' && !(l.det.w in articles && third.has(l.det.w) && !R.words.some(o => o.det?.w === l.det.w)))) {
    const a = lemmas(r)[0], m = misspelt(l.tok.lc, [a], l.kind !== 'unknown') ?? (l.kind === 'unknown' && frenchFor(T, l.tok.w, [a]) ? { inf: a, french: true } : undefined);
    const m2 = m ?? (l.kind === 'unknown' && !l.det && r.finite.length && !r.chain.length && l.tok.w.length > 4 && l.tok.w.slice(0, 3) === r.tok.w.slice(0, 3) && distance(l.tok.w, r.tok.w) <= 2 ? { inf: a } : undefined) ?? (tests.some(k => k.startsWith('ending-')) && !l.det && r.finite.length && !r.chain.length && stem(l.tok.w) === stem(r.tok.w) ? { inf: a } : undefined);
    if (!m2) continue;
    const v = { chain: [], pre: [], mid: [], enc: [], loose: [], tok: l.tok, head: l.tok, read: [], finite: [], guess: m2, i: r.i, from: l.tok.i, to: l.tok.i };
    for (let k = l.tok.i - 1; k >= 0 && !L.tok[k + 1].gap.match(/[.,;]/); k--) { const x = L.tok[k]; if (['me', 'te', 'se', 'nos', 'le', 'les', 'lo', 'la', 'los', 'las'].includes(x.w)) v.pre.unshift(x); else if (['no', 'nunca'].includes(x.w)) (v.neg ??= []).push(x); else if (['yo', 'tu', 'usted', 'ella', 'nosotros', 'ellos', 'ustedes'].includes(x.w)) { v.subject = x; v.person = { yo: 0, tu: 1, usted: 2, ella: 2, nosotros: 3, ellos: 4, ustedes: 4 }[x.w]; } else break; }
    const nx = L.tok[l.tok.i + 1], after = L.tok[l.tok.i + 2]; if (nx && third.has(nx.w) && (!after || !after.nouns.length)) v.loose.push(nx);
    asVerb.add(l); usedW.add(l); verbOf.set(r, { r, l: v, how: m2.french ? 'french' : 'spelling', s: 6 }); usedV.add(v);
  }
  for (const r of rw) if (!wordOf.has(r) && ['adj', 'noun', 'adv'].includes(r.kind) && !r.light) for (const l of lv) if (!usedV.has(l) && !l.chain.length && L.tok[l.from - 1]?.w !== 'que' && !(l.finite.length && written(l.tok.lc) && !l.pre.length && !isDetTok(L.tok[l.from - 1])) && (!l.pre.length || l.pre.length === 1 && third.has(l.pre[0].w) && !lemmas(l).some(b => core.has(b))) && !wordOf.has(r) && (near(l.tok.w, r.tok.w) || stem(l.tok.w) === stem(r.tok.w))) {
    const o = { tok: l.tok, kind: 'unknown', start: l.tok.start, end: l.tok.end, nouns: [], adjs: [], advs: [], names: () => [l.tok.w], det: l.pre[0], prep: (x => x && !x.taken && preps.has(x.w) ? x : undefined)(L.tok[(l.pre[0] ?? l.tok).i - 1]) }; const own1 = l.tok.nouns.filter(n => r.names().includes(fold(n.lemma))); if (own1.length) { o.kind = 'noun'; o.nouns = own1; o.lemma = own1[0].lemma; } usedV.add(l); usedW.add(o); wordOf.set(r, { r, l: o, how: own1.length ? 'same' : 'spelling' }); lw.push(o);
  }
  const trapKey = tests.find(k => k.startsWith('trap-')), trapHome = trapKey && trapWord(turn, T, T.refs[0].p, trapKey), trapRef = trapHome && (rv.filter(v => lemmas(v).includes(trapHome.lemma)).map(verb => ({ verb, lemma: trapHome.lemma }))[0] ?? rw.filter(o => o.names().includes(fold(trapHome.lemma))).map(word => ({ word, lemma: trapHome.lemma }))[0]);

  // ------ expected verbs that did not come
  const leftV = lv.filter(l => !usedV.has(l)); let dropped = 0;
  for (const r of rv) if (!verbOf.has(r)) {
    const l = leftV.find(x => !usedV.has(x) && !x.unknown && !lemmas(x).some(b => rv.some(q => q !== r && lemmas(q)[0] === b && !verbOf.has(q))));
    const a = lemmas(r)[0];
    if (l && trapKey && !trapRef && trapLook(trapKey, l.tok.w, T, lemmas(l), a)) { usedV.add(l); mark(trapKey, 'miss'); err(trapKey, cut(L, l.tok), rightForm(l, a, r), `${capital(lemmas(l)[0])} = ${gloss(lemmas(l)[0]) ?? '…'}. Ici : ${a}.`, l.tok); continue; }
    if (l && trapRef && (trapRef.verb === r || lemmas(l).some(b => trapRef.lemma === b))) {
      if (trapLook(trapKey, l.tok.w, T, lemmas(l), a) || lemmas(l).some(b => trapRef.lemma === b)) { usedV.add(l); mark(trapKey, 'miss'); err(trapKey, cut(L, l.tok), rightForm(l, a, r), `${capital(lemmas(l)[0])} = ${gloss(lemmas(l)[0]) ?? '…'}. Ici : ${a}.`, l.tok); continue; }
    }
    if (l) {
      usedV.add(l); const g = shares(a, lemmas(l)) || inCue(T, lemmas(l).flatMap(glosses));
      if (g) doubt(say(l.tok), want(r.tok)); else { const o = lemmas(l).find(b => opposite(a, b)); !!r.neg !== !!l.neg && o ? doubt(say(l.tok), want(r.tok)) : swap(say(l.tok), want(r.tok), a, o, false); } continue;
    }
    if (l === undefined && leftoverUnknown(lw, usedW)) { const u = leftoverUnknown(lw, usedW); usedW.add(u); doubt(say(u.tok), want(r.tok)); continue; }
    dropped++;
    const bare = !r.neg && T.asked.has(fold(a)) || priced(T.ask) && ['costar', 'valer', 'estar'].includes(a) || ['ser', 'estar', 'haber'].includes(a) || !lv.length && ['tener', 'querer', 'gustar', 'faltar', 'ver', 'llevar', 'necesitar', 'preferir'].includes(a) || a === 'querer' && lv.length;
    if (!(bare && (wordOf.size || lv.length))) doubt('', want(r.tok));
  }

  // ------ expected words that did not come, or came changed
  for (const r of rw) if (!wordOf.has(r)) { const l = L.words.find(l => !usedW.has(l) && !l.gone && (opposite(r.lemma, l.lemma) || opposite(r.tok.w, l.tok.w))); if (l) { usedW.add(l); wordOf.set(r, { r, l, how: 'swapped' }); fact(say(l), want(r)); } }
  for (const r of rw) if (!wordOf.has(r)) {
    if (price && (r.kind === 'wh' || r.names().some(x => ['precio', 'valor'].includes(x)))) continue;
    if (r.light && r.kind !== 'when') continue;
    const hit = scores.find(p => p.r === r && p.how === 'swap' && !usedW.has(p.l)), l = hit?.l;
    const mine = trapRef?.word === r && l && trapLook(trapKey, l.tok.w, T, [l.lemma], r.lemma);
    if (l && !mine && (opposite(r.lemma, l.lemma) || rivals(r.lemma, l.lemma) || l.names().some(x => isColour(fold(x))) && r.names().some(x => isColour(fold(x))))) { usedW.add(l); fact(say(l), want(r)); continue; }
    if (!mine && hit?.sure || l && dayPart.has(r.lemma) && dayPart.has(l.lemma)) { usedW.add(l); fact(say(l), want(r)); continue; }
    if (l) {
      const trap = trapRef?.word === r || trapRef && trapRef.also?.includes(r), look = trapKey && trapLook(trapKey, l.tok.w, T, [l.lemma], r.lemma);
      if (trap && !look && l.kind === 'unknown') { usedW.add(l); wordOf.set(r, { r, l, how: 'trap' }); mark(trapKey, 'check'); doubt(say(l), want(r)); continue; }
      if (trap && look) { usedW.add(l); wordOf.set(r, { r, l, how: 'trap' }); mark(trapKey, 'miss'); err(trapKey, say(l), want(r), `${capital(say(l))} ne veut pas dire ça. Ici : ${want(r)}.`, l); continue; }
      const limit = tests.find(k => suffixes[k] && !suffixes[k].test(r.tok.w) && suffixes[k].test(l.tok.w) && targets(turn, r));
      if (limit) { usedW.add(l); wordOf.set(r, { r, l, how: 'trap' }); mark(limit, 'miss'); err(limit, say(l), want(r), `Ici : ${want(r)}.`, l); continue; }
      if (l.kind === 'unknown' && r.kind !== 'time' && r.kind !== 'num') { usedW.add(l); doubt(say(l), want(r)); continue; }
      if (r.kind === 'wh' || !T.asked.has(fold(r.lemma ?? '')) || r.kind === l.kind) { usedW.add(l); if (r.kind === 'wh' && l.kind === 'wh' && [...verbOf.values()].every(p => p.how !== 'same')) doubt(say(l), want(r)); else if (['when', 'time', 'num', 'wh'].includes(r.kind) && l.kind === r.kind) fact(say(l), want(r)); else if (shares(r.lemma, [l.lemma]) || l.kind !== r.kind || r.light) doubt(say(l), want(r)); else if (l.tok.w.length > 4 && near(l.tok.w, r.tok.w)) doubt(say(l), want(r)); else swap(say(l), want(r), fold(r.lemma ?? ''), fold(l.lemma ?? ''), r.kind === 'noun' && l.kind === 'noun' && !tests.some(k => suffixes[k]?.test(r.tok.w))); continue; }
    }
    if (r.kind === 'adj' && r.of && wordOf.get(r.of)?.how === 'alike' && alike(r.lemma, wordOf.get(r.of).l.lemma)) continue;
    if (r.kind === 'noun' && standsFor(r)) continue;
    if (r.kind === 'noun' && !r.prep && [...verbOf.values()].some(p => p.r.from > r.tok.i && !rv.some(v => v.from > r.tok.i && v.from < p.r.from) && p.r.finite.some(q => q.person === (plural(r) ? 4 : 2)) && p.l.finite.some(q => [2, 4].includes(q.person)) && !lw.some(o => o.kind === 'noun' && !o.prep && o.tok.i < p.l.from))) { dropped++; continue; }
    if (r.kind === 'subj' || r.kind === 'adj' && r.quant && r.light) continue;
    if (['peso', 'pesos', 'ano', 'año'].includes(r.lemma) && rw.some(o => o.kind === 'num' && wordOf.has(o))) { dropped++; continue; }
    if (T.asked.has(fold(r.lemma ?? '#' + r.value)) && r.kind !== 'wh') { dropped++; continue; }
    if (['nunca', 'jamas', 'tampoco'].includes(r.lemma) && L.verbs.some(v => v.neg?.some(x => x.w === r.lemma) || v.negAfter?.w === r.lemma)) continue;
    doubt('', want(r));
  }
  function standsFor(r) { // the noun came back as a pronoun
    if (r.prep && !['a', 'al'].includes(r.prep.w)) return false;
    for (const l of L.verbs) for (const c of [...l.pre, ...l.mid, ...l.enc, ...l.loose]) if (third.has(c.w) && !R.verbs.some(v => [...v.pre, ...v.mid, ...v.enc].some(x => third.has(x.w)))) {
      const [g, pl] = articles[c.w === 'lo' ? 'el' : c.w], G = genderOf(T, r); if (G && G !== 'mf' && G !== g || !!pl !== plural(r)) err('object', c.lc, pronoun(G, plural(r)), whyObject(T, r, G), c); return true;
    }
    return false;
  }

  // ------ what the learner added
  const linkWords = L.joins.filter(t => turnaround.has(t.w) && !R.joins.some(x => x.w === t.w) && !(t.w === 'u' && R.joins.some(x => x.w === 'o')));
  const extraV = lv.filter(l => !usedV.has(l)), extraW = lw.filter(l => !usedW.has(l) && !l.light);
  if (lw.some(l => hedge.has(l.tok.w)) && !rw.some(r => hedge.has(r.tok.w))) doubt(say(lw.find(l => hedge.has(l.tok.w)).tok), '');
  if (linkWords.some(t => t.i > 0 || t.w === 'si') && (extraV.length || extraW.length || L.verbs.length > R.verbs.length)) { const t = linkWords[0]; doubt(cut(L, { start: t.start, end: L.tok.at(-1).end }), ''); }
  for (const l of extraV) {
    const led = [...verbOf.values()].find(p => p.l.from > l.to && p.l.from <= l.to + 2)?.r.chain.find(c => lemmas(l).some(b => opposite(b, c.inf) || rivals(b, c.inf))); if (led) { fact(say(l.tok), want(led.tok)); continue; }
    const joinedOn = L.tok.slice(0, l.from).some(t => !t.taken && ['y', 'e', 'porque', 'para', 'que', 'cuando', 'pues', 'es_que', 'mientras', 'por_eso'].includes(t.w)) || L.tok.some(t => t.i > l.to && ['y', 'e', 'porque', 'para', 'que'].includes(t.w)) || /[.,;!]/.test(L.tok[l.from]?.gap ?? '') || L.tok.slice(l.to + 1).some(t => /[.,;!]/.test(t.gap));
    const phatic = lemmas(l).some(b => ['creer', 'saber', 'mirar', 'ver', 'decir', 'pensar'].includes(b)) && !l.neg;
    const cost = joinedOn || phatic || lemmas(l).some(b => ['ser', 'estar', 'haber'].includes(b)) && !R.verbs.length || !R.verbs.length;
    if (!cost || !R.verbs.length && l.neg) doubt(say(span(l)), '');
  }
  const placeOf = (P, list) => list.find(o => place(fold(o.lemma ?? '')) && ['adv', 'noun', 'adj'].includes(o.kind) && (P.tok[o.tok.i + 1]?.w === 'de' || P.tok[o.tok.i + 1]?.w === 'del' || P.tok[o.tok.i + 1]?.w === 'a' && o.tok.w === 'frente' || P.tok[o.tok.i + 1]?.w === 'al'));
  const pl = placeOf(L, lw), pr = placeOf(R, rw), within = (P, o) => o ? fold(o.lemma) : P.tok.find(t => ['en', 'sobre', 'bajo', 'tras', 'entre'].includes(t.w) && t.w !== 'en')?.w ?? (P.tok.some(t => t.w === 'en') ? 'en' : undefined);
  if (pl || pr) { const a = within(L, pl), b = within(R, pr); if (a && b && a !== b && (!places.some(g => g.includes(a) && g.includes(b)) || T.inside && [a, b].includes('en') && ['sobre', 'encima', 'arriba'].some(x => x === a || x === b) || T.onTop && [a, b].includes('en') && ['dentro', 'adentro'].some(x => x === a || x === b))) fact(pl ? cut(L, { start: pl.start, end: L.tok[pl.tok.i + 1].end }) : a, pr ? want({ start: pr.start, end: R.tok[pr.tok.i + 1].end }) : b); }
  const strange = extraW.filter(l => l.kind === 'unknown' && !l.name).filter(l => {
    const q = [...wordOf.values()].find(p => p.l.tok.i === l.tok.i + 1 && p.r.det && !p.l.det); if (!q || l.tok.w.length > 4 || distance(l.tok.w, q.r.det.w) > 1) return true;
    err('spelling', say(l), q.r.det.lc, 'Orthographe.', l); q.l.det = { ...q.r.det, i: l.tok.i, start: l.start, end: l.end, lc: l.tok.lc }; const before = L.tok[l.tok.i - 1]; if (before && !before.taken && preps.has(before.w)) q.l.prep = before; extraW.splice(extraW.indexOf(l), 1); return false;
  });
  for (const l of strange) doubt(say(l), '');
  for (const l of extraW) if (['when', 'time'].includes(l.kind) && rw.some(r => r.kind === l.kind) && !L.joins.some(t => ['y', 'e'].includes(t.w))) doubt(say(l), '');

  // Tengo que buscar la casa, for « la chercher »: a thing nobody spoke of.
  for (const l of extraW) if (l.kind === 'noun' && !l.prep && !l.name && !isTime(l) && l.tok.w !== 'tiempo' && !l.names().some(x => T.thingsSeen.has(fold(x)) || [...T.thingsSeen].some(y => alike(x, y))) && !(l.nouns ?? []).some(n => fold(n.fr ?? '').split(/[^a-z]+/).some(w => w.length > 2 && T.line.some(c => c.replace(/[sx]$/, '') === w.replace(/[sx]$/, ''))))) doubt(say(l), '');
  // Envié la confirmación, for « me enviaron »: the roles are turned round.
  for (const { r, l, how } of verbOf.values()) if (['same', 'alike'].includes(how) && r.finite.length && l.finite.length && !lemmas(r).some(b => thingVerbs.has(b))) { const c = r.pre.find(c => ['me', 'te', 'nos'].includes(c.w)), p = c && { me: 0, te: 1, nos: 3 }[c.w]; if (c && !r.finite.some(q => q.person === p) && (f => f.length && f.every(q => q.person === p))(l.finite.filter(q => q.form === l.tok.lc)) && ![...l.pre, ...l.enc].some(x => x.w === c.w)) doubt(say(span(l)), want(span(r))); }
  // Me gustan las arepas y el mondongo, for « pero no el mondongo ».
  for (const { r, l, how } of wordOf.values()) if (r.kind === 'noun' && l.kind === 'noun' && ['same', 'alike', 'spelling'].includes(how) && denied(R, r) !== denied(L, l)) { const a = governs(R, r), b = governs(L, l); if (!a || !b || lemmas(a).some(x => lemmas(b).includes(x))) { doubt(say(l), want(r)); break; } }

  const invite = P => P.question && P.tok[0]?.w === 'por_que' && P.tok[1]?.w === 'no' && P.verbs[0]?.finite.some(r => r.tense === 'pres') || P.question && P.tok[0]?.w === 'por' && P.tok[1]?.w === 'que' && P.tok[2]?.w === 'no' && P.verbs[0]?.finite.some(r => r.tense === 'pres');
  for (const { r, l } of wordOf.values()) if (r.kind === 'noun' && l.kind === 'noun') {
    const count = (P, o, list) => { const n = list.find(x => x.kind === 'num' && x.end <= o.start && !P.tok.some(t => t.start >= x.end && t.end <= o.start && !['de', 'mas'].includes(t.w))); return n ? n.value : ['un', 'una'].includes(o.det?.w) ? 1 : undefined; };
    const a = count(R, r, rw), b = count(L, l, L.words); if (a !== undefined && b !== undefined && a !== b && (a === 1 || b === 1)) (T.line.length && numberFr(T, r) === undefined ? doubt : fact)(say({ start: (l.det ?? l.tok).start, end: l.end }), want({ start: (r.det ?? r.tok).start, end: r.end }));
  }

  // ------ yes / no and negation
  if (R.opening && L.opening && R.opening.w !== L.opening.w && L.opening.sure && !T.refs.some(x => x.p.opening?.w === L.opening.w)) fact(L.opening.w === 'no' ? 'no' : 'sí', R.opening.w === 'no' ? 'no' : 'sí');
  const loneNo = P => P.tok.filter((t, i) => t.w === 'no' && !P.verbs.some(v => v.neg?.includes(t)) && t !== P.opening && !(P.opening && i === 0) && (x => x && !/[.,;!?¿¡]/.test(x.gap) && ['adj', 'adv'].includes(x.word?.kind) || ['muy', 'tan', 'mas', 'demasiado'].includes(x?.w))(P.tok[i + 1]) || t.w === 'no' && i > 1 && i === P.tok.length - 1 && !P.question && !boundaryAt(t));
  if (!!loneNo(L).length !== !!loneNo(R).length && ![...L.verbs, ...R.verbs].some(v => v.neg)) { const x = loneNo(L)[0], y = loneNo(R)[0]; fact(x ? cut(L, { start: x.start, end: (L.tok[L.tok.indexOf(x) + 1] ?? x).end }) : '', y ? want({ start: y.start, end: (R.tok[R.tok.indexOf(y) + 1] ?? y).end }) : ''); }
  const P0 = v => R.tok[(v.pre[0] ?? v.head).i - 1]?.w === 'ni';
  for (const { r, l } of verbOf.values()) {
    const rn = !!(r.neg || P0(r) || r.negAfter && r.negAfter.w !== 'nada'); const neither = (P, v) => P.tok[(v.pre[0] ?? v.head).i - 1]?.w === 'ni'; let ln = !!l.neg || neither(L, l);
    if (ln && !rn && L.opening?.w === 'no' && !L.opening.sure && l.neg?.length === 1 && l.neg[0] === L.tok[0] && T.refs.some(x => x.p.opening?.w === 'no') && T.refs.every(x => x.other || x.p.opening?.w === 'no' || !x.p.verbs.length)) ln = false;
    if (!ln && l.negAfter && !['nada'].includes(l.negAfter.w)) { ln = true; if (rn) err('negation', cut(L, { start: l.head.start, end: l.negAfter.end }), 'no ' + cut(L, { start: l.head.start, end: l.negAfter.end }), 'No devant le verbe.'); }
    if (rn !== ln && !invite(L) && !invite(R)) { const sure = verbOf.get(r).how !== 'request' && !nearNo(rn ? L : R) && !(rn ? R : L).tok.some(t => ['sin', 'sino', 'solo'].includes(t.w) || t.w === 'mas' && (rn ? R : L).tok[t.i + 1]?.w === 'que') && (!T.line.length || noFr(T) === rn) && (verbOf.get(r).how === 'same' || !swaps.length); (sure ? fact : doubt)(ln ? say(l.neg?.[0] ?? l.negAfter) : '', ln ? '' : want(r.neg?.[0] ?? r.negAfter)); }
  }

  if (facts.length === 2 && facts.some(x => /^no$/i.test(x.said || x.right)) && facts.some(x => [...wordOf.values()].some(p => p.how === 'swapped' && say(p.l) === x.said))) { doubts.push(...facts.splice(0)); }

  // ------ the form of each verb
  const one = v => v.pre.some(c => c.w === 'se') && !strictReflexive.has(lemmas(v)[0]) && v.finite.some(q => [2, 4].includes(q.person));
  const endingOf = endings(turn, R, tests);
  for (const p of verbOf.values()) { if (p.how !== 'same') spare += 2; form(p); }
  for (const [key, r] of endingOf) if (!verbOf.has(r)) mark(key, 'other');
  function form({ r, l, how }) {
    const a = lemmas(r)[0], key = [...endingOf].find(([, x]) => x === r)?.[0];
    const b = l.guess?.inf ?? lemmas(l).find(x => x === a) ?? lemmas(l).find(x => alike(a, x) || mixed(a, x)) ?? lemmas(l)[0];
    const impersonal = v => v.chain[0]?.inf === 'haber' && v.chain[0].tok.w === 'hay';
    if (impersonal(l) && !l.chain[0].link) err('obligation', say(l.chain[0].tok), say(l.chain[0].tok) + ' que', 'hay que + infinitif.', l.chain[0].tok);
    if (how === 'request') { if (key) mark(key, 'other'); return; }
    if (impersonal(l) !== impersonal(r) && meaningOf(l).modal[0] === meaningOf(r).modal[0]) { if (key) mark(key, 'other'); return; }
    const rr = r.finite[0], tail = l.enc.map(e => e.lc).join('');
    if (slipped(l) && !slipped(r) && l.finite.some(q => [2, 4].includes(q.person)) && lemmas(l).some(x => ['perder', 'olvidar', 'quedar', 'caer', 'romper', 'dañar', 'acabar'].includes(x))) { if (key) mark(key, 'other'); return; }
    if (l.wrongInf) { const c = l.chain.at(-1); err('future', say(l.wrongInf), b + l.enc.map(e => e.w).join(''), `${c.tok.lc}${c.link ? ' ' + c.link : ''} + infinitif.`, l.wrongInf); }
    if (a !== b && [a, b].every(x => ['haber', 'quedar'].includes(x))) { if (key) mark(key, 'other'); return; }
    if (a !== b && [a, b].every(x => ['quedar', 'dejar', 'olvidar'].includes(x))) { // se me quedó
      if ((a === 'quedar' ? r : l).pre.some(x => x.w === 'se')) { if (key) mark(key, 'other'); return; }
    }
    if (how === 'mixed' && [a, b].sort().join() === 'haber,tener' && b === 'tener' && l.finite.every(q => [0, 3].includes(q.person))) { if (key) mark(key, 'other'); return; }
    if (how === 'mixed' && [a, b].sort().join() === 'ir,venir' && lw.some(o => o.tok.i > l.to && ['de', 'del', 'desde'].includes(o.prep?.w)) !== rw.some(o => o.tok.i > r.to && ['de', 'del', 'desde'].includes(o.prep?.w))) { fact(say(l.tok), want(r.tok)); return; }
    if (how === 'mixed') { // tengo cansado is wrong, tengo la confirmación is only another way in
      const c = lw.find(o => o.tok.i > l.to && ['adj', 'noun', 'num', 'unknown'].includes(o.kind) && !o.quant), pair = [a, b].sort().join(' '), lead = lw.some(o => o.kind === 'noun' && !o.prep && o.tok.i < l.from);
      if ({ 'estar tener': b === 'tener' ? c?.kind !== 'adj' : c?.kind !== 'noun', 'ser tener': b === 'tener' ? c?.kind !== 'adj' : !['noun', 'num'].includes(c?.kind), 'haber ser': b === 'ser' && lead, 'estar haber': b === 'estar' && lead }[pair]) { doubt(say(l.tok), want(r.tok)); return; }
    }
    if (how === 'mixed' && [a, b].every(x => ['ser', 'estar'].includes(x))) {
      const c = lw.find(o => o.tok.i > l.to && ['adj', 'noun'].includes(o.kind) && !o.quant), place = c?.prep?.w === 'en' && c.kind === 'noun';
      const sure = c && (a === 'estar' ? onlyEstar.has(fold(c.lemma)) || place : onlySer.has(fold(c.lemma)) || c.kind === 'noun' && !c.prep) || !c && L.tok.slice(l.to + 1, l.to + 3).some(t => ['aqui', 'aca', 'alla', 'bien', 'mal'].includes(t.w)) && a === 'estar';
      const pp = uniq(l.finite.map(q => q.person)), rq = r.finite[0]?.person; if (!sure && [2, 4].includes(rq) && pp.length === 1 && [2, 4].includes(pp[0]) && pp[0] !== rq && !lw.some(o => o.kind === 'noun' && !o.prep)) { doubt(say(l.tok), want(r.tok)); return; }
      if (!sure) { if (key) mark(key, 'other'); return; }
    }
    if (how === 'mixed' && a === 'saber' && b === 'conocer' && !L.verbs.some(v => v.from === l.to + 1) && !['que', 'si', 'como', 'donde', 'cuando'].includes(L.tok[l.to + 1]?.w)) { if (key) mark(key, 'other'); return; }
    if (how === 'mixed' && !['estar ser', 'conocer saber', 'pedir preguntar', 'hacer ser', 'estar tener', 'ser tener', 'estar haber', 'haber tener'].includes([a, b].sort().join(' '))) { doubt(say(l.tok), want(r.tok)); return; }
    if (how === 'mixed' && [a, b].includes('haber') && !(b === 'estar' && (n => n && (['un', 'una', 'unos', 'unas'].includes(n.w) || n.w !== 'todo' && n.w !== 'toda' && n.w !== 'todos' && n.w !== 'todas' && n.word?.quant || n.num > 1))(L.tok[l.to + 1]))) { doubt(say(l.tok), want(r.tok)); return; }
    if (how === 'mixed' && [a, b].sort().join() === 'hacer,ser' && !L.tok.some(t => ['calor', 'frio', 'sol', 'viento', 'fresco'].includes(t.w))) { doubt(say(l.tok), want(r.tok)); return; }
    if (how === 'mixed' && b === 'estar' && a === 'tener' && ['con', 'sin'].includes(L.tok[l.to + 1]?.w)) { doubt(say(l.tok), want(r.tok)); return; } // estar con gripa
    if (how === 'mixed') { const w = [a, b].sort().join(' '), w2 = [b, a].join(' '), w3 = [a, b].join(' '); err('verb', say(l.tok), rightForm(l, a, r), mixWhy[w] ?? mixWhy[w2] ?? mixWhy[w3] ?? `Ici : ${a}.`, l.tok); if (key) mark(key, 'check'); return; }
    if (how === 'french') { err(trapKey && trapRef?.verb === r ? trapKey : 'verb', say(l.tok), want(r.tok), 'Mot français.', l.tok); if (key) mark(key, rr0(r) && fold(l.tok.w).endsWith(fold(ending(a, rr0(r).tense, rr0(r).person) ?? '-')) ? 'ok' : 'check'); if (trapKey && trapRef?.verb === r) mark(trapKey, 'miss'); return; }
    // aprender a, dejar de: the small word before the infinitive.
    for (const c of l.chain) { const d = r.chain.find(x => x.inf === c.inf && x.link && !c.link); if (d && ['aprender', 'empezar', 'comenzar', 'ayudar', 'enseñar', 'invitar', 'acabar', 'tratar', 'dejar', 'terminar', 'parar'].includes(c.inf)) err('preposition', '', d.link, `${capital(c.inf)} ${d.link} + infinitif.`); }
    if (l.chain.at(-1)?.inf === 'prog' && l.read[0]?.tense === 'inf' && l.chain.at(-1).readings.some(q => q.inf === 'estar')) err('progressive', say(l.tok), (forms(b).find(f => f[1] === 'ger')?.[0] ?? want(r.tok)) + tail, 'Estar + -ando, -iendo.', l.tok);
    // The helper: voy a, tengo que, quiero.
    for (const c of l.chain) {
      const need = c.inf === 'ir' ? 'a' : c.inf === 'tener' || c.inf === 'haber' && c.tok.w === 'hay' ? 'que' : undefined;
      if (need === 'que' && c.link === 'de') err('obligation', cut(L, { start: c.tok.start, end: c.links[0].end }), say(c.tok) + ' que', 'tener que + infinitif.', { start: c.tok.start, end: c.links[0].end });
      else if (need && !c.link) err(c.inf === 'ir' ? 'future' : 'obligation', say(c.tok), say(c.tok) + ' ' + need, c.inf === 'ir' ? 'ir a + infinitif.' : 'tener que + infinitif.', c.tok);
      else if (['poder', 'querer', 'deber', 'saber', 'preferir', 'necesitar'].includes(c.inf) && !c.wish && c.link && !(c.inf === 'deber' && c.link === 'de') && !(c.links[0]?.w.startsWith('gan')) && !c.readings.some(q => q.inf === 'tener')) err('verb', cut(L, { start: c.tok.start, end: c.links.at(-1).end }), say(c.tok), `${capital(c.inf)} + infinitif, sans « ${c.link} ».`, { start: c.tok.start, end: c.links.at(-1).end });
    }
    if (l.guess && !l.chain.length && !r.chain.length) {
      const right = rr ? conj(l.guess.inf, rr.tense, rr.person) : l.guess.inf, typed = l.tok.w, end = rr && ending(l.guess.inf, rr.tense, rr.person);
      const good = end && l.guess.tense === rr.tense && l.guess.person === rr.person && fold(typed).endsWith(fold(end)) && !invented(l.guess.inf).some(([f, t, i]) => fold(f) === typed && fold(f) !== fold(right) && !(t === rr.tense && i === rr.person));
      err(key && !good ? key : 'spelling', say(l.tok), right ?? want(r.tok), good || !key ? 'Orthographe.' : endingWhy(l.guess.inf, rr), l.tok);
      if (key) mark(key, good ? regularAt(l.guess.inf, rr) && group(l.guess.inf) === group(a) ? 'ok' : 'other' : 'miss');
      return;
    }
    if (l.guess) { err('spelling', say(l.tok), l.guess.inf + tail, 'Orthographe.', l.tok); }
    if (!rr && l.finite.length && !r.chain.length) spare += 12;
    if (!rr) { if (l.finite.length && !l.chain.length && !['sub', 'imp'].includes(l.finite[0].tense) && r.chain.length === 0 && l.finite.every(q => q.person !== 0)) doubt(say(l.tok), want(r.tok)); return; }
    if (!l.finite.length && !l.chain.length && !r.chain.length && l.read[0]?.tense === 'part') { err('ending', say(l.tok), want(r.tok), 'Il manque un verbe conjugué.', l.tok); if (key) mark(key, 'miss'); return; }
    // An order or an instruction to the other person: baje, baja, se baja, te bajas.
    // Tú prepara, tú debe: the learner's own subject asks for another form.
    if (T.line.includes('tu') && l.person === 1 && L.tok[l.from - 1]?.lc === 'tú') { const own = l.finite.filter(q => q.form === l.head.lc && !['sub', 'sub2', 'imp'].includes(q.tense)), he = own.find(q => q.person === 2), right = he && !own.some(q => q.person === 1) && conj(he.inf, he.tense, 1); if (right) { err(key, say(l.head), right, `Tú : ${right}.`, l.head); if (key) mark(key, 'miss'); return; } }
    const order = P => v => orderTo(P, v), mayOrder = v => !key && !R.question && T.line.length > 0 && !T.line.some(w => ['je', 'j', 'il', 'elle', 'on', 'ils', 'elles', 'nous', 'ce', 'c', 'ca'].includes(w)) && v.person === undefined && !v.pre.length && v.finite.some(q => q.tense === 'imp' && !q.variety) && (v.from === 0 || boundaryAt(R.tok[v.from]) || ['y', 'o'].includes(R.tok[v.from - 1].w));
    if (!r.chain.length && !l.chain.length && (a === b || how === 'alike') && !L.question && (order(R)(r) || (order(L)(l) || l.finite.every(q => q.variety && q.tense === 'imp')) && mayOrder(r))) {
      const to = order(R)(r) ?? 1, variety = l.finite.some(q => q.variety && q.tense === 'imp' && (q.form === l.tok.lc || l.enc.length)) && !l.finite.some(q => !q.variety && q.tense !== 'imp' && q.form === l.tok.lc), said1 = variety ? 1 : order(L)(l) ?? (l.finite.find(q => q.tense === 'pres' && [1, 2].includes(q.person) && !q.variety && q.form === l.tok.lc && !L.question && l.person === undefined && l.pre.every(c => !['me', 'le', 'les', 'nos'].includes(c.w)))?.person);
      if (said1 && (said1 !== 4 && to !== 4 || !T.line.some(w => youFr.has(w)))) { if (said1 !== to && !variety && ![said1, to].includes(4)) notes.push({ said: say(l.tok), right: want(r.tok), why: said1 === 1 ? 'Tú avec un proche, usted ici.' : 'Usted est poli, tú est plus proche.', start: l.tok.start, end: l.tok.end }); if (key) mark(key, 'other'); return; }
    }
    const lf = prefer(l.finite.filter(q => l.chain.length || q.inf === b)), RM = meaningOf(r, rr);
    if (!lf.length) { // a bare infinitive answers « ¿Qué vas a hacer? »
      if (key) mark(key, 'other'); const loneOk = r.chain.length || T.ask.question; if (!loneOk) doubt(say(l.tok), want(r.tok)); return;
    }
    if (a !== b && thingVerbs.has(a) !== thingVerbs.has(b)) { doubt(say(l.tok), want(r.tok)); return; }
    const said = l.person, rp = personOf(r) ?? (r.person === undefined && said !== undefined && r.finite.some(q => q.person === said && q.form === rr.form) ? said : rr.person), head = l.head, typedForm = head.lc;
    const strict = /[áéíóú]/.test(typedForm) && lf.some(q => q.form === typedForm) ? lf.filter(q => q.form === typedForm) : lf, listed = strict.map(q => ({ q, m: meaningOf(l, q), p: personOf(l) ?? q.person }));
    if (R.question && [0, 3].includes(rp) && l.pre.length === 1 && l.pre[0].w === 'se' && !r.pre.length && lf.some(q => q.person === 2 && q.tense === rr.tense) && meaningOf(l).modal[0] === RM.modal[0] && !L.verbs.some(v => v !== l && v.finite.some(q => q.person === 0))) { if (key) mark(key, 'other'); return; }
    const addr = [1, 2, 4].includes(rp) && (R.question || /\b(?:te|tu|usted|ustedes)\b/.test(norm(want({ start: 0, end: 1e6 })))) && !subjectNoun(R, r) || [1, 2].includes(rp) && r.person === undefined && !subjectNoun(R, r) && T.ask.question && T.ask.verbs.some(v => v.finite.length && v.finite.every(q => q.person === 0 || q.person === 3) && !v.person);
    const toYou = said !== 0 && said !== 3 && rp !== 0 && rp !== 3 && !(rp !== 1 && (subjectNoun(R, r) || ['el', 'ella', 'ellos', 'ellas'].includes(r.subject?.w))) && (rr.tense === 'imp' || orderTo(R, r) !== undefined || politeFr(T) || !T.line.some(w => youFr.has(w)) && /[!]/.test(T.text)), anyYou = p => toYou && [1, 2, 4].includes(p) && (said === undefined || p === said) && !(key && T.line.some(w => youFr.has(w)) && p === 4 && rp !== 4);
    if (toYou && lf.some(q => q.variety && [1, 4].includes(q.person)) && !lf.some(q => !q.variety && q.form === typedForm)) { if (key) mark(key, 'other'); return; }
    const samePerson = p => p === rp || anyYou(p) || T.toYou && R.question && !r.pre.some(c => c.w === 'te') && !l.pre.some(c => c.w === 'te') && said === undefined && !subjectNoun(R, r) && !['ser', 'estar', 'costar', 'valer', 'llegar', 'salir', 'ir', 'seguir', 'quedar'].includes(a) && (rp === 2 && p === 4 || rp === 4 && p === 2) || addr && (T.toYou || rp === 1) && [1, 2].includes(p) && [1, 2].includes(rp) && !(said === 1 && p === 2);
    const mixedUs = L.verbs.some(v => v !== l && v.finite.some(q => q.person === 3 && q.tense === 'pres' && q.form === v.head.lc) && !v.chain.length);
    const time = m => m.time === 'sub' && m.us && RM.us && RM.time === 'pres' && mixedUs ? 'wrong' : sameTime(RM, m, T, turn, ['ser', 'estar', 'tener', 'haber', 'querer', 'poder', 'saber', 'gustar', 'parecer', 'costar', 'vivir'].includes(a), rw.some(o => o.kind === 'time'));
    let hit = listed.find(x => samePerson(x.p) && time(x.m) === 'same' && x.q.form === typedForm) ?? listed.find(x => samePerson(x.p) && time(x.m) === 'same');
    if (hit && hit.q.variety !== 'vos' && listed.some(x => x.q.form === typedForm && x !== hit) && hit.q.form !== typedForm && /[áéíóú]/.test(typedForm)) hit = undefined; // lavó is not a careless lavé
    // Someone else is named as the subject.
    if (said !== undefined && thingVerbs.has(b) && thingVerbs.has(a) && [2, 4].includes(rp)) return;
    if (said !== undefined && said !== rp && !(said === 2 && rp === 1 && l.subject?.w === 'usted' && listed.some(x => x.p === 2)) && !(politeFr(T) && [1, 2, 4].includes(said) && [1, 2, 4].includes(rp) && !['el', 'ella', 'ellos', 'ellas'].includes(l.subject?.w)) && !(addr && [1, 2].includes(said) && [1, 2].includes(rp)) && !(said === 2 && rp === 2)) { const other = r.person; if (other === undefined || other !== said) { fact(say(l.subject), want(r.subject) || pronounFor(rp)); return; } }
    if (r.subject && l.subject && r.subject.w !== l.subject.w && ['el', 'ella'].includes(r.subject.w) && ['el', 'ella'].includes(l.subject.w)) { fact(say(l.subject), want(r.subject)); return; }
    const modal = sameModal(RM.modal, hit?.m.modal ?? listed[0].m.modal, R, hit?.m ?? listed[0].m);
    if (modal !== 'same') { (modal === 'other' ? fact : doubt)(say(head), want(r.head)); return; }
    const simple = !l.chain.length && !r.chain.length;
    if (hit) {
      const o = said === undefined && [2, 4].includes(hit.p) && !l.pre.some(c => third.has(c.w) || c.w === 'se') && !thingVerbs.has(b) && ownSubject(L, l, lw), at = (l.pre[0] ?? l.neg?.[0] ?? l.head).i;
      if (o && o.kind === 'noun' && !o.prep && o.det && o.tok.i >= at - 2 && !o.name && plural(o) !== (hit.p === 4) && !!determiners[o.det.w]?.[1] === plural(o) && !lf.some(q => q.person === (plural(o) ? 4 : 2) && q.form === typedForm) && !L.tok.slice(0, at).some(t => ['y', 'e', 'o', 'ni', 'con', 'que', 'de'].includes(t.w)) && !['ser'].includes(b)) { const p = plural(o) ? 4 : 2; if (key) mark(key, 'miss'); err(key && simple ? key : 'ending', say(head), conj(l.chain.length ? l.chain[0].readings[0].inf : b, hit.q.tense, p) ?? want(r.head), personWhy(p, l.chain.length ? l.chain[0].readings[0].inf : b, hit.q.tense), head); errors.at(-1).own = true; return; }
      if (hit.q.tense === 'sub' && !l.neg && !l.chain.length && subjectNoun(L, l) && !L.tok.slice(0, l.from).some(t => ['que', 'cuando', 'ojala', 'aunque', 'como', 'donde', 'quiza', 'quizas', 'tal_vez', 'si', 'mientras'].includes(t.w)) && !lf.some(q => q.tense !== 'sub' && q.form === typedForm)) { doubt(say(head), want(r.head)); return; }
      if (hit.q.form !== typedForm && fold(hit.q.form) === fold(typedForm) && accentOff(typedForm, hit.q.form)) notes.push({ said: say(head), right: hit.q.form, why: 'Accent.', start: head.start, end: head.end });
      if (hit.p !== rp && ![hit.p, rp].includes(4)) notes.push({ said: say(head), right: want(r.head), why: rp === 2 ? 'Tú avec un proche, usted ici.' : 'Usted est poli, tú est plus proche.', start: head.start, end: head.end });
      if (hit.m.time === 'perf' && RM.time === 'past') notes.push({ said: say({ start: head.start, end: l.tok.end }), right: want(r.tok), why: 'Compris. En Colombie, on dit plutôt le passé simple.', start: head.start, end: l.tok.end });
      if (key) mark(key, simple && hit.p === rp && !hit.q.variety && hit.q.tense === rr.tense && regularAt(b, rr) && group(b) === group(a) ? 'ok' : 'other');
      return;
    }
    const selfR = r.pre.some(c => c.w === ['me', 'te', 'se', 'nos', 'se'][rp]), selfL = !lf.some(q => q.person === rp) && l.pre.some(c => c.w !== 'se' && lf.some(q => c.w === ['me', 'te', 'se', 'nos', 'se'][q.person]));
    if (selfR && selfL) { fact(say({ start: l.pre[0].start, end: head.end }), want({ start: r.pre[0].start, end: r.head.end })); return; }
    // One does, I do, we do: se puede pagar, puedo pagar.
    if (one(l) && v2me(r) && !r.pre.some(c => c.w === 'se')) { doubt(say(span(l)), want(span(r))); return; }
    if (one(r) && !one(l) && !l.person && l.finite.every(q => [3, 4].includes(q.person))) { doubt(say(span(l)), want(span(r))); return; }
    if (one(l) !== one(r) && !v2me(l) && !v2me(r)) { if (T.line.includes('on') || !T.line.length) { if (key) mark(key, 'other'); } else doubt(say(span(l)), want(span(r))); return; }
    // The form is wrong. Keep the intent when nothing says otherwise.
    const near1 = listed.find(x => time(x.m) === 'same') ?? listed.find(x => samePerson(x.p)) ?? listed[0], t = time(near1.m);
    if (said === 1 && rp === 1 && listed.some(x => x.q.tense === 'imp' && x.p === 1) && !L.tok.slice(0, l.from).some(t => ['si', 'que', 'cuando'].includes(t.w) || t.whish)) { doubt(say(head), want(r.head)); return; }
    if (t === 'other') { fact(say({ start: head.start, end: l.tok.end }), want({ start: r.head.start, end: r.tok.end })); return; }
    if (t === 'unsure') { doubt(say({ start: head.start, end: l.tok.end }), want({ start: r.head.start, end: r.tok.end })); return; }
    if (t === 'wrong' && !key && near1.q.form === typedForm && !(near1.q.variety === 'vos' && near1.q.tense === 'imp' && l.pre.length) && !tenseShown(T, L, l, RM.time, near1.m.time)) { doubt(say({ start: head.start, end: l.tok.end }), want({ start: r.head.start, end: r.tok.end })); return; }
    if (near1.q.variety && !(near1.q.variety === 'vos' && near1.q.tense === 'imp') && [1, 4].includes(rp) && near1.q.form === typedForm && rp !== 3) { if (key) mark(key, 'other'); return; }
    if (near1.m.time === 'sub' && near1.q.form === typedForm && L.tok.slice(0, l.from).some(t => ['cuando', 'que', 'aunque', 'como', 'donde', 'ojala', 'quiza', 'quizas', 'tal_vez'].includes(t.w))) { if (key) mark(key, 'other'); doubt(say(head), want(r.head)); return; }
    // You, me, one: who can is another way to ask, not a mistake.
    if (!key && said === undefined && !samePerson(near1.p) && near1.q.form === typedForm && (near1.m.modal.join() !== RM.modal.join() || near1.m.modal.includes('can') && (R.question || T.line.includes('on')))) { doubt(say(head), want(r.head)); return; }
    // Three planets turn, each planet turns: right with the noun the learner chose.
    // ¿Por qué se puso amarillas las hojas?: the subject comes after the verb.
    const thing2 = rp === 4 && ['poner', 'quedar', 'volver', 'romper', 'caer', 'perder', 'acabar'].includes(b) && l.pre.at(-1)?.w === 'se' && r.pre.at(-1)?.w === 'se' && lw.find(o => o.kind === 'noun' && !o.prep && o.tok.i > l.to && o.det && !isTime(o)); if (thing2 && plural(thing2) && determiners[thing2.det.w]?.[1] && near1.p === 2 && near1.q.form === typedForm && t === 'same' && said === undefined && !lw.some(o => o.kind === 'noun' && !o.prep && o.tok.i < l.from)) { err(key, say(head), want(r.head), 'Comme le sujet, pluriel.', head); if (key) mark(key, 'miss'); return; }
    const near3 = listed.find(x => [2, 4].includes(x.p) && time(x.m) === 'same' && x.q.form === typedForm); if (near3 && [2, 4].includes(rp) && !thingVerbs.has(b) && said === undefined) { const o = ownSubject(L, l, lw); if (o && (plural(o) || L.words.filter(x => x.kind === 'noun' && !x.prep && x.tok.i < l.from).length > 1 && L.tok.slice(0, l.from).some(t => ['y', 'e'].includes(t.w))) === (near3.p === 4)) { if (key) mark(key, 'other'); return; }
      const late = !o && ['ser', 'estar', 'faltar', 'quedar', 'hacer', 'haber', 'llegar', 'venir', 'salir'].includes(b) && lw.find(x => x.kind === 'noun' && !x.prep && x.tok.i > l.to && (x.det || x.quantity)); if (late && plural(late) === (near3.p === 4)) { if (key) mark(key, 'other'); return; }
      const told = near3.p === 2 && (subjectNoun(R, r) || [...parse(turn.focus ?? '', {}).words, ...T.ask.words].some(x => x.kind === 'noun' && !isTime(x) && plural(x))); if (!o && !told) { doubt(say(head), want(r.head)); return; } }
    const who = L.tok[l.from - 1]?.w;
    // Usted prepara, for « tu prépares »: another way to address the same person.
    if (rp === 1 && near1.p === 2 && near1.q.form === typedForm && t === 'same' && (who === 'usted' || l.subject?.w === 'usted')) { notes.push({ said: say(head), right: want(r.head), why: 'Usted est poli, tú est plus proche.', start: head.start, end: head.end }); if (key) mark(key, 'other'); return; }
    if (!key && rp === 1 && near1.p === 2 && near1.q.form === typedForm && t === 'same' && !l.subject && who !== 'tu' && !thingVerbs.has(b) && !subjectNoun(L, l)) { doubt(say(head), want(r.head)); return; }
    if (near1.q.form === typedForm && said === undefined && t === 'same' && !thingVerbs.has(b) && whoIn(T).has(near1.p) && !whoIn(T).has(rp) && !subjectNoun(R, r)) { if (key) mark(key, 'other'); return; }
    if (!key && [2, 4].includes(near1.p) && l.pre.some(c => c.w === ['me', 'te', '', 'nos', ''][rp]) && near1.q.form === typedForm && (x => x && !boundaryAt(x) && (x.w in articles || x.verbs.some(q => q.tense === 'inf')))(L.tok[l.to + 1])) { doubt(say(head), want(r.head)); return; } // no me avergüenza ser pobre
    if (!key && (RM.time === 'sub2' || listed.some(x => x.m.time === 'sub2' && x.q.form === typedForm))) { doubt(say(head), want(r.head)); return; }
    const pro = said !== undefined, thing = thingVerbs.has(b) && thingVerbs.has(a) && (!key || b !== 'faltar') && [2, 4].includes(rp) && (b !== 'quedar' && b !== 'sobrar' || tests.includes('gustar-number') && !r.pre.some(c => c.w === 'se'));
    if (!key && !pro && !thing && !samePerson(near1.p) && [0, 3].includes(near1.p) && [0, 3].includes(rp)) { (l.pre.some(c => c.w === 'nos') ? doubt : fact)(say(head), want(r.head)); return; }
    if (thing && !hit && listed.every(x => ['wrong'].includes(time(x.m)))) { const p = near1.p === 4 ? 4 : 2; err('ending', say(head), conj(b, rr.tense, p) ?? want(r.head), timeWhy({ ...rr, person: p }, b), head); }
    if (thing) return; // judged by the number of the thing, below
    const lead = l.chain[0], inf = lead ? lead.readings[0].inf : b, tense = lead ? r.chain.length ? rr.tense : near1.q.tense === 'pres' || r.chain.length ? 'pres' : near1.q.tense : r.chain[0]?.inf === 'perf' ? near1.q.tense : rr.tense;
    const right = conj(inf, l.chain.length && !r.chain.length ? near1.q.tense : tense, rp) ?? want(r.head);
    const mine = key && simple ? key : lead?.inf === 'ir' ? 'future' : 'ending';
    if (fold(right) === fold(typedForm)) return;
    if (key) mark(key, simple && (b === a || group(b) === group(a)) ? 'miss' : 'other');
    err(mine, say(head), right, t !== 'same' ? timeWhy(rr, inf) : personWhy(rp, inf, rr.tense), head); errors.at(-1).own = l.person !== undefined || !!subjectNoun(L, l) || t === 'wrong' && !['sub', 'imp'].includes(RM.time) && tenseShown(T, L, l, RM.time, near1.m.time);
  }

  // ------ pronouns
  for (const { r, l, how } of verbOf.values()) clitics(r, l, how);
  function clitics(r, l, how) {
    const all = [...l.pre.map(c => [c, 'pre']), ...l.mid.map(c => [c, 'mid']), ...l.enc.map(c => [c, 'enc']), ...l.loose.map(c => [c, 'loose'])], rc = [...r.pre, ...r.mid, ...r.enc];
    const hayQue = l.chain[0]?.tok.w === 'hay' && l.pre.some(c => third.has(c.w));
    const helped = l.chain.length > 0 && !(l.chain.length === 1 && l.chain[0].inf === 'perf'), bare = !l.chain.length && !l.finite.length && !l.guess;
    const rd = rc.find(c => third.has(c.w)), ld = all.filter(([c]) => third.has(c.w));
    let right = rd?.w;
    if (!rd) for (const [c] of all) if (third.has(c.w) || ['le', 'les'].includes(c.w) && !rc.some(q => ['le', 'les'].includes(q.w))) spare += 9;
    if (rd) {
      const own = ownNoun(l), le = all.find(([c]) => ['le', 'les'].includes(c.w)), person = isPerson(turn, T, rd);
      const G = focusGender(turn, T, rd);
      if (ld.length) {
        const [c] = ld[0], known = referent(turn, T, R, rd, r); if (c.w !== rd.w && !known) { if (plOf(c.w) === plOf(rd.w)) mark('object', 'other'); else { mark('object', 'check'); doubt(c.lc, rd.w); } }
        else { const okay = c.w === rd.w || G === 'mf' && plOf(c.w) === plOf(rd.w) || own && agreesWith(c.w, own);
        if (own && !agreesWith(rd.w, own) && agreesWith(c.w, own)) right = c.w;
        if (okay) { right = c.w; mark('object', 'ok'); } else { mark('object', 'miss'); err('object', c.lc, rd.w, whyObject(T, focusNoun(turn, T, rd), articles[rd.w === 'lo' ? 'el' : rd.w][0], rd.w), c); } }
      } else if (le && politeFr(T)) mark('object', 'other');
      else if (le && (T.line.some(w => ['te', 't', 'vous'].includes(w)) || ['a', 'al'].includes(L.tok[l.to + 1]?.w)) && !rc.some(c => ['le', 'les'].includes(c.w))) mark('object', 'other');
      else if (le && !rc.some(c => ['le', 'les'].includes(c.w)) && !(rc.some(c => c.w === 'se') && nounObject(l))) {
        if (!referent(turn, T, R, rd, r)) mark('object', 'other');
        else if (person && le[0].w === 'le' && rd.w === 'lo') { mark('object', 'ok'); notes.push({ said: say(le[0]), right: 'lo', why: 'Compris. En Colombie : lo.', start: le[0].start, end: le[0].end }); } else { mark('object', 'miss'); err('object', le[0].lc, rd.w, 'Le, les : à qui. Pour l’objet : ' + rd.w + '.', le[0]); }
      } else if (nounObject(l) || antecedent(l) || ['que', 'cuando', 'como', 'si', 'donde', 'quien'].includes(L.tok[l.to + 1]?.w) || how === 'alike' && !lemmas(l).includes(lemmas(r)[0]) && intransitive(lemmas(l))) { mark('object', 'other'); }
      else if (all.length && all.some(([c]) => ['me', 'te', 'nos', 'se'].includes(c.w)) && how !== 'same') mark('object', 'other');
      else if (one(l) || (o => o && agreesWith(rd.w, o))(ownSubject(L, l, lw))) mark('object', 'other');
      else if (intransitive(lemmas(l)) || how !== 'same') { mark('object', 'check'); doubt('', rd.w); }
      else if (!referent(turn, T, R, rd, r) && !lw.some(o => ['noun', 'pron'].includes(o.kind)) || L.tok.slice(l.to + 1, l.to + 4).some(t => preps.has(t.w) && ['el', 'ella', 'ellos', 'ellas', 'eso', 'esto'].includes(L.tok[t.i + 1]?.w))) { mark('object', 'check'); doubts.push({ said: '', right: rd.w, weak: true }); }
      else { mark('object', 'miss'); err('object', '', rd.w, 'Il manque le pronom.'); }
    }
    // Where the pronoun stands.
    const shown = all.filter(([c]) => !(thingVerbs.has(lemmas(l)[0]) && !l.chain.length));
    const verbText = right0 => { return glue(l.guess?.inf ?? (l.read[0]?.tense === 'inf' || l.wrongInf ? l.read[0].inf : l.tok.lc), right0); };
    if (helped || bare) {
      const bad = shown.filter(([, w]) => w === 'mid' || w === 'loose' || (hayQue || bare && l.read[0]?.tense === 'inf') && w === 'pre'), twice = !l.chain[0]?.wish && l.pre.length && l.enc.length && l.pre.some(c => l.enc.some(e => e.w === c.w || third.has(e.w) && third.has(c.w)));
      if (bad.length) {
        const fix = bad.map(([c]) => third.has(c.w) || ['le', 'les'].includes(c.w) && rd ? right ?? c.w : c.w), from = Math.min(l.tok.start, ...bad.map(([c]) => c.start)), to = Math.max(l.tok.end, ...bad.map(([c]) => c.end));
        mark('infinitive', 'miss'); err('infinitive', cut(L, { start: from, end: to }), verbText(fix), hayQue ? 'Hay que + infinitif : pronom collé à la fin.' : bad[0][1] === 'mid' ? 'Jamais au milieu : colle-le à l’infinitif, ou mets-le devant les deux verbes.' : 'En un seul mot.', { start: from, end: to });
      } else if (twice) { const e = l.enc.at(-1); mark('infinitive', 'miss'); err('infinitive', cut(L, { start: l.pre[0].start, end: l.tok.end }), verbText(l.enc.map(c => third.has(c.w) ? right ?? c.w : c.w)), 'Le pronom une seule fois.', { start: l.pre[0].start, end: l.tok.end }); }
      else if (shown.length) mark('infinitive', 'ok');
      else mark('infinitive', rc.length ? show.object?.at(-1) === 'miss' ? 'check' : 'other' : 'other');
      if (r.pre.length && !r.chain.length || tests.includes('pronoun-before')) mark('pronoun-before', l.pre.length && !bad.length ? 'ok' : 'other');
    } else if (l.finite.length || l.guess) {
      const bad = shown.filter(([, w]) => w === 'mid' || w === 'loose' || w === 'enc'), command = l.enc.length && !l.loose.length && l.finite.some(q => ['imp', 'sub'].includes(q.tense) && q.stuck.length);
      const late = l.pre.findIndex(c => third.has(c.w)), first = l.pre.findIndex(c => ['me', 'te', 'se', 'nos', 'le', 'les'].includes(c.w));
      if (late >= 0 && first > late) { const two = { start: l.pre[0].start, end: l.pre.at(-1).end }; mark('pronoun-before', 'miss'); err('pronoun-before', cut(L, two), [...l.pre.filter(c => !third.has(c.w)), ...l.pre.filter(c => third.has(c.w))].map(c => c.lc).join(' '), 'À qui d’abord, puis la chose : te lo, me la.', two); }
      else if (bad.length && !command) {
        const fix = bad.map(([c]) => third.has(c.w) || rd && ['le', 'les'].includes(c.w) ? right ?? c.w : c.w).join(' '), before = l.pre.map(c => c.lc + ' ').join(''), from = l.pre[0]?.start ?? l.head.start, to = Math.max(l.tok.end, ...bad.map(([c]) => c.end));
        const bodyText = l.enc.length ? l.tok.lc.slice(0, l.tok.lc.length - l.enc.map(e => e.w).join('').length) : cut(L, { start: l.head.start, end: l.tok.end }).toLowerCase();
        mark('pronoun-before', 'miss'); err('pronoun-before', cut(L, { start: from, end: to }), `${before}${fix} ${bodyText}`, 'Devant le verbe conjugué.', { start: from, end: to });
      } else if (shown.length || l.pre.length && !tests.includes('object')) mark('pronoun-before', l.pre.length ? 'ok' : 'other');
      else mark('pronoun-before', show.object?.at(-1) === 'miss' ? 'check' : 'other');
      if (slipped(l) && !slipped(r)) { show['pronoun-before'] = ['other']; if (rd) show.object = ['other']; }
      mark('infinitive', 'other');
    }
    // me, te, le, nos.
    const mineR = rc.map(c => c.w).filter(w => ['me', 'te', 'nos', 'le', 'les', 'se'].includes(w)), mineL = all.map(([c]) => c.w).filter(w => ['me', 'te', 'nos', 'os', 'le', 'les', 'se'].includes(w));
    const same = lemmas(l).includes(lemmas(r)[0]), thing = thingVerbs.has(lemmas(r)[0]) && lemmas(l).some(b => thingVerbs.has(b));
    const wishful = l.chain[0]?.wish || r.chain[0]?.wish;
    if (!wishful && (same || thing || strictReflexive.has(lemmas(l)[0])) && mineR.length) {
      const me = mineR.find(w => w !== 'se') ?? 'se', you = ['te', 'le', 'les', 'os', 'se'];
      if (!mineL.length) {
        if (ld.length) return;
        const own = r.pre.find(c => c.w === ['me', 'te', 'se', 'nos', 'se'][r.finite[0]?.person]), loose2 = ['caer', 'ir', 'quedar', 'reír', 'comer', 'tomar', 'beber', 'morir', 'subir', 'bajar', 'llevar', 'parar', 'tardar', 'casar', 'desayunar', 'entrenar', 'salir', 'volver'].includes(lemmas(r)[0]);
        if (['le', 'les', 'me', 'te', 'nos'].includes(me) && lw.some(o => o.kind === 'noun' && whose(o.det) !== undefined && !rw.some(x => x.kind === 'noun' && whose(x.det) !== undefined))) return;
        if (l.neg && l.enc.length) return;
        if (me === 'se' && T.line.includes('on') && l.finite.some(q => q.person === 0 || q.person === 3) || l.subject?.w === 'uno' || L.tok[(l.neg?.[0] ?? l.head).i - 1]?.w === 'uno') return;
        const needed = own && !rd && !loose2 && selfVerbs.has(lemmas(r)[0]) && !nounObject(l) && same && l.finite.length || thing && !['faltar', 'quedar', 'sobrar', 'importar', 'parecer', 'doler'].includes(lemmas(r)[0]) || strictReflexive.has(lemmas(l)[0]);
        // Dijo que me quería, without « me »: shorter, and just as correct.
        if (!needed && ['dar', 'pasar', 'regalar', 'vender', 'traer', 'decir', 'oír', 'escuchar', 'ver'].includes(lemmas(r)[0]) && !rd && me !== 'se') doubts.push({ said: '', right: me, weak: true });
        if (needed && !errors.some(e => e.key === 'gustar') && !(thing && l.finite.every(q => q.person === 0 || q.person === 1))) { err(thing ? 'gustar' : 'reflexive', '', me, thing ? 'À moi : me.' : `Il manque ${me}.`); if (thing) mark('gustar', 'miss'); }
      } else if (!mineL.includes(me) && !(you.includes(me) && mineL.some(w => you.includes(w)))) {
        const w = mineL[0], c = all.find(([q]) => q.w === w)[0], own = strictReflexive.has(lemmas(l)[0]) || l.finite[0]?.person === 0 && w !== 'te' && !thing;
        if (own && !thing) err('reflexive', c.lc, me, `${me} avec cette personne.`, c); else (l.finite.some(q => c.w === ['me', 'te', 'se', 'nos', 'se'][q.person]) ? doubt : fact)(c.lc, me);
      }
    }
    if (!mineR.length && !lemmas(l).includes(lemmas(r)[0]) && !nounObject(l) && !ld.length && strictReflexive.has(lemmas(l)[0]) && !mineL.length && l.finite.length) { const w = ['me', 'te', 'se', 'nos', 'se'][l.finite[0].person]; err('reflexive', say(l.tok), `${w} ${l.tok.lc}`, `Verbe pronominal : ${w}.`, l.tok); }
  }
  function agreesWith(w, o) {const [g, pl] = articles[w === 'lo' ? 'el' : w], G = genderOf(T, o); return (!G || G === 'mf' || G === g) && pl === plural(o); };
  function ownNoun(l) { return lw.find(o => o.kind === 'noun' && !isTime(o) && !o.prep && o.det && (o.tok.i < l.from || o.tok.i > l.to) && !['when', 'time'].includes(o.kind) && !(o.tok.i > l.to && L.tok.slice(l.to + 1, o.tok.i).some(t => t.taken))) ; }
  // las sillas que estoy arreglando: the noun before « que » is the object.
  function antecedent(l) { const q = L.tok[(l.pre[0] ?? l.head).i - 1]; return q?.w === 'que' && !boundaryAt(q) && ['noun', 'adj', 'unknown'].includes(L.tok[q.i - 1]?.word?.kind); }
  function nounObject(l) { return lw.some(o => ['noun', 'unknown', 'pron', 'adj', 'adv'].includes(o.kind) && (!o.prep || ['a', 'al'].includes(o.prep.w) && o.kind === 'noun' && isPersonNoun(T, o)) && o.tok.i > l.to && (/^tod[oa]s?$/.test(o.tok.w) || o.det || o.kind !== 'adv' && o.kind !== 'adj') && o.lemma !== 'conmigo' && !L.verbs.some(v => v !== l && v.finite.length && v.from > l.to && v.from < o.tok.i)); }

  // ------ one thing or several: me gusta, me gustan
  for (const { r, l } of verbOf.values()) if (thingVerbs.has(lemmas(r)[0]) && r.finite.length && [2, 4].includes(r.finite[0].person) && !r.chain[0]?.wish) {
    if (!l.finite.length) continue;
    const b = lemmas(l).find(x => thingVerbs.has(x)); if (!b) { mark('gustar-number', 'other'); continue; }
    const own = l.finite.filter(x => x.inf === b), q = prefer(own.some(x => x.form === l.tok.lc) ? own.filter(x => x.form === l.tok.lc) : own)[0]; if (!q) continue;
    const exactForm = l.finite.filter(x => x.form === l.tok.lc), seen1 = exactForm.length ? exactForm : l.finite; if (b === 'parecer' && seen1.every(x => [0, 1, 3].includes(x.person))) { doubt(say(l.tok), want(r.tok)); continue; } if (seen1.every(x => [0, 1, 3].includes(x.person))) { const pre = l.pre.map(c => c.lc).join(' ') || 'me', right = `${['me', 'te', 'nos', 'le', 'les'].includes(pre) ? pre : 'me'} ${conj(b, r.finite[0].tense, r.finite[0].person)}`; err('gustar', say({ start: l.pre[0]?.start ?? l.tok.start, end: l.tok.end }), right, 'La chose est le sujet : me gusta, me gustan.', { start: l.pre[0]?.start ?? l.tok.start, end: l.tok.end }); mark('gustar', 'miss'); mark('gustar-number', 'check'); continue; }
    const s = thingOf(L, l, lw), many = s === undefined ? r.finite[0].person === 4 : s, p = many ? 4 : 2, right = conj(b, q.tense, p);
    const both = s === 'both' || s === true && L.tok.some(t => ['y', 'e'].includes(t.w)) && lw.filter(o => o.kind === 'noun' && !o.prep).every(o => !plural(o));
    if (l.finite.some(x => x.person === p && x.inf === b) || both) { mark('gustar-number', 'ok'); if (s === undefined && many !== (r.finite[0].person === 4)) doubt(say(l.tok), want(r.tok)); }
    else if (b !== 'faltar' || !endingOf.size) { mark('gustar-number', 'miss'); if (!errors.some(e => e.start === l.tok.start && e.end === l.tok.end)) err('gustar-number', say(l.tok), right, many ? 'Plusieurs choses : -n.' : 'Une seule chose : sans -n.', l.tok); }
  }

  // ------ words: spelling, gender, number, agreement, small words
  for (const p of wordOf.values()) {
    const { r, l, how } = p, key = tests.find(k => suffixes[k] && (suffixes[k].test(r.tok.w) || targets(turn, r) && !suffixes[k].test(r.tok.w) && !rw.some(x => suffixes[k].test(x.tok.w)))), limit = key && !suffixes[key].test(r.tok.w);
    if (key && how !== 'trap') {
      if (how === 'same') mark(key, 'ok');
      else if (how === 'spelling' || how === 'french') { const good = !limit && how === 'spelling' && patternKept(key, r.tok.w, l.tok.w); mark(key, good ? 'ok' : 'miss'); err(good ? 'spelling' : key, say(l), want(r), good ? 'Orthographe.' : l.split ? 'En un seul mot.' : patternWhy(key, r), l); }
      else mark(key, !limit && suffixes[key].test(l.tok.w) ? 'ok' : 'other');
    } else if (how === 'spelling' && l.kind === 'unknown' && r.kind !== 'adj' && !l.det && /[oa]s?$/.test(l.tok.w) && l.tok.w.replace(/[oa](s?)$/, 'o$1') === r.tok.w.replace(/[oa](s?)$/, 'o$1') && !r.det) continue; // sediento, sedienta
    else if (how === 'spelling' || how === 'french') {
      const trap = trapRef?.word === r;
      if (trap && (how === 'french' || trapLook(trapKey, l.tok.w, T, [], r.lemma))) { mark(trapKey, 'miss'); err(trapKey, say(l), want(r), how === 'french' ? 'Mot français.' : 'Ce mot ressemble au français.', l); }
      else if (r.kind === 'adj' && stem(l.tok.w) === stem(r.tok.w)) { /* only the ending: agreement, below */ }
      else { const right = r.kind === 'noun' && l.nouns?.length === 0 && /s$/.test(l.tok.w) !== /s$/.test(r.tok.w) && how === 'spelling' && !l.det ? want(r) : want(r); err('spelling', say(l), right, how === 'french' ? 'Mot français.' : 'Orthographe.', l); if (trap) mark(trapKey, 'ok'); }
    }
    if (trapRef?.word === r && how !== 'trap' && !show[trapKey]) mark(trapKey, ['same', 'spelling'].includes(how) ? 'ok' : l.lemma && fold(l.lemma) === fold(trapRef.lemma) ? 'ok' : 'other');
    if (how === 'same' && fold(l.tok.lc) === fold(r.tok.lc) && l.tok.lc !== r.tok.lc && !l.tok.joined && accentOff(l.tok.lc, r.tok.lc)) notes.push({ said: say(l), right: want(r).toLowerCase(), why: 'Accent.', start: l.start, end: l.end });
    if (r.kind === 'wh' && how === 'same' && r.lemma === 'cuanto' && r.tok.w === 'cuanto' && l.tok.w !== 'cuanto' && L.tok[l.tok.i + 1]?.taken) err('question', say(l), 'cuánto', 'Devant un verbe : cuánto.', l);
    if (r.kind === 'time' && l.bare) { const a = L.tok[l.tok.i - 1]; err('time', cut(L, { start: a.start, end: l.end }), `a ${l.tok.num === 1 ? 'la' : 'las'} ${cut(L, l)}`, 'L’heure prend la ou las.', { start: a.start, end: l.end }); }
    if (how === 'hour') { const a = L.tok[l.tok.i - 1]; err('time', a?.w === 'a' ? cut(L, { start: a.start, end: l.end }) : say(l), (a?.w === 'a' ? 'a ' : '') + (l.value === 1 ? 'la ' : 'las ') + say(l), 'L’heure prend la ou las.', a?.w === 'a' ? { start: a.start, end: l.end } : l); }
    if (r.kind === 'wh' && how === 'mixed') { const n = L.tok[l.tok.i + 1]; if (l.lemma === 'que' ? !(n?.verbs.some(q => q.inf === 'ser') && (d => d && (whose(d) !== undefined || d.w in articles && /^(?:nombre|direccion|precio|numero|capital|telefono|correo|edad|talla|problema|fecha|horario|color|mejor)/.test(L.tok[d.i + 1]?.w ?? '')))(L.tok[l.tok.i + 2])) : true) continue; }
    if (r.kind === 'wh' && how === 'mixed') err('question', say(l), want(r), 'Cuál pour choisir, qué pour définir.', l);
  }
  for (const key of tests) if (suffixes[key] && !(show[key] ?? []).some(v => v !== 'other')) { // the family word itself, wherever it stands
    const home = T.refs[0].p.words.find(o => suffixes[key].test(o.tok.w));
    const l = home && L.words.find(o => o.tok.w === home.tok.w), bad = home && !l && L.words.find(o => (o.kind === 'unknown' || o.split) && nearSuffix(home.tok.w, o.tok.w.replace(' ', '')));
    if (l) show[key] = ['ok'];
    else if (bad) { const good = !bad.split && patternKept(key, home.tok.w, bad.tok.w); show[key] = [good ? 'ok' : 'miss']; for (let i = errors.length; i--;) if (errors[i].start === bad.start) errors.splice(i, 1); err(good ? 'spelling' : key, say(bad), cut(T.refs[0].p, home), good ? 'Orthographe.' : bad.split ? 'En un seul mot.' : patternWhy(key, home), bad); }
    else mark(key, 'other');
  }
  if (trapRef?.verb && !show[trapKey]) { const p = verbOf.get(trapRef.verb); mark(trapKey, p && p.how !== 'french' ? lemmas(p.l).includes(trapRef.lemma) || p.l.guess?.inf === trapRef.lemma ? 'ok' : 'other' : 'other'); }
  if (trapKey && !show[trapKey]) mark(trapKey, !trapHome ? 'check' : trapHome && (lv.some(v => lemmas(v).includes(trapHome.lemma)) || L.words.some(o => o.names().includes(fold(trapHome.lemma)))) ? 'ok' : 'other');

  const partner = new Map([...wordOf.values()].map(p => [p.l, p]));
  for (const l of lw) if (!asVerb.has(l) && ['noun', 'unknown', 'other'].includes(l.kind) && (l.det || l.quantity)) {
    const p = partner.get(l), r = p?.r, named = p && ['same', 'spelling', 'french'].includes(p.how) ? r : l; if (r && !['noun', 'unknown', 'adj'].includes(r.kind) || p?.how === 'trap') continue;
    const G = genderOf(T, named, r && named === l ? undefined : r), d = l.det; if (!d || l.name && !(r && r.tok.w === l.tok.w && !r.name)) continue;
    if (!L.verbs.length && L.tok[d.i - 1]?.w === 'no') continue; // no las boicoteo
    const [g, dp] = determiners[d.w], np = r && (l.tok.w === r.tok.w || p.how === 'spelling' && /s$/.test(l.tok.w) === /s$/.test(r.tok.w)) ? plural(r) : l.nouns?.length ? plural(l) : /s$/.test(l.tok.w), rp = r ? plural(r) : np, focus = !r || targetNoun(turn, r, rw);
    const plKey = tests.includes('plural') && (rp || np) ? 'plural' : 'article', skillKey = rp && !tests.includes('article') ? 'plural' : 'article';
    if (d.w === 'al' || d.w === 'del') { if (G === 'f' && !femaleA.has(l.tok.w)) { err('article', d.lc, d.w === 'al' ? 'a la' : 'de la', 'Féminin : la.', d); if (focus) mark('article', 'miss'); } else if (focus) mark(skillKey, 'ok'); continue; }
    let bad = false;
    if (g && G && G !== 'mf' && g !== G && g !== 'n' && !(G === 'f' && !dp && femaleA.has(l.tok.w) && ['el', 'un'].includes(d.w)) && !(r && named !== l && l.tok.w !== r.tok.w && l.tok.w.replace(/[oa](s?)$/, '$1') === r.tok.w.replace(/[oa](s?)$/, '$1') && /a/.test(l.tok.w.slice(-2)) === (g === 'f')) && !(r && named !== l && l.nouns?.some(n => n.g === g || n.g === 'mf') && !spelt(l).some(x => spelt(r).includes(x)))) { bad = true; { const before = L.tok[d.i - 1], fused = otherDet(d.w, G, dp !== np && r ? rp : dp) === 'el' && ['a', 'de'].includes(before?.w) && !before.taken; fused ? err(skillKey, cut(L, { start: before.start, end: d.end }), before.w === 'a' ? 'al' : 'del', `${capital(baseNoun(named, R, L))} est masculin : ${before.w === 'a' ? 'a + el = al' : 'de + el = del'}.`, { start: before.start, end: d.end }) : err(skillKey, d.lc, otherDet(d.w, G, dp !== np && r ? rp : dp), `${capital(baseNoun(named, R, L))} est ${G === 'f' ? 'féminin' : 'masculin'} en espagnol.`, d); } }
    if (dp !== np && !(l.nouns?.some(x => !!x.plural === dp || x.fixed))) {
      bad = true; if (dp === rp || !r) err('plural', say(l), dp ? r && named === r ? want(r) : manyOf(l.tok.lc) : oneOf(l), dp ? 'Plusieurs : un s au nom.' : 'Une seule chose : sans s.', l); else if (!errors.some(e => e.start === d.start)) err(tests.includes('plural') ? 'plural' : 'article', d.lc, otherDet(d.w, G ?? g, rp), rp ? 'Plusieurs : los ou las.' : 'Une seule chose : el ou la.', d);
      if (tests.includes('plural')) mark('plural', 'miss'); else if (dp !== rp && r) mark('article', 'miss');
    } else if (r && dp !== rp && np !== rp && r.det && r.det.w in articles && whose(d) === undefined && !['gustar', 'encantar', 'fascinar', 'interesar'].includes(R.verbs[0] && lemmas(R.verbs[0])[0]) && numberFr(T, r) !== np) { (numberFr(T, r) === undefined && T.line.length || !l.prep && l.det && d.w in articles && L.verbs.some(v => v.from > l.tok.i && v.finite.some(q => q.tense === 'pres' && q.person === (np ? 4 : 2))) && R.verbs.some(v => v.from > r.tok.i && v.finite.some(q => q.tense === 'pres' && q.person === (rp ? 4 : 2))) ? doubt : fact)(say({ start: d.start, end: l.end }), want({ start: r.det.start, end: r.end })); }
    if (focus && r) { if (bad) { if (g && G && g !== G) mark(skillKey, 'miss'); } else if (d.w in articles || g || skillKey === 'plural' && dp !== undefined) mark(skillKey, 'ok'); else mark(skillKey, 'other'); }
  }
  for (const { r, l, how } of wordOf.values()) if (r.kind === 'noun' && r.det && r.det.w in articles && tests.includes('article') && targetNoun(turn, r, rw) && how !== 'trap' && l.kind !== 'adj' && !l.det && !l.quantity && !show.article) {
    const v = L.verbs.filter(x => x.to < l.tok.i).at(-1), free = (plural(l) || v) && ['un', 'una', 'unos', 'unas'].includes(r.det.w) || v && lemmas(v).some(b => ['tener', 'haber', 'buscar', 'necesitar', 'llevar', 'querer', 'preferir', 'comprar', 'hacer', 'usar', 'comer', 'tomar', 'vender'].includes(b)) || ['en', 'por'].includes(L.tok[l.tok.i - 1]?.w);
    if (free) mark('article', 'check'); else { mark('article', 'miss'); err('article', '', r.det.lc, `Il manque ${r.det.lc}.`); }
  }
  for (const key of ['article', 'plural']) if (tests.includes(key) && !show[key]) mark(key, [...wordOf.values()].some(p => p.r.det && targetNoun(turn, p.r, rw) && !p.l.det) ? 'check' : 'other');
  // « me gustan arepas »: a subject keeps its article.
  for (const { r, l } of wordOf.values()) if (r.kind === 'noun' && r.det && ['el', 'la', 'los', 'las'].includes(r.det.w) && !l.det && !l.quantity && !l.prep && l.kind === 'noun' && L.verbs.some(v => v.to === l.tok.i - 1 && lemmas(v).some(b => ['gustar', 'encantar'].includes(b)))) { err('article', '', r.det.w, 'Me gusta + article.'); if (tests.includes('article') && targetNoun(turn, r, rw)) mark('article', 'miss'); }

  for (const l of lw) if (l.kind === 'when' && l.det && ['la', 'las', 'una', 'unas', 'esta', 'estas'].includes(l.det.w) && (days.includes(fold(l.lemma)) || months.includes(l.tok.w))) err(tests.includes('article') ? 'article' : 'determiner', l.det.lc, otherDet(l.det.w, 'm', determiners[l.det.w][1]), 'Les jours sont masculins.', l.det);

  // Adjectives follow the noun the learner used.
  let judged = false, loose;
  for (const l of lw) if (asVerb.has(l)) continue; else if (l.kind === 'adj' || partner.get(l)?.r.kind === 'adj') {
    const p = partner.get(l), r = p?.r, mine0 = r?.adjs?.find(x => x.g) ?? r?.adjs?.[0], odd = r?.of && mine0 && (mine0.g && genderOf(T, r.of) && genderOf(T, r.of) !== 'mf' && genderOf(T, r.of) !== mine0.g || mine0.plural !== undefined && !!mine0.plural !== plural(r.of)), noun = l.of && l.of.kind !== 'adj' && !odd ? l.of : undefined, np = noun && partner.get(noun);
    if (p?.how === 'trap' || p?.how === 'french' || r && r.kind !== 'adj' && !l.adjs?.length || l.kind === 'adv' || l.tok.joined) continue;
    if (l.nouns?.length && (!l.adjs?.length || /(?:ico|ica|logo|loga)s?$/.test(l.tok.w) && !l.of && !l.det && L.tok[l.tok.i - 1]?.taken)) { mark('agreement', 'other'); continue; } // es un muchacho, ella es médico
    if (['cerca', 'lejos', 'bien', 'mal', 'solo'].includes(l.tok.w) && l.advs?.length || l.nouns?.length && (!l.of || ['y', 'o', 'ni'].includes(L.tok[l.tok.i - 1]?.w)) && !l.det && r && r.kind === 'noun' || l.nouns?.length && !l.of && !l.det && (v => v && !v.read.some(q => states.has(q.inf)))(L.verbs.filter(v => v.to < l.tok.i).at(-1))) { mark('agreement', 'other'); continue; }
    if (asAdverb(L, l) || l.tok.w === 'todo' && !l.of) { mark('agreement', 'other'); continue; }
    if (l.tok.w === 'junto' && ['a', 'al'].includes(L.tok[l.tok.i + 1]?.w)) continue;
    if (l.prep?.w === 'en' && !l.det && !(r?.prep?.w === 'en')) { judged = true; mark('agreement', 'other'); continue; }
    // dejarlos solos, me vuelven loca: the word goes with the person or thing acted on.
    { const v = L.verbs.find(v => v.to === l.tok.i - 1), c = v && [...v.pre, ...v.enc].at(-1); if (c && !l.det && !noun && ['dejar', 'volver', 'poner', 'hacer', 'tener', 'ver', 'encontrar'].some(q => lemmas(v).includes(q))) { const a = third.has(c.w) && articles[c.w === 'lo' ? 'el' : c.w]; if (['me', 'te', 'nos'].includes(c.w) && !v.finite.some(q => q.person === { me: 0, te: 1, nos: 3 }[c.w]) || a && (l.adjs ?? []).some(f => (!f.g || f.g === a[0]) && !!f.plural === !!a[1])) { mark('agreement', 'ok'); continue; } } }
    let G, many, subjOf;
    if (noun) { const named = np && ['same', 'spelling', 'french'].includes(np.how) ? np.r : noun; G = genderOf(T, named, np && ['same', 'spelling', 'french'].includes(np.how) ? np.r : undefined); many = noun.det && determiners[noun.det.w] ? determiners[noun.det.w][1] || plural(noun) : plural(noun); if (noun.nouns?.length === 0 && !np) continue; }
    else if (r) {
      const dg = l.det && determiners[l.det.w]; if (dg && ['m', 'f'].includes(dg[0]) && !(l.det.w in articles && third.has(l.det.w))) { const fine = (l.adjs ?? []).some(f => (!f.g || f.g === dg[0]) && (f.plural === undefined || !!f.plural === dg[1])); if (fine) { mark('agreement', 'ok'); continue; } }
      const own = r.adjs?.find(x => fold(x.lemma) === fold(r.lemma)) ?? r.adjs?.[0], subj = odd ? undefined : predicateNoun(L, l, lw) ?? thingAfter(L, l, lw); subjOf = subj;
      if (subj && (!partner.get(subj) || r.of === undefined)) { const sp = partner.get(subj); G = genderOf(T, sp && ['same', 'spelling'].includes(sp.how) ? sp.r : subj, sp?.r); many = plural(subj) || determiners[subj.det?.w]?.[1]; }
      else { G = own?.g ?? referentGender(turn, T, r); many = own?.plural; }
      if (!subj && l.det && own && many !== undefined && l.adjs?.length && l.adjs.every(x => x.plural !== undefined && !!x.plural !== !!many) && !!determiners[l.det.w]?.[1] !== !!many) { doubt(say({ start: l.det.start, end: l.end }), want(r)); continue; }
      const v = [...verbOf.values()].find(x => x.r.to < r.tok.i && !x.r.subject), pers = v?.r.finite[0]?.person; if (([0, 1, 3].includes(pers) || R.verbs.length && !R.verbs.some(x => x.finite.length)) && !subj && !r.of) G = undefined;
      if (!subj && !l.det) { const mine2 = L.verbs.filter(x => x.to < l.tok.i && x.finite.length).at(-1), ps = mine2 && uniq((mine2.finite.some(q => q.form === mine2.head.lc) ? mine2.finite.filter(q => q.form === mine2.head.lc) : mine2.finite).map(q => q.person)); if (ps?.length && mine2.read.some(q => states.has(q.inf)) && !errors.some(e => e.start === mine2.head.start)) { if (ps.every(q => q < 3)) many = false; else if (ps.every(q => q > 2)) many = true; } if (ps?.some(q => [0, 1, 3].includes(q)) || !thingMeant(turn, T, R, r, own)) G = undefined; }
      if (T.refs.some(x => x.p.words.some(o => o.kind === 'adj' && stem(o.tok.w) === stem(r.tok.w) && o.adjs.some(q => q.g && own?.g && q.g !== own.g) && !o.of))) G = undefined;
      if (G === undefined && !r.of && !subj) { const own2 = l.adjs?.filter(x => x.g).map(x => x.g); if (own2?.length === 1) { if (loose && loose !== own2[0]) G = loose; else loose = own2[0]; } }
    } else continue;
    if (femaleA.has(noun?.tok.w)) G = 'f';
    const forms1 = l.adjs?.length ? l.adjs : [{ lemma: r.lemma, g: /a[s]?$/.test(l.tok.w) ? 'f' : /os?$/.test(l.tok.w) ? 'm' : 'x', plural: /s$/.test(l.tok.w), odd: true }];
    if (forms1[0].odd && !/[ao]s?$/.test(l.tok.w) && /s$/.test(l.tok.w) === /s$/.test(r.tok.w)) continue;
    const good = forms1.some(f => !f.odd && (!f.g || !G || G === 'mf' || f.g === G) && (f.plural === undefined || many === undefined || !!f.plural === !!many)) || forms1.some(f => f.odd && (x => x === l.tok.w || distance(x, l.tok.w) <= 2 && /[aeo]?s?$/.exec(x)[0] === /[aeo]?s?$/.exec(l.tok.w)[0])(fold(inflect(r.tok.lc, G && G !== 'mf' ? G : f.g === 'x' ? undefined : f.g, many))));
    const row = () => { let o = noun; while (o) { const p = L.tok[(o.prep ?? o.det ?? o.tok).i - 1]?.word; if (!o.prep || !p || p.kind !== 'noun' || p === o) return false; if (forms1.some(f => !f.odd && (!f.g || (x => !x || x === 'mf' || x === f.g)(genderOf(T, p))) && (f.plural === undefined || !!f.plural === plural(p)))) return true; o = p; } return false; };
    const colour = !good && row() || noun && !l.quant && l.nouns?.some(n => ['cafe', 'naranja', 'rosa', 'violeta'].includes(fold(n.lemma)));
    if (!l.quant) judged = true;
    if (good || colour) { if (!l.quant || !rw.some(x => x.kind === 'adj' && !x.quant)) mark('agreement', 'ok'); }
    else { mark('agreement', 'miss'); err('agreement', say(l), inflect(forms1[0].odd || r && ['same', 'spelling'].includes(p.how) ? r.tok.lc : l.adjs[0].lemma, G, many), agreeWhy(G, many, forms1[0]), l); errors.at(-1).bare = !noun && !subjOf; }
  }
  if (!show.agreement) mark('agreement', 'other');

  // The small flat with a big kitchen is not the big flat with a small one.
  const owner = (P, o, list) => o.of ?? predicateNoun(P, o, list), same2 = p => ['same', 'alike', 'spelling'].includes(p.how);
  const adjPairs = [...wordOf.values()].filter(p => p.r.kind === 'adj' && !p.r.quant && ['adj', 'unknown'].includes(p.l.kind) && same2(p));
  for (const p of adjPairs) { const a = owner(R, p.r, rw), b = owner(L, p.l, lw), q = b && partner.get(b); if (R.verbs.some(v => lemmas(v).includes('ser')) && a && b && q && !(p.r.of && p.l.of)) continue; if (b && a && q && q.r !== a && wordOf.has(a) || !a && b && q && adjPairs.length > 1 && R.verbs.length) fact(say(p.l), want(p.r)); }
  const actor = (P, v, list) => { const lo = Math.max(-1, ...P.verbs.filter(x => x.to < v.from).map(x => x.to)); return list.find(o => o.kind === 'noun' && o.det && !o.prep && !isTime(o) && o.tok.i > lo && o.tok.i < v.from); };
  for (const { r, l } of verbOf.values()) if (!lemmas(r).includes('ser')) { const a = actor(R, r, rw), b = actor(L, l, lw), p = b && partner.get(b); if (a && b && p && p.r !== a && wordOf.has(a) && same2(p)) fact(say(b), want(a)); }
  const doer = (P, o) => P.verbs.filter(v => v.to < o.tok.i).at(-1), nouns2 = [...wordOf.values()].filter(p => p.r.kind === 'noun' && !isTime(p.r) && !p.r.prep && !p.l.prep && same2(p));
  if (nouns2.length > 1) for (const p of nouns2) { const a = doer(R, p.r), b = doer(L, p.l); if (a && b && verbOf.has(a) && verbOf.get(a).l !== b && [...verbOf.values()].some(x => x.l === b) && nouns2.some(q => q !== p && doer(R, q.r) !== a && doer(L, q.l) === verbOf.get(a).l)) fact(say(p.l), want(p.r)); }

  // Whose: my new tattoo is not your new tattoo.
  const polite = (a, b) => [a, b].every(x => x === 1 || x === 2) && T.line.some(w => ['ton', 'ta', 'tes', 'votre', 'vos', 'tu', 'vous', 'toi', 'te', 't'].includes(w));
  for (const { r, l } of wordOf.values()) { const a = whose(r.det), b = whose(l.det); if (a !== undefined && b !== undefined && a !== b && !polite(a, b)) fact(say(l.det), want(r.det)); }
  // From which address, to which address.
  for (const { r, l, how } of wordOf.values()) if (r.kind === 'wh' && how === 'same') {
    const before = (P, o) => { const t = P.tok[o.tok.i - 1]; return t && !boundaryAt(o.tok) && preps.has(t.w) ? { al: 'a', del: 'de' }[t.w] ?? t.w : ''; }, a = before(R, r), b = before(L, l);
    if (a === b || r.lemma === 'donde' && ![a, b].some(x => ['de', 'desde'].includes(x))) continue;
    if (a && b && prepDiff(a, b) === 'other') fact(cut(L, { start: L.tok[l.tok.i - 1].start, end: l.end }), want({ start: R.tok[r.tok.i - 1].start, end: r.end })); else if ([a, b].some(x => ['de', 'desde', 'con', 'para', 'por', 'sin'].includes(x))) doubt(say(l), want(r));
  }

  // Small words around a matched word.
  for (const { r, l, how } of wordOf.values()) if (['noun', 'unknown', 'when', 'time', 'other'].includes(r.kind) && how !== 'trap') {
    if (['en', 'con'].includes(prepOf(r)) && ['en', 'con'].includes(prepOf(l)) && ['efectivo', 'plata', 'dinero', 'tarjeta', 'cheque'].includes(l.lemma)) continue;
    const a = prepOf(r), b = prepOf(l), v = [...verbOf.values()].filter(x => x.l.to < l.tok.i).at(-1), sameVerb = !v || v.how === 'same';
    if (a === 'a' && !b && l.name && r.name && v && v.l.to === l.tok.i - 1 && v.l.finite.some(q => q.person === 2) && v.r.finite[0]?.person !== 2) { fact(say({ start: v.l.head.start, end: l.end }), want({ start: v.r.head.start, end: r.end })); continue; }
    const spot = L.tok[(l.prep ?? l.det ?? l.tok).i - 1], fronted = l.tok.i < (L.verbs[0]?.from ?? 0) && boundaryAt(L.tok[l.tok.i + 1]) && r.tok.i > 0 && a === 'de' && b === 'en';
    if (fronted || a && b && (spot && place(spot.w) || (x => x && place(x.w))(R.tok[(r.prep ?? r.det ?? r.tok).i - 1])) || ['a', 'de'].includes(a) && ['a', 'de'].includes(b) && ['miedo', 'respeto', 'amor', 'terror', 'odio'].includes(spot?.w)) continue;
    if (isTime(l) && isTime(r) && [a, b].every(x => ['a', 'por', 'en', 'de', 'durante'].includes(x))) continue; // al día, por día
    if (!a && b === 'a' || a === 'a' && !b && v && [...v.r.pre, ...v.r.enc].some(c => ['le', 'les'].includes(c.w)) && ![...v.l.pre, ...v.l.enc].some(c => ['le', 'les'].includes(c.w))) continue;
    if (a === b || !sameVerb || r.kind === 'time' || !v && rv.some(x => !verbOf.has(x) && x.to < r.tok.i)) continue;
    if (a && b) { const kind = prepDiff(a, b); if (kind === 'other') fact(b.replace(/_/g, ' '), a.replace(/_/g, ' ')); else if (kind === 'wrong' && !neverPrep(v && lemmas(v.l), spot?.w, b, l, T)) doubt(b.replace(/_/g, ' '), a.replace(/_/g, ' ')); else if (kind === 'wrong' && l.det?.w === 'el' && ['a', 'de'].includes(a) && l.prep.i === l.det.i - 1) err('preposition', cut(L, { start: l.prep.start, end: l.det.end }), a === 'a' ? 'al' : 'del', `Ici : ${a}. ${capital(a)} + el = ${a === 'a' ? 'al' : 'del'}.`, { start: l.prep.start, end: l.det.end });
      else if (kind === 'wrong') { err('preposition', (l.prep.raw ?? b), l.prep.w === 'al' || l.prep.w === 'del' ? a + ' el' : a.replace(/_/g, ' '), `Ici : ${a.replace(/_/g, ' ')}.`, l.prep); } }
    else if (a && !b && a !== 'sin' && r.kind !== 'when' && r.kind !== 'time' && !callsPrep(v && v.l.to === (l.det ?? l.quantity ?? l.tok).i - 1 ? lemmas(v.l) : [], a, l, spot, T)) { if (!standsAlone(l) && !(l.tok.i === 0)) doubts.push({ said: '', right: a, weak: true }); }
    else if (a && !b && ['a', 'en', 'con', 'de', 'desde', 'hasta', 'sin'].includes(a) && r.kind !== 'when' && r.kind !== 'time' && !(l.tok.i === 0) && L.verbs.length && !standsAlone(l)) { if (a === 'sin') fact('', 'sin');  else if (l.det?.w === 'el' && ['a', 'de'].includes(a) && !(v && lemmas(v.r).includes(lemmas(v.l)[0]) && v.r.enc.concat(v.r.pre).some(c => ['le', 'les'].includes(c.w)))) err('preposition', l.det.lc, a === 'a' ? 'al' : 'del', `${capital(a)} + el = ${a === 'a' ? 'al' : 'del'}.`, l.det); else err('preposition', '', a, `Il manque « ${a} ».`); }
    else if (!a && b && !(r.kind === 'when' && b === 'en') && !(['para', 'por'].includes(b) && v && lemmas(v.l).some(x => ['buscar', 'esperar', 'pedir', 'mirar', 'escuchar'].includes(x)))) doubt(b, '');
    else if (!a && b && ['de', 'para', 'por', 'en'].includes(b) && L.verbs.length && v && l.tok.i - v.l.to <= 3 && !(r.kind === 'when' && b !== 'en') && lemmas(v.l)[0] !== 'pensar') err('preposition', cut(L, { start: l.prep.start, end: l.end }), cut(L, { start: l.prep.end, end: l.end }).trim(), r.kind === 'when' ? 'Les jours, sans « en ».' : `Sans « ${b} ».`, { start: l.prep.start, end: l.end });
  }
  L.tok.forEach((t, i) => {
    if (t.word?.degree && /[as]$/.test(t.w)) err('determiner', cut(L, t), t.word.lemma, 'Devant un adjectif, ce mot ne change pas.', t);
    if (t.w === 'muy' && L.tok[i + 1]?.word?.kind === 'noun' && !L.tok[i + 1].adjs.length && !L.tok[i + 1].advs.length) { const o = L.tok[i + 1].word, g = genderOf(T, o) === 'f' ? 'a' : 'o'; err('determiner', cut(L, t), 'much' + g + (plural(o) ? 's' : ''), 'Muy + adjectif, mucho + nom.', t); }
    if (t.whish && /^cuant[oa]s?$/.test(t.w)) { const o = L.tok[i + 1]?.word; if (o?.kind === 'noun' && !boundaryAt(L.tok[i + 1]) && o.nouns.length && !o.nouns.some(n => n.fixed)) { const G = genderOf(T, o), many = plural(o), right = 'cuánt' + (G === 'f' ? 'a' : 'o') + (many ? 's' : ''); if (G && G !== 'mf' && fold(right) !== t.w && !(femaleA.has(o.tok.w))) err('determiner', cut(L, t), right, `Comme ${o.tok.lc}.`, t); } }
    if (t.asks) err('question', t.asks.raw, 'por qué', 'Question : por qué, en deux mots.', t.asks);
    if (t.runOn) err('spelling', t.runOn.raw, 'a ' + t.runOn.lc.slice(1), 'En deux mots.', t.runOn);
    if ((t.w === 'que' || t.w === 'como' && L.tok.slice(0, i).some(x => ['tan', 'tanto', 'igual'].includes(x.w))) && ['mi', 'ti'].includes(L.tok[i + 1]?.w) && L.tok[i - 1] && (!L.tok[i + 2] || /[.,!?]/.test(L.tok[i + 2].gap)) && L.tok.slice(0, i).some(x => ['mas', 'menos', 'mejor', 'peor', 'mayor', 'menor', 'tan', 'tanto', 'igual'].includes(x.w))) err('pronoun', cut(L, L.tok[i + 1]), L.tok[i + 1].w === 'mi' ? 'yo' : 'tú', 'Après que, como : yo, tú.', L.tok[i + 1]);
    if (['la', 'una'].includes(t.w) && femaleA.has(L.tok[i + 1]?.w) && !t.taken && t.w === 'la') err('article', cut(L, t), 'el', 'El devant un a accentué : el agua.', t);
    // Des informations: one mass in Spanish, as the line itself shows.
    if (['informaciones', 'equipajes'].includes(t.w) && R.words.some(o => !o.det && !plural(o) && o.lemma && manyOf(fold(o.lemma)) === t.w)) err(null, t.lc, R.words.find(o => o.lemma && manyOf(fold(o.lemma)) === t.w).tok.lc, 'Toujours au singulier ici.', t);
    if (t.word?.kind === 'num' && t.word.value > 1 && t.word.tok === t) { const o = L.words.find(o => o.start >= t.word.end && ['noun'].includes(o.kind)); if (o && o.tok.i === t.i + 1 && o.nouns.every(n => !n.plural) && fold(o.tok.raw) === o.tok.w && !['mil', 'tenis'].includes(o.tok.w)) err('plural', say(o), manyOf(o.tok.lc), 'Plusieurs : un s au nom.', o); }
    const x = L.tok[i + 1], y = L.tok[i + 2];
    if ((t.w === 'a' || t.w === 'de') && x?.lc === 'el' && y && !y.taken && !x.gap.match(/[.,]/) && !t.taken && !errors.some(e => e.start === x.start)) err(t.w === 'a' ? 'destination-al' : 'origin-del', cut(L, { start: t.start, end: x.end }), t.w === 'a' ? 'al' : 'del', t.w === 'a' ? 'A + el = al.' : 'De + el = del.', { start: t.start, end: x.end });
    if (t.w === 'con' && x && (['ti', 'yo'].includes(x.w) || x.w === 'mi' && (!y || y.gap.match(/[.,]/) || preps.has(y.w) || ['y', 'o', 'pero', 'porque', 'cuando'].includes(y.w) || y.taken))) err('company', cut(L, { start: t.start, end: x.end }), x.w === 'ti' ? 'contigo' : 'conmigo', x.w === 'ti' ? 'Con + ti = contigo.' : 'Con + mí = conmigo.', { start: t.start, end: x.end });
    if (['un', 'una', 'unos', 'unas'].includes(t.w) && x && /^otr[oa]s?$/.test(x.w)) err('determiner', cut(L, { start: t.start, end: x.end }), x.lc, 'Otro, otra : sans un, una.', { start: t.start, end: x.end });
    if (t.w === 'de' && !t.taken && x?.taken && x.verbs.some(q => q.tense === 'inf') && /^(?:necesario|importante|posible|obligatorio|prohibido|mejor|esencial|normal|recomendable)$/.test(L.tok[i - 1]?.w) && L.verbs.some(v => lemmas(v).includes('ser'))) err('preposition', cut(L, t), '', 'Pas de « de » avant l’infinitif.', t);
  });

  // What rests on the model alone (a missing word, another preposition, a form
  // that exists in Spanish) is a mistake only when all the rest is matched.
  const line = [...verbOf.values()].map(p => [p.r.from, p.l.from]).concat([...wordOf.values()].filter(p => !p.r.light && !['when', 'time', 'adv'].includes(p.r.kind) && !isTime(p.r)).map(p => [p.r.tok.i, p.l.tok.i])).sort((a, b) => a[0] - b[0]), inOrder = line.every((x, i) => !i || x[1] > line[i - 1][1]);
  const steady = !facts.length && !doubts.length && !swaps.length && !extraV.length && !dropped && !extraW.length;
  // Tu hermana y tú son tercas: two people joined, where the model has one.
  const joint = L.verbs.some(v => v.joint && v.finite.some(q => q.person > 2)) && !R.verbs.some(v => v.joint);
  for (let i = errors.length; i--;) if (joint && !errors[i].hidden && /^(?:null|undefined|agreement|ending.*)$/.test(String(errors[i].key)) || leans(errors[i]) && !(steady && !otherKind(errors[i]) && (inOrder || !needsOrder(errors[i])))) { const [e] = errors.splice(i, 1); doubts.push({ said: e.said, right: e.right, weak: true }); }

  // A short listed answer (« ¿Un vaso de agua? ») says nothing about a verb the
  // learner adds, and a word left out cannot be made up for by another one.
  if (!ref.first && !R.verbs.length && T.refs[0].p.verbs.length) for (const l of extraV) if (!lemmas(l).some(b => T.verbsSeen.has(b))) doubt(say(l.tok), '');
  if (dropped) for (const l of extraW) if (['noun', 'adj', 'adv', 'num', 'unknown'].includes(l.kind) && !['tambien', 'siempre', 'solo', 'entonces'].includes(l.tok.w)) { doubt(say(l), ''); break; }
  if (swaps.length) { const alone = swaps.length === 1 && !doubts.length && !extraV.length && verbOf.size + [...wordOf.values()].filter(p => !p.r.light).length > 0; for (const x of swaps) alone && x.thing && x.sure ? fact(x.said, x.right) : doubt(x.said, x.right); }
  const seen = new Set(), list = errors.filter(e => {
    if (!e.said && e.key === 'gustar' && errors.some(x => x !== e && x.key === 'gustar' && x.said)) return false; const k = `${e.said}|${e.right}|${e.start}`; if (seen.has(k) || fold(e.said) === fold(e.right)) return false; seen.add(k); return true; });
  const cost = facts.length * 100 + doubts.length * 60 + list.length * 6 + extraV.length * 20 + extraW.length * 8 + dropped * 2 + spare + (ref.partial || ref.other ? 70 : 0) + (ref.first ? -.5 : 0) + (ref.made ? .4 : 0) + notes.length * .2 + (ref.note ? .1 : 0) - wordOf.size * .5 - verbOf.size * .5;
  const extra = [...[...verbOf.values()].filter(p => !p.r.finite.length && !p.r.chain.length && p.l.chain.length && p.l.finite.length).map(p => ({ said: say(p.l.head), right: '' })), ...extraV.map(l => ({ said: say(span(l)), right: '' })), ...extraW.filter(l => !['subj', 'num'].includes(l.kind) || l.kind === 'num').map(l => ({ said: say(l), right: '' }))];
  return { ref, used: new Set([...wordOf.values()].map(p => p.l)), facts, doubts, extra, errors: list, notes, show, cost, dropped };
}

// Is this correction only as good as the match with the model?
const clauseOf = (P, o) => { let a = o.tok.i, b = o.tok.i; const cut = t => ['pero', 'sino', 'aunque', 'porque', 'que'].includes(t.w) || ['y', 'e'].includes(t.w) && P.verbs.some(v => v.to > t.i); while (a > 0 && !boundaryAt(P.tok[a]) && !cut(P.tok[a - 1])) a--; while (b + 1 < P.tok.length && !boundaryAt(P.tok[b + 1]) && !cut(P.tok[b + 1])) b++; return [a, b]; };
const governs = (P, o) => { const [a, b] = clauseOf(P, o); return P.verbs.find(v => v.from <= b && v.to >= a); };
const denied = (P, o) => { const [a, b] = clauseOf(P, o), v = governs(P, o); if (['sin', 'ni', 'no'].includes(P.tok[(o.prep ?? o.det ?? o.tok).i - 1]?.w) || o.prep?.w === 'sin') return true; return v ? !!(v.neg || v.negAfter || P.tok[0]?.w === 'no' && a <= 1) : P.tok.slice(a, b + 1).some(t => ['no', 'sin', 'ni', 'tampoco'].includes(t.w)); };
const leans = e => !e.hidden && !e.own && (!e.said || e.bare || e.key === 'object' || e.key === 'preposition' || /^(?:ending|gustar-number$|verb$|question$)/.test(e.key) && written(e.said) || e.key === 'spelling' && written(e.said));
const otherKind = e => /[aei]r$/.test(fold(e.right ?? '')) && e.said && written(e.said) && !/[aei]r$/.test(fold(e.said)) && e.why === 'Orthographe.' || e.key === 'spelling' && /[aei]r$/.test(fold(e.said)) && written(e.said) && !/[aei]r$/.test(fold(e.right));

// palidece, palideció; cíborg, cyborg; envenenadora: with a word the dictionary
// does not hold, another ending or another usual spelling proves nothing.
const tails = /(?:[ao]s?|es?|[oeó]|é|an|en|aron|ieron|ando|iendo|[ai]d[oa]s?|[aei]r|[ai]ba[ns]?|ía[ns]?|ece[ns]?)$/;
const sameStem = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return i > 3 && a.length - i < 6 && b.length - i < 6; };
const otherForm = (said, right, why) => { if (why !== 'Orthographe.' || !said || !right || / /.test(said + right)) return false; const a = fold(said), b = fold(right); return /[dt]ora$/.test(a) && a === b + 'a' || !known(b) && (sound(a.replace(/y/g, 'i')) === sound(b.replace(/y/g, 'i')) || sameStem(a, b) && tails.test(said.toLowerCase())); };
const known = w => nounsOf(w).length || adjsOf(w).length || advsOf(w).length || readings(w).length;

const needsOrder = e => !e.said || /^(?:verb|question|spelling)$/.test(e.key) || e.bare;

// ---- helpers for one word
function match(turn, T, r, l) {
  if (r.kind === 'time' && l.kind === 'num' && l.value <= 12 && Math.floor(r.value) === l.value % 12 * 60) return { s: 7, how: 'hour' };
  if (r.kind === 'time' || l.kind === 'time') { if (r.kind !== l.kind) return; const a = r.value, b = l.value, whole = x => Math.floor(x + .01); return whole(a) === whole(b) && (a % 1 === 0 || b % 1 === 0 || a === b || a % 1 >= .5 && b % 1 >= .5) ? { s: 10, how: 'same' } : { s: 2, how: 'swap' }; }
  if (r.kind === 'num' || l.kind === 'num') { if (r.kind !== l.kind) return; return r.value === l.value ? { s: 10, how: 'same' } : { s: 2, how: 'swap' }; }
  if (r.kind === 'wh' || l.kind === 'wh') { if (r.kind !== l.kind) return; const day = o => ['que', 'cual'].includes(o.lemma) && /^(?:dia|hora|fecha|momento|tiempo|ano|mes|semana)$/.test(o.next ?? ''); if (r.lemma === 'cuando' && day(l) || l.lemma === 'cuando' && day(r)) return { s: 8, how: 'alike' }; return r.lemma === l.lemma ? { s: 10, how: 'same' } : ['que', 'cual'].includes(r.lemma) && ['que', 'cual'].includes(l.lemma) ? { s: 6, how: 'mixed' } : { s: 2, how: 'swap' }; }
  if (r.kind === 'subj' || l.kind === 'subj') return r.kind === l.kind && r.lemma === l.lemma ? { s: 10, how: 'same' } : undefined;
  const A = r.names(), B = l.names();
  if (A.some(a => B.some(b => rivals(a, b)))) return { s: 3, how: 'swap', sure: true };
  if (r.kind === 'when' && ['ayer', 'anoche', 'anteayer', 'antier', 'antenoche'].includes(r.lemma) && l.det && /^est[ae]$/.test(l.det.w) && dayPart.has(l.lemma)) return { s: 3, how: 'swap', sure: true };
  if (r.kind === 'when' && r.lemma === 'manana' && l.kind === 'noun' && (l.det || l.prep)) return { s: 2, how: 'swap' };
  if (r.tok.w === l.tok.w || A.some(a => B.includes(a)) && !(l.tiny)) return { s: 10, how: 'same' };
  if (r.kind === 'when' && l.kind === 'when') return alike(r.lemma, l.lemma) ? { s: 8, how: 'alike' } : { s: 2, how: 'swap' };
  if (r.kind === 'when' && !['unknown', 'noun'].includes(l.kind)) return;
  if (r.name && l.name && r.tok.w.slice(0, 2) === l.tok.w.slice(0, 2)) return { s: 8, how: 'alike' };
  if (A.some(a => B.some(b => alike(a, b)))) return { s: 8, how: 'alike' };
  if (joinedAlike.some(g => g.includes(r.tok.w) && g.includes(l.tok.w))) return { s: 8, how: 'alike' };
  // The same idea in another class: lento, lentamente.
  if (/mente$/.test(r.tok.w) !== /mente$/.test(l.tok.w)) { const [m, o] = /mente$/.test(r.tok.w) ? [r.tok.w, B] : [l.tok.w, A], b = m.slice(0, -5); if (l.kind !== 'unknown' && o.some(x => x === b || x.replace(/o$/, 'a') === b)) return { s: 7, how: 'alike' }; }
  if (l.kind === 'unknown' && /m[ae]nt[ae]?$/.test(l.tok.w) && l.tok.w.length > 6 && !/mente$/.test(r.tok.w)) return;
  if (r.name && l.name && !near(l.tok.w, r.tok.w)) return { s: 3, how: 'swap', sure: true };
  if (l.tok.w === r.tok.w + 's' || l.tok.w === r.tok.w + 'es' || r.tok.w === l.tok.w + 's' || r.tok.w === l.tok.w + 'es') if (r.kind === l.kind || r.kind === 'unknown' || l.kind === 'unknown') return { s: 9, how: 'same' };
  const w = l.tok.w, x = r.tok.w, unknown = l.kind === 'unknown';
  if (l.split && near(w.replace(' ', ''), x)) return { s: 6.5, how: 'spelling' };
  if (/dad$/.test(x) && /[ai]d[oa]s?$/.test(w)) return;
  if (unknown && (near(w, x) || stem(w).length > 2 && stem(w) === stem(x) || A.some(a => near(w, a)) || nearSuffix(x, w))) return { s: 6.5 + (sound(w) === sound(x) ? .3 : 0) - distance(w, x) * .05, how: T.cue.has(w) && w !== x && !near2(w, x) ? 'french' : 'spelling' };
  if (!unknown && sound(w) === sound(x) && shares(r.lemma, [l.lemma])) return { s: 8, how: 'alike' };
  if (!unknown && sound(w) === sound(x) && w.length > 2 && !(/[oa]s?$/.test(w) && l.nouns?.length && r.kind === 'adj')) return { s: 6, how: 'spelling' };
  if (unknown && T.cue.has(w)) return french(r, w) ? { s: 6.2, how: 'french' } : targets(turn, r) ? { s: 4, how: 'french' } : { s: 1.5, how: 'swap' };
  if (unknown && french(r, w)) return { s: 5.5, how: 'french' };
  const g = ['noun', 'adj', 'adv', 'unknown', 'other', 'pron'];
  if (!g.includes(r.kind) || !g.includes(l.kind) || l.light || r.quant !== l.quant) return;
  if (r.kind === l.kind) return { s: 2, how: 'swap' };
  if (unknown || r.kind === 'unknown') return { s: 1, how: 'swap' };
  if (r.kind === 'adj' && l.kind === 'adv' || r.kind === 'adv' && l.kind === 'adj' || targets(turn, r) && !l.light) return { s: .5, how: 'swap' };
}
const isDetTok = t => !!t && t.w in determiners;
const isArticle = t => t.w in articles || whose(t) !== undefined;
const boundaryAt = t => /[.,;:!?¿¡…]/.test(t?.gap ?? '');
const near2 = (a, b) => distance(a, b) <= 1;
const nearSuffix = (x, w) => { if (/dad$/.test(x) && /[ai]d[oa]s?$/.test(w)) return false; for (const re of [/mente$/, /[ie]?dad$/, /cion(?:es)?$/, /ante$/, /ente$/]) if (re.test(x)) { const b = x.replace(re, ''), k = Math.max(4, b.length - 1); if (b.length === 3 && w.startsWith(b) && /(?:te|ty|tion|tions)$/.test(w) && Math.abs(w.length - x.length) < 4) return true; if (b.length > 3 && w.slice(0, 4) === b.slice(0, 4) && Math.abs(w.length - x.length) < 4 && /(?:ment|mente|te|tad|dad|tion|tions|cion|sion|ant|ent|anto|ento|ante|ente|ity|ly)$/.test(w) && distance(w.slice(0, k), b.slice(0, k)) < 2) return true; if (b.length > 3 && distance(w, x) < 4 && w.at(1) === b.at(1) && distance(w.slice(0, k), b.slice(0, k)) < 2) return true; } return false; };
const frenchGlosses = o => [...(o.nouns ?? []), ...(o.adjs ?? []), ...(o.advs ?? [])].flatMap(x => fold(x.fr ?? '').split(/[^a-z]+/)).filter(x => x.length > 3);
const french = (r, w) => w.length > 3 && frenchGlosses(r).some(g => g === w || g + 's' === w || g === w + 's');
const frenchFor = (T, w, infs) => w.length > 3 && infs.some(i => glosses(i).some(g => fold(g).split(/[^a-z]+/).some(x => x.length > 3 && x.slice(0, 5) === w.slice(0, 5)))) && [...T.cue].some(c => c.slice(0, 4) === w.slice(0, 4));
const stem = w => w.replace(/(?:as|os|es|a|o|e|s)$/, '');
const leftoverUnknown = (lw, used) => lw.find(l => !used.has(l) && l.kind === 'unknown' && !l.name);
const words3 = l => l.filter(g => g && g.split(/, ?/)[0].split(/[ ’']/).length < 4).flatMap(g => fold(g ?? '').split(/[^a-z]+/)).filter(x => x.length > 3);
function shares(a, list) { const all = x => words3([...glosses(x), ...nounsOf(x).map(n => n.fr), ...adjsOf(x).map(n => n.fr)]); const A = all(a ?? ''); return list.some(b => b && all(b).some(x => A.includes(x))); }
// Another thing for certain: the French line names mine and not yours.
const sureOther = (T, a, b) => { const g = x => [...nounsOf(x), ...adjsOf(x)].flatMap(n => fold(n.fr ?? '').split(/[^a-z]+/)).filter(w => w.length > 2 && !['une', 'des', 'les', 'avec', 'pour', 'qui', 'que'].includes(w)), seen = x => g(x).some(w => T.line.some(c => c === w || c.replace(/s$/, '') === w.replace(/s$/, '') || w.length > 5 && c.slice(0, 5) === w.slice(0, 5))); return !T.line.length || !!b && g(b).length > 0 && seen(a) && !seen(b); };
const inCue = (T, list) => words3(list).some(x => [...T.cue].some(c => c.slice(0, 5) === x.slice(0, 5)));
const group = inf => fold(inf).slice(-2);
const capital = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const targets = (turn, r) => [...(turn.target ?? []), ...String(turn.focus ?? '').split(/, ?/)].some(t => { const w = norm(t).split(' ').at(-1); return w && (w === r.tok.w || r.names().includes(w)); });
const targetNoun = (turn, r, rw) => targets(turn, r) || !rw.some(x => x !== r && ['noun', 'unknown'].includes(x.kind) && x.det && targets(turn, x));
const plural = o => o.trusted && o.det && determiners[o.det.w]?.[1] !== undefined ? determiners[o.det.w][1] : o.nouns?.length && o.nouns.every(n => n.fixed) ? !!(o.det && determiners[o.det.w]?.[1]) || !!(o.quantity && /s$/.test(o.quantity.w)) : o.det && determiners[o.det.w]?.[1] && !o.nouns?.length ? true : o.nouns?.length ? o.nouns.every(n => n.plural) || !!(o.nouns.some(n => n.plural) && o.det && determiners[o.det.w]?.[1]) : /s$/.test(o.tok.w);
const spelt = o => uniq([o.tok.w, o.tok.w.replace(/s$/, ''), o.tok.w.replace(/es$/, '')]);
// Both are heard: el radio, la radio.
const eitherGender = new Set('radio sarten mar azucar internet pijama piyama lente maraton'.split(' '));
function genderOf(T, o, r) {
  if (eitherGender.has(o.tok?.w)) return 'mf';
  for (const l of o.tok ? spelt(o) : []) if (T.gender.has(l) && !(o.nouns?.some(n => n.g === 'mf'))) return T.gender.get(l);
  const g = uniq((o.nouns ?? []).map(n => n.g).filter(Boolean)); if (g.length === 1) return g[0]; if (g.length) return g.includes('mf') ? 'mf' : undefined;
  const d = (r ?? {}).det; if (d && determiners[d.w]?.[0] && determiners[d.w][0] !== 'n' && !femaleA.has(r.tok.w)) return determiners[d.w][0];
  return /(?:cion|sion|dad|tad|tud)(?:es)?$/.test(o.tok?.w ?? '') ? 'f' : undefined;
}
const priced = P => { const has = (...w) => P.tok.some(t => w.includes(t.w)), v = (...i) => P.verbs.some(x => !x.neg && x.read.some(r => i.includes(r.inf))); return P.tok.some((t, i) => t.w === 'a' && P.tok[i + 1]?.w === 'como') || has('cuanto') && v('costar', 'valer', 'ser', 'salir', 'quedar', 'pedir', 'cobrar', 'estar') || has('precio', 'valor') && (P.question || has('cual', 'que')) && (!P.verbs.length || v('ser', 'tener', 'costar')); };
const dayPart = new Set(['mañana', 'tarde', 'noche', 'madrugada', 'mediodía', 'semana', 'mes', 'año']);
const isColour = w => colours.has ? colours.has(w) : colours.includes(w);
const plOf = w => w.endsWith('s');
const pronoun = (g, pl) => g === 'f' ? pl ? 'las' : 'la' : pl ? 'los' : 'lo';
function focusNoun(turn, T, rd) { const [g, pl] = articles[rd.w === 'lo' ? 'el' : rd.w]; const c = [...parse(turn.focus ?? '', {}).words, ...T.ask.words].filter(o => o.kind === 'noun' && plural(o) === pl); return c.find(o => genderOf(T, o) === g) ?? c[0]; }
const focusGender = (turn, T, rd) => { const o = focusNoun(turn, T, rd), g = o?.det && determiners[o.det.w]?.[0]; return o && !(g && g !== 'n') && o.nouns.some(n => n.g === 'mf') ? 'mf' : undefined; };
const isPersonNoun = (T, o) => o.name || T.ask.words.some(q => q.kind === 'noun' && ['a', 'al'].includes(q.prep?.w) && (fold(q.lemma) === fold(o.lemma) || alike(q.lemma, o.lemma)));
const isPerson = (turn, T, rd) => T.ask.words.some(o => o.prep?.w === 'a' && (o.name || o.kind === 'noun' && !/^(?:lugar|casa|parque)$/.test(o.tok.w)) && !T.ask.verbs.some(v => v.read.some(r => ['ir', 'llegar', 'subir', 'bajar'].includes(r.inf)))) && T.refs[0].p.verbs.some(v => v.pre.concat(v.enc).some(c => c.w === rd.w)) && articles[rd.w === 'lo' ? 'el' : rd.w][0] === 'm';
const whyObject = (T, o, g, right) => { const name = o ? cutName(o) : ''; return name ? `${capital(name)} est ${g === 'f' ? 'féminin' : 'masculin'}${o && plural(o) ? ' pluriel' : ''} en espagnol.` : `Ici : ${right ?? pronoun(g)}.`; };
const cutName = o => o.lemma ?? o.tok.lc;
// What lo, la, los, las stands for, when the turn or the model names it.
function referent(turn, T, R, rd, v) { const [g, pl] = articles[rd.w === 'lo' ? 'el' : rd.w], fits = o => (['noun', 'unknown'].includes(o.kind) || o.kind === 'adj' && o.nouns?.length) && !isTime(o) && plural(o) === pl && (x => !x || x === 'mf' || x === g)(genderOf(T, o)); const named = T.ask.words.find(o => o.name); if (named && T.refs.every(x => x.other || x.p.verbs.every(v => [...v.pre, ...v.mid, ...v.enc].every(c => !third.has(c.w) || c.w === rd.w)))) return named; return focusNoun(turn, T, rd) ?? R.words.find(o => fits(o) && (o.det || o.quantity || plural(o)) && !(o.tok.i > v.to && ['un', 'una', 'unos', 'unas'].includes(o.det?.w)) && (!o.prep || o.prep.w === 'a' && o.tok.i < v.from)) ?? T.refs[0].p.words.find(o => fits(o) && o.det && !o.prep && !['un', 'una', 'unos', 'unas'].includes(o.det.w)); }
const intransitive = list => list.some(b => ['correr', 'comer', 'beber', 'entender', 'comprender', 'leer', 'cocinar', 'pagar', 'estudiar', 'cantar', 'escribir', 'saber', 'caminar', 'manejar', 'esperar', 'llamar', 'cambiar', 'practicar'].includes(b));
const request = v => (v.read.some(r => ['dar', 'regalar', 'vender', 'pasar', 'poner', 'pesar'].includes(r.inf)) ? [...v.pre, ...v.enc].some(c => c.w === 'me' || c.w === 'nos') : v.finite.some(r => r.person === 0 || r.person === 3)) && !v.chain.some(c => !['querer', 'poder', 'ir'].includes(c.inf)) && !v.neg;
function thingOf(L, v, lw) { // true: several things, false: one, undefined: not said
  const inf = L.verbs.find(x => x.from === v.to + 1 && !x.finite.length) ; if (inf) return false;
  const lo = Math.max(-1, ...L.verbs.filter(x => x.to < v.from).map(x => x.to)), hi = Math.min(L.tok.length, ...L.verbs.filter(x => x.from > v.to).map(x => x.from));
  const n = lw.filter(o => ['noun', 'unknown'].includes(o.kind) && !o.prep && !dayPart.has(fold(o.lemma ?? '')) && !dayPart.has(o.lemma) && o.tok.i > lo && o.tok.i < hi && !L.tok.slice(Math.min(o.tok.i, v.to), Math.max(o.tok.i, v.from)).some(t => ['pero', 'aunque'].includes(t.w)));
  const after = n.filter(o => o.tok.i > v.to), use = after.length ? after : n.filter(o => o.det); if (!use.length) return undefined;
  const heads = use.filter((o, i) => i === 0 || L.tok.slice(use[i - 1].tok.i, o.tok.i).some(t => ['y', 'e'].includes(t.w)));
  if (heads.length > 1 && use === after && !plural(heads[0]) && plural(heads.at(-1))) return 'both';
  const num = lw.find(o => o.kind === 'num' && o.tok.i === heads[0].tok.i - 1); if (num && num.value !== undefined && num.value !== .5) return num.value > 1;
  return heads.length > 1 || plural(heads[0]) || !!determiners[heads[0].det?.w]?.[1];
}
function predicateNoun(L, l, lw) { const v = L.verbs.filter(x => x.to < l.tok.i && x.read.some(r => ['ser', 'estar', 'quedar', 'parecer', 'ver', 'venir', 'llegar', 'vivir', 'sentir', 'andar', 'salir', 'resultar', 'acabar', 'terminar', 'caer', 'nacer', 'dormir'].includes(r.inf))).at(-1); if (!v) return; const lo = Math.max(-1, ...L.verbs.filter(x => x.to < v.from).map(x => x.to)); return lw.find(o => o.kind === 'noun' && o.det && !o.prep && !isTime(o) && o.tok.i > lo && o.tok.i < v.from); }
// Se puso amarilla la hoja, está fría el agua: the subject comes last.
function thingAfter(L, l, lw) { const v = L.verbs.filter(x => x.to < l.tok.i && x.read.some(r => states.has(r.inf))).at(-1); if (!v || l.of || l.det || L.tok.slice(v.to + 1, l.tok.i).some(t => t.word && !t.word.light && t.word.kind !== 'adv')) return; const next = L.verbs.find(x => x.from > l.tok.i)?.from ?? 1e9, o = lw.find(o => o.kind === 'noun' && o.tok.i > l.tok.i && o.tok.i < next); return o && o.det && !o.prep && !isTime(o) && !L.tok.slice(l.tok.i + 1, o.tok.i + 1).some(t => boundaryAt(t) || ['y', 'e', 'pero', 'aunque', 'que', 'porque'].includes(t.w)) && v.finite.some(q => [2, 4].includes(q.person)) ? o : undefined; }
// The noun an adjective speaks of when the reply does not name it: ¿están limpias?
function thingMeant(turn, T, R, r, own) { const fits = o => o.kind === 'noun' && !isTime(o) && o !== r && (g => !own?.g || g === own.g)(genderOf(T, o)) && (own?.plural === undefined || plural(o) === !!own.plural); return r.of || [...parse(turn.focus ?? '', {}).words, ...T.ask.words, ...R.words.filter(o => o.det && !o.prep)].some(fits); }
// Más rápido, hablar alto, para mí solo: the word goes with the verb.
function asAdverb(L, l) { const w = l.tok.w, of = l.of && !isTime(l.of) ? l.of : undefined, next = L.tok[l.tok.i + 1], v = L.verbs.filter(x => x.to < l.tok.i).at(-1); if (w === 'solo' && next && !boundaryAt(next)) return true; if (['con', 'sin', 'en'].includes(l.prep?.w) && !l.det && !of) return true; if (w === 'demasiado' && next?.word?.kind === 'noun' && !boundaryAt(next)) return false; if (['temprano', 'aparte', 'junto', 'directo', 'seguido', 'demasiado', 'bastante'].includes(w)) return true; return !l.det && !of && ['rapido', 'lento', 'barato', 'caro', 'fuerte', 'alto', 'bajo', 'claro', 'duro', 'bonito', 'lindo', 'hondo', 'derecho', 'tranquilo'].includes(w) && !!v && !v.read.some(q => states.has(q.inf)) || ['rapido', 'lento', 'barato', 'caro', 'alto', 'bajo'].includes(w) && !!of && !!v && v.from > of.tok.i && !v.read.some(q => states.has(q.inf)); }
function referentGender(turn, T, r) { const o = parse(turn.focus ?? '', {}).words.find(x => x.kind === 'noun'); return o && genderOf(T, o); }

// ---- spelling of a verb form
function misspelt(typed, infs, strict) {
  const w = fold(typed), stuck = /^(.+[aei]r)(me|te|se|nos|las|los|la|lo|les|le)$/.exec(w), hits = [];
  for (const inf of uniq(infs)) if (inf && verb(inf)) for (const [f, t, p, variety] of [...forms(inf), ...invented(inf)]) {
    if (variety) continue; const x = fold(f), y = stuck && t === 'inf' ? stuck[1] : w; if (strict ? sound(y) !== sound(x) : !(x === y || near(y, x))) continue;
    if (y[0] !== x[0] && sound(y)[0] !== sound(x)[0]) continue;
    hits.push({ inf, tense: t, person: p, d: distance(y, x) - (sound(y) === sound(x) ? .5 : 0), same: f === typed });
  }
  hits.sort((a, b) => a.d - b.d); return hits[0] && { ...hits[0], all: hits };
}
const conj = (inf, tense, p) => { const v = verb(inf); if (!v) return; if (['pres', 'pret', 'impf', 'fut', 'cond'].includes(tense)) return inf === 'haber' && tense === 'pres' && p === 2 ? 'hay' : conjugate(v, tense)[p]; return forms(inf).find(f => f[1] === tense && f[2] === p && !f[3])?.[0]; };
function rightForm(l, inf, r) { const q = r.finite[0]; if (r.chain.length || r.read[0]?.tense === 'inf') return r.enc.length && ![...l.pre, ...l.mid, ...l.enc, ...l.loose].length ? r.tok.lc : inf; const own = r.pre.length === 1 && !l.pre.length && ['me', 'te', 'se', 'nos'].includes(r.pre[0].w) && !thingVerbs.has(inf) || r.pre.length === 1 && inf === 'quedar' && !l.pre.length ? r.pre[0].lc + ' ' : ''; return own + (q ? conj(inf, q.tense, q.person) ?? r.tok.lc : r.tok.lc); }
const ending = (inf, t, p) => { const v = verb(inf), f = v && ['pres', 'pret', 'impf', 'fut', 'cond'].includes(t) && regular(v, t)[p]; return f && f.slice(['fut', 'cond'].includes(t) ? inf.length : inf.length - 2); };
const regularAt = (inf, r) => { const v = verb(inf); return !!v && ['pres', 'pret', 'impf', 'fut', 'cond'].includes(r.tense) && fold(conjugate(v, r.tense)[r.person] ?? '') === fold(regular(v, r.tense)[r.person] ?? '-') || sc(inf, r); };
const sc = (inf, r) => { const v = verb(inf), f = v && ['pres', 'pret'].includes(r.tense) && conjugate(v, r.tense)[r.person], e = ending(inf, r.tense, r.person); return !!f && !!e && fold(f).endsWith(fold(e)) && !v.yo && !v.pres && !v.pretS; };
const whoFr = ['yo', 'tú', 'él, ella, usted', 'nosotros', 'ellos, ustedes'], pronounFor = p => ['yo', 'tú', 'él / ella', 'nosotros', 'ellos'][p];
const tenseFr = { pres: 'au présent', pret: 'au passé', impf: 'à l’imparfait', fut: 'au futur', cond: 'au conditionnel' };
const personWhy = (p, inf, t) => `${capital(whoFr[p])} : ${conj(inf, t, p) ?? inf}.`;
const timeWhy = (r, inf) => `${capital(tenseFr[r.tense] ?? 'ici')} : ${conj(inf, r.tense, r.person) ?? inf}.`;
const endingWhy = (inf, r) => !r ? `Ici : ${inf}.` : `${capital(inf)}, ${tenseFr[r.tense]}, ${whoFr[r.person]} : -${ending(inf, r.tense, r.person)}.`;
function sameTime(R, M, T, turn, state, clock) {
  const a = R.time, b = M.time; if (a === b) return 'same';
  if (M.polite && a === 'pres') return 'same';
  const s = (x, y) => a === x && b === y || a === y && b === x, asksFuture = T.ask.verbs.some(v => v.chain[0]?.inf === 'ir' || v.finite[0]?.tense === 'fut' || ['pensar', 'querer'].includes(v.chain[0]?.inf)) || [T.ask, T.refs[0].p].some(p => p.tok.some(t => ['manana', 'luego', 'pronto', 'despues', 'proximo', 'proxima'].includes(t.w)));
  if (s('past', 'perf')) return 'same';
  if (a === 'fut' && b === 'pres') return 'same';
  if (a === 'pres' && b === 'fut') return asksFuture || clock || T.ask.question && T.ask.tok.some(t => ['me', 'nos'].includes(t.w)) && T.ask.verbs.some(v => v.finite.some(r => r.person === 1 || r.person === 2)) || turn.model && /[¿?]/.test(turn.model) || R.modal.length ? 'same' : 'unsure';
  if (s('imp', 'pres') && a === 'imp') return 'same';
  if (s('pres', 'sub') && M.us && R.us) return 'same';
  if (s('past', 'impf') && state) return 'same';
  if (s('past', 'impf') || s('pres', 'sub') || s('pres', 'past') || s('past', 'sub') || s('fut', 'sub') || s('pres', 'imp') || s('impf', 'pres') || s('past', 'imp')) return 'wrong';
  if (R.modal.includes('must') && M.modal.includes('must') || s('perf', 'sub')) return 'unsure'; if (s('cond', 'sub2')) return 'same'; if (a === 'sub2' || b === 'sub2') return 'unsure';
  if (s('cond', 'pres') || s('cond', 'impf') || s('cond', 'fut') || s('perf', 'pres')) return 'unsure';
  return 'other';
}
function sameModal(a, b, R, m) {
  if (a.length === b.length && a.every(x => b.includes(x))) return 'same';
  const only = b.filter(x => !a.includes(x)), gone = a.filter(x => !b.includes(x));
  if (R.question && only.every(x => x === 'can' || x === 'want') && !gone.length) return 'same';
  if (!only.length && gone.length && gone.every(x => x === 'want') && m.plan) return 'unsure';
  if (only.length && gone.length) return [...only, ...gone].every(x => ['can', 'saber', 'know'].includes(x)) ? 'unsure' : 'other';
  return 'unsure';
}
const whose = d => ({ mi: 0, mis: 0, tu: 1, tus: 1, su: 2, sus: 2, nuestro: 3, nuestra: 3, nuestros: 3, nuestras: 3 })[d?.w];
const timeNouns = new Set('manana tarde noche madrugada mediodia semana mes ano dia momento segundo rato fin hora minuto rato vez invierno verano'.split(' '));
const isTime = o => (o.nouns?.length ? o.nouns.map(n => fold(n.lemma)) : [fold(o.lemma ?? '')]).some(x => timeNouns.has(x));
// Guardar is for things put away: one keeps a shirt, not one's motivation.
const keepsNot = (a, b, R) => a !== b && [a, b].includes('guardar') && alike(a, b) && R.words.some(o => o.kind === 'noun' && /(?:cion|dad|tud)$/.test(fold(o.lemma)) && !keepable.has(fold(o.lemma)));
const keepable = new Set(['informacion', 'documentacion', 'traduccion', 'coleccion', 'publicacion', 'cantidad']);
const subjectNoun = (P, v) => P.words.find(o => o.kind === 'noun' && !v.pre.some(c => third.has(c.w) && (d => d && (d[0] === (c.w.startsWith('l') && /a/.test(c.w) ? 'f' : 'm')) && !!d[1] === /s$/.test(c.w))(determiners[o.det?.w])) && !isTime(o) && o.det && !o.prep && o.tok.i < v.from);

// Two right spellings of one word are never a mistake: video, vídeo; solo, sólo.
const bothWays = new Set('solo este esta estos estas ese esa esos esas aquel aquella aquellos aquellas guion truhan video futbol chofer periodo icono austriaco maniaco policiaco zodiaco cardiaco alveolo olimpiada cartel pabilo gladiolo dinamo reuma omoplato beisbol coctel pudin aun'.split(' '));
const accentOff = (typed, right) => !bothWays.has(fold(typed)) && (/[áéíóú]/.test(right) || !written(typed));

// Without its pronoun, another meaning or none: me levanto, se llama.
const selfVerbs = new Set('levantar acostar despertar banar bañar duchar vestir sentar llamar divertir enojar preocupar sentir quejar arrepentir atrever acordar equivocar enfermar enamorar mudar maquillar peinar afeitar romper dañar quemar mojar ensuciar enfriar'.split(' '));
const whoIn = T => T.who ??= (() => { const l = T.line, s = new Set(); l.forEach((w, i) => { if (['je', 'j'].includes(w)) s.add(0); if (w === 'tu') s.add(1); if (w === 'nous') s.add(3); if (['il', 'elle', 'on', 'ce', 'c', 'ca', 'cela'].includes(w)) s.add(2); if (['ils', 'elles'].includes(w)) s.add(4); if (w === 'on') { s.add(0); s.add(3); } }); if (politeFr(T)) [1, 2, 4].forEach(x => s.add(x)); return s; })();
const politeFr = T => T.polite ??= T.line.some(w => ['vous', 'votre', 'vos'].includes(w) || /[a-z]{2}ez$/.test(w) && !['chez', 'assez', 'nez', 'rez'].includes(w));
const noFr = T => T.noFr ??= T.line.some(w => ['ne', 'n', 'pas', 'jamais', 'rien', 'aucun', 'aucune', 'personne', 'sans', 'ni'].includes(w));
// Words that carry a negation, or come close to it: nunca, nada, ni, apenas, ya.
const nearNo = P => P.tok.some(t => ['nunca', 'jamas', 'nada', 'nadie', 'ni', 'tampoco', 'apenas', 'casi', 'solo', 'solamente', 'sin', 'sino', 'salvo', 'odiar', 'imposible'].includes(t.w) || /^ningun/.test(t.w));
// One or several in the French line, when it names the thing.
function numberFr(T, o) { const g = [...nounsOf(o.lemma ?? ''), ...(o.nouns ?? [])].flatMap(n => fold(n.fr ?? '').split(/[^a-z]+/)).filter(w => w.length > 2); let many; T.line.forEach((c, i) => { const x = c.replace(/[sx]$/, ''); if (many === undefined && g.some(w => w === c || w.replace(/[sx]$/, '') === x)) { const d = T.line.slice(Math.max(0, i - 2), i); many = d.some(w => ['les', 'des', 'mes', 'tes', 'ses', 'ces', 'nos', 'vos', 'leurs', 'aux', 'plusieurs', 'quelques', 'deux', 'trois', 'quatre'].includes(w)) ? true : d.some(w => ['le', 'la', 'l', 'un', 'une', 'du', 'au', 'mon', 'ma', 'ton', 'ta', 'son', 'sa', 'ce', 'cet', 'cette', 'chaque'].includes(w)) ? false : undefined; } }); return many; }
const youFr = new Set(['tu', 'te', 't', 'toi', 'ton', 'ta', 'tes']);

// ---- small words
const prepOf = o => o.prep ? { al: 'a', del: 'de' }[o.prep.w] ?? o.prep.w : '';
function prepDiff(a, b) {
  const near1 = [['a', 'hasta', 'hacia'], ['de', 'desde', 'a_partir_de'], ['sobre', 'de'], ['con', 'de'], ['por', 'en'], ['por', 'de'], ['en', 'sobre'], ['por', 'a_causa_de'], ['para', 'a'], ['con', 'y'], ['durante', 'en'], ['a_partir_de', 'a']];
  if (near1.some(g => g.includes(a) && g.includes(b))) return 'same';
  if ([['con', 'sin'], ['a', 'de'], ['a', 'desde'], ['desde', 'hasta'], ['de', 'hasta']].some(g => g.includes(a) && g.includes(b))) return 'other';
  return 'wrong';
}
// Prepositions a verb calls for, and ones it never takes.
const calls = { ir: 'a', llegar: 'a', asistir: 'a', volver: 'a', regresar: 'a', viajar: 'a', venir: 'a', bajar: 'a', subir: 'a', entrar: 'a en', depender: 'de', salir: 'de', acordar: 'de', enamorar: 'de', soñar: 'con', casar: 'con', vivir: 'en', estar: 'en', quedar: 'en', pensar: 'en', confiar: 'en', pasar: 'por' };
const never = { asistir: 'en', vivir: 'a', pensar: 'a', confiar: 'a', soñar: 'de a', casar: 'a', enamorar: 'con a', acordar: 'a', empezar: 'de', aprender: 'de', depender: 'en a sobre', ir: 'en', llegar: 'en', viajar: 'en', volver: 'en', regresar: 'en', estar: 'a', quedar: 'a', invitar: 'en', gustar: 'por para de', encantar: 'por para de', doler: 'por para de', buscar: 'por para', escuchar: 'para', jugar: 'de en', tocar: 'de', ...Object.fromEntries('trabajar comprar vender estudiar comer cenar desayunar almorzar dormir nacer'.split(' ').map(x => [x, 'a'])) };
const ride = new Set('bus autobus carro coche auto taxi tren avion bicicleta bici moto barco metro ascensor grupo silencio'.split(' ')), stay = new Set('tiempo favor punto dieta salvo gusto disposicion cargo pie lado frente final fondo derecha izquierda sol altura'.split(' '));
const neverPrep = (verbs, spot, b, l, T) => !!verbs?.some(x => never[x]?.split(' ').includes(b)) && !(b === 'en' && ride.has(fold(l.lemma ?? ''))) && !(b === 'a' && (stay.has(fold(l.lemma ?? '')) || l.kind === 'num')) && !isTime(l);
const callsPrep = (verbs, a, l, spot, T) => verbs.some(x => calls[x]?.split(' ').includes(a)) || a === 'a' && verbs.length > 0 && !verbs.some(x => ['tener', 'haber', 'ser'].includes(x)) && l.kind === 'noun' && !!l.det && !['un', 'una', 'unos', 'unas'].includes(l.det.w) && isPersonNoun(T, l) || a === 'a' && ['frente', 'junto', 'gracias'].includes(spot?.w) || a === 'de' && spot?.word?.kind === 'noun' && !l.det || a === 'de' && ['lleno', 'llena', 'llenos', 'llenas', 'cerca', 'lejos', 'antes', 'despues', 'cansado', 'cansada', 'enamorado', 'enamorada'].includes(spot?.w);
const standsAlone = l => !l.det && l.name;
const otherDet = (w, g, pl) => { const fam = [['el', 'la', 'los', 'las'], ['un', 'una', 'unos', 'unas'], ['este', 'esta', 'estos', 'estas'], ['ese', 'esa', 'esos', 'esas'], ['aquel', 'aquella', 'aquellos', 'aquellas'], ['algun', 'alguna', 'algunos', 'algunas'], ['ningun', 'ninguna', 'ningun', 'ninguna'], ['nuestro', 'nuestra', 'nuestros', 'nuestras'], ['mi', 'mi', 'mis', 'mis'], ['tu', 'tu', 'tus', 'tus'], ['su', 'su', 'sus', 'sus']].find(f => f.includes(w)); const x = fam?.[(g === 'f' ? 1 : 0) + (pl ? 2 : 0)] ?? w; return { algun: 'algún', ningun: 'ningún' }[x] ?? x; };
const manyOf = w => /z$/.test(w) ? w.slice(0, -1) + 'ces' : /[aeiouáéó]$/.test(w) ? w + 's' : w + 'es';
const oneOf = l => { const w = l.tok.lc; return [w.replace(/s$/, ''), w.replace(/es$/, ''), w.replace(/ces$/, 'z')].find(x => x !== w && l.nouns?.some(n => fold(n.lemma) === fold(x))) ?? (/[aeiou]s$/.test(fold(w)) ? w.slice(0, -1) : w); };
const baseNoun = (o) => o.lemma ?? o.tok.lc;
function inflect(w, g, pl) {
  let x = w.toLowerCase().replace(/ces$/, 'z'); const many = /s$/.test(x) && x !== 'gratis';
  if (many) x = /[aeiou]s$/.test(fold(x)) && !/[^aeiou]es$/.test(fold(x)) ? x.slice(0, -1) : adjsOf(x.slice(0, -1)).some(a => fold(a.lemma) === fold(x.slice(0, -1))) || /[bcdfgjlmnpqrstvxz][bcdfgjlmnpqrstvxz]es$|[dvtcbmp]es$/.test(fold(x)) ? x.slice(0, -1) : x.slice(0, -2);
  if (g === 'f') x = x.replace(/o$/, 'a').replace(/(dor|tor)$/, '$1a'); if (g === 'm') x = x.replace(/a$/, 'o');
  return pl === undefined ? (many ? manyOf(x) : x) : pl ? manyOf(x) : x;
}
const agreeWhy = (g, pl, f) => f.odd ? 'Vérifie la fin de l’adjectif.' : `Comme le nom${g && g !== 'mf' && f.g && f.g !== g ? g === 'f' ? ', féminin' : ', masculin' : ''}${pl !== undefined && !!f.plural !== !!pl ? pl ? ', pluriel' : ', singulier' : ''}.`;

// ---- word families
const suffixes = { mente: /mente$/, idad: /(?:dad|tad)(?:es)?$/, cion: /(?:cion|sion)(?:es)?$/, 'en-ant-ante': /antes?$/, 'en-ent-ente': /entes?$/ };
function patternKept(key, x, w) {
  const a = x.replace(/s$/, '').replace(/([cs]ion)e$/, '$1').replace(/(dad)e$/, '$1'), b = w.replace(/s$/, '').replace(/([cs]ion)e$/, '$1').replace(/(dad)e$/, '$1');
  return b.endsWith(a.slice(key === 'mente' ? -7 : -4));
}
const patternWhy = (key, r) => ({ mente: 'Adjectif au féminin + -mente.', idad: '-té devient souvent -dad.', cion: '-tion devient -ción.', 'en-ant-ante': 'Ajoute un e : -ante.', 'en-ent-ente': 'Ajoute un e : -ente.' })[key];

// ---- look-alikes
function trapWord(turn, T, R, key) {
  const x = fold(key.split('-').slice(2).join(' ')), look = (a) => distance(a.slice(0, x.length), x) / Math.max(x.length, 1);
  const all = [...R.verbs.map(v => ({ verb: v, lemma: v.read[0]?.inf, w: fold(v.read[0]?.inf ?? '') })), ...R.words.filter(o => o.lemma && !o.light).map(o => ({ word: o, lemma: o.lemma, w: o.tok.w.replace(/mente$/, '') }))];
  const listed = all.filter(o => (turn.target ?? []).some(t => { const f = norm(t); return f === (o.word ? o.word.tok.w : o.verb.tok.w) || f === o.w; }));
  const best = [...listed].sort((a, b) => look(a.w) - look(b.w))[0] ?? [...all].filter(o => o.w.slice(0, 3) === x.slice(0, 3)).sort((a, b) => look(a.w) - look(b.w))[0]; if (best && (listed.length || look(best.w) <= .5)) return best;
  const said = all.find(o => (o.verb ? glosses(o.lemma) : frenchGlosses(o.word)).some(g => fold(g).split(/[^a-z]+/).includes(x))); if (said) return said;
  return all.length === 1 ? all[0] : undefined;
}
// Does this wrong word look like the French or English one?
function trapLook(key, w, T, lemmas) {
  const single = s => s.replace(/([a-z])\1/g, '$1');
  const x = fold(key.split('-').slice(2).join('')), y = decoys[key.split('-').slice(1).join('-')] ?? [];
  const fr = key.startsWith('trap-fr-') && [w, ...lemmas].some(l => l && [...glosses(l), ...nounsOf(l).map(n => n.fr), ...adjsOf(l).map(n => n.fr)].some(g => fold(g ?? '').split(/, ?/).includes(x)));
  if (fr) return true;
  if (w === 'actualidad') return false;
  if (x.length > 4 && [w, ...lemmas.map(l => fold(l ?? ''))].some(z => z && single(z).slice(0, 4) === single(x).slice(0, 4))) return true;
  return y.some(d => plain(d).replace(/ /g, '_') === w || lemmas.some(l => plain(l ?? '') === plain(d))) || [w, ...lemmas.map(l => fold(l ?? ''))].some(z => z && z.length > 3 && (z.slice(0, 4) === x.slice(0, 4) || z.slice(0, 3) === x.slice(0, 3) && distance(z, x) <= 2 || [...T.cue].some(c => c.slice(0, 4) === z.slice(0, 4) && Math.abs(c.length - z.length) < 4 || c.length > 4 && z.length > 4 && c[0] === z[0] && distance(c, z) <= 2)));
}
// Same French word as the cue, or the object the trap names: vidrio, florero.

// ---- which verb each ending skill is about
function endings(turn, R, tests) {
  const out = new Map(), told = [...(turn.verbs ?? []), ...(turn.verb ? [turn.verb] : [])];
  for (const key of tests) {
    const m = /^ending-(ar|er|ir)-(\w+)-(\d)$/.exec(key); if (!m) continue;
    const named = told.find(v => v.skill === key) ?? told.find(v => v.skill === undefined && v.inf.replace('í', 'i').endsWith(m[1]) && v.tense === m[2] && +v.f === +m[3]);
    const fits = v => v.finite.some(r => r.tense === m[2] && r.person === +m[3] && r.inf.replace('í', 'i').endsWith(m[1]));
    const v = (named && R.verbs.find(v => v.read.some(r => r.inf === named.inf))) ?? R.verbs.find(x => fits(x) && ![...out.values()].includes(x));
    if (v) out.set(key, v);
  }
  return out;
}
const glue = (inf, list) => { if (/[^áéíóú](?:ando|endo)$/.test(inf) && list?.length) inf = inf.replace(/ando$/, 'ándo').replace(/endo$/, 'éndo'); const s = Array.isArray(list) ? list.join('') : list ?? ''; return (Array.isArray(list) && list.length > 1 ? inf.replace(/a(r)$/, 'á$1').replace(/e(r)$/, 'é$1').replace(/i(r)$/, 'í$1') : inf) + s; };

// ---- the result
function result(status, message, tests, values, help, extra = {}) {
  const skills = {}; for (const k of tests) skills[k] = values[k] ?? 'check';
  return { status, message, skills, help, errors: [], facts: [], notes: [], ...extra };
}
const settle = list => !list?.length ? undefined : list.includes('miss') ? 'miss' : list.includes('ok') ? 'ok' : list.includes('check') ? 'check' : 'other';

function splitMente(p) { // « lenta mente »
  for (const o of p.words) if (o.tok.w === 'mente' && !o.det && p.words.some(q => q.tok.i === o.tok.i - 1 && ['adj', 'noun', 'unknown', 'adv'].includes(q.kind))) { const q = p.words.find(x => x.tok.i === o.tok.i - 1); o.gone = true; q.end = o.end; q.split = true; q.kind = 'unknown'; q.lemma = undefined; q.nouns = q.adjs = q.advs = []; q._n = undefined; q.tok = { ...q.tok, w: q.tok.w + ' mente', end: o.end }; }
}
// Every spelling and base word an item can stand for.
function name(p) { for (const o of p.words) o.names = () => o._n ??= uniq([o.lemma, ...(o.nouns ?? []).map(n => n.lemma), ...(o.adjs ?? []).map(n => n.lemma), ...(o.advs ?? []).map(n => n.lemma)].filter(Boolean).map(fold)); return p; }


// With forty accepted answers, compare the nearest ones first. The model is
// always among them.
const FIRST = 10, MOST = 24;
function closest(T, L) {
  if (T.refs.length <= FIRST) return T.refs;
  const key = t => t.num !== undefined ? '#' + t.num : t.w.length > 5 ? t.w.slice(0, 4) : t.w, mine = L.tok.map(key), set = new Set(mine);
  const score = x => { x.keys ??= x.p.tok.map(key); let n = 0; x.keys.forEach((k, i) => { if (set.has(k)) n += (k.length > 2 ? 2 : 1) + (i && mine.some((m, j) => m === k && mine[j - 1] === x.keys[i - 1]) ? 1 : 0); }); return (x.first ? 1e3 : 0) + 2 * n / (x.keys.length + mine.length) - (x.made ? .05 : 0) + (norm(x.es) === norm(L.text) ? 1e2 : 0); };
  return T.refs.map(x => [score(x), x]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
}

// A fault in here must never cost the learner anything: it reads as unsure.
export function read(turn, text, options = {}) {
  try { return judge(turn, String(text ?? ''), options); }
  catch (error) { if (options.strict) throw error; return result('unsure', 'unknown', turn.tests ?? [], {}, uniq([...(turn.supplied ?? []), ...(options.help ?? [])]).filter(k => (turn.tests ?? []).includes(k)), { fault: String(error?.message ?? error) }); }
}
function judge(turn, text, { help = [], listed = true } = {}) {
  const tests = turn.tests ?? [], T = prepare(turn), typed = norm(text);
  const given = uniq([...(turn.supplied ?? []), ...help]).filter(k => tests.includes(k));
  if (!typed) return result('empty', 'unknown', tests, {}, given);
  if (turn.choices?.length || turn.task === 'understand') { const c = chosen(turn, typed, tests, given, text); if (c) return c; }
  const L = parse(text, T.hint); splitMente(L);
  const helped = uniq([...given, ...clues(turn, T, tests)]);

  const good = l => l.map(ref => compare(turn, T, ref, L, tests)).filter(x => !x.ref.made || !x.facts.length && !x.doubts.length), ranked = closest(T, L), clear = x => !x.facts.length && !x.doubts.length;
  let all = good(ranked.slice(0, FIRST)); if (ranked.length > FIRST && !all.some(clear)) all.push(...good(ranked.slice(FIRST, MOST)));
  all.sort((a, b) => a.cost - b.cost);
  const known = listed && T.refs.find(r => norm(r.es) === typed), wrong = listed && (turn.mistakes ?? []).find(m => norm(m.es) === typed), open = listed && (turn.uncertain ?? []).find(m => norm(m.es) === typed);
  if (open) return result('unsure', 'unknown', tests, {}, helped, { notes: [{ said: text, right: '', why: open.why }] });
  let best = known && !wrong ? all.find(x => x.ref === known) : all[0];
  if (known && !wrong) best = { ...best, facts: [], doubts: [], errors: [], show: Object.fromEntries(tests.map(k => [k, [known.avoids.includes(k) ? 'other' : known.note ? (v => v === 'other' ? v : 'ok')(settle(best.show[k])) : 'ok']])), notes: known.note ? [{ said: text, right: '', why: known.note }] : best.notes };
  if (best.ref.other) { const x = all.find(x => x.ref.first), l = [...x.facts, ...x.doubts]; return result('read', 'changed', tests, {}, helped, { facts: l.length ? tidy(l) : [diff(text, turn.model)].map(({ said, right }) => ({ said, right })), notes: [] }); }
  const values = {}; for (const k of tests) { let v = settle(best.show[k]); if (v === undefined && !best.errors.length && !best.dropped && best.cost < 1 && !best.ref.avoids.includes(k)) v = best.ref.first || typed === norm(best.ref.es) ? 'ok' : undefined; if (v === 'ok' && best.ref.avoids.includes(k) && !best.show[k]?.includes('ok')) v = 'other'; if (v === undefined && best.ref.avoids.includes(k)) v = 'other'; values[k] = v === 'check' && !best.errors.length && !best.show[k].includes('miss') && !k.startsWith('trap-') ? 'other' : v ?? 'other'; }
  const typedAs = e => e.start !== undefined && fold(text.slice(e.start, e.end)) === fold(e.said) ? text.slice(e.start, e.end) : e.said, like = (said, right) => /^\p{Lu}/u.test(said) && !/^\p{Lu}/u.test(right) ? capital(right) : right;
  let errors = best.errors.filter(e => !e.hidden).map(e => ({ skill: tests.includes(e.key) ? e.key : null, said: typedAs(e), right: like(typedAs(e), e.right), why: e.why, ...(e.start !== undefined ? { start: e.start, end: e.end } : {}) })).sort((a, b) => (a.start ?? 1e9) - (b.start ?? 1e9));
  if (wrong) {
    best = { ...best, facts: [], doubts: [] };
    const own = errors.find(e => e.skill === (tests.includes(wrong.skill) ? wrong.skill : null)) ?? errors[0];
    if (own) { own.why = wrong.why; own.skill = tests.includes(wrong.skill) ? wrong.skill : null; } else errors.push({ skill: tests.includes(wrong.skill) ? wrong.skill : null, ...diff(text, turn.model), why: wrong.why });
    if (tests.includes(wrong.skill)) values[wrong.skill] = 'miss';
  }
  if (best.facts.length) return result('read', 'changed', tests, {}, helped, { facts: tidy([...best.facts, ...best.doubts.filter(d => !d.weak)]), notes: best.notes });
  const left = best.ref.partial && !wrong ? omitted(all, best) : best.doubts.length && !best.extra.length && best.doubts.every(d => !d.said && !d.weak) ? trulyMissing(T, L, best) : undefined;
  if (left) return result('read', 'changed', tests, {}, helped, { facts: tidy(left), notes: best.notes, partial: true });
  if (best.doubts.length) return result('unsure', 'unknown', tests, {}, helped, { facts: tidy([...best.doubts.filter(d => !d.weak), ...best.extra]), notes: best.notes });
  // A miss always shows its correction, and a corrected skill is always a miss.
  for (const k of tests) if (errors.some(e => e.skill === k)) values[k] = 'miss'; else if (values[k] === 'miss') values[k] = 'check';
  return result('read', 'met', tests, values, helped, { errors, notes: best.notes });
}
// « Il manque une partie » only when the French line names the part, and no
// word of the reply is left over that could be saying it another way.
function trulyMissing(T, L, best) {
  const filler = new Set(['si', 'no', 'claro', 'bueno', 'pues', 'por_favor', 'gracias', 'yo', 'tu', 'usted', 'ya', 'entonces', 'tambien', 'hola', 'listo', 'perdon', 'disculpe', 'señor', 'señora']);
  if (L.words.some(o => !best.used.has(o) && !filler.has(o.tok.w) && !['subj'].includes(o.kind) && !(o.kind === 'adj' && o.quant && o.of && best.used.has(o.of)))) return;
  const named = d => { const l = tokenize(d.right).filter(t => !(t.w in articles) && !preps.has(t.w)); return l.length && l.every(t => !['no', 'mas', 'nunca', 'punto', 'ya'].includes(t.w) && [...nounsOf(t.lc), ...adjsOf(t.lc), ...advsOf(t.lc), ...readings(t.lc).map(q => ({ fr: glosses(q.inf).join(' ') }))].some(n => fold(n.fr ?? '').split(/[^a-z]+/).some(w => w.length > 2 && T.line.some(c => c === w || c.replace(/[sx]$/, '') === w.replace(/[sx]$/, '') || w.length > 4 && c.slice(0, 5) === w.slice(0, 5)))) || t.num !== undefined); };
  const l = T.line.length ? best.doubts.filter(named) : best.doubts; return l.length ? l : undefined;
}
// What a listed short answer leaves out, taken from the model.
const omitted = (all, best) => { const x = all.find(x => x.ref.first), l = x ? [...x.facts, ...x.doubts].filter(d => d.right).map(d => ({ said: '', right: d.right })) : []; return l.length ? l : [{ said: '', right: x?.ref.es ?? best.ref.es }]; };
const tidy = l => l.filter((x, i) => l.findIndex(y => y.said === x.said && y.right === x.right) === i);
function diff(text, model) { const a = tokenize(text), b = tokenize(model); let i = 0; while (i < a.length && i < b.length && a[i].w === b[i].w) i++; let j = 0; while (j < a.length - i && j < b.length - i && a.at(-1 - j).w === b.at(-1 - j).w) j++; const x = a.slice(i, a.length - j), y = b.slice(i, b.length - j); return { said: x.length ? text.slice(x[0].start, x.at(-1).end) : '', right: y.length ? model.slice(y[0].start, y.at(-1).end) : '', ...(x.length ? { start: x[0].start, end: x.at(-1).end } : {}) }; }
function chosen(turn, typed, tests, given, text) {
  const right = [turn.model, ...(turn.alternatives ?? []).filter(a => !a.partial && !a.avoids?.length).map(a => a.es ?? a)].some(x => norm(x) === typed), all = v => Object.fromEntries(tests.map(k => [k, v]));
  const word = (turn.choices ?? []).find(c => norm(c) === typed), full = !word && turn.task !== 'understand';
  if (right) return result('read', 'met', tests, all('ok'), given); if (full) return;
  const good = word && norm(turn.model).split(' ').includes(typed) && turn.task === 'complete'; if (good) return result('read', 'met', tests, all('ok'), given);
  const m = (turn.mistakes ?? []).find(x => norm(x.es) === typed || turn.task === 'complete' && norm(x.es).split(' ').includes(typed) && !norm(turn.model).split(' ').includes(typed));
  if (!word && !m) return result('unsure', 'unknown', tests, {}, given);
  return result('read', 'met', tests, all('miss'), given, { errors: [{ skill: m?.skill && tests.includes(m.skill) ? m.skill : tests[0] ?? null, said: text.trim(), right: turn.model, why: m?.why ?? '', start: 0, end: text.length }] });
}
// The partner's line already gives the answer to that decision.
function clues(turn, T, tests) {
  const M = T.refs[0].p, A = T.ask, out = [];
  for (const k of tests) {
    if (suffixes[k]) { const r = M.words.find(o => suffixes[k].test(o.tok.w)); if (r && A.tok.some(t => t.w === r.tok.w)) out.push(k); }
    if (k === 'object') { const c = M.verbs.flatMap(v => [...v.pre, ...v.enc]).find(c => third.has(c.w)); if (c && A.verbs.some(v => [...v.pre, ...v.enc, ...v.mid].some(x => x.w === c.w))) out.push(k); }
    if (k === 'article') { const r = M.words.find(o => o.kind === 'noun' && o.det && targetNoun(turn, o, M.words)); if (r && A.words.some(o => o.det?.w === r.det.w && o.tok.w === r.tok.w)) out.push(k); }
    if (k === 'agreement') { const r = M.words.filter(o => o.kind === 'adj' && !o.quant); if (r.length && r.every(o => A.tok.some(t => t.w === o.tok.w))) out.push(k); }
    if (k.startsWith('ending-')) { const v = endings(turn, M, [k]).get(k); if (v && A.verbs.some(x => x.tok.w === v.tok.w)) out.push(k); }
  }
  return out;
}

// ---- boxes, for when free writing did not work
// The model with holes: plain text between, one box per decision. A box lists
// every skill it tests, because guardarlo is both the choice of lo and its place.
export function boxes(turn) {
  const tests = turn.tests ?? [], T = prepare(turn), M = T.refs[0].p, spans = [];
  const put = (skill, a, b) => a && spans.push({ skills: [skill], start: a.start, end: (b ?? a).end });
  const verbOf = f => M.verbs.find(f), withPronoun = v => [...v.pre, ...v.mid, ...v.enc].some(c => third.has(c.w));
  for (const k of tests) {
    if (k === 'object') { const v = verbOf(withPronoun); if (v) { const c = [...v.pre, ...v.mid].find(c => third.has(c.w)); put(k, c ?? v.tok); } }
    else if (k === 'infinitive' || k === 'pronoun-before') { const v = verbOf(withPronoun) ?? verbOf(v => v.pre.length || v.enc.length); if (v) put(k, v.enc.length ? v.tok : v.pre[0], v.enc.length ? v.tok : k === 'pronoun-before' ? v.head : v.tok); }
    else if (k === 'gustar-number') { const v = verbOf(v => v.read.some(r => thingVerbs.has(r.inf))); put(k, v?.head, v?.tok); }
    else if (k.startsWith('ending-')) { const v = endings(turn, M, [k]).get(k); put(k, v?.tok); }
    else if (k.startsWith('trap-')) { const x = trapWord(turn, T, M, k); put(k, x?.word ?? x?.verb?.tok); }
    else if (suffixes[k]) put(k, M.words.find(o => suffixes[k].test(o.tok.w)) ?? M.words.find(o => targets(turn, o)));
    else if (k === 'article' || k === 'plural') { const o = M.words.find(o => o.kind === 'noun' && o.det && targetNoun(turn, o, M.words)); if (o) put(k, o.det, k === 'plural' ? o : o.det); }
    else if (k === 'agreement') M.words.filter(o => o.kind === 'adj' && !o.quant).forEach(o => put(k, o));
  }
  spans.sort((a, b) => a.start - b.start || b.end - a.end);
  const merged = []; for (const s of spans) { const last = merged.at(-1); if (last && s.start < last.end) { last.end = Math.max(last.end, s.end); last.skills = uniq([...last.skills, ...s.skills]); } else merged.push({ ...s, skills: [...s.skills] }); }
  const out = []; let at = 0; for (const s of merged) { if (s.start > at) out.push({ text: turn.model.slice(at, s.start) }); out.push({ skills: s.skills, answer: turn.model.slice(s.start, s.end) }); at = s.end; }
  if (at < turn.model.length) out.push({ text: turn.model.slice(at) });
  return out;
}
// `typed` holds one string per box, in order. Same result as read(), plus the
// whole sentence and, for each box, its own errors. Everything outside the
// boxes was given, which is help only for skills that have no box.
export function readBoxes(turn, typed, options = {}) {
  let text = '', n = 0; const spans = [];
  for (const b of boxes(turn)) { const x = b.skills ? String(typed[n++] ?? '').trim() : b.text; if (b.skills) spans.push({ skills: b.skills, start: text.length, end: text.length + x.length }); text += x; }
  if (!spans.some(s => s.end > s.start)) return { ...result('empty', 'unknown', turn.tests ?? [], {}, []), text, boxes: spans };
  const covered = new Set(spans.flatMap(s => s.skills)), out = read(turn, text, { ...options, help: [...(options.help ?? []), ...(turn.tests ?? []).filter(k => !covered.has(k))] });
  return { ...out, text, boxes: spans.map(s => ({ ...s, errors: out.errors.filter(e => e.start !== undefined && e.start < s.end && e.end > s.start) })) };
}
