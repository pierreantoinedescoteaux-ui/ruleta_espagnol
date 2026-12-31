// Matches a free reply to the expected sentence, both ways.
//  1. Each word the learner wrote: same verb, same meaning, a misspelling or a
//     French word? Then it belongs to that expected part.
//  2. Each expected part still empty: which leftover word sits there? If none,
//     that part is missing.
// The form is judged only after a word has found its place.
import { fold, readings, known, forms, verb, meaning, short, near } from './words.js';
import { synonymGroups, groupOf, kindIn, frenchFor } from './meanings.js';
import { conjugate } from '../js/conjugate.js';
import { split } from './reader.js';

const set = s => new Set(s.split(' '));
const clitic = set('me te se nos lo la los las le les');
const closed = set('y e o si que porque por pues ya muy mas menos mucho mucha muchos muchas muchisimo tan super re bastante bien tambien entonces cuando de en para con el la los las lo un una unos unas mi mis tu tus su sus este esta estos estas ese esa esos esas al del a ay ah oh claro obvio bueno mira yo ellas ellos ella todo todos asi aqui alla ahi como pero gracias camila andres medellin mejor perfecto perfecta perfectas perfectos genial mal casi solo dos puestas puestos nuevas nuevos nueva nuevo favor');
const auxiliary = set('ir haber querer pensar deber poder estar tener ser gustar preferir encantar acabar empezar poder');
const carrier = set('ser estar saber creer decir venir ir tener haber parecer ver hacer');
const determiner = set('el la los las un una unos unas mi mis tu tus su sus este esta estos estas ese esa esos esas');
const agree = { las: set('las mis unas estas esas tus sus'), los: set('los mis unos estos esos tus sus'), la: set('la mi una esta esa tu su'), el: set('el mi un este ese tu su') };
const stem = w => w.length > 3 ? w.replace(/(?:as|os|es|a|o|s)$/, '') : w;
const tokens = s => s.toLowerCase().normalize('NFC').match(/[\p{L}]+/gu) ?? [];

// Same sound in Latin America: votas/botas, boy/voy, e/he, conosco/conozco.
const sound = w => fold(w).replace(/h/g, '').replace(/v/g, 'b').replace(/ll/g, 'y').replace(/z|c(?=[ei])/g, 's').replace(/qu(?=[ei])|k/g, 'c').replace(/n(?=[pb])/g, 'm').replace(/y$/, 'i');

// ---- the expected sentence, read from its boxes
const cache = new Map();
function slots(turn) {
  if (cache.has(turn.boxes)) return cache.get(turn.boxes);
  const out = [], bits = split(turn);
  bits.forEach((b, i) => {
    if (typeof b === 'string') {
      for (const t of tokens(b)) { const w = fold(t); if (!closed.has(w) || /^(?:muy|bien|mas|mucho)$/.test(w)) out.push({ type: closed.has(w) ? 'filler' : 'word', w, right: t, fixed: true }); }
      return;
    }
    const last = tokens(b.answer).at(-1), w = fold(last), right = b.answer[0].toLowerCase() + b.answer.slice(1);
    if (clitic.has(w)) return out.push({ type: typeof bits[i + 1] === 'string' && !/^ *$/.test(bits[i + 1]) || bits[i + 2]?.skill === 'color' ? 'article' : 'pronoun', w, right, fr: b.fr });
    const r = closed.has(w) ? undefined : readings(last).find(x => groupOf(x.inf)) ?? (/^(?:j[e’]|tu|ils?|elles?|on|nous|vous)/.test(b.fr) || !known(last) ? readings(last).find(x => x.person === 0) ?? readings(last)[0] : undefined);
    if (r) return out.push({ type: 'verb', skill: b.skill, w, right, fr: b.fr, inf: r.inf, group: groupOf(r.inf) ?? r.inf, tense: r.tense, person: r.person, me: /^me /i.test(b.answer) });
    out.push({ type: 'word', skill: b.skill, w, right, fr: b.fr, box: true });
  });
  out.forEach((s, i) => { s.i = i; });
  cache.set(turn.boxes, out);
  return out;
}

