import { read, fills } from './reader.js';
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
  const paths = { ok: 'M8 14.5l4 4 8-9', miss: 'M9.500 9.500l9 9m0-9l-9 9', other: 'M8 14h12m-5-5l5 5-5 5', help: 'M8 14h12' };
  const fill = { ok: 'var(--teal)', miss: 'var(--berry)', other: 'var(--teal)', help: 'var(--mute)' }[kind];
  const box = el('span', { ariaHidden: 'true' });
  box.innerHTML = `<svg viewBox="0 0 28 28"><circle cx="14" cy="14" r="13" fill="${fill}"/><path d="${paths[kind]}" fill="none" stroke="var(--bg)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  return box;
}
function mark(line) {                             // highlight the taught form
  const hit = /(me quedan?|Me provocan?)/.exec(line);
  if (!hit) return [line];
  return [line.slice(0, hit.index), el('mark', { textContent: hit[0] }), line.slice(hit.index + hit[0].length)];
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
function to(step, more = {}) { Object.assign(s, { step, draft: '', help: null }, more); save(); draw(true); }
function answer(text) {
  const t = turn(), r = read(t, text);
  if (r.status === 'empty') return $('reply').focus();
  const helped = s.help;
  const entry = { day: s.day, id: t.id, text: text.trim(), status: r.status, help: helped, proof: r.status === 'read' ? proof(t, r, helped, s.log, s.day) : null };
  s.log.push(entry);
  s.last = { text: entry.text, read: r, proof: entry.proof, help: helped };
  s.step = 'result'; s.draft = ''; save(); draw(true);
}
function giveUp() {
  const t = turn(), seen = Object.fromEntries(t.tests.map(k => [k, 'help']));
  s.log.push({ day: s.day, id: t.id, text: '', status: 'shown', help: 'answer', proof: seen });
  s.last = { text: '', read: { status: 'shown', skills: {}, fixes: {}, notes: [], missing: [] }, proof: seen, help: 'answer' };
  s.step = 'result'; save(); draw(true);
}
function after() {                                // from a result to a detour or onward
  const d = s.last.read.status === 'unsure' ? null : detour(s.last.read, s.last.help, turn(), s.day);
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
const words = { solo: 'sans aide', after: 'après correction', model: 'avec modèle', help: 'avec aide', other: 'autrement', miss: 'à revoir' };
const screens = {
  intro: () => [el('h2', { textContent: s.day === 1 ? 'Réponds en espagnol, avec tes mots' : 'Et maintenant, sans filet' }),
    el('p', { textContent: sheet().intro }),
    el('p', { className: 'soft', textContent: s.day === 1 ? 'On te dit en français ce que tu veux répondre. Il y a souvent plusieurs bonnes façons de le dire. Tu peux dicter avec le micro de ton clavier.' : 'La semaine est simulée. Les phrases, les objets et la personne changent.' }),
    go(s.day === 1 ? 'Commencer' : 'Entrer au café', () => to(s.day === 1 ? 'teach' : 'ask', { turn: 0 }), 'go push')],
  teach: () => {
    const t = sheet().teach;
    return [el('div', { className: 'teach' }, el('h2', { textContent: t.title }),
      el('ul', {}, ...t.lines.map(([es, fr]) => el('li', {}, el('b', { lang: 'es' }, ...mark(es)), fr))), el('p', { textContent: t.rule })),
      go(s.day === 1 ? 'Rejoindre Camila' : 'Répondre à Andrés', () => to('ask', s.day === 1 ? { turn: 0 } : { step2: 'last' }), 'go push')];
  },
  ask: () => {
    const t = turn();
    const box = el('textarea', { id: 'reply', rows: t.whole ? 4 : 2, value: s.draft, lang: 'es', autocapitalize: 'sentences', spellcheck: false, enterKeyHint: 'send' });
    box.setAttribute('aria-label', 'Ta réponse en espagnol'); box.setAttribute('autocomplete', 'off'); box.setAttribute('autocorrect', 'off');
    box.placeholder = 'En espagnol…';
    box.oninput = () => { s.draft = box.value; save(); };
    box.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); answer(box.value); } };
    const tip = el('p', { className: 'why', id: 'tip', hidden: !s.help, textContent: hint(t), lang: 'es' });
    return [bubble(t), el('div', { className: 'cue' }, el('span', { textContent: 'Ce que tu veux dire' }), el('p', { textContent: t.cue })),
      box, tip, el('div', { className: 'push' }, go('Répondre', () => answer(box.value)),
        el('div', { className: 'row' }, go('Un indice', () => { s.help = 'hint'; tip.hidden = false; save(); }, 'soft'), go('Je ne sais pas', giveUp, 'soft')))];
  },
  result: () => {
    const t = turn(), { read: r, proof: p, text, help } = s.last;
    const mine = text && el('div', { className: 'mine', textContent: text, lang: 'es' });
    if (r.status === 'unsure') return [bubble(t, false), mine, el('h2', { textContent: 'Là, je ne sais pas te lire' }),
      el('p', { textContent: (r.negative ? 'Ta phrase est à la forme négative, ou dit autre chose que prévu. ' : 'Ta phrase est peut-être bonne, mais je n’ai pas appris à la lire. ') + 'Rien n’est compté contre toi.' }),
      el('div', { className: 'push' }, go('Le dire autrement', () => { const d = text; to('ask'); s.draft = d; save(); draw(true); }), el('div', { className: 'row' }, go('Voir un exemple', giveUp, 'soft')))];
    const values = Object.values(r.skills), missed = values.includes('miss') || !!r.also?.length;
    const count = values.filter(v => v === 'miss').length + (r.also?.length ?? 0), unread = values.includes('unread');
    const title = r.status === 'shown' ? 'Voici une façon de le dire' : missed ? `On te comprend. ${['', 'Un point', 'Deux points', 'Trois points', 'Quatre points', 'Cinq points'][count]} à reprendre.` : unread ? 'Il me reste un mot à comprendre' : r.missing.length ? 'Bien parti !' : values.includes('other') ? 'Bien dit, autrement' : '¡Eso es!';
    const rows = Object.entries(r.skills).map(([k, v]) => {
      const [said, right] = r.fixes[k] ?? [];
      const b = el('b'), small = el('small');
      if (v === 'miss') { b.append(...(said ? [el('s', { textContent: said }), ' → '] : []), right); small.textContent = (said ? '' : 'Il manque ce verbe. ') + skills[k].rule; }
      else if (v === 'unread') { b.append(`«\u00a0${said}\u00a0» ?`); small.textContent = `Je ne sais pas juger ces mots ici. Une façon sûre : ${right}. Rien n’est compté.`; }
      else { b.textContent = skills[k].name; small.textContent = v === 'other' ? 'Pas utilisé ici. Ta façon marche aussi.' : { solo: 'Trouvé sans aide.', after: 'Juste, après la correction d’aujourd’hui.', model: 'Juste, avec le modèle du jour. À revoir sans.', help: 'Juste, avec l’indice.' }[p[k]]; }
      return el('li', {}, icon(v === 'unread' ? 'help' : v), el('div', {}, b, small));
    });
    for (const [said, right, why] of r.also ?? []) rows.push(el('li', {}, icon('miss'), el('div', {}, el('b', {}, el('s', { textContent: said }), ' → ', right), el('small', { textContent: why }))));
    const notes = [...new Set(r.notes)];
    if (r.missing.length) notes.push('Il manquait : ' + r.missing.join(', ') + '.');
    const same = text && text.toLowerCase().replace(/[^\p{L}]/gu, '') === t.model.toLowerCase().replace(/[^\p{L}]/gu, '');
    return [bubble(t, false), mine, el('h2', { textContent: title }), rows.length && el('ul', { className: 'got' }, ...rows),
      notes.length && el('p', { textContent: notes.join(' ') }),
      !same && el('div', { className: 'model' }, el('span', { textContent: r.status === 'shown' ? 'Modèle' : missed || unread || r.missing.length ? 'La phrase complète' : 'Une autre façon' }), el('p', { textContent: t.model, lang: 'es' })),
      r.status === 'shown' && el('p', { className: 'why', textContent: skills[t.tests[0]].rule }),
      t.because && el('p', { className: 'why', textContent: `Andrés a posé cette question exprès : «\u00a0${skills[t.because].name}\u00a0» n’était pas encore solide avec Camila.` }),
      go(detour(r, help, t, s.day) ? 'Un petit détour' : 'Continuer', after, 'go push')];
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
    return [el('h2', { textContent: 'Le même point, ailleurs' }),
      el('div', { className: 'cue' }, el('p', { textContent: d.fr })), el('p', { className: 'gap', lang: 'es' }, before, box, end), go('Vérifier', check, 'go push')];
  },
  drilled: () => {
    const d = s.drill, last = s.step2 === 'last' || (s.turn + 1 >= list().length);
    return [el('h2', { textContent: d.ok ? 'C’est ça' : 'Pas encore' }), el('p', { className: 'gap', textContent: d.es.replace('___', d.answer).replace(/^./, c => c.toUpperCase()), lang: 'es' }),
      el('p', { textContent: d.ok ? 'On y reviendra dans une autre situation, sans prévenir.' : skills[d.skill].rule + ' Ça reviendra plus tard.' }),
      go(last ? 'Continuer' : `Retourner voir ${sheet().who}`, onward, 'go push')];
  },
  between: () => {
    return [el('h2', { textContent: 'Première scène terminée' }), table(false),
      el('p', { textContent: weak(s.log).length ? 'La semaine prochaine, quelqu’un d’autre te fera réutiliser tout ça, surtout ce qui t’a échappé.' : 'La semaine prochaine, quelqu’un d’autre te fera réutiliser tout ça dans une phrase plus longue.' }),
      go('Avancer d’une semaine', () => to('intro', { day: 8, turn: 0 }), 'go push')];
  },
  end: () => {
    const copied = el('p', { className: 'soft', role: 'status' });
    const report = s.log.map(e => `J${e.day} ${e.id}${e.drill ? ' ' + e.drill + (e.ok ? ' ok' : ' non') : ''} | ${e.text || '(réponse montrée)'} | ${e.proof ? Object.entries(e.proof).map(([k, v]) => k + '=' + v).join(' ') : e.status ?? ''}${e.help === 'hint' ? ' | indice' : ''}`).join('\n');
    const copy = async () => {
      try { await navigator.clipboard.writeText(report); copied.textContent = 'Copié. Colle-le dans la discussion.'; }
      catch { copied.textContent = report; copied.style.whiteSpace = 'pre-wrap'; copied.style.userSelect = 'text'; }
    };
    return [el('h2', { textContent: 'Ce que tu sais dire maintenant' }), table(true),
      el('p', { className: 'soft', textContent: '«\u00a0Sans aide\u00a0» veut dire sans modèle, sans indice et sans correction le même jour. Une seule réussite ne prouve pas que c’est acquis pour de bon.' }),
      el('div', { className: 'push' }, go('Copier mes réponses', copy), copied, el('div', { className: 'row' }, go('Recommencer à zéro', restart, 'soft')))];
  },
};
function table(both) {
  const cell = v => el('td', { className: v === 'solo' ? 'solo' : v === 'miss' ? 'miss' : v ? '' : 'none', textContent: v ? words[v] : 'pas vu' });
  const keys = both ? [...order, 'provocar'] : order;
  return el('table', {}, el('thead', {}, el('tr', {}, el('th', { textContent: 'En contexte' }), el('th', { textContent: 'Camila' }), both && el('th', { textContent: 'Andrés' }))),
    el('tbody', {}, ...keys.map(k => el('tr', {}, el('th', { scope: 'row', textContent: skills[k].name }), cell(status(s.log, k, 1)), both && cell(status(s.log, k, 8))))));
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
  const field = main.querySelector('textarea,#gap');
  if (field && matchMedia('(pointer:fine)').matches) field.focus(); else main.focus({ preventScroll: true });
}

// A new version of a hosted preview reloads the page. Keep the place.
const hot = window.claude?.hot;
const start = kept => { s = (kept?.v === 1 && kept) || load() || fresh(); try { draw(); } catch { restart(); } };
hot?.snapshot?.(() => s);
if (hot?.ready) hot.ready(start); else start(hot?.data);
