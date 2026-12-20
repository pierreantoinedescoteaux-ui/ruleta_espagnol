import { units } from './course.js';
import { conjugate } from './conjugate.js';
import { TENSES, VERBS } from './verbs.js';

const subjects = ['yo', 'tú', 'él / ella / usted', 'nosotros / nosotras', 'ellos / ellas / ustedes'];
const symbols = {
  lock: '<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 15v2"/>',
  play: '<path fill="currentColor" d="M7 4 20 12 7 20Z"/>',
  pass: '<path d="m4 12 5 5L20 6"/>',
  cup: '<path d="M6 3h12v6a6 6 0 0 1-12 0ZM6 5H2v2q0 5 5 5m11-7h4v2q0 5-5 5M12 15v5M8 21h8"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
};
const icon = name => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
  stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${symbols[name]}</svg>`;
const roundTitle = (unit, j) => j === 3 ? 'Défi final' : unit.rounds[j].title;

// Each row occupies 100 vertical units. The header and footer meet the path at its midpoint.
function trail(unit, i, progress) {
  const turns = i % 2 ? [77, 67, 33, 23] : [23, 33, 67, 77];
  const stops = [50, ...turns, 50];
  let curves = '';
  let buttons = '';
  for (let j = 0; j <= 4; j++) {
    const step = i * 4 + j;
    const y = Math.max(0, j * 100 - 50);
    const end = Math.min(400, j * 100 + 50);
    const half = (y + end) / 2;
    const x = stops[j + 1];
    curves += `<path class="${step <= progress ? 'traced' : ''}" vector-effect="non-scaling-stroke"
      d="M${stops[j]} ${y} C${stops[j]} ${half} ${x} ${half} ${x} ${end}"/>`;
    if (j === 4) break;
    const state = step < progress ? 'pass' : step === progress ? 'play' : 'lock';
    const cue = { pass: j === 3 ? 'Réussi' : 'Réussie', play: 'À toi', lock: 'Aperçu' }[state];
    buttons += `<button type="button" class="map-stop ${state} ${x > 50 ? 'on-right' : ''}"
        style="--x:${x}%" data-step="${step}" aria-haspopup="dialog" ${state === 'play' ? 'aria-current="step"' : ''}>
      <span class="map-dot">${icon(j === 3 ? 'cup' : state)}</span>
      <span class="map-caption"><small>${j === 3 ? 'Défi' : `Ronde ${j + 1}`} · ${cue}</small>
        <b>${j === 3 ? unit.title : roundTitle(unit, j)}</b></span>
    </button>`;
  }
  return `<section class="map-unit">
    <header><div><small>Unité ${i + 1}</small><h2>${unit.title}</h2></div>
      <span>${Math.max(0, Math.min(4, progress - i * 4))}/4</span></header>
    <div class="map-trail"><svg viewBox="0 0 100 400" preserveAspectRatio="none" aria-hidden="true">${curves}</svg>
    ${buttons}</div></section>`;
}

export function renderMap(st, start) {
  const map = document.getElementById('v-map');
  const progress = st.course ?? 0;
  const total = units.length * 4;
  map.innerHTML = `<header class="map-head"><h1>Mon parcours</h1>
      <strong>${progress} / ${total}</strong></header>
    <a class="plaza-link" href="#accueil">Explorer la plaza →</a>
    ${units.map((unit, i) => trail(unit, i, progress)).join('')}
    <p class="map-finish">${progress === total ? '¡Bravo! Parcours terminé.' : 'Fin du parcours'}</p>`;
  map.querySelectorAll('[data-step]').forEach(button => {
    const step = Number(button.dataset.step);
    button.onclick = () => openGate(st, start, Math.floor(step / 4), step % 4);
  });
  const target = map.querySelector('[aria-current]') || map.querySelector('.map-finish');
  target.scrollIntoView({ block: 'center', behavior: 'instant' });
}

function fillTable(gate, unit, j) {
  const tabs = gate.querySelector('.gate-verbs');
  const table = gate.querySelector('table');
  function show(inf) {
    const verb = VERBS.find(v => v.inf === inf);
    tabs.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.textContent === inf));
    table.innerHTML = `<caption><b lang="es">${inf}</b> · ${verb.fr}</caption>
      <tbody lang="es">${conjugate(verb, unit.tense).map((form, i) =>
        `<tr><th scope="row">${subjects[i]}</th><td>${form}</td></tr>`).join('')}</tbody>`;
  }
  unit.models.forEach(inf => {
    const button = document.createElement('button');
    button.textContent = inf;
    button.onclick = () => show(inf);
    tabs.append(button);
  });
  show(unit.models.find(inf => unit.rounds[j]?.verbs.includes(inf)) || unit.models[0]);
}

const patterns = [
  ['-ar → -o, -as, -a, -amos, -an', '-er → -o, -es, -e, -emos, -en', '-ir → -o, -es, -e, -imos, -en'],
  ['Ser indique une identité, estar une situation ou un lieu. Ir signifie aller.', 'À la première personne, retiens notamment hago, pongo, salgo et conozco.', 'Compare puedo et podemos, quiero et queremos.'],
  ['Voy a viajar → Je vais voyager.', '¿Qué vas a pedir? → Tu vas commander quoi ?', 'Vamos a bailar → Nous allons danser.'],
  ['-ar → -é, -aste, -ó, -amos, -aron', '-er → -í, -iste, -ió, -imos, -ieron', '-ir → -í, -iste, -ió, -imos, -ieron'],
  ['Ser et ir ont les mêmes formes au passé. Dar et ver donnent di et vi.', 'Tener → tuve, estar → estuve, hacer → hice. Ces formes ne prennent pas d’accent écrit.', 'Distingue dormí de durmió, pedí de pidió et leí de leyó.'],
  ['Infinitif + terminaison → viajaré, comerás, vivirá.', 'Tener → tendré, salir → saldré, poner → pondré.', 'Hacer → haré, decir → diré, poder → podré.'],
];

// Home and the map share this dialog, so its parent must remain visible on both routes.
export function openGate(st, start, i, j) {
  const unit = units[i];
  const progress = st.course ?? 0;
  const step = 4 * i + j;
  const locked = step > progress;
  const gate = document.createElement('dialog');
  gate.id = 'course-gate';
  gate.setAttribute('aria-labelledby', 'gate-title');
  gate.innerHTML = `
    <header>
      <button aria-label="Fermer">${icon('close')}</button>
      <small>Unité ${i + 1} · ${unit.title}</small>
      <h2 id="gate-title">${roundTitle(unit, j)}</h2>
    </header>
    <div class="gate-body">
      <p>${unit.tip}</p>
      ${j < 3 ? `<p class="gate-pattern">${patterns[i][j]}</p>` : ''}
      <h3>${TENSES[unit.tense].name} · ${TENSES[unit.tense].fr}</h3>
      <div class="gate-verbs" lang="es" role="group" aria-label="Verbes modèles"></div>
      <table aria-live="polite"></table>
    </div>
    <footer>
      <p>${j === 3 ? 'Défi sur les trois rondes.' : '5 conjugaisons.'} Réussis au moins 4 tours sur 5 pour avancer.</p>
      ${locked ? `<strong>${icon('lock')} Termine d’abord ${progress % 4 === 3 ? 'le défi' : `la ronde ${progress % 4 + 1}`} de l’unité ${Math.floor(progress / 4) + 1}.</strong>` :
        `<button>${step < progress ? 'Rejouer' : j === 3 ? 'Relever le défi' : 'Commencer'} ${icon('play')}</button>`}
    </footer>`;
  gate.querySelector('header button').onclick = () => gate.close();
  const dismiss = () => gate.close();
  window.addEventListener('hashchange', dismiss, { once: true });
  gate.onclose = () => {
    window.removeEventListener('hashchange', dismiss);
    gate.remove();
  };
  if (!locked) {
    gate.querySelector('footer button').onclick = () => {
      gate.close();
      start(i, j);
    };
  }
  fillTable(gate, unit, j);
  document.body.append(gate);
  gate.showModal();
}