// A fact the cue gives, swapped for one that contradicts it.
const swapped = { mas: ['menos'], bien: ['mal'], muy: ['poco'], mucho: ['poco', 'menos'], ayer: ['anteayer', 'antier', 'hoy'], manana: ['hoy'] };
const swapFr = { menos: 'moins', mal: 'pas bien', poco: 'peu', anteayer: 'avant-hier', antier: 'avant-hier', hoy: 'aujourd’hui' };

const plain = t => t === 'sé' ? t : fold(t);         // sé is a verb, se a pronoun

// ---- the learner's words, with verbs kept together: "me voy a poner"
function phrases(typed, list) {
  // boy a poner, e comprado: read the helper by its sound, keep what was typed.
  const raw = typed.map((t, i) => t === 'boy' ? 'voy' : (t === 'e' || t === 'a' && !/^voy|vas|va|vamos|van$/.test(typed[i - 1] ?? '')) && /(?:ado|ido)$/.test(typed[i + 1] ?? '') ? t === 'e' ? 'he' : 'ha' : t);
  const w = raw.map(plain), expected = new Set(list.filter(s => s.type === 'word').map(s => stem(s.w)));
  const read = raw.map((t, i) => closed.has(w[i]) || clitic.has(w[i]) && w[i] !== 'nos' || expected.has(stem(w[i])) ? [] : readings(t));
  // Real nouns and adjectives win over rare verbs: "mango" is not mangar.
  read.forEach((r, i) => { if (r.length && known(raw[i]) && !r.some(x => list.some(s => s.inf === x.inf) || groupOf(x.inf) || auxiliary.has(x.inf) || carrier.has(x.inf)) && !(i && clitic.has(w[i - 1]) && !determiner.has(w[i - 1]))) { const k = known(raw[i]); if (k[1] === 'n' || k[1] === 'a') read[i] = []; } });
  const what = i => closed.has(w[i]) || clitic.has(w[i]) ? 'small' : expected.has(stem(w[i])) ? 'expected' : read[i].length ? 'verb' : known(raw[i]) ? 'word' : 'unknown';
  const out = [], used = new Set();
  for (let i = 0; i < w.length; i++) {
    if (used.has(i)) continue;
    let j = i, clitics = [], aux = [], hasA = false, inner = false;
    while (clitic.has(w[j])) clitics.push(w[j++]);
    const start = j;
    for (;;) {
      const r = read[j] ?? [];
      const helper = r.find(x => auxiliary.has(x.inf));
      let k = j + 1; while (['a', 'que', 'de', 'en'].includes(w[k])) k++;
      const between = w.slice(j + 1, k); let c = k; while (clitic.has(w[c])) c++;
      const next = read[c] ?? [], verbal = next.some(x => ['inf', 'part', 'ger'].includes(x.tense)), lost = next.length || ['unknown', 'word'].includes(w[c] === undefined ? '' : what(c));
      const goes = helper && (helper.inf === 'ir' || helper.inf === 'haber') && helper.tense !== 'inf' || helper?.inf === 'ir';
      if (helper && w[c] !== undefined && (verbal && !between.includes('de') || goes && lost && (c === k || between.length) && !(determiner.has(w[c - 1]) && what(c) !== 'verb'))) {
        aux.push(helper); hasA = between.includes('a'); if (c > k) { clitics.push(...w.slice(k, c)); inner = true; } j = c; continue;
      }
      break;
    }
    const kind = w[j] === undefined ? '' : what(j);
    if (kind === 'verb' || (kind === 'unknown') || (kind === 'word' && (aux.length || clitics.some(c => !determiner.has(c))) )) {
      let end = j; if (kind === 'verb' && read[j].some(x => x.inf === 'ir') && w[j + 1] === 'a' && !aux.length) end = j + 1;
      const from = clitics.length && !aux.length && kind !== 'verb' && determiner.has(w[i]) && start - i === 1 ? start : i;
      out.push({ kind, at: from, end, said: typed.slice(from, end + 1).join(' '), slip: typed.slice(from, end + 1).some((t, k) => t !== raw[from + k]), w: w[j], raw: raw[j], read: read[j], then: read[end + 1]?.some(x => x.tense === 'inf'), clitics: from === i ? clitics : [], aux, hasA, inner });
      for (let k = from; k <= end; k++) used.add(k);
      i = end;
    } else if (kind === 'word' && j === i) { out.push({ kind, at: i, end: i, said: raw[i], w: w[i], raw: raw[i], read: [], clitics: [], aux: [] }); used.add(i); }
    else if (clitics.some(c => c === 'me') && kind !== 'verb') { out.push({ kind: 'me', at: i, end: i, said: 'me', w: 'me', raw: 'me', read: [], clitics: ['me'], aux: [] }); used.add(i); }
  }
  return { w, phrases: out };
}

