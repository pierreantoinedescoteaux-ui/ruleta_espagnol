import { read, fills, split, joined, readBoxes } from './reader.js';
import { store, cafe, skills } from './scenes.js';
import { proof, status, weak, turnsFor, detour, order } from './path.js';

const KEY = 'ruleta.prueba.v1';                 // never the app's own ruleta.v1
const fresh = () => ({ v: 1, day: 1, step: 'intro', turn: 0, help: null, draft: '', last: null, drill: null, log: [] });
let s = fresh();
const $ = id => document.getElementById(id), main = $('main');
const sheet = () => s.day === 1 ? store : cafe;
const list = () => turnsFor(s.day, s.log);
const turn = () => s.step2 === 'last' ? cafe.last : list()[s.turn];

function save() { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode: keep going in memory */ } }
function load() {
  try { const old = JSON.parse(localStorage.getItem(KEY)); if (old?.v === 1 && Array.isArray(old.log)) return old; } catch { /* start fresh */ }
}

// ---- small helpers
function el(tag, props = {}, ...kids) {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids.filter(k => k !== null && k !== undefined && k !== false));
  return n;
}
const go = (text, fn, cls = 'go') => el('button', { type: 'button', className: cls, textContent: text, onclick: fn });
function icon(kind) {
  const paths = { ok: 'M8 14.5l4 4 8-9', miss: 'M9.500 9.500l9 9m0-9l-9 9', other: 'M8 14h12m-5-5l5 5-5 5', help: 'M8 14h12', ask: 'M10.5 11.5a3.500 3.500 0 1 1 5 3.200c-1 .5-1.500 1-1.500 2.300m0 3v.2' };
  const fill = { ok: 'var(--teal)', miss: 'var(--berry)', other: 'var(--teal)', help: 'var(--mute)', ask: 'var(--mute)' }[kind];
  const box = el('span', { ariaHidden: 'true' });
  box.innerHTML = `<svg viewBox="0 0 28 28"><circle cx="14" cy="14" r="13" fill="${fill}"/><path d="${paths[kind]}" fill="none" stroke="var(--bg)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  return box;
}
function mark(line) {                             // highlight the taught form
  const hit = /(me quedan?|Me provocan?)/.exec(line);
  if (!hit) return [line];
  return [line.slice(0, hit.index), el('mark', { textContent: hit[0] }), line.slice(hit.index + hit[0].length)];
}
function lit(model, rights) {                     // the full sentence, corrected words marked
  const plain = model.normalize('NFC').toLowerCase(), hits = [];
  for (const r of rights) { const i = plain.indexOf(r.toLowerCase()); if (i >= 0) hits.push([i, i + r.length]); }
  hits.sort((a, b) => a[0] - b[0]);
  const out = []; let at = 0;
  for (const [i, j] of hits) if (i >= at) { out.push(model.slice(at, i), el('mark', { textContent: model.slice(i, j) })); at = j; }
  return [...out, model.slice(at)];
}
function speak(text) {
  const synth = window.speechSynthesis;
  if (!synth) return;
  const voices = synth.getVoices(), find = c => voices.find(v => v.lang.replace('_', '-').toLowerCase().startsWith(c));
  const voice = ['es-co', 'es-419', 'es-us', 'es-mx', 'es'].map(find).find(Boolean);
  const u = new SpeechSynthesisUtterance(text);
  u.lang = voice?.lang ?? 'es-CO'; if (voice) u.voice = voice; u.rate = .92;
  synth.cancel(); synth.speak(u);
}
function bubble(t, tools = true) {
  const fr = el('small', { textContent: t.askFr, hidden: true, lang: 'fr' });
  return el('div', { className: 'say' }, el('b', { textContent: sheet().who }), el('p', { textContent: t.ask, lang: 'es' }), fr,
    tools && el('div', {}, go('Traduire', e => { fr.hidden = !fr.hidden; e.target.textContent = fr.hidden ? 'Traduire' : 'Masquer'; }, ''),
      window.speechSynthesis && go('Écouter', () => speak(t.ask), '')));
}
const hint = t => t.model.replace(/[\p{L}]+/gu, w => w[0] + '·'.repeat(Math.min(w.length - 1, 6)));

// ---- moves
function to(step, more = {}) { Object.assign(s, { step, draft: '', gaps: null, boxed: false, tried: null, help: null }, more); save(); draw(true); }
function answer(text, values) {
  const t = turn(), r = values ? readBoxes(t, values) : read(t, text);
  if (r.status === 'empty') return $('reply').focus();
  if (!values && r.status === 'unsure') {
    s.log.push({ day: s.day, id: t.id, text: text.trim(), status: 'unsure' });  // no evidence either way
    Object.assign(s, { boxed: true, tried: text.trim(), gaps: null }); save(); return draw(true);
  }
  const helped = s.help;
  const entry = { day: s.day, id: t.id, text: text.trim(), boxes: !!values, status: r.status, help: helped, proof: r.status === 'read' ? proof(t, r, helped, s.log, s.day) : null };
  s.log.push(entry);
  s.last = { text: entry.text, values, read: r, proof: entry.proof, help: helped };
  s.step = 'result'; s.draft = ''; s.gaps = null; s.tried = null; save(); draw(true);
}
function giveUp() {
  const t = turn(), seen = Object.fromEntries(t.tests.map(k => [k, 'help']));
  s.log.push({ day: s.day, id: t.id, text: '', status: 'shown', help: 'answer', proof: seen });
  s.last = { text: '', read: { status: 'shown', skills: {}, fixes: {}, notes: [], missing: [] }, proof: seen, help: 'answer' };
  s.step = 'result'; save(); draw(true);
}
function after() {                                // from a result to a detour or onward
  const d = detour(s.last.read, s.last.help, turn(), s.day);
  if (d) return to('drill', { drill: d });
  onward();
}
function onward() {
  if (s.step2 === 'last') return to('end', { step2: null });
  if (s.turn + 1 < list().length) return to('ask', { turn: s.turn + 1 });
  if (s.day === 1) return to('between');
  to('teach');
}
function restart() { s = fresh(); save(); draw(true); }

// ---- screens
const screens = {
  intro: () => [el('h2', { textContent: sheet().intro }), go('Commencer', () => to(s.day === 1 ? 'teach' : 'ask', { turn: 0 }), 'go push')],
  teach: () => {
    const t = sheet().teach;
    return [el('div', { className: 'teach' }, el('h2', { textContent: t.title }),
      el('ul', {}, ...t.lines.map(([es, fr]) => el('li', {}, el('b', { lang: 'es' }, ...mark(es)), fr))), el('p', { textContent: t.rule })),
      go('Continuer', () => to('ask', s.day === 1 ? { turn: 0 } : { step2: 'last' }), 'go push')];
  },
  ask: () => {
    const t = turn(), free = !s.boxed;
    const tip = el('p', { className: 'why', id: 'tip', hidden: !s.help, textContent: hint(t), lang: 'es' });
    let field, send;
    if (free) {
      field = el('textarea', { id: 'reply', rows: t.whole ? 4 : 2, value: s.draft, lang: 'es', autocapitalize: 'sentences', spellcheck: false, enterKeyHint: 'send', placeholder: 'En espagnol…' });
      field.setAttribute('aria-label', 'Ta réponse en espagnol'); field.setAttribute('autocomplete', 'off'); field.setAttribute('autocorrect', 'off');
      field.oninput = () => { s.draft = field.value; save(); };
      send = () => answer(field.value);
      field.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); } };
    } else {
      const gaps = [], values = () => gaps.map(g => g.value);
      send = () => { const v = values(); if (!v.some(x => x.trim())) return gaps[0].focus(); answer(joined(t, v), v); };
      field = el('p', { className: 'gap', lang: 'es' }, ...split(t).map(b => {
        if (typeof b === 'string') return b;
        const i = gaps.length, box = el('input', { value: s.gaps?.[i] ?? '', placeholder: b.fr, autocapitalize: 'none', spellcheck: false });
        box.style.width = `${Math.max(b.fr.length, b.answer.length, 4) * .62 + 1.7}em`;
        box.setAttribute('aria-label', b.fr); box.setAttribute('autocomplete', 'off'); box.setAttribute('autocorrect', 'off');
        box.oninput = () => { s.gaps = values(); save(); };
        box.onkeydown = e => { if (e.key !== 'Enter' || e.isComposing) return; e.preventDefault(); const next = gaps.find((g, k) => k > i && !g.value.trim()); next ? next.focus() : send(); };
        gaps.push(box); box.enterKeyHint = 'next'; return box;
      }));
      gaps.at(-1).enterKeyHint = 'send';
    }
    return [bubble(t), s.tried && el('div', { className: 'mine', textContent: s.tried, lang: 'es' }), s.tried && el('h2', { textContent: 'Pas tout compris. Complète :' }),
      !s.tried && el('div', { className: 'cue' }, el('p', { textContent: t.cue })), field, tip,
      el('div', { className: 'push' }, go('Répondre', send),
        el('div', { className: 'row' }, go('Indice', () => { s.help = 'hint'; tip.hidden = false; save(); }, 'soft'), go('Je ne sais pas', giveUp, 'soft'),
          go(free ? 'Avec cases' : 'Sans cases', () => { s.boxed = free; if (s.tried) s.draft = s.tried; s.tried = null; save(); draw(true); }, 'soft')))];
  },
  result: () => {
    const t = turn(), { read: r, text, help } = s.last, list = r.errors ?? [], ask = r.checks ?? [];
    const mine = text && el('div', { className: 'mine', textContent: text, lang: 'es' });
    const other = Object.values(r.skills).includes('other');
    const title = r.status === 'shown' ? 'La réponse' : list.length ? `${list.length} erreur${list.length > 1 ? 's' : ''}` : ask.length ? 'Autre sens ?' : '¡Eso es!';
    const row = kind => ([said, right, why]) => el('li', {}, icon(kind), el('div', {}, el('b', { lang: 'es' }, ...(said ? [el(kind === 'miss' ? 's' : 'span', { textContent: said }), ' → '] : ['+ ']), right), why && el('small', { textContent: why })));
    const rows = [...list.map(row('miss')), ...ask.map(row('ask'))];
    const fixed = rows.length || r.status === 'shown';
    return [mine, el('h2', { textContent: title }), rows.length && el('ul', { className: 'got' }, ...rows),
      (fixed || other) && el('div', { className: 'model' }, !fixed && el('span', { textContent: 'On dit aussi' }), el('p', { lang: 'es' }, ...lit(t.model, rows.length ? [...list, ...ask].map(e => e[1]) : []))),
      r.notes.length && !fixed && el('p', { className: 'soft', textContent: `Accent : ${r.notes.join(', ')}` }),
      go(detour(r, help, t, s.day) ? 'Pratiquer' : 'Continuer', after, 'go push')];
  },
  drill: () => {
    const d = s.drill, [before, end] = d.es.split('___');
    const box = el('input', { id: 'gap', value: s.draft, lang: 'es', autocapitalize: 'none', spellcheck: false, enterKeyHint: 'done' });
    box.setAttribute('aria-label', 'Mot manquant'); box.setAttribute('autocomplete', 'off');
    box.oninput = () => { s.draft = box.value; save(); };
    const check = () => {
      if (!box.value.trim()) return box.focus();
      const ok = fills(d, box.value);
      s.log.push({ day: s.day, id: 'detour', drill: d.skill, text: box.value.trim(), ok });
      to('drilled', { drill: { ...d, said: box.value.trim(), ok } });
    };
    box.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); check(); } };
    return [el('div', { className: 'cue' }, el('p', { textContent: d.fr })), el('p', { className: 'gap', lang: 'es' }, before, box, end), go('Vérifier', check, 'go push')];
  },
  drilled: () => {
    const d = s.drill;
    return [el('h2', { textContent: d.ok ? '¡Eso es!' : '1 erreur' }), !d.ok && el('ul', { className: 'got' }, el('li', {}, icon('miss'), el('div', {}, el('b', { lang: 'es' }, el('s', { textContent: d.said }), ' → ', d.answer), el('small', { textContent: skills[d.skill].rule })))),
      el('p', { className: 'gap', textContent: d.es.replace('___', d.answer).replace(/^./, c => c.toUpperCase()), lang: 'es' }), go('Continuer', onward, 'go push')];
  },
  between: () => {
    const again = weak(s.log);
    return [el('h2', { textContent: again.length ? 'À revoir' : '¡Eso es!' }), again.length && el('ul', { className: 'got' }, ...again.map(k => el('li', {}, icon('miss'), el('b', { textContent: skills[k].name, lang: 'es' })))),
      go('Une semaine plus tard', () => to('intro', { day: 8, turn: 0 }), 'go push')];
  },
  end: () => {
    const copied = el('p', { className: 'soft', role: 'status' });
    const report = s.log.map(e => `J${e.day} ${e.id}${e.drill ? ' ' + e.drill + (e.ok ? ' ok' : ' non') : ''} | ${e.text || '(réponse montrée)'}${e.boxes ? ' (cases)' : ''} | ${e.proof ? Object.entries(e.proof).map(([k, v]) => k + '=' + v).join(' ') : e.status ?? ''}${e.help === 'hint' ? ' | indice' : ''}`).join('\n');
    const copy = async () => {
      try { await navigator.clipboard.writeText(report); copied.textContent = 'Copié. Colle-le dans la discussion.'; }
      catch { copied.textContent = report; copied.style.whiteSpace = 'pre-wrap'; copied.style.userSelect = 'text'; }
    };
    return [el('h2', { textContent: 'Résultat' }), table(),
      el('div', { className: 'push' }, go('Copier mes réponses', copy), copied, el('div', { className: 'row' }, go('Recommencer à zéro', restart, 'soft'))),
      el('p', { className: 'soft' }, 'Sens des mots : ', el('a', { href: 'https://fr.wiktionary.org/', target: '_blank', rel: 'noopener', textContent: 'Wiktionnaire' }), ', CC BY-SA 4.0')];
  },
};
function table() {
  const say = { ok: 'juste', miss: 'erreur', help: 'avec aide' };
  const cell = v => {
    if (!v) return el('td');
    const kind = v === 'miss' || v === 'help' ? v : 'ok', c = el('td', {}, icon(kind));
    c.setAttribute('aria-label', say[kind]); return c;
  };
  return el('table', {}, el('thead', {}, el('tr', {}, el('td'), el('th', { textContent: 'Camila' }), el('th', { textContent: 'Andrés' }))),
    el('tbody', {}, ...[...order, 'provocar'].map(k => el('tr', {}, el('th', { scope: 'row', textContent: skills[k].name, lang: 'es' }), cell(status(s.log, k, 1)), cell(status(s.log, k, 8))))));
}

function draw(moved) {
  const scene = sheet();
  $('when').textContent = s.day === 1 ? `Jour 1 · ${scene.place}` : `Jour 8 · ${scene.place}`;
  $('title').textContent = scene.title;
  $('art').src = `../assets/cities/${scene.art}.webp`;
  const total = list().length + (s.day === 8 ? 1 : 0);
  const done = ['between', 'end'].includes(s.step) ? total : s.step === 'intro' ? 0 : s.step2 === 'last' || (s.day === 8 && s.step === 'teach') ? total - 1 : s.turn;
  $('dots').replaceChildren(...Array.from({ length: total }, (_, i) => el('i', { className: i < done ? 'on' : '' })));
  $('dots').setAttribute('aria-label', `${done} répliques sur ${total}`);
  main.replaceChildren(...screens[s.step]().filter(Boolean));
  if (!moved) return;
  window.speechSynthesis?.cancel();
  scrollTo(0, 0);
  const field = main.querySelector('textarea,.gap input');
  if (field && matchMedia('(pointer:fine)').matches) field.focus(); else main.focus({ preventScroll: true });
}

// A new version of a hosted preview reloads the page. Keep the place.
const hot = window.claude?.hot;
const start = kept => { s = (kept?.v === 1 && kept) || load() || fresh(); if (s.step === 'result' && s.last?.text) s.last.read = s.last.values ? readBoxes(turn(), s.last.values) : read(turn(), s.last.text); if (s.step === 'result' && s.last?.read?.status === 'unsure') Object.assign(s, { step: 'ask', boxed: true, tried: s.last.text, gaps: null }); try { draw(); } catch { restart(); } };
hot?.snapshot?.(() => s);
if (hot?.ready) hot.ready(start); else start(hot?.data);
