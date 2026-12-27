import { tourTicket } from './chiva.js';
import { multiSelect } from './filter-menu.js';
import { courseProgress, units } from './course.js';
import { passedRound } from './store.js';
import { showTable } from './verb-sheet.js';
import { VERBS } from './verbs.js';

const symbols = {
  book: '<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1Zm0 0v14"/>',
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
  ['Medellín', -75.58, 6.24, 62, 97, 'medellin'],
  ['Salento', -75.57, 4.64, 58, 213, 'salento'],
  ['Cali', -76.53, 3.45, 72, 333, 'cali'],
  ['Bogotá', -74.07, 4.71, 291, 183, 'bogota'],
  ['Leticia', -69.94, -4.21, 192, 385, 'leticia'],
];

export const landmark = i => `assets/cities/${cities[i][5]}.webp`;
function stamp(i, className) {
  return `<img class="${className}" src="${landmark(i)}" width="320" height="320" alt="">`;
}

function overview({current:step, scores}, labelsByCity=units) {
  const current = Math.floor(step / 4);
  const pins = cities.map(([, lon, lat]) => [23 * (lon + 81.5), 23 * (13.2 - lat)]);
  const route = pins.map(([x, y], i) => {
    const [, , , lx, ly] = cities[i];
    const state = scores[i] === 4 ? 'visited' : i === current ? 'here' : '';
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
      aria-label="Étape ${i + 1} · ${name} · ${labelsByCity[i].title}" ${i === current ? 'aria-current="location"' : ''}
      style="left:${100 * x / 400}%;top:${100 * y / 426}%">${stamp(i, "city-stamp")}
      <span>${name}<small>${labelsByCity[i].title}</small></span></button>`).join('');
  return `<header class="atlas" id="atlas">
    <div><h1>Colombie</h1><a href="#plaza">Situations</a></div>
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
function trail(unit, i, st, {current, scores, done}) {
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
    const passed = j < 4 && passedRound(st,step);
    const traced = j === 4 ? scores[i] === 4 : (passed || step === current) && (!j || passedRound(st,step-1));
    curves += `<path class="${traced ? 'traced' : ''}" vector-effect="non-scaling-stroke"
      d="M${stops[j]} ${y} C${stops[j]} ${half} ${x} ${half} ${x} ${end}"/>`;
    if (j === 4) break;
    const state = passed ? 'pass' : step === current && !done ? 'play' : 'open';
    const cue = passed ? (j === 3 ? ' · Réussi' : ' · Réussie') : state === 'play' ? ' · À toi' : '';
    const title = j === 3 ? unit.title : roundTitle(unit,j);
    buttons += `<div class="map-row"><button type="button" class="map-stop ${state} ${x > 50 ? 'on-right' : ''}"
        style="--x:${x}%" data-step="${step}" ${state === 'play' ? 'aria-current="step"' : ''}>
      <span class="map-dot">${icon(passed ? 'pass' : j === 3 ? 'cup' : 'play')}</span>
      <span class="map-caption"><small>${j === 3 ? 'Défi' : `Ronde ${j + 1}`}${cue}</small>
        <b>${title.replace(/-[AEI]R\b/,'<span>$&</span>')}</b></span>
    </button>
    <button class="map-book" data-book="${step}" aria-haspopup="dialog"
      aria-label="Fiche · ${unit.title} · ${roundTitle(unit,j)}">${icon('book')}</button>
    </div>`;
  }
  return `<section class="map-unit" data-unit="${i}">
    <header tabindex="-1">
      <div><small>Étape 0${i + 1} · ${scores[i]}/4</small>
        <h2 lang="es">${cities[i][0]}</h2><b>${unit.title}</b></div>
      ${stamp(i, 'unit-stamp')}
    </header>
    <div class="map-trail"><svg viewBox="0 0 100 400" preserveAspectRatio="none" aria-hidden="true">${curves}</svg>
    ${buttons}</div></section>`;
}

export function renderMap(st, start, chooseTense, returnStep) {
  const map = document.getElementById('v-map');
  const progress = courseProgress(st);
  map.innerHTML = `${overview(progress)}
    <a href="#carte" class="route-swap">‹ Parcours des unités</a>
    <div class="map-head">
      <button type="button" id="map-top">↑ Carte</button>
      <button type="button" id="map-tense" aria-haspopup="dialog" aria-label="Choisir un temps">Temps</button>
      <strong>${progress.count} / ${progress.total}</strong>
      <button type="button" id="map-resume">${progress.done ? 'Bilan' : 'Ma ronde'} ↓</button>
    </div>
    ${units.map((unit, i) => trail(unit, i, st, progress)).join('')}
    <p class="map-finish" tabindex="-1">${progress.done ? '¡Bravo! Parcours terminé.' : 'Fin du parcours'}</p>`;
  const target = map.querySelector('[aria-current=step]') || map.querySelector('.map-finish');
  function jump(element, block) {
    element.focus({ preventScroll: true });
    element.scrollIntoView({ block, behavior: 'instant' });
  }
  map.querySelector('#map-top').onclick = () => {
    map.querySelector('[aria-current=location]').focus({ preventScroll: true });
    map.scrollIntoView({ block: 'start' });
  };
  map.querySelector('#map-tense').onclick = chooseTense;
  map.querySelector('#map-resume').onclick = () => jump(target, 'center');
  map.querySelectorAll('[data-city]').forEach(button => {
    map.querySelector(`[data-pin="${button.dataset.city}"]`).onclick = () => button.click();
    button.onclick = () => jump(map.querySelector(`[data-unit="${button.dataset.city}"] header`), 'start');
  });
  map.querySelectorAll('[data-step]').forEach(button => {
    const step = Number(button.dataset.step);
    const i = Math.floor(step / 4), j = step % 4;
    button.onclick = () => start(i,j);
    map.querySelector(`[data-book="${step}"]`).onclick = () => openGate(st,start,i,j);
  });
  if (returnStep != null) jump(map.querySelector(`[data-step="${returnStep}"]`) || target, 'center');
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
  const step = 4 * i + j;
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
      <p>${j === 3 ? 'Les trois rondes' : '5 conjugaisons'} · Objectif 4/5</p>
      <button>${passedRound(st,step) ? 'Rejouer' : j === 3 ? 'Relever le défi' : 'Commencer'} ${icon('play')}</button>
    </footer>`;
  gate.querySelector('header button').onclick = () => gate.close();
  const dismiss = () => gate.close();
  window.addEventListener('hashchange', dismiss, { once: true });
  gate.onclose = () => {
    window.speechSynthesis?.cancel();
    window.removeEventListener('hashchange', dismiss);
    gate.remove();
  };
  gate.querySelector('footer button').onclick = () => {
    gate.close();
    start(i, j);
  };
  fillTable(gate, unit, j);
  document.body.append(gate);
  gate.showModal();
}

// Keep the original 24 rounds on their own route. This view only reads the
// existing topic, conjugation and rule records and opens their normal screens.
import { unitPath, routeView, returnStop } from './unit-path.js';
import { topicArt } from './topic-art.js';

const medals=['','Bronze','Argent','Or'];
function unitButton(unit,next,grammarOnly){
  const button=document.createElement('button');
  button.type='button';
  button.className='path-unit';
  button.dataset.path=unit.id;
  button.dataset.kind=unit.kind;
  button.dataset.medal=unit.medal;
  button.setAttribute('aria-haspopup','dialog');
  const grammar=unit.kind==='grammar';
  const art=grammar ? 'assets/topics/'+unit.art+'.webp' : unit.kind==='topic' && topicArt(unit.id);
  button.innerHTML='<span class="path-token" aria-hidden="true"></span><span class="path-label"></span><span class="path-arrow" aria-hidden="true">›</span>';
  const token=button.firstChild;
  if(art){
    const img=document.createElement('img');
    img.alt='';
    img.src=art;
    token.append(img);
  }else if(unit.kind==='skill'){
    token.textContent=unit.irregular?unit.inf.slice(0,2).toUpperCase():'-'+unit.ending.toUpperCase();
  }else token.innerHTML=icon('book');
  const label=button.querySelector('.path-label');
  label.textContent=unit.title;
  if(grammar && !grammarOnly){
    const kind=document.createElement('small');
    kind.className='path-kind';
    kind.textContent='Grammaire';
    label.prepend(kind);
  }
  if(unit.medal){
    const badge=document.createElement('small');
    badge.className='path-medal';
    badge.textContent=['','I','II','III'][unit.medal];
    badge.title=medals[unit.medal];
    badge.setAttribute('aria-hidden','true');
    token.append(badge);
  }
  let status=medals[unit.medal] || 'Sans médaille';
  if(unit.progress?.exchange){
    const note=document.createElement('small');
    note.className='path-progress';
    note.textContent='En situation · '+(unit.progress.weak?'à revoir':unit.progress.solo?'sans aide':'avec aide');
    label.append(note);
    status+=' · '+note.textContent;
  }else if(unit.progress){
    const {done,seen,total,level}=unit.progress;
    const part=grammar ? done+' / '+total+' sans aide' :
      level ? seen+' / '+total+' vus · '+medals[level] : done+' %';
    const note=document.createElement('small');
    note.className='path-progress';
    note.textContent=grammar?part:'En cours · '+part;
    if(grammar && unit.progress.weak)note.textContent+=' · '+unit.progress.weak+'\u00a0à\u00a0revoir';
    const meter=document.createElement('progress');
    meter.max=total;meter.value=seen ?? done;
    meter.setAttribute('aria-label',part);
    note.append(meter);
    label.append(note);
    status+=' · '+note.textContent;
  }
  button.setAttribute('aria-label',(grammar?'Grammaire · ':'')+unit.title+' · '+status);
  if(next===unit)button.setAttribute('aria-current','step');
  return button;
}
export function renderUnitMap(st,select,chooseTense,view){
  const map=document.getElementById('v-map');
  // Search moves between page headers. A filter or a closed lesson can
  // repaint this view without triggering the router that normally moves it.
  const search=map.querySelector('#app-search');
  const rows=unitPath(st);
  const {groups,next:recommended,shown}=routeView(rows,view.filter,view.omit);
  const pending=st.settings.ruleSession?.goal?.lesson;
  const next=shown.find(unit=>unit.kind==='grammar' && unit.lesson===pending) ||
    shown.find(unit=>unit.kind==='grammar' && unit.id===view.anchor && !unit.medal) || recommended;
  const current=next?.city ?? groups.findIndex(g=>g.units.length);
  const scores=groups.map((g,i)=>rows.some(r=>r.city===i && r.medal<3)?0:4);
  map.innerHTML=overview({current:Math.max(current,0)*4,scores},groups)+
    `<div class="map-head unit-head">
      <button id="map-top" aria-label="Revenir à la carte">↑ Carte</button>
      <select name="map-filter" aria-label="Filtrer les unités"><option value="">Toutes</option><option value="topic">Thèmes</option><option value="skill">Conjugaison</option><option value="grammar">Grammaire</option><option value="started">En cours</option><option value="new">Sans médaille</option><option value="unfinished">À finir</option><option value="gold">Or</option></select>
      <button id="map-resume">Suite ↓</button>
    </div>
    <details class="map-key"><summary>Mes médailles · ${rows.filter(r=>r.medal).length} / ${rows.length}</summary>
      <p>Une unité reprend tes résultats. Tu peux ouvrir chaque étape dans l’ordre de ton choix.</p>
      <p><b>Thèmes</b> · Bronze quand toutes les fiches ont été travaillées et que 80 % sont acquises à 60 % ou produites sans aide. Argent et Or demandent aussi de la pratique espacée.</p>
      <p><b>Verbes</b> · Bronze quand tu peux avancer, Argent après rappel de chaque personne, Or après mémorisation durable.</p>
      <p><b>Grammaire</b> · Bronze après un exemple réussi sans aide, Argent pour la règle en autonomie, Or quand elle est ancrée.</p>
      <p>À finir regroupe les unités sans médaille d’or.</p>
    </details>`;
  if(search)map.querySelector('.atlas > div').append(search);
  const controls=map.querySelector('.unit-head');
  tourTicket(map,controls);
  const filter=controls.querySelector('select');
  const picker=multiSelect(filter,view.filter,(values,omit)=>{
    view.filter=values;
    view.omit=omit;
    view.anchor=null;
    renderUnitMap(st,select,chooseTense,view);
    const field=map.querySelector('.unit-head .verb-select');
    field.focus({preventScroll:true});
    field.closest('.unit-head').scrollIntoView({block:'start'});
  },document,{direct:true,tri:true,excluded:view.omit});
  function jump(el,block='center'){
    if(!el)return;
    if(el.closest('details'))el.closest('details').open=true;
    el.focus({preventScroll:true});
    el.scrollIntoView({block,behavior:'instant'});
  }
  const grammarOnly=picker.values().length===1 && picker.matches('grammar');
  const targets=new Map();
  function add(parent,unit){
    const button=unitButton(unit,next,grammarOnly);
    targets.set(unit.id,button);
    button.onclick=()=>{
      view.anchor=unit.id;
      select(unit);
    };
    parent.append(button);
  }
  groups.forEach((group,i)=>{
    const city=map.querySelector(`[data-city="${i}"]`);
    const pin=map.querySelector(`[data-pin="${i}"]`);
    city.disabled=!group.units.length;
    if(city.disabled){pin.style.pointerEvents='none';return}
    const section=document.createElement('section');
    section.className='map-unit path-city';
    section.dataset.unit=i;
    const earned=group.main.filter(r=>r.medal).length;
    const count=group.main.length ? earned+' / '+group.main.length+(group.main.length===1?' médaille':' médailles') : 'Autres verbes';
    section.innerHTML=`<header tabindex="-1"><div><small>${i+1} / ${groups.length} · ${count}</small>
        <h2 lang="es">${cities[i][0]}</h2><b>${group.title}</b></div>${stamp(i,'unit-stamp')}</header>
        <div class="unit-road"></div>`;
    const road=section.lastChild;
    for(const unit of group.main)add(road,unit);
    if(group.extra.length){
      const more=document.createElement('details');
      more.className='path-extra';
      more.innerHTML=`<summary>Autres verbes · ${group.extra.filter(r=>r.medal).length} / ${group.extra.length}</summary>`;
      for(const unit of group.extra)add(more,unit);
      section.append(more);
    }
    map.append(section);
    pin.onclick=()=>city.click();
    city.onclick=()=>jump(section.firstChild,'start');
  });
  if(!shown.length){
    const empty=document.createElement('p');
    empty.className='map-finish';
    empty.textContent='Aucune étape avec ces filtres.';
    map.append(empty);
  }
  const end=document.createElement('div');
  end.className='route-tools';
  end.innerHTML='<button id="map-tense">Choisir un temps</button><a class="route-swap" href="#rondes">24 rondes de conjugaison ›</a>';
  map.append(end);
  end.firstChild.onclick=chooseTense;
  controls.querySelector('#map-top').onclick=()=>{
    map.querySelector('[aria-current=location]:enabled, .city-label:enabled')?.focus({preventScroll:true});
    map.scrollIntoView({block:'start'});
  };
  const resume=controls.querySelector('#map-resume');
  if(next && next!==recommended)resume.textContent='Reprendre';
  resume.disabled=!next;
  resume.onclick=()=>jump(targets.get(next.id));
  if(view.anchor){
    const stop=returnStop(rows,shown,view.anchor) || next;
    jump(targets.get(stop?.id) || picker.button);
  }
}