// ---- 1. does this word belong to that verb?
const french = (p, slot) => p.kind !== 'verb' && [...frenchFor(slot.group).map(fold), ...(slot.fr ? [fold(tokens(slot.fr).at(-1))] : [])].some(f => f.length > 4 && p.w.slice(0, 5) === f.slice(0, 5));
function fits(p, slot) {
  let best;
  const take = (score, r) => { if (!best || score > best.score) best = { score, r }; };
  for (const r of p.read) if (kindIn(slot.group, r.inf) || r.inf === slot.inf) {
    if (r.inf === 'ir' && (p.end > p.at + 1 || !p.clitics.includes('me'))) continue;
    // Of two possible forms, keep the one that fits best.
    take((r.inf === slot.inf ? 10 : 8) - (slot.me !== (kindIn(slot.group, r.inf) !== 'me' && slot.group in synonymGroups) ? 1.5 : 0) + (r.tense === slot.tense && r.person === slot.person ? .5 : 0), r);
  }
  if (!best && p.kind !== 'verb' && p.kind !== 'me') {
    if (french(p, slot)) take(7, null);
    for (const inf of Object.values(synonymGroups[slot.group] ?? { only: [slot.inf] }).flat()) if (inf !== 'ir')
      for (const [form, tense, person] of forms(inf)) if (near(p.w, fold(form)) || sound(p.w) === sound(form)) take((inf === slot.inf ? 7.5 : 7) + (tense === slot.tense && person === slot.person ? .2 : 0), { inf, tense, person, stuck: [], typo: true });
  }
  return best;
}

// ---- is the form right for this place?
function judge(slot, p, r, many) {
  const kind = kindIn(slot.group, r.inf) ?? 'me', v = verb(r.inf), aux = p.aux, wish = ['gustar', 'encantar'].includes(aux[0]?.inf),
    me = [...(wish ? [] : p.clitics), ...(r.stuck ?? [])].filter(c => c === 'me').length;
  const wrongPerson = [...p.clitics, ...(r.stuck ?? [])].some(c => ['te', 'nos'].includes(c) || c === 'se' && r.inf !== 'antojar' || ['le', 'les'].includes(c));
  const same = r.inf === slot.inf || r.inf === 'encantar' ? 'ok' : 'other';
  let good, right;
  if (kind === 'thing') {
    const who = many === undefined ? slot.person : many ? 4 : 2;
    const pron = slot.me ? (r.inf === 'antojar' ? 'se me ' : 'me ') : '';
    right = pron + conjugate(v, 'pres')[who];
    const going = aux.length === 1 && aux[0].inf === 'ir' && aux[0].person === who && p.hasA && r.tense === 'inf';
    good = !wrongPerson && (slot.me ? me === 1 : true) && (going || !aux.length && r.person === who && ['pres', ...(slot.me ? ['pret', 'impf'] : [])].includes(r.tense));
    return { value: good ? (who === slot.person ? same : 'other') : 'miss', right };
  }
  if (kind === 'me') {
    right = conjugate(v, slot.tense)[0];
    if (aux.length && (aux[0].tense === 'impf' && r.tense === 'part' || aux[0].tense === 'pret' && r.tense === 'inf')) return { value: 'check', right };
    good = !aux.length && !wrongPerson && r.person === 0 && r.tense === slot.tense;
    return { value: good ? same : 'miss', right };
  }
  // Something put on: me voy a poner, me pondré, quiero llevar.
  const needs = kind === 'self' ? me === 1 : me <= 1,  first = aux[0];
  right = `${kind === 'plain' ? '' : 'me '}voy a ${r.inf}`;
  if (wrongPerson || !needs || p.inner) good = false;
  else if (!first) good = r.tense === 'inf' ? r.stuck?.includes('me') && !p.yo : r.person === 0 && ['pres', 'fut', 'cond'].includes(r.tense);
  else if (first.inf === 'ir') good = first.person === 0 && first.tense === 'pres' && p.hasA && r.tense === 'inf';
  else if (first.inf === 'haber') good = false;
  else good = r.tense === 'inf' && (first.person === 0 || ['gustar', 'ser', 'encantar'].includes(first.inf));
  return { value: good ? (r.inf === slot.inf && !(first && first.inf !== 'ir') ? 'ok' : 'other') : 'miss', right };
}

