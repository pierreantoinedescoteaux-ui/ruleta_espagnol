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

// Coordinates use the same equirectangular projection as assets/colombia.svg.
// Offset the tappable names from the pins so even the closest cities have 44px targets.
export const cities = [
  // name, longitude, latitude, label edge x/y in the 400 × 426 viewBox
  ['Cartagena', -75.48, 10.39, 203, 67],
  ['Medellín', -75.58, 6.24, 100, 120],
  ['Salento', -75.57, 4.64, 101, 190],
  ['Cali', -76.53, 3.45, 81, 262],
  ['Bogotá', -74.07, 4.71, 256, 188],
  ['Leticia', -69.94, -4.21, 198, 382],
];

// A single illustrated stamp for each stop, reused on the atlas and the chapter heading.
const stamps = [
  // Cartagena · Torre del Reloj
  `<path fill="#ffc848" d="M8 84V58H36V31H64V58H92V84Z"/>
   <path fill="#e57624" d="M29 33L50 5 71 33ZM55 33H64V58H55ZM8 58H92V64H8Z"/>
   <path fill="#fff5d5" d="M32 30H68V35H32ZM33 54H67V59H33Z"/>
   <path fill="#182e73" d="M15 84V74a8 8 0 0 1 16 0V84ZM39 84V72a11 11 0 0 1 22 0V84ZM69 84V74a8 8 0 0 1 16 0V84Z"/>
   <circle cx="50" cy="45" r="8" fill="white"/><path d="M50 39V45L55 46" fill="none"/> `,
  // Medellín · hillside cable car
  `<path d="M2 33L96 6M36 20L44 32V43H58" fill="none" stroke-width="5"/>
   <path d="M30 19L51 13" stroke-width="9" stroke="#182e73"/>
   <rect x="17" y="36" width="67" height="49" rx="15" fill="#da2158"/>
   <path fill="#6ee5ee" d="M26 61V50Q26 43 33 43H68Q75 43 75 51V61Z"/>
   <path d="M43 43V60M59 43V60M18 69H83" stroke-width="4"/>
   <path d="M22 75H80" stroke-width="4" stroke="#ffbb2f"/> `,
  // Salento · wax palms
  `<path fill="#4cb664" d="M4 83Q29 36 61 65Q76 62 91 84Z"/>
   <path d="M34 81Q45 40 36 22M70 82Q62 42 73 36" fill="none" stroke="#944326" stroke-width="5"/>
   <path fill="#129668" d="M36 23Q16 17 8 37Q9 18 26 15Q14 12 8 17Q19 2 34 14Q39 5 56 7L44 17Q64 18 64 36Q54 22 36 23Z"/>
   <path fill="#c7de38" d="M72 37Q58 34 51 49Q50 34 64 31L56 25Q68 22 73 30Q85 18 93 28L81 31Q95 32 96 48Z"/> `,
  // Cali · salsa drums
  `<g transform="rotate(-11 30 60)">
     <path d="M11 27Q6 64 23 86H43Q54 49 49 27Z" fill="#f45247"/>
     <path d="M15 56H47M18 63H46" stroke="#ffd02e" stroke-width="5"/>
     <ellipse cx="30" cy="27" rx="20" ry="8" fill="#fff4c6"/>
    </g>
    <path d="M51 45Q46 65 61 85H78Q89 65 86 45Z" fill="#057e8a"/>
    <ellipse cx="68" cy="45" rx="19" ry="7" fill="#fff4c6"/>
    <path d="M64 23V11L83 5V19" stroke-width="4" fill="none"/>
    <g fill="#182e73"><ellipse cx="59" cy="23" rx="6" ry="4"/><ellipse cx="78" cy="19" rx="6" ry="4"/></g>`,
  // Bogotá · Monserrate
  `<path d="M3 85L41 33 60 35 97 85Z" fill="#19a378"/>
    <path d="M16 85L48 49H61L35 85" fill="#9fd753"/>
    <path fill="#fff7df" d="M27 48V17L36 9 45 17V27H69V48Z"/>
    <path fill="#c92259" d="M42 29L57 16 76 29ZM25 17L36 7 48 17Z"/>
    <path d="M32 27H39M48 48V40a6 6 0 0 1 12 0V48Z" fill="#182e73"/>
    <path d="M49 57L68 65 45 74 65 85" fill="none" stroke="#ffe68e" stroke-width="5"/>`,
  // Leticia · macaw
  `<path d="M42 49L3 88 45 74" fill="#166cb5"/>
    <path d="M34 75Q19 67 33 36Q42 2 68 12Q84 18 75 47Q70 79 34 75Z" fill="#ee3752"/>
    <ellipse cx="62" cy="31" rx="13" ry="15" fill="#fffae4"/>
    <path d="M75 25Q99 28 85 52Q81 40 70 42Z" fill="#ffb829"/>
    <circle cx="64" cy="28" r="3" fill="#182e73"/>
    <path d="M12 74Q34 23 54 51Q64 70 12 74Z" fill="#ffca28"/>
    <path d="M11 75Q26 53 52 58Q47 73 11 75Z" fill="#007ea9"/>
    <path d="M30 84H86M53 75V83M62 73V83" stroke-width="5"/>`,
];
function stamp(i, className) {
  return `<svg class="${className}" viewBox="0 0 100 100" aria-hidden="true">
    <g stroke="#182e73" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${stamps[i]}</g>
  </svg>`;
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
          <circle fill="#ffa761" r="9"/><path d="M-7-5Q-6-18 0-15Q7-17 7-5Z" fill="#ffbb2f" stroke="#182e73" stroke-width="2"/>
          <path d="M-13-7Q0-3 13-7" fill="none" stroke="#182e73" stroke-width="4" stroke-linecap="round"/>
          <path d="M-3-1v2M3-1v2M-2 4Q0 6 2 4" stroke="#182e73" fill="none" stroke-width="2" stroke-linecap="round"/>
        </g>` : `<text x="${x}" y="${y + 4}">${i+1}</text>`}
    </g>`;
  }).join('');
  const labels = cities.map(([name, , , x, y], i) => `
    <button class="city-label ${x < pins[i][0] ? 'west' : ''}" data-city="${i}"
      aria-label="Étape ${i + 1} · ${name} · ${units[i].title}" ${i === current ? 'aria-current="location"' : ''}
      style="left:${100 * x / 400}%;top:${100 * y / 426}%">${stamp(i, "city-stamp")}<span>${name}</span></button>`).join('');
  return `<header class="atlas" id="atlas">
    <div><h1>Mon voyage</h1><a href="#plaza">La plaza</a></div>
    <p>Choisis une ville pour découvrir ses leçons.</p>
    <nav class="geography" aria-label="Colombie continentale · choisir une ville">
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
      <span class="map-dot">${icon(j === 3 ? 'cup' : state)}</span>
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
  function show(inf) {
    const verb = VERBS.find(v => v.inf === inf);
    tabs.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.textContent === inf));
    gate.querySelector('.gate-meaning').textContent = verb.fr;
    showTable(table, inf, unit.tense);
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
      <small>${cities[i][0]} · ${unit.title}</small>
      <h2 id="gate-title">${roundTitle(unit, j)}</h2>
    </header>
    <div class="gate-body">
      <p>${unit.tip}</p>
      ${j < 3 ? `<p class="gate-pattern">${patterns[i][j]}</p>` : ''}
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
