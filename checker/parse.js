// One Spanish line, read as verbs (with their pronouns, helpers and negation)
// and the other words that carry meaning (with their article and preposition).
// The same reader serves the model and the learner. `hint` holds the readings
// found in the model, to settle words such as cuenta, como or camino.
import { fold, core, readings, nounsOf, adjsOf, advsOf } from './words.js';
import { alike, joined, light, unit, days, months, whens, modes, thingVerbs } from './senses.js';

const set = s => new Set(s.split(' '));
export const clitic = set('me te se nos os lo la los las le les');
export const third = set('lo la los las');
// Verbs that say how a thing is, looks or ends up.
export const states = set('ser estar quedar poner volver parecer seguir permanecer resultar salir andar sentir ver mantener dejar continuar llegar amanecer');
const degreeWords = set('bastante suficiente suficientemente mas menos mejor peor antes mismo');
export const articles = { el: ['m', false], la: ['f', false], los: ['m', true], las: ['f', true], un: ['m', false], una: ['f', false], unos: ['m', true], unas: ['f', true], lo: ['n', false] };
export const determiners = { ...articles, este: ['m', false], esta: ['f', false], estos: ['m', true], estas: ['f', true], ese: ['m', false], esa: ['f', false], esos: ['m', true], esas: ['f', true], aquel: ['m', false], aquella: ['f', false], aquellos: ['m', true], aquellas: ['f', true], nuestro: ['m', false], nuestra: ['f', false], nuestros: ['m', true], nuestras: ['f', true], mi: [, false], tu: [, false], su: [, false], mis: [, true], tus: [, true], sus: [, true], algun: ['m', false], alguna: ['f', false], algunos: ['m', true], algunas: ['f', true], ningun: ['m', false], ninguna: ['f', false], cada: [, false], del: ['m', false], al: ['m', false] };
const quantity = { mucho: 'm0', mucha: 'f0', muchos: 'm1', muchas: 'f1', poco: 'm0', poca: 'f0', pocos: 'm1', pocas: 'f1', otro: 'm0', otra: 'f0', otros: 'm1', otras: 'f1', todo: 'm0', toda: 'f0', todos: 'm1', todas: 'f1', cuanto: 'm0', cuanta: 'f0', cuantos: 'm1', cuantas: 'f1', tanto: 'm0', tanta: 'f0', tantos: 'm1', tantas: 'f1', demasiado: 'm0', demasiada: 'f0', demasiados: 'm1', demasiadas: 'f1', varios: 'm1', varias: 'f1', ambos: 'm1', ambas: 'f1' };
export const preps = set('a al de del en con sin por para desde hasta entre sobre hacia segun contra durante ante tras bajo a_partir_de desde_hace');
const joins = set('y e o u ni pero porque que si cuando como aunque pues sino mientras donde sin_embargo excepto salvo es_que por_eso');
const persons = { yo: 0, tu: 1, vos: 1, usted: 2, el: 2, ella: 2, nosotros: 3, nosotras: 3, ellos: 4, ellas: 4, ustedes: 4, vosotros: 4, vosotras: 4, uno: 2 };
const pronouns = set('mi ti conmigo contigo consigo eso esto aquello algo alguien nada nadie');
const negs = set('no nunca jamas tampoco nadie ninguno ninguna');
const wh = set('donde cuando cuanto cuanta cuantos cuantas como quien quienes cual cuales que por_que adonde');
const texting = { q: 'que', k: 'que', xq: 'porque', pq: 'porque', porq: 'porque', tb: 'también', tmb: 'también', xfa: 'por favor', d: 'de', bn: 'bien', kg: 'kilo', kilos: 'kilos', km: 'kilómetro', hs: 'horas' };
const glued = { porfavor: 'por_favor', aveces: 'a_veces', talvez: 'tal_vez', denuevo: 'de_nuevo', enseguida: 'en_seguida', sinembargo: 'sin_embargo', sobretodo: 'sobre_todo', alomejor: 'a_lo_mejor' };
const between = set('muy mas tambien ya no nunca siempre solo solamente yo tu usted ella nosotros ustedes hoy manana ayer ahora mejor todavia aun');