const gloss = p => p.kind === 'verb' ? [p.read[0].inf, meaning(p.read[0].inf)] : [p.raw, known(p.raw) && short(known(p.raw)[0])];
const explain = p => { const [es, fr] = gloss(p); return fr ? `${es} = ${fr}` : 'Mot inconnu.'; };

export function match(turn, text) {
  let raw = tokens(text);
  if (!turn.whole) {                              // "más que las negras" repeats the question
    const q = raw.findIndex((t, i) => i && ['que', 'a'].includes(t) && /^negr/.test(fold(raw[i + 2] ?? raw[i + 1] ?? '')) && raw.length - i <= 3);
    if (q > 0) raw = raw.slice(0, q);
  }
  raw = raw.join(' ').replace(/^no sé /, '').split(' ');
  const list = slots(turn), all = fold(raw.join(' '));
  if (/\bvoy con\b/.test(all)) return null;
  if (/\b(no|nunca|tampoco|sin)\b/.test(all)) return null;
  if (/\b(?:ella|camila|andres|tu|usted|(?:mi|tu) (?:mama|amiga|amigo|hermana|hermano)) (?:se|va|le|lo|la|las|tiene|quiere)\b/.test(all)) return null;
  const { w, phrases: said } = phrases(raw, list);
  const got = new Map(), free = new Set(said), errors = [], checks = [], skills = {}, fixes = {};
  const yo = w.includes('yo'); for (const p of said) p.yo = yo;

  // 1. from the learner's words to the expected parts
  const pairs = [];
  for (const slot of list) if (slot.type === 'verb') for (const p of said) { const f = fits(p, slot); if (f) pairs.push({ slot, p, ...f, score: f.score - 4 * Math.abs(p.at / w.length - slot.i / list.length) }); }
  pairs.sort((a, b) => b.score - a.score || Math.abs(a.p.at / w.length - a.slot.i / list.length) - Math.abs(b.p.at / w.length - b.slot.i / list.length));
  for (const x of pairs) if (!got.has(x.slot) && free.has(x.p)) { got.set(x.slot, x); free.delete(x.p); }
  const blacksLess = /\bnegr\w+(?: \w+){0,3} menos\b|\bmenos las (?:botas )?negr/.test(all);   // true: the red ones please more
  w.forEach((t, i) => {
    const slot = list.filter(s => swapped[s.w]?.includes(t) && !w.includes(s.w) && !got.has(s)).sort((a, b) => Math.abs(i / w.length - a.i / list.length) - Math.abs(i / w.length - b.i / list.length))[0];
    if (!slot || t === 'menos' && blacksLess) return;
    const p = [...free].find(p => p.at === i && p.end === i); if (p) free.delete(p);
    got.set(slot, { at: i, w: t, swap: raw[i] });
  });
  for (const slot of list) if (!got.has(slot) && (slot.type === 'word' || slot.type === 'filler')) {
    let i = w.indexOf(slot.w); const heard = i < 0 && slot.type === 'word' ? w.findIndex(t => t !== slot.w && sound(t) === sound(slot.w)) : -1;
    if (heard >= 0) { const p = [...free].find(p => p.at === heard && p.end === heard); if (p) { got.set(slot, { at: heard, w: w[heard], p, slip: true }); free.delete(p); continue; } }
    if (i < 0) i = w.findIndex(t => slot.type === 'word' && stem(t) === stem(slot.w));
    if (i >= 0) { got.set(slot, { at: i, w: w[i] }); continue; }
    const p = slot.type === 'word' && [...free].find(p => p.kind !== 'verb' && !p.aux.length && (near(p.w, slot.w) && p.kind === 'unknown' || slot.fr && p.w.slice(0, 5) === fold(slot.fr).slice(0, 5) && p.w.length > 4));
    if (p) { got.set(slot, { at: p.at, w: p.w, p, slip: true }); free.delete(p); }
  }
  const head = list.find(s => s.type === 'word' && s.fixed && known(s.right)?.[1] === 'n' && s.w !== 'ayer' && s.w !== 'manana');
  const place = slot => { for (let k = slot.i - 1; k >= 0; k--) { const g = got.get(list[k]); if (g) return (g.p?.end ?? g.at) + .5; } return -1; };

  // Which clauses did the learner attempt at all?
  const skipped = new Set(), missing = [];
  const marker = { cond: /\b(?:cuando|lluvia)\b/, rel: /\bayer\b/, why: /\b(?:porque|pues|ya que|por que|es que|mas)\b/, and: /\b(?:bien|perfect\w*)\b/ };
  const inside = { cond: s => ['rain', 'weather'].includes(s.group), rel: s => s.skill === 'pasado', why: s => s.skill === 'gustar', and: s => s.skill === 'quedar' };
  for (const [name, right, why] of turn.parts ?? []) {
    const mine = list.filter(inside[name] ?? (() => false));
    if (!mine.length) continue;
    const there = mine.some(s => got.has(s)) || marker[name].test(all) || name === 'cond' && raw.some((t, i) => t === 'si' && (i || raw.length > 6));
    if (!there) missing.push([right, why]);
    if (!there || name === 'cond' && /\b(?:hay|haya) (?:lluvia|frio)\b|\bcuando (?:\w+ )?(?:llueva|haga)\b/.test(all) || name === 'rel' && /\bde ayer\b/.test(all) || name === 'why' && !mine.some(s => got.has(s)) && /\bson\b/.test(all)) mine.forEach(s => skipped.add(s));
  }

  // 2. from the expected parts back to what is left
  const empty = list.filter(s => s.type === 'verb' && !got.has(s) && !skipped.has(s));
  // Another idea altogether: "son más alegres". Guessing here would only confuse.
  if (empty.some(s => s.me) && said.some(p => p.kind === 'verb' && p.read.some(r => carrier.has(r.inf) && !['ir', 'saber', 'creer'].includes(r.inf)))) return null;
  // No verb at all, only the thing: a short answer, not a mistake.
  if (empty.length && empty.every(s => s.me) && !turn.whole && !said.some(p => p.kind !== 'word') && !w.some(t => ['me', 'voy', 'yo'].includes(t)) && list.some(s => s.fixed && got.has(s) && s.type === 'word' && known(s.right)?.[1] === 'n' && s.w !== 'ayer'))
    empty.forEach(s => { skipped.add(s); if (s.skill) skills[s.skill] = 'other'; });
  // The question was only when: "ayer, en el mercado".
  if (empty.length && w.includes('ayer') && !list.some(s => s.fixed && s.type === 'word' && s.w !== 'ayer') && !said.some(p => p.kind === 'verb' || p.kind === 'unknown' || p.kind === 'me') && !w.some((t, i) => t === 'yo' || clitic.has(t) && known(raw[i + 1] ?? '')?.[1] !== 'n'))
    empty.forEach(s => { skipped.add(s); if (s.skill) skills[s.skill] = 'other'; });
  const order = p => (p.at + p.end) / 2;
  for (const slot of list) {
    if (got.has(slot) || skipped.has(slot)) continue;
    if (slot.type === 'verb') {
      const at = place(slot), left = [...free].filter(p => !(p.kind === 'verb' && p.read.some(r => carrier.has(r.inf)) && !p.aux.length && !(slot.group === 'wear' && p.said.includes('voy'))) && (p.kind !== 'word' || p.aux.length || p.clitics.length));
      const p = left.sort((a, b) => Math.abs(order(a) - at) - Math.abs(order(b) - at))[0];
      if (p) { got.set(slot, { p, guess: true, score: 0 }); free.delete(p); }
    } else if (slot.type === 'word') {
      const kind = slot.skill === 'color' || slot.box ? 'a' : known(slot.right)?.[1];
      const p = [...free].find(p => p.kind === 'word' && !p.aux.length && known(p.raw)?.[1] === kind || p.kind === 'word' && /^(?:hoy|anoche|anteayer|antier|lunes|martes|miercoles|jueves|viernes|sabado|domingo|semana|mes)$/.test(p.w) && slot.w === 'ayer');
      if (p) { got.set(slot, { p, w: p.w, guess: true }); free.delete(p); }
    }
  }
  const hits = list.filter(s => got.has(s) && !got.get(s).guess && s.type !== 'article' && s.type !== 'pronoun').length;
  const wanted = list.filter(s => s.type !== 'article' && s.type !== 'pronoun' && !skipped.has(s)).length;
  const sure = list.some(s => s.type === 'verb' && got.get(s) && !got.get(s).guess);
  const strange = [...free].filter(p => p.kind !== 'me' && !(sure && p.kind === 'word' && known(p.raw)?.[1] === 'a') && !(p.kind === 'verb' && p.read.some(r => carrier.has(r.inf)))).length;
  if (w.length < 2 || hits < wanted / 2 - .01 && !(hits && !strange && sure) || strange > hits) return null;

  // 3. judge what stands in each place
  const noun = head && got.get(head), lone = noun && !noun.slip && /s$/.test(head.w) && !/s$/.test(noun.w),
    torn = lone && !noun.guess && determiner.has(w[noun.at - 1]) && /s$/.test(w[noun.at - 1]), singular = lone && !torn;   // los jugo
  const note = (slot, value, saidText, right, why) => {
    if (slot.skill && value) skills[slot.skill] = value;
    if (value === 'miss') { errors.push([saidText, right, why]); if (slot.skill) fixes[slot.skill] = [saidText, right]; }
    if (value === 'check') { checks.push([saidText, right, why]); if (slot.skill) fixes[slot.skill] = [saidText, right]; }
  };
  const wordless = got.size && noun?.guess;
  for (const slot of list) {
    if (skipped.has(slot)) continue;
    const g = got.get(slot);
    if (g?.swap) { errors.push([g.swap, slot.right, `${g.swap} = ${swapFr[g.w]}`]); continue; }
    if (slot.type === 'verb') {
      if (!g) { note(slot, 'miss', '', slot.right, 'Il manque le verbe.'); continue; }
      const { p, r } = g;
      if (g.guess) {
        if (p.kind === 'me' || p.said.split(' ').every(t => clitic.has(fold(t)) || ['voy', 'a'].includes(t))) note(slot, 'miss', p.said, slot.right, 'Il manque le verbe.');
        else note(slot, p.kind === 'unknown' ? 'miss' : 'check', p.said, slot.right, explain(p));
      } else if (!r) note(slot, 'miss', p.said, slot.right, 'Mot français.');
      else {
        const j = judge(slot, p, r, slot.me && (p.then || slot.group === 'please' && singular) ? false : undefined);
        const clean = p.said.split(' ').filter((t, i, a) => !(i < a.length - 1 && ['las', 'los', 'la', 'lo', ...(slot.group === 'buy' ? ['me', 'le', 'les'] : [])].includes(t))).join(' ');
        if ((r.typo || p.slip) && j.value !== 'miss') note(slot, 'miss', clean, j.right, 'Orthographe.');
        else note(slot, j.value, clean, j.right, j.value === 'miss' ? reason(slot, p, r, clean, j.right) : explain(p));
      }
    } else if (slot.type === 'word') {
      if (slot.skill === 'color' && (noun?.guess || blacksLess && /^negr/.test(g?.p?.w ?? ''))) continue;   // it agrees with another thing
      if (!g) { if (slot.skill === 'color' && head && noun) note(slot, 'miss', '', slot.right, slot.fr); continue; }
      if (g.guess) note(slot, 'check', g.p.said, slot.right, explain(g.p));
      else if (g.slip) note(slot, 'miss', g.p.said, slot.right, near(g.p.w, slot.w) || sound(g.p.w) === sound(slot.w) ? 'Orthographe.' : 'Mot français.');
      else if (slot === head && torn) note(slot, 'miss', raw[g.at], slot.right, 'Pluriel.');
      else if (slot.box && g.w !== slot.w) note(slot, 'miss', raw[g.at], slot.right, 'Comme le nom.');
      else if (slot.skill) note(slot, 'ok');
    } else if (slot.type === 'pronoun') {
      const v = got.get(list[slot.i + 1]); if (!v?.p) continue;
      const objects = [...v.p.clitics, ...(v.p.read.flatMap(r => r.stuck ?? [])), w[v.p.at - 1], w[v.p.end + 1]].filter(c => ['las', 'los', 'la', 'lo', 'les', 'le'].includes(c));
      const thing = w.some(t => ['botas', 'chaqueta'].includes(t));
      if (thing || objects.includes(slot.w)) continue;
      note(slot, 'miss', objects[0] ?? '', slot.right, `${slot.fr} = ${slot.w}`);
    }
  }
  // The small word before a noun or a colour used alone.
  for (const slot of list) if (slot.type === 'word' && got.get(slot) && !got.get(slot).guess && !got.get(slot).p) {
    const box = list[slot.i - 1]?.type === 'article' ? list[slot.i - 1] : null, at = got.get(slot).at, before = w[at - 1];
    const plural = /s$/.test(slot.w) ? 's' : '', want = box?.w ?? turn.article;
    if (!want || (slot !== head && !box) || (!singular ? false : true) || plural && !/s$/.test(want)) continue;
    if (determiner.has(before) ? !agree[want]?.has(before) : false) note({}, 'miss', before, want, `${want} ${slot.right}`);
    else if (box && !determiner.has(before) && before !== 'botas' && !wordless && !said.some(p => p.end === at - 1 && p.read.some(r => carrier.has(r.inf)))) note(box, 'miss', '', want, `${want} ${slot.right}`);
  }
  return { status: 'read', skills, fixes, errors: sort(turn, [...errors, ...missing.map(([r, y]) => ['', r, y])]), checks: sort(turn, checks), notes: [] };
}

