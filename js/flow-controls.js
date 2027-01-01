import { multiSelect } from './verb-filters.js';
import { sprintAvailability } from './sprint-plan.js';
import { allows, flowModes } from './group-practice.js';
import { miniature } from './topic-art.js';
import { flowChoices, activeFilters } from './flow.js';
import { fastMin, paces, levelNames } from './levels.js';
import { TENSES } from './verbs.js';
import { localSettings } from './quick-settings.js';
import { pauseVoice } from './voice-input.js';

const titleCase = text => text.charAt(0).toUpperCase() + text.slice(1);
const tenseName = key => titleCase(TENSES[key].fr.split(' (')[0]);

function add(parent, tag, cls, text = '') {
  const el = document.createElement(tag);
  el.className = cls;
  el.textContent = text;
  parent.append(el);
  return el;
}

function action(parent, cls, label, run, icon) {
  const button = add(parent, 'button', cls, label);
  button.type = 'button';
  if (icon) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    const use = document.createElementNS(svg.namespaceURI, 'use');
    use.setAttribute('href', 'assets/symbols.svg#' + icon);
    svg.setAttribute('aria-hidden', 'true');
    svg.append(use);
    button.prepend(svg);
    button.setAttribute('aria-haspopup','dialog');
  }
  button.onclick = () => {
    pauseVoice();
    window.speechSynthesis?.cancel();
    run();
  };
  return button;
}

const criteria = {words:'Mots', phrases:'Phrases', talk:'Dialogue', sprint:'Sprint'};
const target = stage => Math.ceil(stage.total * (stage.level === 1 ? .8 : .85));

// One arc per level. Partial arcs show independent mastery. Only a level
// confirmed by the learning engine gets a completely filled arc.
function drawRing(ring, info) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 68 68');
  svg.setAttribute('aria-hidden','true');
  for (const stage of info.stages) {
    const fill = stage.earned ? 1 : Math.min(.94, stage.mastered / Math.max(1,target(stage)));
    for (const base of [true,false]) {
      if (!base && !fill) continue;
      const segment = document.createElementNS(ns,'circle');
      const length = 29 * (base ? 1 : fill);
      const attrs = {cx:34,cy:34,r:30,pathLength:100,
        transform:'rotate(' + (120 * (stage.level-1) - 82) + ' 34 34)',
        'stroke-dasharray':length + ' 100', opacity:base ? .28 : 1};
      for (const [key,value] of Object.entries(attrs)) segment.setAttribute(key,value);
      segment.style.stroke = 'var(--arc-' + stage.level + ')';
      svg.append(segment);
    }
  }
  ring.querySelector('svg')?.remove();
  ring.append(svg);
  ring.classList.toggle('needs-review',!!info.review);
}

export function topicRing(button,info) {
  let ring = button.querySelector('.topic-ring');
  if (!ring) {
    const art = button.querySelector('img');
    ring = document.createElement('span');
    ring.className = 'topic-ring';
    art.before(ring);
    ring.append(art);
  }
  drawRing(ring,info);
  const earned = info.stages.filter(s=>s.earned).length;
  const status = earned + (earned === 1 ? ' niveau validé' : ' niveaux validés') +
    (info.review ? ' · Révision conseillée' : '');
  button.title = status;
  button.setAttribute('aria-description',levelNames[info.level]+' · '+status);
}

