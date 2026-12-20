import { TENSES, VERBS, SUBJECTS } from './verbs.js';
import { conjugate, regular, family } from './conjugate.js';
import { pauseVoice } from './voice-input.js';

const verbs = new Map(VERBS.map(v => [v.inf, v]));
verbs.set('entrenar', { inf: 'entrenar', fr: 's’entraîner' });
const tenses = Object.keys(TENSES);
const subjects = [0, 1, 2, 3, 4].map(f => SUBJECTS.filter(p => p.f === f).map(p => p.s).join(' / '));
const descriptions = {
  ending: 'Terminaison régulière',
  variant: 'Forme particulière',
  auxiliary: 'Verbe ir conjugué',
};

function ruleFor(v, tense, forms, variants) {
  if (tense === 'irA') return 'Pour annoncer un projet, conjugue « ir » au présent, puis ajoute « a » et l’infinitif.';
  if (tense === 'fut' || tense === 'cond') {
    const base = v.inf === 'oír' ? 'Écris « oir » sans accent avant la terminaison.'
      : v.fut ? `Utilise le radical « ${v.fut}- » au futur comme au conditionnel.` : 'Garde l’infinitif entier.';
    return base + (tense === 'cond' ? ' Chaque terminaison porte un í.' : ' Seul « nosotros » ne prend pas d’accent écrit.');
  }
  if (!variants) return `Retire -${family(v)} de « ${v.inf} » et ajoute la terminaison qui correspond au sujet.`;
  if (tense === 'pres') {
    if (v.sc) return `Compare « ${forms[1]} » et « ${forms[3]} ». Avec « nosotros », la voyelle du radical reste celle de l’infinitif.`;
    if (variants === 1) return `Seule la forme « yo ${forms[0]} » change. Les autres suivent le modèle en -${family(v)}.`;
    return `Mémorise d’abord « yo ${forms[0]} » et « tú ${forms[1]} ». « Usted » prend la même forme que « él ».`;
  }
  if (v.pretS) return `Le radical devient « ${v.pretS}- ». Les terminaisons de ce passé ne portent pas d’accent écrit.`;
  if (v.sc3) return `La voyelle change seulement à la troisième personne, au singulier « ${forms[2]} » et au pluriel « ${forms[4]} ».`;
  if (v.inf === 'ser' || v.inf === 'ir') return '« Ser » et « ir » ont les mêmes formes à ce temps. Le contexte distingue « être » et « aller ».';
  if (['leer', 'creer', 'oír'].includes(v.inf)) return `À la troisième personne, écris un y entre les voyelles, comme dans « ${forms[2]} » et « ${forms[4]} ».`;
  if (v.pret) return `Retiens « ${forms[0]} » et « ${forms[2]} ». Ces formes du passé ne portent pas d’accent écrit.`;
  return `Avec « yo », l’orthographe change devant -é pour garder le même son. Écris « ${forms[0]} ».`;
}

// Highlight a regular ending, the whole exceptional form, or the auxiliary.
// Never present a hypothetical "regular" spelling as a form to memorize.
export function verbPage(inf, tense = 'pres') {
  const v = verbs.get(inf);
  if (!v || !tenses.includes(tense)) throw new RangeError('Verbe ou temps inconnu');
  const forms = conjugate(v, tense);
  const basic = regular(v, tense);
  const stemSize = tense === 'fut' || tense === 'cond' ? inf.length : inf.length - 2;
  const rows = forms.map((form, i) => {
    const subject = subjects[i];
    if (tense === 'irA') {
      const split = form.indexOf(' ');
      return { subject, kind: 'auxiliary', prefix: '', mark: form.slice(0, split), suffix: form.slice(split) };
    }
    if (form !== basic[i]) return { subject, kind: 'variant', prefix: '', mark: form, suffix: '' };
    return { subject, kind: 'ending', prefix: form.slice(0, stemSize), mark: form.slice(stemSize), suffix: '' };
  });
  const variants = rows.filter(r => r.kind === 'variant').length;
  return { inf, fr: v.fr, rows, rule: ruleFor(v, tense, forms, variants) };
}