export function tokenize(text) {
  const out = []; let from = 0;
  for (const m of text.matchAll(/[\p{L}\p{M}\p{N}]+(?:[.,:]\d+)*/gu)) {
    const raw = m[0].normalize('NFC').toLowerCase(), lc = texting[fold(raw)] ?? raw;
    out.push({ raw: m[0], lc, w: fold(lc), start: m.index, end: m.index + m[0].length, gap: text.slice(from, m.index), big: /^\p{Lu}/u.test(m[0]) });
    from = m.index + m[0].length;
    const last = out.at(-1); if (glued[last.w]) { last.w = glued[last.w]; last.joined = true; }
  }
  out.forEach(t => { if (/^uñas?$/.test(t.lc)) t.w = t.lc; }); // uñas is not unas
  // El té is a drink, te is a pronoun.
  out.forEach((t, i) => { if (t.lc === 'té' || t.w === 'te' && ['el', 'un', 'del', 'de', 'este', 'mi', 'su'].includes(out[i - 1]?.w) && !(out[i - 1].lc === 'él')) t.w = 'té'; });
  // alas seis: a las seis, run together.
  for (let i = 0; i < out.length - 1; i++) if (['alas', 'ala'].includes(out[i].w) && unit(out[i + 1].w) !== undefined) { const t = out[i], cut = t.start + 1; out.splice(i, 1, { ...t, raw: t.raw[0], lc: 'a', w: 'a', end: cut, runOn: t }, { ...t, raw: t.raw.slice(1), lc: t.lc.slice(1), w: t.w.slice(1), start: cut, gap: '', big: false }); }
  // ¿Porque …? asks: por qué.
  if (out[0]?.w === 'porque' && /^\s*¿/.test(text)) { const t = out[0], cut = t.start + 3; out.splice(0, 1, { ...t, raw: t.raw.slice(0, 3), lc: 'por', w: 'por', end: cut, asks: t }, { ...t, raw: t.raw.slice(3), lc: 'qué', w: 'que', start: cut, gap: '', big: false }); }
  if (out.length) out.at(-1).after = text.slice(from);
  // Several words that work as one: por favor, tal vez, de nuevo.
  for (let i = 0; i < out.length; i++) for (const j of joined) if (j.every((x, k) => out[i + k]?.w === x && (!k || !/[.,;!?]/.test(out[i + k].gap)))) {
    const part = out.slice(i, i + j.length); if (j[0] === 'es' && j[1] === 'que' && i && !/[.,;]/.test(out[i].gap)) break;
    out.splice(i, j.length, { ...part[0], raw: text.slice(part[0].start, part.at(-1).end), lc: part.map(p => p.lc).join(' '), w: j.join('_'), end: part.at(-1).end, after: part.at(-1).after, joined: true }); break;
  }
  return out;
}

const finite = r => !['inf', 'part', 'ger'].includes(r.tense);
const boundary = t => /[.,;:!?¿¡…]/.test(t?.gap ?? '');