function renderStage(panel,info,vocabularyOnly) {
  panel.replaceChildren();
  const stage = info.stages.find(s=>s.level===(info.level || info.recommended)) || info.stages.at(-1);
  const {level,total,covered,mastered,earned,days,fast} = stage;
  const required = target(stage);
  const previous = info.stages.find(s=>s.level<level && !s.earned);
  const remaining = required-mastered;
  const message = previous ? 'Valide d’abord le niveau ' + previous.level + '.'
    : earned ? (info.review ? 'Niveau validé. Revois les mots fragiles.' : 'Niveau validé !')
    : covered<total ? 'Découvre les mots restants en mode Mots.'
    : remaining>0 ? 'Entraîne-toi sans indice en mode De mémoire.'
    : vocabularyOnly ? 'Réussis sans aide sur 3 jours différents.'
    : 'Réussis sans aide sur 3 jours différents ou relève le défi des quatre modes.';
  if (!info.level && info.recommended) add(panel,'p','', 'En libre, seuls les mots du prochain niveau comptent pour le valider.');
  if (info.review && !earned) add(panel,'p','level-review','Le point rose signale des mots à revoir.');
  if(!info.level)add(panel,'strong','',levelNames[level]);
  add(panel,'p','level-tip',message);
  const counts = add(panel,'dl','level-counts');
  function metric(label,value) {
    add(counts,'dt','',label);
    add(counts,'dd','',value);
  }
  metric('Mots essayés',covered + ' / ' + total);
  metric(level===1?'Acquis ou produits':'Produits sans aide',mastered + ' / ' + total);
  add(panel,'p','level-rule','Objectif · Tous essayés et au moins ' + required +
    (level===1?' acquis à 60 % ou produits (':' produits sans aide (') + (level===1 ? 80 : 85) + ' %).');
  if (level>1) {
    const checks = Object.keys(criteria).filter(key=>fast[key]).length;
    add(panel,'strong','level-extra',vocabularyOnly?'En plus':'En plus, au choix');
    add(panel,'p','',Math.min(days,3) + ' / 3 jours de production sans aide');
    if(vocabularyOnly)return;
    add(panel,'p','', 'ou 95 % dès le premier essai dans chaque mode (20 réponses récentes au plus).');
    const list = add(panel,'ul','level-challenge');
    for (const [key,name] of Object.entries(criteria)) {
      const min = fastMin[key];
      const entry = add(list,'li',fast[key] ? 'passed' : '', name);
      const n = stage.samples[key];
      add(entry,'b','',fast[key] ? '✓' : n < min ? n+' / '+min : stage.rates[key]+' %');
      entry.setAttribute('aria-label',name + (fast[key] ? ' · validé' : ' · ' + n + ' essais, minimum ' + min));
    }
    add(panel,'p','level-rule',checks + ' / 4 modes validés · minimum par mode');
  }
  if (info.recommended !== info.level) add(panel,'p','level-suggestion','Conseillé · ' + levelNames[info.recommended]);
}

function levelControls(controls,onLevel,vocabularyOnly) {
  const row = add(controls,'div','flow-level-row');
  row.hidden = true;
  const select = add(row,'select','flow-level');
  select.setAttribute('aria-label','Niveau de pratique');
  for (const n of [1,2,3,0]) select.add(new Option(levelNames[n],String(n)));
  const details = add(row,'details','flow-detail');
  const toggle = add(details,'summary','');
  const ring = add(toggle,'span','topic-ring');
  const label=add(toggle,'span','','Progrès');
  details.append(select);
  const panel = add(details,'div','level-sheet');
  function quiet() {
    pauseVoice();
    window.speechSynthesis?.cancel();
  }
  select.onpointerdown = quiet;
  select.onchange = () => {
    quiet();
    details.open = false;
    onLevel(Number(select.value));
  };
  let current;
  details.ontoggle = () => {
    if (details.open) {
      quiet();
      renderStage(panel,current,vocabularyOnly);
    }
  };
  return info => {
    current = info;
    row.hidden = false;
    select.value = select.dataset.flowLevel = String(info.level);
    drawRing(ring,info);
    label.textContent=levelNames[info.level];
    toggle.setAttribute('aria-label',label.textContent+' · Progrès et niveau');
    toggle.title = info.review ? 'Révision conseillée' : 'Progression par niveau';
    toggle.setAttribute('aria-description',toggle.title);
    if (details.open) renderStage(panel,info,vocabularyOnly);
  };
}