export function verbButton(inf, { tense = 'pres', person, onOpen, onClose, label } = {}) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'verb-button';
  button.setAttribute('aria-haspopup', 'dialog');
  button.setAttribute('aria-label', label ? `${label} · Conjugaison de ${inf}` : `Conjugaison de ${inf}`);
  button.innerHTML = `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
    <rect x="2.5" y="3.5" width="19" height="17" rx="3"/><path d="M3 9h18M3 15h18M10 9v11"/></svg>`;
  if (label) button.append(label);
  button.disabled = !verbs.has(inf);
  button.onclick = event => {
    event.stopPropagation();
    const parent = button.closest('dialog');
    const current = typeof person === 'number' ? person : person?.f ?? SUBJECTS.find(p => p.s === person)?.f;
    const dialog = document.createElement('dialog');
    dialog.className = 'verb-sheet';
    dialog.setAttribute('aria-label', `Conjugaison de ${inf}`);
    dialog.innerHTML = `<header><div><h2 lang="es">${inf}</h2><p>${verbs.get(inf).fr}</p></div>
        <button type="button" class="verb-close" aria-label="Fermer la conjugaison" autofocus>×</button></header>
      <section></section>`;
    const close = () => dialog.close();
    dialog.querySelector('.verb-close').onclick = close;
    showTable(dialog.querySelector('section'), inf, tense, current);
    dialog.onkeydown = event => {
      if (event.target.closest('section')) return;
      if (event.key==='ArrowRight' || event.key==='ArrowLeft') {
        event.preventDefault();
        dialog.querySelector(event.key==='ArrowRight'?'.verb-next':'.verb-prev').click();
      }
    };
    const route = location.href;
    window.addEventListener('hashchange', close);
    parent?.addEventListener('close', close);
    dialog.onclose = () => {
      window.removeEventListener('hashchange', close);
      parent?.removeEventListener('close', close);
      dialog.remove();
      if (route !== location.href || !button.isConnected || button.closest('[hidden]') || (parent && !parent.open)) return;
      button.focus({ preventScroll: true });
      onClose?.();
    };

    pauseVoice();
    document.body.append(dialog);
    dialog.showModal();
    onOpen?.();
  };
  return button;
}

export function showTable(panel, inf, tense, current) {
  panel.innerHTML = `
      <div class="verb-nav">
        <button type="button" class="verb-prev" aria-label="Temps précédent">‹</button>
        <div aria-live="polite" aria-atomic="true"></div>
        <button type="button" class="verb-next" aria-label="Temps suivant">›</button>
      </div>
      <table lang="es"><tbody></tbody></table>
      <div class="verb-key"></div>
      <p class="verb-rule"></p>
      <p class="verb-swipe">Glisse ou utilise les flèches pour changer de temps.</p>
  `;
  const get = selector => panel.querySelector(selector);
  let index = Math.max(0, tenses.indexOf(tense));
  function draw(delta) {
    index = (index + delta + tenses.length) % tenses.length;
    const key = tenses[index];
    const { rows, rule } = verbPage(inf, key);
    const { name, fr } = TENSES[key];
    panel.closest('dialog').dataset.tense = key;
    get('.verb-nav div').innerHTML = `<b lang="es">${name}</b><span>${fr} · ${index + 1}/${tenses.length}</span>`;
    get('table').setAttribute('aria-label', inf + ' · ' + name);
    get('tbody').innerHTML = rows.map(({ subject, kind, prefix, mark, suffix }, i) =>
      `<tr${current === i ? ' aria-current="true"' : ''}><th scope="row">${subject}</th>
        <td>${prefix}<span class="verb-${kind}">${mark}</span>${suffix}</td></tr>`).join('');
    get('.verb-key').innerHTML = [...new Set(rows.map(row => row.kind))].map(kind =>
      `<span class="verb-${kind}">${descriptions[kind]}</span>`).join('');
    get('.verb-rule').textContent = rule;
  }
  get('.verb-prev').onclick = () => draw(-1);
  get('.verb-next').onclick = () => draw(1);
  panel.onkeydown = event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    event.stopPropagation();
    draw(event.key === 'ArrowLeft' ? -1 : 1);
  };
  let start;
  panel.onpointerdown = event => {
    if (!event.isPrimary || event.target.closest('button')) return;
    start = event;
    panel.setPointerCapture(event.pointerId);
  };
  panel.onpointercancel = () => { start = null; };
  panel.onpointerup = event => {
    if (start?.pointerId !== event.pointerId) return;
    const dx = event.clientX - start.clientX;
    const dy = event.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) >= 45 && Math.abs(dx) > 1.5 * Math.abs(dy)) draw(dx < 0 ? 1 : -1);
  };
  draw(0);
}
