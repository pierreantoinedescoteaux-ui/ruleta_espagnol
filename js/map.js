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
    <button class="city-label" data-city="${i}" data-number="${i+1}"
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

import { medallion, pendingMedal, notePromotion, revealMedal } from './medallion.js';

const medals=['','Bronze','Argent','Or'];
function unitButton(unit,next){
  const button=document.createElement('button');
  button.type='button';
  button.className='path-unit';
  button.dataset.path=unit.id;
  button.dataset.kind=unit.kind;
  button.dataset.medal=unit.medal;
  button.setAttribute('aria-haspopup','dialog');
  const grammar=unit.kind==='grammar';
  const art=grammar ? 'assets/topics/'+unit.art+'.webp' : unit.kind==='topic' && topicArt(unit.id);
  const letters=unit.kind!=='skill'?'✦':unit.irregular?unit.inf.slice(0,2).toUpperCase():'-'+unit.ending.toUpperCase();
  const p=unit.progress;
  const ratio=p?.total ? (p.seen ?? p.done)/p.total : null;
  const token=medallion(unit.medal,art,letters,ratio);
  const label=document.createElement('span');
  label.className='path-label';
  label.textContent=unit.title;
  button.append(token,label);
  let status=medals[unit.medal] || 'Sans médaille';
  if(p){
    const note=document.createElement('span');
    note.className='path-progress';
    if(p.exchange)note.textContent='En situation · '+(p.weak?'à revoir':p.solo?'sans aide':'avec aide');
    else if(grammar)note.textContent=p.done+' / '+p.total+' sans aide'+(p.weak?' · '+p.weak+' à revoir':'');
    else note.textContent='En cours · '+(p.level ? p.seen+' / '+p.total+' vus · '+medals[p.level] : p.done+' %');
    status+=' · '+note.textContent;
    button.append(note);
  }
  button.setAttribute('aria-label',(grammar?'Grammaire · ':'')+unit.title+' · '+status);
  if(next===unit)button.setAttribute('aria-current','step');
  return button;
}