function sort(turn, rows) {                       // in the order of the sentence
  const model = tokens(turn.model).map(fold), place = r => { const i = model.indexOf(fold(r[1]).split(' ').at(-1)); return i < 0 ? 99 : i; };
  return rows.sort((a, b) => place(a) - place(b));
}
function reason(slot, p, r, said, right) {
  if (r.typo) return `Orthographe et forme. ${reason(slot, p, { ...r, typo: false }, said, right)}`;
  if (['rain', 'weather'].includes(slot.group)) return 'Après si : le présent.';
  if (slot.group === 'wear') return right.startsWith('me') && !/\bme\b|rme$/.test(said) ? 'Sur soi : me.' : 'voy a + infinitif';
  if (slot.tense === 'pret') return `Moi, hier : ${right}.`;
  if (kindIn(slot.group, r.inf) === 'me') return `Moi : ${right}.`;
  if (fold(said).split(' ').at(-1) === fold(right).split(' ').at(-1)) return 'À moi : me.';
  return /n$/.test(right) ? 'Plusieurs choses : -n.' : 'Une seule chose : sans -n.';
}

// One box of the guided sentence. The place is known, so only the form is open.
export const boxSlots = turn => slots(turn).filter(s => !s.fixed);
export function box(slot, value) {
  const raw = tokens(value), said = raw.join(' ');
  if (fold(said) === fold(slot.right)) return { value: 'ok' };
  if (!said) return { value: 'miss', right: slot.right, why: '' };
  if (slot.type !== 'verb') return { value: 'miss', right: slot.right, why: slot.type === 'word' && stem(fold(said)) === stem(slot.w) ? 'Comme le nom.' : '' };
  const p = phrases(raw, []).phrases.find(p => p.kind !== 'word') ?? { at: 0, end: 0, said, w: fold(raw.at(-1)), raw: raw.at(-1), kind: 'unknown', read: [], clitics: [], aux: [] };
  const f = fits(p, slot);
  if (!f) return { value: 'miss', right: slot.right, why: french(p, slot) ? 'Mot français.' : p.kind === 'me' ? 'Il manque le verbe.' : explain(p) };
  if (!f.r) return { value: 'miss', right: slot.right, why: 'Mot français.' };
  const j = judge(slot, p, f.r);
  return f.r.typo && j.value !== 'miss' ? { value: 'miss', right: j.right, why: 'Orthographe.' } : { ...j, why: j.value === 'miss' ? reason(slot, p, f.r, said, j.right) : '' };
}