export function parse(text, hint = {}) {
  const tok = tokenize(text), n = tok.length;
  const wants = (kind, lemma) => hint[kind]?.has(fold(lemma));
  tok.forEach((t, i) => {
    t.i = i; const prev = tok[i - 1], next = tok[i + 1];
    t.verbs = t.joined ? [] : readings(t.lc); if (/[áéíóú]/.test(t.lc) && t.verbs.length && !t.verbs.some(r => r.stuck.length || r.form === t.lc) && (nounsOf(t.lc).length || adjsOf(t.lc).length)) t.verbs = []; t.nouns = t.joined ? [] : nounsOf(t.lc).filter(x => !(/[áéíóú]/.test(t.lc) && fold(x.lemma) === t.w && x.lemma !== t.lc && t.verbs.some(r => r.form === t.lc))); t.adjs = t.joined ? [] : adjsOf(t.lc); t.advs = t.joined ? [] : advsOf(t.lc);
    t.num = t.joined ? undefined : unit(t.w);
    if (t.num === undefined && /^\d/.test(t.w)) t.num = /:/.test(t.w) ? undefined : +t.w.replace(/\.(?=\d{3}\b)/g, '').replace(',', '.');
    const asks = /[?¿]/.test(text);
    t.whish = wh.has(t.w) && (asks && i === 1 && preps.has(prev.w) && /¿\s*$/.test(prev.gap) && prev.w !== 'para' && prev.w !== 'sin' || /[áéíóú]/.test(t.lc) || asks && (/[¿,.]/.test(t.gap) || i < 2 || preps.has(prev?.w) || prev?.w === 'y') || i === 0 && !['como', 'cuando', 'donde', 'por_que'].includes(t.w)) && t.w !== 'que' || t.w === 'que' && (t.lc === 'qué' || i === 0 && asks || asks && i === 1 && preps.has(prev.w) && /¿\s*$/.test(prev.gap));
  });
  const isDet = t => t && !t.whish && !(t.lc === 'mí' && preps.has(tok[t.i - 1]?.w)) && !(/^estas?$/.test(t.w) && (t.lc !== t.w || t.taken)) && (t.w in determiners || t.w in quantity) && !(t.w === 'tu' && t.lc === 'tú');
  const open = t => t && !clitic.has(t.w) && !preps.has(t.w) && !joins.has(t.w) && !(t.w in determiners) && !(t.w in quantity) && !negs.has(t.w) && !(t.w in persons) && !pronouns.has(t.w) && !light.has(t.w) && t.num === undefined && !t.joined && !['mas', 'menos', 'bien', 'mal'].includes(t.w);
  const nounish = t => t && (t.nouns.length || t.adjs.length || t.num !== undefined || isDet(t) || t.w === 'de' || t.w === 'que' || t.w === 'mas' || t.w === 'mismo') ;
  const anyVerb = tok.some(t => open(t) && t.verbs.some(finite) && !t.nouns.length && !t.adjs.length);

  // ---- is this token a verb here?
  function verbal(t) {
    if (!t || !t.verbs.length || t.taken) return false;
    const { w, lc } = t, prev = tok[t.i - 1], next = tok[t.i + 1], hinted = t.verbs.some(r => wants('verb', r.inf)), hintNoun = [...t.nouns, ...t.adjs, ...t.advs].some(x => wants('word', x.lemma)) || wants('word', w);
    if (/^estas?$/.test(w) && lc === w && /^(?:mananas?|tardes?|noches?|semanas?|vez|veces)$/.test(next?.w ?? '') && !boundary(next)) return false;
    if (w === 'esta') return lc === 'está' || !(next && !boundary(next) && next.nouns.length && (!next.verbs.length || next.nouns.some(x => x.g === 'f') && next.verbs.every(finite) && tok.some(x => x.i > next.i && x.verbs.some(finite))) && (next.nouns.some(x => x.g !== 'm') || !next.adjs.length && !prev?.nouns.length)) && !(preps.has(prev?.w)) && !(next === undefined && prev);
    if (w === 'estas') return lc === 'estás' || hinted && !next?.nouns.length;
    if (prev?.w === 'hay' && !boundary(t) && t.verbs.every(finite)) return false;
    // casas blancas, los viajes de, tengo preguntas: the noun, not « tú casas ».
    if (t.nouns.some(x => x.plural) && t.verbs.every(r => finite(r) && (r.person === 1 || ['sub', 'imp'].includes(r.tense) || r.variety)) && !boundary(t) && (!hinted || next && !boundary(next) && (['los', 'las'].includes(prev?.w) && ['de', 'del', 'en'].includes(next.w) || next.adjs.some(a => a.plural) && !next.verbs.length)) && !t.verbs.some(r => hint.told?.has(fold(r.inf))) && (prev?.taken && !clitic.has(prev.w) || ['los', 'las', 'unos', 'unas'].includes(prev?.w) && t.nouns.some(x => !x.g || x.g === 'mf' || x.g === determiners[prev.w][0]) || next && !boundary(next) && next.adjs.some(a => a.plural) && !next.verbs.length)) return false;
    if (/^faltas?$/.test(w) && prev?.verbs.some(r => r.inf === 'hacer')) return false;
    if (w === 'son') return !['el', 'un', 'al', 'del'].includes(prev?.w) || boundary(t);
    if (w === 'este' || w === 'se' || w === 'de' || w === 'tu' || w === 'mi') return lc === 'sé' || w === 'de' && lc === 'dé' || lc === 'esté';
    if (t.nouns.length && ['la', 'el', 'una', 'un'].includes(prev?.w) && !boundary(t) && ['de', 'del'].includes(next?.w) && !boundary(next) && !hint.told?.has(fold(t.verbs[0].inf)) && !(prev.w === 'la' && tok[prev.i - 1]?.w in persons)) return false;
    if (t.nouns.length && prev?.num !== undefined && prev.num > 1 && !boundary(t) && !['las', 'la'].includes(tok[t.i - 2]?.w) && t.nouns.some(x => x.plural)) return false;
    if (w === 'como') return !t.whish && (wants('verb', 'comer') || !hint.verb && (hint.told?.has('comer') || !anyVerb)) && !tok.some(x => x !== t && x.taken && x.w === 'como');
    if (['para', 'sobre', 'entre', 'bajo', 'nada', 'ante', 'cerca', 'solo', 'si', 'vale', 'dale', 'claro', 'listo', 'uno', 'cuarto', 'segundo', 'mas', 'favor', 'mal', 'bien', 'ti', 'vos', 'casi', 'no', 'tan', 'antes', 'mira', 'oye', 'enfrente', 'cada', 'media', 'medio', 'nuevo', 'juntos', 'ahora', 'llano'].includes(w)) {
      if (!hinted && !(w === 'para' && hint.told?.has('parar') || w === 'vale' && !hint.verb && tok.some(x => x.w === 'cuanto'))) return w === 'media' ? false : ['mira', 'oye'].includes(w) ? t.i > 0 && !boundary(next) : w === 'vale' ? !!next && !boundary(next) || prev?.whish : false;
      return w !== 'para' || !tok.some(x => x !== t && x.w === 'para' && !x.taken) || t.i === 0 || !next?.verbs.some(r => r.tense === 'inf');
    }
    if (clitic.has(w) || w in persons && lc !== 'vos' && !hinted) return false;
    if (['se', 'te', 'me', 'nos'].includes(prev?.w) && !boundary(t) && t.verbs.some(r => finite(r) && !r.variety && ['pres', 'pret', 'impf'].includes(r.tense) && r.form === lc)) return true;
    if (t.adjs.length && !boundary(t) && prev?.verbs.some(r => ['ser', 'estar', 'parecer', 'quedar'].includes(r.inf)) && !prev.nouns.length && !t.verbs.some(r => r.tense === 'ger')) return false;
    if (t.adjs.length && !boundary(t) && ['muy', 'un_poco', 'un_poquito', 'poco', 'tan', 'super', 'bastante', 'demasiado'].includes(prev?.w)) return false;
    const other = t.nouns.length || t.adjs.length || t.advs.length;
    if (!other) return true;
    const inf = t.verbs.some(r => r.tense === 'inf' || r.stuck.length);
    if (inf && !isDet(prev)) return true;
    if (hintNoun && !hinted) return false;
    if (prev && !boundary(t) && (isDet(prev) && !third.has(prev.w) || prev.w === 'el' && prev.lc !== 'él')) return false;
    if (prev && !boundary(t) && third.has(prev.w)) {
      if (t.nouns.length && t.verbs.every(r => ['sub', 'imp'].includes(r.tense) || r.variety)) return false;
      const [g, pl] = determiners[prev.w], agrees = t.nouns.some(x => (!x.g || x.g === 'mf' || x.g === g) && !!x.plural === pl);
      if (hinted && !hintNoun) return true;
      const before = tok[t.i - 2]; if (before?.w === 'no' && t.verbs.some(finite)) return true; if (agrees && (before && (verbal2(before) || preps.has(before.w)) || anyVerb)) return false;
      // por la trabajo, la descanso es importante: a noun with the wrong article.
      if (!agrees && t.nouns.length && before !== undefined && !boundary(prev) && (preps.has(before.w) || before.verbs.some(r => finite(r) && !r.variety) && !before.nouns.length && !clitic.has(before.w)) || !agrees && t.nouns.length && next && !boundary(next) && ['es', 'son', 'esta', 'estan', 'era'].includes(next.w)) return false;
      return !agrees;
    }
    if (prev && !boundary(t) && ['me', 'te', 'se', 'nos', 'le', 'les', 'no'].includes(prev.w)) return true;
    if (prev && preps.has(prev.w) && !boundary(t)) return hinted && !hintNoun && t.verbs.some(r => r.tense === 'inf');
    if (hinted) return true;
    if (t.verbs.some(r => finite(r) && !r.variety && !['sub', 'imp'].includes(r.tense) && (core.has(r.inf) || hint.told?.has(fold(r.inf)))) && !t.adjs.some(a => a.lemma === 'junto') && !(hint.verb && hint.word?.has(w))) return true;
    if (hint.verb && t.nouns.length && !hintNoun && t.verbs.some(r => finite(r) && !['sub', 'imp'].includes(r.tense) && !r.variety && r.form === lc && [...hint.verb].some(h => alike(r.inf, h)))) return true;
    if (t.i === 0 && !hintNoun && next && !boundary(next) && t.verbs.some(r => ['sub', 'imp'].includes(r.tense) && !r.variety && (next.w in articles || next.w === 'que' || !anyVerb && !preps.has(next.w) && next.w !== 'y' && core.has(r.inf)))) return true;
    if (t.nouns.length) { const alone = !tok.some(x => x !== t && (x.taken && x.taken !== true || open(x) && !x.nouns.length && x.verbs.some(finite))); return alone && !!prev && prev.nouns.length > 0 && !boundary(t) && t.verbs.some(r => finite(r) && !r.variety && !['sub', 'imp'].includes(r.tense)); }
    const best = t.verbs.some(r => finite(r) && !r.variety && !['sub', 'imp'].includes(r.tense));
    if (t.verbs.every(r => r.tense === 'part')) return prev && prev.verbs.some(r => r.inf === 'haber');
    if (hint.verb) return best && !hint.word?.has(w) && !t.adjs.length && !t.nouns.length;
    return best && !anyVerb && !t.adjs.length && !preps.has(prev?.w);
  }
  const verbal2 = t => t.taken || open(t) && t.verbs.some(finite);

  // ---- verbs with everything that belongs to them
  const verbs = [];
  for (let i = 0; i < n; i++) {
    const t = tok[i]; if (t.taken || !verbal(t)) continue;
    const v = { chain: [], pre: [], mid: [], enc: [], loose: [], from: i, to: i };
    for (let k = i - 1; k >= 0 && clitic.has(tok[k].w) && !tok[k].taken && !boundary(tok[k + 1]); k--) { v.pre.unshift(tok[k]); v.from = k; }
    let j = i;
    const helper = tk => tk.verbs.filter(r => r.inf in modes || ['haber', 'estar', 'seguir', 'andar', 'llevar', 'ir', 'venir', 'acabar'].includes(r.inf));
    for (;;) {
      const cur = tok[j], h = helper(cur); cur.taken = v;
      if (!h.length) break;
      const wish = h.some(r => ['gustar', 'encantar', 'provocar', 'apetecer'].includes(r.inf) && r.tense === 'cond'), thing = !wish && h.some(r => thingVerbs.has(r.inf));
      let k = j + 1, links = [], mids = [], skipped = 0;
      while (k < n && (!boundary(tok[k]) || false)) {
        const x = tok[k];
        if (clitic.has(x.w) && !(third.has(x.w) && !tok[k + 1]?.verbs.some(r => !finite(r)) )) { mids.push(x); k++; continue; }
        if (['a', 'que', 'de', 'en', 'por'].includes(x.w) && !links.length) { links.push(x); k++; continue; }
        if (['gana', 'ganas'].includes(x.w) && !links.length) { links.push(x); if (tok[k + 1]?.w === 'de') { links.push(tok[k + 1]); k++; } k++; continue; }
        if (between.has(x.w) && skipped < 2 && !links.length && tok.slice(k + 1, k + 4).some(y => y.verbs.some(r => !finite(r)))) { skipped++; k++; continue; }
        break;
      }
      const x = k < n && boundary(tok[k]) ? undefined : tok[k], link = links.map(l => l.w).join(' '), hs = new Set(h.map(r => r.inf));
      const nonfinite = x && x.verbs.filter(r => !finite(r) && !(r.tense === 'part' && !hs.has('haber')) && !(r.tense === 'ger' && !['estar', 'seguir', 'andar', 'llevar', 'ir', 'venir'].some(q => hs.has(q))));
      if (thing && !hs.has('querer') || !x) break;
      if (hs.has('tener') && !link && !(x.verbs.some(r => r.tense === 'inf'))) break;
      if (nonfinite.length && !(link === 'que' && !['tener', 'haber'].some(q => hs.has(q))) && !(['en', 'por'].includes(link)) ) {
        if (skipped) for (let q = j + 1; q < k; q++) if (between.has(tok[q].w)) tok[q].inside = v;
        v.chain.push({ tok: cur, inf: wish ? 'querer' : nameHelper(hs, link, x), wish, link, links, readings: h }); v.mid.push(...mids); links.forEach(l => { l.taken = v; }); j = k; x.verbs = nonfinite; continue;
      }
      // voy a guardo, voy a guardé: a helper then a wrong form.
      if (link === 'a' && hs.has('ir') && x.verbs.some(finite) && !x.nouns.length && !x.adjs.length) { v.chain.push({ tok: cur, inf: 'ir', link, links, readings: h }); v.mid.push(...mids); links.forEach(l => { l.taken = v; }); v.wrongInf = x; j = k; continue; }
      // puedes dejas, quiero compro: a helper then a conjugated verb.
      if ((!link && ['poder', 'querer', 'deber', 'necesitar', 'preferir'].some(q => hs.has(q)) || link === 'que' && hs.has('tener')) && x.verbs.some(finite) && !x.verbs.some(r => !finite(r)) && (!x.nouns.length || x.verbs.some(r => core.has(r.inf) && r.person === 0 && r.tense === 'pres')) && !x.adjs.length && !['como', 'para', 'sobre', 'entre'].includes(x.w) && open(x)) { v.chain.push({ tok: cur, inf: nameHelper(hs, link, { verbs: [{ tense: 'inf' }] }), link, links, readings: h }); v.mid.push(...mids); links.forEach(l => { l.taken = v; }); v.wrongInf = x; j = k; continue; }
      // voy a + a word nobody knows: probably its infinitive, misspelt.
      if ((link === 'a' && hs.has('ir') || link === 'que' && hs.has('tener') || !link && ['querer', 'poder', 'preferir', 'deber', 'necesitar'].some(q => hs.has(q)) || mids.length) && open(x) && !x.verbs.length && !x.nouns.length && !x.adjs.length && !x.advs.length && /r|(?:lo|la|los|las|me|te|se)$/.test(x.w.slice(-4))) { v.chain.push({ tok: cur, inf: nameHelper(hs, link, x), link, links, readings: h }); v.mid.push(...mids); links.forEach(l => { l.taken = v; }); v.unknown = x; x.taken = v; j = k; }
      break;
    }
    const main = tok[j]; v.tok = main; v.to = j; main.taken = v;
    v.read = v.unknown ? [] : main.verbs;
    v.head = v.chain[0]?.tok ?? main; v.finite = v.chain.length ? v.chain[0].readings.filter(finite) : v.read.filter(finite);
    [...v.pre, ...v.mid].forEach(c => { c.taken = v; });
    // compro lo, guardar lo: a pronoun left on its own after the verb.
    for (let k = j + 1; k < n && clitic.has(tok[k].w) && !boundary(tok[k]); k++) {
      const x = tok[k], after = tok[k + 1];
      if (third.has(x.w) && after && !boundary(after) && !whens.includes(after.w) && (after.nouns.length && !verbal(after) || after.adjs.length || after.num !== undefined || x.w === 'lo' && degreeWords.has(after.w) || ['de', 'que', 'mas', 'mejor', 'mismo', 'otro', 'otra', 'otros', 'otras', 'del'].includes(after.w) || !after.verbs.length && open(after) && !after.advs.length)) break;
      if (after && !boundary(after) && after.verbs.some(finite) && verbal(after)) break;
      if (after && !boundary(after) && after.verbs.some(r => r.tense === 'inf' && !r.stuck.length) && !after.nouns.length) break;
      v.loose.push(x); x.taken = v; v.to = k;
    }
    // Pronouns glued to the end.
    const stuck = main.verbs.find(r => r.stuck.length && (!main.verbs.some(q => !q.stuck.length) || wants('verb', r.inf)));
    if (stuck) { let at = main.end; v.enc = [...stuck.stuck].reverse().map(c => { const e = { w: c, lc: c, start: at - c.length, end: at, raw: main.raw.slice(main.raw.length - (main.end - at) - c.length, main.raw.length - (main.end - at)) }; at -= c.length; return e; }).reverse(); v.read = main.verbs.filter(r => r.stuck.length); }
    if (v.unknown) { const m = /^(.+r)((?:me|te|se|nos)?)(lo|la|los|las|le|les|me|te|se|nos)$/.exec(main.w); if (m) { let at = main.end; for (const c of [m[3], m[2]]) if (c) { v.enc.unshift({ w: c, lc: c, start: at - c.length, end: at }); at -= c.length; } } }
    // Negation and spoken subject, up to the start of the clause.
    for (let k = v.from - 1, room = 5; k >= 0 && room--; k--) {
      const x = tok[k], y = tok[k + 1];
      if (x.taken || boundary(y) || joins.has(x.w) && x.w !== 'que') break;
      if (negs.has(x.w)) { v.neg = v.neg ? [x, ...v.neg] : [x]; continue; }
      if (x.w in persons && !(x.w === 'tu' && isDet(x) && y.nouns.length && !y.taken) && !(x.w === 'el' && x.lc !== 'él' && !clitic.has(y.w) && !y.taken && !negs.has(y.w)) && v.subject === undefined && !preps.has(tok[k - 1]?.w)) { v.subject = x; x.role = 'subject'; }
    }
    if (v.subject === undefined && tok[v.to + 1]?.w in persons && !boundary(tok[v.to + 1]) && !(tok[v.to + 1].w === 'el' && tok[v.to + 1].lc !== 'él' && tok[v.to + 2]) && !(tok[v.to + 1].w === 'tu' && isDet(tok[v.to + 1]) && tok[v.to + 2]?.nouns.length)) { const x = tok[v.to + 1]; v.subject = x; x.role = 'subject'; }
    if (v.subject && ['y', 'e', 'o', 'ni'].includes(tok[v.subject.i - 1]?.w) && !boundary(v.subject) || v.subject && ['y', 'e', 'o'].includes(tok[v.subject.i + 1]?.w)) { v.subject = undefined; v.joint = true; }
    v.person = v.subject && persons[v.subject.w];
    for (let k = v.to + 1; k < n && k < v.to + 4 && !boundary(tok[k]); k++) if (['nunca', 'jamas', 'tampoco', 'nada', 'nadie'].includes(tok[k].w)) { v.negAfter = tok[k]; break; }
    verbs.push(v); i = v.to;
  }
  verbs.forEach((v, i) => { v.i = i; });

  // ---- the other words
  const words = [];
  const add = (t, kind, x) => { const o = { tok: t, kind, start: t.start, end: t.end, ...x }; words.push(o); t.word = o; return o; };
  for (let i = 0; i < n; i++) {
    const t = tok[i], prev = tok[i - 1], next = tok[i + 1]; if (t.taken || t.word || t.role) continue;
    // Clock time: a las cuatro y media, un cuarto para las cinco, 4:45.
    const c = clock(i); if (c) { const [min, to, first] = c; for (let k = first; k <= to; k++) if (!tok[k].taken) tok[k].inTime = true; add(t, 'time', { value: min, end: tok[to].end, bare: prev?.w === 'a' && t.num !== undefined }); i = to; continue; }
    if (t.whish) { add(t, 'wh', { next: next && !boundary(next) ? next.w : undefined, lemma: t.w.replace(/es$/, '').replace(/^cuant.*/, 'cuanto') }); if (t.w in quantity) t.word.form = quantity[t.w]; continue; }
    if (t.num !== undefined && !(t.w in articles && !['tenis'].includes(t.w) && !(t.w === 'uno'))) {
      let k = i, sum = 0, cur = 0; for (; k < n && (tok[k].num !== undefined || tok[k].w === 'y' && tok[k + 1]?.num !== undefined && tok[k + 1].num < 10 && cur % 10 === 0 && cur % 100 > 20) && !(k > i && boundary(tok[k])); k++) { if (tok[k].w === 'y') continue; const u = tok[k].num; if (u >= 1000 && u % 1000 === 0 && /[a-z]/.test(tok[k].w)) { sum = (sum + (cur || 1)) * u; cur = 0; } else cur += u; }
      add(t, 'num', { value: sum + cur, end: tok[k - 1].end }); for (let q = i + 1; q < k; q++) tok[q].word = t.word; i = k - 1; continue;
    }
    if (t.w === 'medio' || t.w === 'media') { if (next?.nouns.length || t.w === 'medio') { add(t, 'num', { value: .5, form: t.w === 'medio' ? 'm0' : 'f0' }); continue; } }
    const degree = /^(?:demasiad|much|poc|tant)[oa]s?$/.test(t.w) && next && !next.taken && next.adjs.length && !next.word && (!next.nouns.length || prev?.verbs.some(r => ['ser', 'estar', 'parecer'].includes(r.inf)) || hint.word?.has(fold(next.adjs[0].lemma)) && !(tok[i + 2]?.nouns.length)) && !(tok[i + 2]?.nouns.length && !boundary(tok[i + 2]));
    if (degree) { add(t, 'adv', { lemma: t.w.replace(/[oa]s?$/, 'o'), light: true, degree: true }); continue; }
    if (t.w in quantity && !t.joined) { if (next && ((nounish(next) || open(next) && !boundary(next) && !next.verbs.length && !next.advs.length) && !preps.has(next.w) && !next.taken || ['uno'].includes(next.w))) add(t, 'adj', { lemma: t.w.replace(/as?$/, 'o').replace(/os$/, 'o'), adjs: [{ lemma: t.w, g: quantity[t.w][0], plural: quantity[t.w][1] === '1' }], quant: true, light: !['otro', 'otra', 'otros', 'otras'].includes(t.w) }); else add(t, 'adv', { lemma: t.w, light: light.has(t.w) }); continue; }
    if (t.w in determiners || preps.has(t.w) || joins.has(t.w) || clitic.has(t.w)) continue;
    if (negs.has(t.w)) { if (['nunca', 'jamas', 'tampoco', 'nadie'].includes(t.w)) add(t, 'adv', { lemma: t.w }); continue; }
    if (pronouns.has(t.w)) { add(t, 'pron', { lemma: t.w, light: ['mi', 'ti'].includes(t.w) }); continue; }
    if (t.w in persons) { add(t, 'subj', { lemma: t.w, light: true }); continue; }
    if (whens.includes(t.w) && !(t.w === 'manana' && isDet(prev))) { add(t, 'when', { lemma: t.w }); continue; }
    if (days.includes(t.w.replace(/(sabado|domingo)s$/, '$1'))) { add(t, 'when', { lemma: t.w.replace(/(sabado|domingo)s$/, '$1') }); continue; }
    if (months.includes(t.w)) { add(t, 'when', { lemma: t.w }); continue; }
    if (t.w === 'mismo' && ['aqui', 'aca', 'ahora', 'hoy', 'alla', 'ahi', 'asi'].includes(prev?.w)) { add(t, 'adv', { lemma: 'mismo', light: true }); continue; }
    if (['mas', 'menos', 'bien', 'mal', 'mejor', 'peor'].includes(t.w)) { add(t, 'adv', { lemma: t.w, adjs: t.adjs }); continue; }
    if (t.joined || light.has(t.w) && !(t.adjs.length && prev && !boundary(t) && ['muy', 'mas', 'tan', 'son', 'estan', 'es', 'esta', 'super'].includes(prev.w)) && !(t.w === 'bueno' && i > 0 && next?.nouns.length && !next.verbs.length && !boundary(next))) { add(t, 'adv', { lemma: t.w, light: light.has(t.w) || t.w === 'por_favor' || t.w === 'es_que' || t.w === 'por_supuesto' || t.w === 'desde_luego' || t.w === 'de_acuerdo' }); continue; }
    const lonely = !(t.adjs.length && prev?.taken && verbs.some(v => v.to === i - 1 && v.read.some(r => states.has(r.inf)))) && !(prev?.nouns.length && !boundary(t)) && !(next?.nouns.length && !boundary(next)) && !words.some(o => o.kind === 'noun') && !verbs.some(v => v.read.some(r => ['ser', 'estar', 'quedar', 'parecer', 'querer'].includes(r.inf))) && verbs.length;
    const kind = t.nouns.length && (!t.adjs.length || lonely && !wants('word', t.adjs[0].lemma) || isDet(prev) && !(next?.nouns.length && !next.verbs.length) || preps.has(prev?.w) || prev?.word?.kind === 'num' && !boundary(t) && !(next?.nouns.length && !boundary(next)) || wants('word', t.nouns[0].lemma) && !t.adjs.some(a => wants('word', a.lemma))) ? 'noun' : t.adjs.length ? 'adj' : t.advs.length ? 'adv' : t.verbs.length ? 'other' : 'unknown';
    add(t, kind, { lemma: (kind === 'noun' ? t.nouns[0] : kind === 'adj' ? t.adjs[0] : t.advs[0] ?? {}).lemma ?? t.lc, nouns: t.nouns, adjs: t.adjs, advs: t.advs, verbs: t.verbs, name: t.big && i > 0 && !boundary(t) });
  }

  // ---- article, preposition and quantity in front; adjectives around
  for (const o of words) if (['noun', 'unknown', 'adj', 'when', 'other', 'name'].includes(o.kind)) {
    let k = o.tok.i - 1; if (o.quant) continue;
    while (k >= 0 && !boundary(tok[k + 1]) && !tok[k].taken && (tok[k].word && (['adj', 'num'].includes(tok[k].word.kind) || tok[k].word.kind === 'unknown' && k === o.tok.i - 1 && o.kind === 'noun' && tok[k - 1]?.w in determiners) && !(tok[k].word.kind === 'adj' && !tok[k].word.quant && !(tok[k - 1]?.w in determiners) && !/^(?:buen|gran|mal|primer|nuev|bonit|lind|pequen|ultim|proxim|mism|mejor|peor|verd|viej)/.test(tok[k].w)) || ['mas', 'muy'].includes(tok[k].w))) k--;
    const d = tok[k];
    if (d && !boundary(tok[k + 1]) && d.w in determiners && !d.taken && !(d.w === 'el' && d.lc === 'él') && !(d.w === 'tu' && d.lc === 'tú')) { o.det = d; if (d.w === 'al' || d.w === 'del') o.prep = d; k--; if (tok[k] && ['un', 'una'].includes(tok[k].w) && !tok[k].taken) o.twoDets = tok[k]; }
    else if (tok[o.tok.i - 1]?.word?.quant && tok[o.tok.i - 1].w in quantity) o.quantity = tok[o.tok.i - 1];
    if (o.det && /^tod[oa]s?$/.test(tok[k]?.w) && tok[k].i === o.det.i - 1 && !boundary(tok[k + 1])) k--;
    if (!o.prep && tok[k] && !boundary(tok[k + 1]) && preps.has(tok[k].w) && !(tok[k].taken && tok[k].taken !== true && tok[k].w === 'que')) o.prep = tok[k];
  }
  words.forEach((o, x) => {
    if (o.kind !== 'adj') return;
    const near = d => { for (let k = x + d; words[k] && ['adj', 'adv', 'noun', 'unknown', 'num'].includes(words[k].kind) && Math.abs(words[k].tok.i - words[k - d].tok.i) < 3; k += d) { const between = tok.slice(Math.min(words[k].tok.i, words[k - d].tok.i) + 1, Math.max(words[k].tok.i, words[k - d].tok.i)); if (between.some(b => b.taken || preps.has(b.w) || b.w in determiners || ['pero', 'que', 'no', 'como', 'cual'].includes(b.w) || boundary(b)) || boundary(tok[Math.max(words[k].tok.i, words[k - d].tok.i)]) ) return; if (words[k].kind === 'noun' || words[k].kind === 'unknown') return words[k]; } };
    const ahead = o.quant && /^tod[oa]s?$/.test(o.tok.w) && tok[o.tok.i + 1]?.w in determiners ? words.find(q => q.tok.i > o.tok.i + 1 && ['noun', 'unknown', 'when'].includes(q.kind) && q.det === tok[o.tok.i + 1]) : undefined;
    o.of = ahead ?? (o.quant && /^tod[oa]s?$/.test(o.tok.w) && tok[o.tok.i + 1]?.w in determiners) ? ahead : o.quant ? near(1) : near(-1) ?? near(1);
  });
  const question = /[?¿]/.test(text) || words.some(o => o.kind === 'wh');
  // A first « No, » or « Sí, » answers the question. It does not negate.
  const first = tok[0];
  const opening = first && (first.w === 'si' || first.w === 'no') ? { w: first.w, tok: first, sure: n === 1 || boundary(tok[1]) } : null;
  if (opening?.w === 'no' && opening.sure) verbs.forEach(v => { if (v.neg?.includes(first)) { v.neg = v.neg.filter(x => x !== first); if (!v.neg.length) v.neg = undefined; } });
  return { text, tok, verbs, words, question, opening, joins: tok.filter(t => joins.has(t.w) && !t.taken) };

  function clock(i) {
    const at = (k, w) => tok[k]?.w === w, val = k => tok[k]?.num;
    const digits = /^(\d{1,2})[:h](\d{2})?$/.exec(tok[i].w); if (digits) return [+digits[1] % 12 * 60 + +(digits[2] ?? 0), i, i];
    if ((at(i, 'un') || at(i, 'faltan')) || at(i, 'cuarto') || val(i) !== undefined) {
      let k = i; if (at(k, 'un') || at(k, 'faltan')) k++; const m = at(k, 'cuarto') ? 15 : val(k);
      if (m && at(k + 1, 'para') && (at(k + 2, 'las') || at(k + 2, 'la')) && val(k + 3)) return [(val(k + 3) % 12 * 60 - m + 720) % 720, k + 3, i];
    }
    const bare = tok[i - 1]?.w === 'a' && at(i + 1, 'y') && (at(i + 2, 'media') || at(i + 2, 'cuarto'));
    if (val(i) === undefined || !(bare || tok[i - 1]?.w === 'las' || tok[i - 1]?.w === 'la' && val(i) === 1) || val(i) > 24 || tok[i + 1]?.nouns.some(x => x.plural) && !['de', 'en', 'y'].includes(tok[i + 1].w)) return;
    let min = val(i) % 12 * 60, k = i;
    if (at(k + 1, 'y') && (at(k + 2, 'media') || at(k + 2, 'cuarto') || val(k + 2) !== undefined)) { let m = at(k + 2, 'media') ? 30 : at(k + 2, 'cuarto') ? 15 : val(k + 2); k += 2; if (m >= 20 && m % 10 === 0 && at(k + 1, 'y') && val(k + 2) < 10) { m += val(k + 2); k += 2; } min += m; }
    else if (at(k + 1, 'menos') && (at(k + 2, 'cuarto') || val(k + 2) !== undefined)) { let m = at(k + 2, 'cuarto') ? 15 : val(k + 2); k += 2; if (m >= 20 && at(k + 1, 'y') && val(k + 2) < 10) { m += val(k + 2); k += 2; } min = (min - m + 720) % 720; }
    else if (val(k + 1) !== undefined && val(k + 1) < 60 && !tok[k + 2]?.nouns.length) { min += val(k + 1); k++; }
    let half; if ((at(k + 1, 'de') || at(k + 1, 'en') || at(k + 1, 'por')) && at(k + 2, 'la') && ['manana', 'tarde', 'noche'].includes(tok[k + 3]?.w)) { half = tok[k + 3].w; k += 3; }
    return [min + (half ? half === 'manana' ? .25 : half === 'tarde' ? .5 : .75 : 0), k, i];
  }
}
function nameHelper(hs, link, next) {
  const inf = next.verbs.some(r => r.tense === 'inf') || !next.verbs.length;
  if (hs.has('haber')) return next.verbs.some(r => r.tense === 'part') && !link ? 'perf' : 'haber';
  if (hs.has('estar') || hs.has('seguir') || hs.has('andar') || hs.has('llevar')) return 'prog';
  if (hs.has('tener') && link.startsWith('gan')) return 'querer';
  if (hs.has('ir')) return inf ? 'ir' : 'prog';
  return [...hs].find(h => h in modes) ?? [...hs][0];
}