// Join the actual stops after every filter. The tangent is shared between
// adjacent curves so a short city and a long list of verbs both flow.
const bends=[45,74,55,26,42,73,67,34,27,58,74,45,26,32];
// Keep the silhouette of each climate visible even between landmarks.
const palm='<path d="M34 71Q49 45 34 22" fill="none" stroke="#9e593b" stroke-width="7"/><path d="M35 26Q9 26 6 47Q22 31 34 30Q17 46 27 56L38 32Q52 36 62 49Q62 30 41 26Q58 17 73 26Q63 6 40 22Q36 1 19 5L33 22Q10 7 2 28Q18 22 35 26" fill="#1e9665"/><path d="M4 26Q19 14 34 25Q22 24 4 26M42 24Q60 9 72 25Q56 18 42 24M35 24Q33 11 20 6L35 24M42 30Q57 30 61 46Z" fill="#92d953"/><circle cx="35" cy="29" r="4" fill="#ffd045"/>';
const peaks='<path d="M2 63L26 21Q32 11 37 23L45 40L50 29Q54 20 60 32L77 63Z" fill="#539d91"/><path d="M2 63L26 21Q30 14 32 18L31 63M35 63L50 29Q54 22 55 27V63" fill="#92cb9b"/><path fill="#fffaed" d="M19 33L26 20Q31 11 37 23L42 34L31 29L26 34L25 29Z"/>';
const souvenirs=[
  ['mango','maracas'],['flowers','pitaya'],['coffee','flowers'],
  ['guitar','drum'],['laguna','coffee'],['macaw','pitaya']
];
function cityTrail(units,city,add){
  const road=document.createElement('div');
  road.className='unit-road';
  if(!units.length)return road;
  const points=units.map((_,j)=>bends[(j+city*3)%bends.length]);
  const slope=j=>((points[j+1]??points[j])-(points[j-1]??points[j]))/5;
  let d='M'+points[0]+' 0 V40';
  points.forEach((x,j)=>{
    const y=j*100+40;
    if(j)d+=' C'+(points[j-1]+slope(j-1))+' '+(y-59)+' '+(x-slope(j))+' '+(y-41)+' '+x+' '+y;
  });
  road.innerHTML=`<svg class="route-line" viewBox="0 0 100 ${units.length*100}" preserveAspectRatio="none" aria-hidden="true">
    <path d="${d}"/><path d="${d}"/><path d="${d}"/>
  </svg>`;
  units.forEach((unit,j)=>{
    const x=points[j];
    const stop=add(road,unit);
    stop.style.setProperty('--x',x+'%');
    if(j%3!==0){
      const scenery=document.createElement('span');
      scenery.className='route-island';
      scenery.setAttribute('aria-hidden','true');
      scenery.style.left=x>50?'15%':'85%';
      scenery.style.top=((j+.31)*100/units.length)+'%';
      if(j%3===1){
        const img=document.createElement('img');
        img.alt='';
        img.loading='lazy';
        img.src='assets/tour/'+souvenirs[city][Math.floor(j/3)%2]+'.webp';
        scenery.append(img);
      }else if(city===0 || city===4 || city===1 || city===3){
        scenery.innerHTML='<svg viewBox="0 0 80 80"><ellipse cx="41" cy="66" rx="35" ry="8" fill="#2f1a3a33"/>'+(city===1 || city===4 ? peaks : palm)+'</svg>';
      }else scenery.innerHTML='<i></i><i></i><i></i>';
      road.append(scenery);
    }
  });
  return road;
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
      <button id="map-resume">Ma suite</button>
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
    el.closest('.path-city')?.querySelector('.city-fold[aria-expanded=false]')?.click();
    if(el.closest('details'))el.closest('details').open=true;
    el.focus({preventScroll:true});
    el.scrollIntoView({block,behavior:'instant'});
  }
  view.collapsed ??= new Set();
  view.awards?.disconnect();
  view.awards=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.target.isConnected || entry.intersectionRatio<.6 || document.querySelector('dialog[open]'))continue;
      view.awards.unobserve(entry.target);
      revealMedal(entry.target);
    }
  },{threshold:.6,rootMargin:'-64px 0px -80px'});
  // Verb and grammar practice also award medals, without a topic results sheet.
  const previous=view.selected;
  if(previous){
    const changed=rows.find(row=>row.id===previous.id);
    if(changed?.medal>previous.medal)notePromotion(changed.id,changed.medal);
    view.selected=null;
  }
  const targets=new Map();
  function add(parent,unit){
    const button=unitButton(unit,next);
    targets.set(unit.id,button);
    button.onclick=()=>{
      view.anchor=unit.id;
      view.selected={id:unit.id,medal:unit.medal};
      select(unit);
    };
    parent.append(button);
    if(pendingMedal(unit))view.awards.observe(button);
    return button;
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
    section.innerHTML=`<h2><button class="city-fold" type="button" aria-controls="stops-${i}">
      <span><strong lang="es">${cities[i][0]}</strong><small>${count}</small></span>
      ${stamp(i,'unit-stamp')}<i aria-hidden="true"></i></button></h2><div id="stops-${i}"></div>`;
    const fold=section.querySelector('.city-fold');
    const body=section.lastChild;
    // Re-showing a hidden subtree restarts its CSS animations. Consume the
    // reveal on collapse, without touching medals still waiting offscreen.
    function endReveal(container){
      for(const el of container.querySelectorAll('.just-earned'))el.classList.remove('just-earned');
    }
    function expand(open){
      if(!open)endReveal(body);
      if(open)view.collapsed.delete(i);
      else view.collapsed.add(i);
      fold.setAttribute('aria-expanded',String(open));
      body.hidden=!open;
    }
    expand(!view.collapsed.has(i));
    fold.onclick=()=>{
      if(!body.hidden && body.contains(targets.get(view.anchor) || null))view.anchor=null;
      expand(body.hidden);
    };
    body.append(cityTrail(group.main,i,add));
    if(group.extra.length){
      const more=document.createElement('details');
      more.className='path-extra';
      more.innerHTML=`<summary>Autres verbes · ${group.extra.filter(r=>r.medal).length} / ${group.extra.length}</summary>`;
      more.append(cityTrail(group.extra,i,add));
      more.ontoggle=()=>{if(!more.open)endReveal(more)};
      body.append(more);
    }
    map.append(section);
    pin.onclick=()=>city.click();
    city.onclick=()=>{expand(true);jump(fold,'start')};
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
  if(next){
    resume.textContent=next.progress || next!==recommended ? 'Reprendre' : 'Ma suite';
    resume.setAttribute('aria-label',resume.textContent+' · '+next.title);
  }
  resume.disabled=!next;
  resume.onclick=()=>jump(targets.get(next.id));
  if(view.anchor){
    const stop=returnStop(rows,shown,view.anchor) || next;
    jump(targets.get(stop?.id) || picker.button);
  }
}
