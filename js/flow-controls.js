import { flowChoices, activeFilters } from './flow.js';
import { TENSES } from './verbs.js';
import { localSettings } from './quick-settings.js';
import { pauseVoice } from './voice-input.js';

const modes = {
  mix:'Mix', gap:'À trous', full:'Phrase entière', words:'Mots',
  recall:'De mémoire', talk:'Dialogue',
};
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

export function flowControls({dialog,body,pack,st,save,onMode,onBook,onSprint,onSettings}) {
  const title = dialog.querySelector('header strong');
  const art = document.createElement('img');
  art.src = 'assets/topics/' + pack.id + '.webp';
  art.alt = '';
  title.prepend(art);

  const controls = document.createElement('div');
  controls.className = 'flow-controls';
  body.prepend(controls);
  const row = add(controls,'div','flow-bar');
  const selector = add(row,'select','flow-mode');
  selector.setAttribute('aria-label','Mode de pratique');
  for (const [value,text] of Object.entries(modes)) {
    const option = new Option(text,value);
    selector.add(option);
  }
  const book = action(row,'flow-book','Carnet',onBook,'book-open');
  book.title = 'Carnet du thème';
  action(row,'flow-sprint','Sprint',onSprint,'music-notes');

  const filters = add(controls,'div','flow-filters');
  const summary = add(filters,'span','');
  const meter = add(controls,'div','flow-progress');
  const track = add(meter,'progress','');
  track.setAttribute('aria-label','Progression vers le prochain palier');
  const tally = add(meter,'b','');
  const milestone = add(controls,'div','flow-celebration');
  milestone.hidden = true;
  const announcement = add(milestone,'strong','');
  announcement.setAttribute('role','status');
  action(milestone,'flow-exit','Quitter',()=>dialog.close());

  const pairs = flowChoices(pack.id);
  const tenses = Object.keys(TENSES).filter(t => pairs.some(p=>p.tense===t));
  const verbs = tense => [...new Set(pairs.filter(p=>!tense || p.tense===tense).map(p=>p.inf))]
    .sort((a,b)=>a.localeCompare(b,'es'));
  function usesFilters() {
    return ['mix','gap','full'].includes(selector.value) && pairs.length>0;
  }
  function showFilters() {
    const {tense,inf} = activeFilters(pack.id,st.settings);
    filters.hidden = !usesFilters() || !(tense || inf);
    summary.textContent = [tense && tenseName(tense),inf].filter(Boolean).join(' · ');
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
    if (usesFilters()) {
      const fields = add(panel,'div','prefs');
      function select(label,name) {
        const el = add(add(fields,'label','',label),'select','');
        el.name = name;
        return el;
      }
      const time = select('Temps','flowTense');
      const verb = select('Verbe','flowInf');
      time.add(new Option('Tous',''));
      for (const t of tenses) time.add(new Option(tenseName(t),t));
      const {tense,inf} = activeFilters(pack.id,st.settings);
      time.value = tense;
      function populate(preferred) {
        const valid = verbs(time.value);
        verb.replaceChildren(new Option('Tous',''));
        for (const value of valid) verb.add(new Option(value,value));
        if (valid.includes(preferred)) verb.value = preferred;
      }
      populate(inf);
      time.onchange = () => { populate(verb.value); apply(time.value,verb.value); };
      verb.onchange = () => apply(time.value,verb.value);
      add(panel,'p','', 'Ces choix s’appliquent aux prochaines phrases.');
    }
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

  function setMode(mode) {
    selector.value = mode;
    selector.dataset.flowMode = mode;
    showFilters();
  }
  selector.onchange = () => {
    pauseVoice();
    window.speechSynthesis?.cancel();
    setMode(selector.value);
    onMode(selector.value);
  };
  setMode('mix');
  function progress(count,total,right) {
    track.max = total;
    track.value = count;
    tally.textContent = count + ' / ' + total;
    milestone.hidden = true;
    if (Number.isFinite(right)) track.title = right + ' réponses justes';
  }
  function celebrate(count,right) {
    milestone.hidden = false;
    announcement.textContent = right ? '¡Bravo! · ' + right + ' / ' + count : '¡Listo! · ' + count;
  }
  return {setMode,progress,celebrate};
}
