import { units } from './course.js';
import { showTable } from './verb-sheet.js';
import { VERBS } from './verbs.js';

const symbols = {
  book: '<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1Zm0 0v14"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 15v2"/>',
  play: '<path fill="currentColor" d="M7 4 20 12 7 20Z"/>',
  pass: '<path d="m4 12 5 5L20 6"/>',
  cup: '<path d="M6 3h12v6a6 6 0 0 1-12 0ZM6 5H2v2q0 5 5 5m11-7h4v2q0 5-5 5M12 15v5M8 21h8"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
};
const icon = name => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
  stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${symbols[name]}</svg>`;
const roundTitle = (unit, j) => j === 3 ? 'Défi final' : unit.rounds[j].title;

// Keep geographic pins exact. The last two coordinates position the larger
// landmark labels in open space around them (400 × 426 Natural Earth frame).
export const cities = [
  ['Cartagena', -75.48, 10.39, 219, 61, 'cartagena'],
  ['Medellín', -75.58, 6.24, 57, 97, 'medellin'],
  ['Salento', -75.57, 4.64, 58, 213, 'salento'],
  ['Cali', -76.53, 3.45, 72, 333, 'cali'],
  ['Bogotá', -74.07, 4.71, 291, 183, 'bogota'],
  ['Leticia', -69.94, -4.21, 192, 385, 'leticia'],
];

export const landmark = i => `assets/cities/${cities[i][5]}.webp`;
function stamp(i, className) {
  return `<img class="${className}" src="${landmark(i)}" width="320" height="320" alt="">`;
}

function overview(progress) {
  const current = Math.min(cities.length - 1, Math.floor(progress / 4));
  const pins = cities.map(([, lon, lat]) => [23 * (lon + 81.5), 23 * (13.2 - lat)]);
  const route = pins.map(([x, y], i) => {
    const [, , , lx, ly] = cities[i];
    const state = progress >= (i + 1) * 4 ? 'visited' : i === current ? 'here' : '';
    return `<g class="${state}" data-pin="${i}">
      <line x1="${lx}" y1="${ly}" x2="${x}" y2="${y}"/>
      <circle class="pin-hit" cx="${x}" cy="${y}" r="16"/>
      <circle cx="${x}" cy="${y}" r="10"/>${state === 'here' ?
        `<g transform="translate(${x} ${y})">
          <circle fill="#ffa761" r="9"/><path d="M-7-5Q-6-18 0-15Q7-17 7-5Z" fill="#ffbb2f" stroke="#392039" stroke-width="2"/>
          <path d="M-13-7Q0-3 13-7" fill="none" stroke="#392039" stroke-width="4" stroke-linecap="round"/>
          <path d="M-3-1v2M3-1v2M-2 4Q0 6 2 4" stroke="#392039" fill="none" stroke-width="2" stroke-linecap="round"/>
        </g>` : `<text x="${x}" y="${y + 4}">${i+1}</text>`}
    </g>`;
  }).join('');
  const labels = cities.map(([name, , , x, y], i) => `
    <button class="city-label" data-city="${i}"
      aria-label="Étape ${i + 1} · ${name} · ${units[i].title}" ${i === current ? 'aria-current="location"' : ''}
      style="left:${100 * x / 400}%;top:${100 * y / 426}%">${stamp(i, "city-stamp")}<span>${name}</span></button>`).join('');
  return `<header class="atlas" id="atlas">
    <div><h1>Colombie</h1><a href="#plaza">Plaza</a></div>
    <nav class="geography" aria-label="Colombie continentale · choisir une ville">
      <img class="relief" width="1000" height="1065" src="assets/terrain.webp" alt="">
      <svg viewBox="0 0 400 426" aria-hidden="true">
        <polyline points="${pins.join(' ')}"/>${route}
      </svg>
      ${labels}
    </nav>
  </header>`;
}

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
    buttons += `<div class="map-row"><button type="button" class="map-stop ${state} ${x > 50 ? 'on-right' : ''}"
        style="--x:${x}%" data-step="${step}" ${state==='lock'?'aria-haspopup="dialog"':''} ${state === 'play' ? 'aria-current="step"' : ''}>
      <span class="map-dot">${icon(j === 3 && state !== 'lock' ? 'cup' : state)}</span>
      <span class="map-caption"><small>${j === 3 ? 'Défi' : `Ronde ${j + 1}`} · ${cue}</small>
        <b>${j === 3 ? unit.title : roundTitle(unit, j)}</b></span>
    </button>
    ${state==='lock'?'':`<button class="map-book" data-book="${step}" aria-haspopup="dialog"
      aria-label="Fiche · ${roundTitle(unit,j)}">${icon('book')}</button>`}
    </div>`;
  }
  return `<section class="map-unit" data-unit="${i}">
    <header tabindex="-1">
      <div><small>Étape 0${i + 1} · ${Math.max(0, Math.min(4, progress - i * 4))}/4</small>
        <h2 lang="es">${cities[i][0]}</h2><b>${unit.title}</b></div>
      ${stamp(i, 'unit-stamp')}
    </header>
    <div class="map-trail"><svg viewBox="0 0 100 400" preserveAspectRatio="none" aria-hidden="true">${curves}</svg>
    ${buttons}</div></section>`;
}

let returningFromRound = false;

export function renderMap(st, start) {
  const map = document.getElementById('v-map');
  const progress = st.course ?? 0;
  const total = units.length * 4;
  map.innerHTML = `${overview(progress)}
    <div class="map-head">
      <button type="button" id="map-top">↑ Carte</button>
      <strong>${progress} / ${total}</strong>
      <button type="button" id="map-resume">${progress < total ? 'Ma ronde' : 'Bilan'} ↓</button>
    </div>
    ${units.map((unit, i) => trail(unit, i, progress)).join('')}
    <p class="map-finish" tabindex="-1">${progress === total ? '¡Bravo! Parcours terminé.' : 'Fin du parcours'}</p>`;
  const target = map.querySelector('[aria-current=step]') || map.querySelector('.map-finish');
  function jump(element, block) {
    element.focus({ preventScroll: true });
    element.scrollIntoView({ block, behavior: 'instant' });
  }
  map.querySelector('#map-top').onclick = () => {
    map.querySelector('[aria-current=location]').focus({ preventScroll: true });
    map.scrollIntoView({ block: 'start' });
  };
  map.querySelector('#map-resume').onclick = () => jump(target, 'center');
  map.querySelectorAll('[data-city]').forEach(button => {
    map.querySelector(`[data-pin="${button.dataset.city}"]`).onclick = () => button.click();
    button.onclick = () => jump(map.querySelector(`[data-unit="${button.dataset.city}"] header`), 'start');
  });
  map.querySelectorAll('[data-step]').forEach(button => {
    const step = Number(button.dataset.step);
    const preview = () => openGate(st, start, Math.floor(step / 4), step % 4);
    if (step > progress) button.onclick = preview;
    else {
      button.onclick = () => {
        returningFromRound = true;
        start(Math.floor(step / 4), step % 4);
      };
      map.querySelector(`[data-book="${step}"]`).onclick = preview;
    }
  });
  if (returningFromRound) jump(target, 'center');
  returningFromRound = false;
}

function fillTable(gate, unit, j) {
  const tabs = gate.querySelector('.gate-verbs');
  const table = gate.querySelector('.verb-sheet');
  const families = unit.rounds.every(round => round.family);
  if (families) tabs.setAttribute('aria-label', 'Familles régulières');
  function show(inf) {
    const verb = VERBS.find(v => v.inf === inf);
    tabs.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.model === inf));
    gate.querySelector('.gate-meaning').textContent = families ? inf + ' · ' + verb.fr : verb.fr;
    showTable(table, inf, unit.tense);
  }
  unit.models.forEach((inf, index) => {
    const button = document.createElement('button');
    button.dataset.model = inf;
    button.textContent = families ? unit.rounds[index].family : inf;
    button.onclick = () => show(inf);
    tabs.append(button);
  });
  show(unit.models.find(inf => unit.rounds[j]?.verbs.includes(inf)) || unit.models[0]);
}

// The active table already derives regular endings for the selected family and tense.
const patterns = [
  [],
  ['Ser indique une identité, estar une situation ou un lieu. Ir signifie aller.', 'À la première personne, retiens notamment hago, pongo, salgo et conozco.', 'Compare puedo et podemos, quiero et queremos.'],
  ['Voy a viajar → Je vais voyager.', '¿Qué vas a pedir? → Tu vas commander quoi ?', 'Vamos a bailar → Nous allons danser.'],
  [],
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
      <small>${cities[i][0]} · ${unit.title}</small>
      <h2 id="gate-title">${roundTitle(unit, j)}</h2>
    </header>
    <div class="gate-body">
      <p>${unit.tip}</p>
      ${patterns[i][j] ? `<p class="gate-pattern">${patterns[i][j]}</p>` : ''}
      <div class="gate-verbs" lang="es" role="group" aria-label="Verbes modèles"></div>
      <h3 class="gate-meaning"></h3>
      <section class="verb-sheet"></section>
    </div>
    <footer>
      <p>${j === 3 ? 'Défi sur les trois rondes.' : '5 conjugaisons.'} Réussis au moins 4 tours sur 5 pour avancer.</p>
      ${locked ? `<strong>${icon('lock')} Termine d’abord ${progress % 4 === 3 ? 'le défi' : `la ronde ${progress % 4 + 1}`} à ${cities[Math.floor(progress / 4)][0]}.</strong>` :
        `<button>${step < progress ? 'Rejouer' : j === 3 ? 'Relever le défi' : 'Commencer'} ${icon('play')}</button>`}
    </footer>`;
  gate.querySelector('header button').onclick = () => gate.close();
  const dismiss = () => gate.close();
  window.addEventListener('hashchange', dismiss, { once: true });
  gate.onclose = () => {
    window.speechSynthesis?.cancel();
    window.removeEventListener('hashchange', dismiss);
    gate.remove();
  };
  if (!locked) {
    gate.querySelector('footer button').onclick = () => {
      gate.close();
      returningFromRound = true;
      start(i, j);
    };
  }
  fillTable(gate, unit, j);
  document.body.append(gate);
  gate.showModal();
}