export function flowControls({dialog,body,pack,st,save,topic,vocabularyOnly,adaptive=()=>false,guided=()=>false,onMode,getSupply,onPlacement,onBook,onSprint,onSettings,onLevel}) {
  const title = dialog.querySelector('header strong');
  title.prepend(miniature(pack.artId || pack.id));

  const controls = document.createElement('div');
  controls.className = 'flow-controls';
  body.prepend(controls);
  const subset=pack.practiceItems;
  const updateLevel = subset ? ()=>{} : levelControls(controls,onLevel,vocabularyOnly && !pack.social?.length);
  if(subset && !pack.reviewOnly)add(controls,'small','flow-subset',
    (pack.placementOnly?'Sélection · ':'Filtre · ')+subset.length+(pack.placementOnly || subset.some(c=>c.pos!=='Verbe')?' fiche':' verbe')+(subset.length>1?'s':''));
  const row = add(controls,'div','flow-bar');
  const selector = add(row,'select','flow-mode');
  // Keep the mode registry for legacy links. Only the multiple-choice
  // editor is presented, shared between the compact row and its menu.
  selector.hidden=true;
  selector.setAttribute('aria-label','Mode de pratique');
  const allCards=subset || pack.items.concat(pack.extraWords || []);
  for (const [value,{label}] of Object.entries(flowModes)) {
    if(vocabularyOnly && !allows(pack,allCards,value))continue;
    selector.add(new Option(label,value));
  }
  if(onPlacement)selector.add(new Option('Tester mes acquis','placement'));
  let chosen=pack.selectedModes || [];
  const compose=action(row,'flow-compose','＋',()=>editModes(options.hidden));
  compose.title='Combiner les exercices';
  compose.setAttribute('aria-label',compose.title);
  const options=add(controls,'section','flow-options');
  options.hidden=true;
  const checks=[];
  for(const item of selector.options){
    if(['mix','placement'].includes(item.value))continue;
    const label=add(options,'label','');
    const check=add(label,'input','');
    check.type='checkbox';
    check.value=item.value;
    label.append(item.text);
    checks.push([check,item]);
    check.onchange=()=>applyModes.disabled=!checks.some(([c])=>c.checked && !c.disabled);
  }
  compose.hidden=checks.length<2;
  function dismissMenu(){
    const sheet=options.closest('dialog');
    if(sheet && sheet!==dialog)sheet.close();
  }
  const applyModes=action(options,'apply-modes','Pratiquer',()=>{
    dismissMenu();
    const list=checks.filter(([c])=>c.checked && !c.disabled).map(([c])=>c.value);
    chosen=list.length>1 ? list : [];
    editModes(false);
    onMode(chosen.length?'mix':list[0],[],chosen);
  });
  const reset=action(options,'reset-modes','Mix complet',()=>{
    dismissMenu();
    editModes(false);
    onMode('mix',[],[]);
  });
  if(onPlacement)action(options,'test-modes','Tester mes acquis',()=>{
    dismissMenu();
    editModes(false);
    onPlacement();
  });
  function editModes(open){
    options.hidden=!open;
    reset.hidden=!chosen.length && selector.value==='mix';
    compose.setAttribute('aria-expanded',String(open));
    if(!open)return;
    showPicker(false);
    const current=selector.value==='mix' ? chosen : [selector.value];
    for(const [c,item] of checks){
      c.disabled=item.disabled;
      c.parentElement.hidden=item.disabled;
      c.checked=current.includes(c.value) && !c.disabled;
    }
    applyModes.disabled=!checks.some(([c])=>c.checked);
  }
  const speed=action(row,'flow-pace','',()=>showPicker(picker.hidden));
  speed.innerHTML='<svg viewBox="0 0 28 24" aria-hidden="true"><path d="M3 20a12 12 0 1 1 22 0M6 8l2 2m6-5v2m8 1-2 2"/><path class="pace-needle" d="M14 17V9"/><circle cx="14" cy="17" r="1.5"/></svg>';
  const book = action(row,'flow-book','Carnet',onBook,'book-open');
  book.title = 'Carnet du thème';
  const sprint=action(row,'flow-sprint','Sprint',onSprint,'music-notes');

  const multiplier=add(speed,'span','pace-now');
  multiplier.setAttribute('aria-hidden','true');
  const ratio=n=>'×'+(n/4).toLocaleString('fr-FR',{maximumFractionDigits:2});
  const picker=add(controls,'div','pace-picker');
  const paceTitle=add(picker,'strong','');
  const choices=add(picker,'div','pace-choices');
  const labels=['Doux','Normal','Rapide'];
  paces.forEach((size,i)=>{
    const button=action(choices,'',labels[i],()=>setPace(size));
    button.dataset.pace=String(size);
    add(button,'b','',String(size));
  });
  const remaining=add(picker,'small','');
  function showPicker(open){
    picker.hidden=!open;
    speed.setAttribute('aria-expanded',String(open));
    const n=topic.pace();
    const label=selector.value==='talk'?'Prochain lot · '+n+'/10':guided()?'Nouveautés · '+n+'/10':n+' nouveau'+(n>1?'x mots':' mot')+' sur 10 questions';
    multiplier.textContent=ratio(n);
    speed.title=label;
    speed.setAttribute('aria-label','Rythme · '+label);
    speed.style.setProperty('--angle',(n-5)*18+'deg');
    if(!open)return;
    editModes(false);
    paceTitle.textContent=label;
    for(const button of choices.children)button.setAttribute('aria-pressed',String(Number(button.dataset.pace)===n));
    const {here,later}=getSupply(selector.value);
    const count=here+later;
    remaining.textContent=count ? count+' mot'+(count>1?'s':'')+' à découvrir'+
      (later?' dont '+later+' aux niveaux suivants.':'.') : 'Tous les mots ont été vus. Place aux révisions !';
  }
  showPicker(false);
  controls.addEventListener('keydown',event=>{
    if(event.key==='Escape' && !options.hidden){
      event.preventDefault();
      editModes(false);
      compose.focus();
    }else if(event.key==='Escape' && !picker.hidden){
      event.preventDefault();
      showPicker(false);
      speed.focus();
    }
  });
  const filters = add(controls,'div','flow-filters');
  const summary = add(filters,'span','');
  // Show the current level next to the counter. Open it for details and
  // level changes without keeping a second toolbar above every question.
  const levels=controls.querySelector('.flow-level-row');
  if(levels)controls.append(levels);
  const meter = add(levels || controls,'div','flow-progress');
  const track = add(meter,'progress','');
  track.setAttribute('aria-label','Progression vers le prochain palier');
  if(subset && pack.reviewOnly && !pack.express){
    meter.classList.add('deck-count');
    add(meter,'span','deck-size',subset.length+(subset.length===1?' fiche':' fiches'));
  }
  add(meter,'span','meter-unit','Questions');
  const tally = add(meter,'b','');
  function applicable(){
    return !chosen.length || chosen.some(m=>['words','recall'].includes(m));
  }
  function syncSpeed(){
    const {here,later}=getSupply(selector.value);
    speed.hidden=!['mix','words','recall','talk'].includes(selector.value) || !applicable() || !here && !later;
    if(speed.hidden)showPicker(false);
  }
  function setLevel(info) {
    updateLevel(info);
    const cards=subset || topic.scope().cards;
    sprint.hidden=!sprintAvailability(cards,st).available;
    if(vocabularyOnly)for(const option of selector.options)option.disabled=option.value!=='placement' && !allows(pack,cards,option.value,info.level);
    syncSpeed();
    if(!picker.hidden)showPicker(true);
  }

  const slowdown = add(controls,'div','flow-slowdown');
  slowdown.hidden = true;
  slowdown.setAttribute('role','group');
  const factor = add(slowdown,'span','pace-factor');
  const question = add(slowdown,'strong','');
  question.setAttribute('role','status');
  function setPace(size) {
    topic.setPace(size);
    if(!picker.hidden)speed.focus();
    showPicker(false);
    slowdown.hidden = true;
    save();
    onSettings?.();
  }
  let timeout;
  function adaptPace(size) {
    const prior=topic.pace();
    if(!size || prior===size)return;
    clearTimeout(timeout);
    setPace(size);
    slowdown.hidden=false;
    const faster=size>prior;
    slowdown.dataset.faster=String(faster);
    factor.textContent=ratio(size);
    factor.setAttribute('aria-hidden','true');
    question.textContent=guided()?'Nouveautés · '+size+'/10':size+' nouveaux mots / 10';
    slowdown.setAttribute('aria-label',question.textContent);
    undo.onclick=()=>{setPace(prior);clearTimeout(timeout)};
    timeout=setTimeout(()=>{slowdown.hidden=true},3800);
  }
  const undo=action(slowdown,'flow-no','Annuler',()=>{});
  undo.dataset.advance='off';
  function movePace(summary){
    if(!summary){controls.append(slowdown);return}
    if(slowdown.hidden)return;
    summary.prepend(slowdown);
    clearTimeout(timeout);
    timeout=setTimeout(()=>{slowdown.hidden=true},3800);
  }
  dialog.addEventListener('close',()=>clearTimeout(timeout),{once:true});

  const pairs = vocabularyOnly?[]:flowChoices(pack.id);
  const tenses = Object.keys(TENSES).filter(t => pairs.some(p=>p.tense===t));
  const verbs = tense => [...new Set(pairs.filter(p=>!tense.length || tense.includes(p.tense)).map(p=>p.inf))]
    .sort((a,b)=>a.localeCompare(b,'es'));
  function usesFilters() {
    return ['mix','gap','full'].includes(selector.value) && pairs.length>0;
  }
  function showFilters() {
    if(vocabularyOnly){filters.hidden=true;return}
    const {tense,inf} = activeFilters(pack.id,st.settings);
    filters.hidden = !usesFilters() || !(tense || inf);
    summary.textContent = [tense && tense.split('+').map(tenseName).join(' + '),inf.split('+').join(', ')].filter(Boolean).join(' · ');
  }
  function apply(tense,inf) {
    Object.assign(st.settings,{flowTense:tense,flowInf:inf});
    save();
    showFilters();
    onSettings?.();
  }
  action(filters,'flow-clear','Effacer',()=>apply('',''));

  localSettings(dialog, () => {
    const panel = document.createElement('section');
    panel.className = 'flow-settings';
    add(panel,'h3','',pack.title);
    if(!pack.express && !compose.hidden){
      const chooser=add(panel,'details','mode-drawer');
      add(chooser,'summary','','Exercices');
      chooser.append(options);
      editModes(true);
      // Move the same checkboxes back without losing listeners or values.
      queueMicrotask(()=>{
        panel.closest('dialog')?.addEventListener('close',()=>{
          editModes(false);
          row.after(options);
        },{once:true});
      });
    }
    const fields = add(panel,'div','prefs');
    function select(label,name) {
      const el = add(add(fields,'label','',label),'select','');
      el.name = name;
      return el;
    }
    const pace = select(guided()?'Nouveautés sur 10 questions':'Nouveaux mots sur 10 questions','flowPace');
    for(let size=1;size<=flowModes.mix.every;size++){
      const label=labels[paces.indexOf(size)];
      pace.add(new Option((label?label+' · ':'')+size+(guided()?' / 10':' mot'+(size>1?'s':'')),String(size)));
    }
    pace.parentElement.hidden=speed.hidden;
    pace.value = String(topic.pace());
    pace.onchange = () => setPace(Number(pace.value));
    if (usesFilters()) {
      const time = select('Temps','flowTense');
      const verb = select('Verbe','flowInf');
      time.add(new Option('Tous',''));
      for (const t of tenses) time.add(new Option(tenseName(t),t));
      const {tense,inf} = activeFilters(pack.id,st.settings);
      function populate(selected) {
        verb.replaceChildren(new Option('Tous',''));
        for (const value of verbs(selected)) verb.add(new Option(value,value));
      }
      const times=multiSelect(time,tense.split('+'),selected=>{
        populate(selected);
        const prior=infinitives.values();
        // A newly requested tense takes precedence over a stale verb filter.
        const covered=selected.every(t=>pairs.some(p=>p.tense===t && prior.includes(p.inf)));
        infinitives.refresh(covered ? prior : []);
        apply(selected.join('+'),infinitives.values().join('+'));
      },document,{direct:true});
      populate(times.values());
      const infinitives=multiSelect(verb,inf.split('+'),selected=>{
        const next=activeFilters(pack.id,{flowInf:selected.join('+'),flowTense:times.values().join('+')});
        times.refresh(next.tense.split('+'));
        populate(times.values());
        infinitives.refresh(selected);
        apply(next.tense,next.inf);
      },document,{direct:true});
    }

    if(vocabularyOnly)return panel;
    const profile = add(panel,'details','flow-profile');
    add(profile,'summary','','Mon profil · facultatif');
    add(profile,'p','','Ces détails peuvent apparaître dans les dialogues. Tu peux les effacer ici.');
    for (const [key,label] of [['flowName','Prénom'],['flowCity','Ville']]) {
      const field = add(add(profile,'label','',label),'input','');
      field.type = 'text';
      field.name = key;
      field.autocomplete = 'off';
      field.maxLength = 36;
      field.value = st.settings[key] || '';
      field.oninput = () => {
        st.settings[key] = field.value.trim();
        save();
      };
    }
    return panel;
  });

  function setMode(mode,selection=chosen) {
    chosen=mode==='mix' ? selection : [];
    editModes(false);
    selector.options[0].text=chosen.length ? 'Mix · '+chosen.length : 'Mix';
    compose.textContent=adaptive() && !chosen.length ? 'Révision' : selector.options[0].text;
    if(mode!=='mix')compose.textContent=flowModes[mode].label;
    compose.setAttribute('aria-pressed',String(!!chosen.length));
    showPicker(false);
    if (mode!=='mix') slowdown.hidden = true;
    selector.value = mode;
    selector.dataset.flowMode = mode;
    syncSpeed();
    showFilters();
  }
  selector.onchange = () => {
    pauseVoice();
    window.speechSynthesis?.cancel();
    if(selector.value==='placement'){
      selector.value=selector.dataset.flowMode;
      onPlacement();
      return;
    }
    setMode(selector.value,[]);
    onMode(selector.value);
  };
  setMode('mix');
  function progress(count,total,right) {
    track.max = total;
    track.value = count;
    tally.textContent = count + ' / ' + total;
    if (Number.isFinite(right)) track.title = right + ' réponses justes';
  }
  return {setMode,setLevel,progress,adaptPace,movePace,selection:()=>chosen};
}
