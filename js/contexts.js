import { voiceInput, stopVoice } from './voice-input.js';
import { phrases, formsFor, checkPhrase } from './situations.js';
import { openDialogue } from './dialogue.js';
import { openSprint } from './sprint.js';
const slugs = ['cafe','bus','salsa','gym'];
import { cafe } from './cafe-data.js';
import { vocabGroups } from './vocab.js';
import { groups } from './lexicon-data.js';

import { openQuiz } from './quiz.js';
import { starButton } from './stars.js';
import { speak, hasVoice, sfx } from './audio.js';
import { load } from './store.js';

const topic = title => vocabGroups.find(group => group.title === title);
const questions = groups.find(group => group.title === 'Poser des questions');
const places = [
  {
    label: 'Au café', title: 'Un café à Cartagena', group: cafe,
    verb: 'tomar',
    note: 'En Colombie, un tinto est un café noir. Pour demander du lait, commande un café con leche.',
  },
  {
    label: 'Transports', title: 'Trouver son chemin',
    group: { title: 'Se déplacer', items: [
      ...questions.items.filter(item => ['dónde', 'adónde', 'cómo'].includes(item.es)),
      ...topic('Dans les transports').items,
    ] },
    verb: 'llegar',
    note: 'Pour demander le chemin, ajoute « cómo » devant le verbe. ¿Cómo llego a la terminal?',
  },
  {
    label: 'Salsa', title: 'Une soirée à Cali', group: topic('Une soirée salsa à Cali'),
    verb: 'bailar',
    note: 'Pour inviter quelqu’un, passe de « je » à « nous ». ¿Bailamos? signifie « On danse ? ».',
  },
  {
    label:'Gym', title:'À la salle de sport', verb: 'entrenar',
    note:'Pour partager une machine, demande « ¿Nos turnamos? » (On alterne ?).',
    group:{title:'À la salle de sport',items:[
      ['el gimnasio','la salle de sport','¿Dónde está el gimnasio?','Où est la salle de sport ?'],
      ['entrenar','s’entraîner','Voy a entrenar hoy.','Je vais m’entraîner aujourd’hui.'],
      ['la máquina','la machine','¿Está libre esta máquina?','Cette machine est libre ?'],
      ['la serie','la série','Me queda una serie.','Il me reste une série.'],
      ['las pesas','les poids','¿Dónde están las pesas?','Où sont les poids ?'],
      ['la caminadora','le tapis de course','Corro en la caminadora.','Je cours sur le tapis.'],
      ['la mancuerna','l’haltère','¿Me pasas la mancuerna?','Tu me passes l’haltère ?'],
      ['la repetición','la répétition','Hago diez repeticiones.','Je fais dix répétitions.'],
      ['el descanso','le repos','Necesito un descanso.','J’ai besoin de repos.'],
      ['la toalla','la serviette','Traje mi toalla.','J’ai apporté ma serviette.'],
    ].map(([es,fr,example,translation])=>({es,fr,example,translation}))},
  },
];
const times = [
  ['pres', 'Présent', 'Une action actuelle ou une habitude. Avec les verbes en -ar, utilise -o avec yo, -as avec tú et -amos avec nosotros.'],
  ['pret', 'Passé', 'Une action terminée. Pour les verbes en -ar, utilise -é avec yo, -aste avec tú et -amos avec nosotros.'],
  ['irA', 'Futur proche', 'Un projet ? Conjugue ir, puis ajoute a et l’infinitif. Par exemple, « vamos a » signifie « nous allons ».'],
  ['cond', 'Conditionnel', 'Pour imaginer une possibilité, garde l’infinitif et ajoute -ía, -ías ou -íamos avec yo, tú ou nosotros. Comme « je ferais », pas « je ferai ».'],
];
const subjects = ['yo', 'tú', 'él / ella / usted', 'nosotros', 'ellos / ellas / ustedes'];

export function renderContexts(root, slug) {
  root.dataset.place = slugs.includes(slug) ? slug : slugs[0];
  root.innerHTML = `<div class="contexts">
    <header><a href="#plaza">← La plaza</a><small>Colombie · Pratique libre</small><h1>Situations</h1></header>
    <div class="context-place" role="group" aria-label="Situation"></div>
    <article>
      <h2></h2><button class="find-words">Les mots ↓</button><span class="context-inf" lang="es"></span>
      <div class="context-time" role="group" aria-label="Temps"></div>
      <div aria-live="polite">
        <p class="context-es" lang="es"><mark></mark> <span></span></p>
        <p class="context-fr"></p>
        <p role="status" class="context-result"></p>
        <p class="context-rule"></p>
      </div>
      <details class="context-table"><summary>Voir la conjugaison</summary><table></table></details>
      <div class="context-audio"><button class="context-listen">Écouter</button>
      <select aria-label="Vitesse d’écoute"><option value="lent">Lent</option><option value="normal">Normal</option><option value="natif">Rapide</option></select></div>
      <div class="context-level" role="group" aria-label="Difficulté"></div>
      <button class="context-drill">Varier la phrase →</button>
      <form class="context-form" hidden>
        <label for="variant"></label>
        <input id="variant" lang="es" placeholder="Forme espagnole" required autocomplete="off" spellcheck="false">
        <button>Vérifier</button>
        <div class="context-voice"></div>
        <button type="button" class="context-skip">Voir la réponse</button>

      </form>
    </article>
    <section class="context-extra"><p class="context-note"></p>
    <button class="context-cafe">Leçon guidée · Au café →</button>
    <div class="context-modes"><button>Conversation</button><button>Sprint · 30 s</button></div>
    <div class="context-head"><h3></h3><button>Quiz · 5 questions</button></div>
    <div class="context-words"></div></section>
  </div>`;
  const get = q => root.querySelector(q);
  let current = places[0];
  let time = 0;
  const listen = get('.context-listen');
  get('.find-words').onclick=()=>{
    if(!drillForm.hidden) showTime(time);
    const target=get('.context-extra');
    target.tabIndex=-1;
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'start'});
  };
  const speed = get('.context-audio select');
  speed.value = load().settings.rate || 'normal';
  listen.onclick = () => speak(get('.context-es').textContent.trim(), speed.value);
  window.addEventListener('hashchange', () => { stopVoice(); window.speechSynthesis?.cancel(); }, {once:true});
  get('.context-extra').addEventListener('click', e => { if (e.target.closest('button:not(.save-word)')) showTime(time); }, true);
  get('.context-modes button').onclick = () => openDialogue(places.indexOf(current));
  get('.context-modes button + button').onclick = () => openSprint(current.group);
  get('.context-head button').onclick = () => openQuiz(current.group);
  get('.context-cafe').onclick = () => document.getElementById('btn-cafe').click();

  function selector(container, labels, select) {
    const buttons = labels.map((label, i) => {
      const button = document.createElement('button');
      button.textContent = label;
      button.onclick = () => {
        window.speechSynthesis?.cancel();
        buttons.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));
        select(i);
      };
      container.append(button);
      return button;
    });
    buttons.forEach((b, n) => b.setAttribute('aria-pressed', String(n === 0)));
  }

  const drillForm = get('.context-form');
  const voice = get('.context-voice');
  const field = get('#variant');
  const drill = get('.context-drill');
  const audio = get('.context-audio');
  const table = get('.context-table');
  const result = get('.context-result');
  let full = false;
  let deck = [];
  let last;
  function clearVoice() {
    stopVoice();
    voice.replaceChildren();
    window.speechSynthesis?.cancel();
  }
  function grammar(row) {
    const [key, label, rule] = times[time];
    get('.context-rule').textContent = key === 'pret' && row.form === 'llegué'
      ? 'Action terminée. Pour garder le son de « g » devant -é, llegar prend un u. On écrit llegué.'
      : rule;
    get('.context-rule').hidden = false;
    get('.context-inf').textContent = subjects[row.person] + ' · ' + row.inf;
    get('.context-table summary').textContent = row.inf + ' · ' + label + ' · 5 formes';
    get('.context-table table').innerHTML = formsFor(row.inf,key).map((form,i) =>
      `<tr class="${row.person === i ? 'selected' : ''}" lang="es"><th scope="row">${subjects[i]}</th><td>${form}</td></tr>`).join('');
    table.open = false;
    table.hidden = false;
    audio.hidden = !hasVoice();
  }
  function prompt() {
    clearVoice();
    if (!deck.length) deck = phrases(places.indexOf(current), times[time][0]);
    let i = Math.floor(Math.random()*deck.length);
    if (deck[i].es === last && deck.length > 1) i = (i+1)%deck.length;
    const [row] = deck.splice(i,1);
    last = row.es;
    drillForm.hidden = false;
    drill.hidden = true;
    get('mark').textContent = full ? '' : row.cue;
    get('.context-es span').textContent = '';
    get('.context-fr').textContent = row.fr;
    get('.context-inf').textContent = row.inf;
    get('.context-rule').hidden = table.hidden = audio.hidden = true;
    result.textContent = '';
    field.value = '';
    field.disabled = false;
    field.placeholder = full ? 'Ta phrase en espagnol' : 'Le verbe conjugué';
    const check = get('.context-form button');
    const skip = get('.context-skip');
    skip.hidden = check.hidden = false;
    get('.context-form label').textContent = full
      ? 'Traduis la phrase avec ' + row.inf + '. Le pronom est facultatif.'
      : 'Complète avec ' + row.inf + ' au ' + times[time][1].toLowerCase() + '.';
    function verify(text, spoken = false) {
      if (field.disabled || drillForm.hidden) return false;
      const grade = checkPhrase(text, row, full);
      const right = grade === 'exact';
      field.value = text;
      if (spoken && grade==='miss') {
        result.textContent = '';
        return false;
      }
      field.disabled = true;
      drillForm.hidden = true;
      clearVoice();
      result.textContent = grade === 'accent' ? 'Presque ! Regarde l’accent dans le modèle. Il peut changer le temps du verbe.' : !right ? (text ? 'Ta réponse « ' + text + ' » diffère du modèle.' : 'Répète le modèle à voix haute.') :
        '¡Eso! Bien joué !';
      result.classList.toggle('right', right);
      get('mark').textContent = row.es;
      grammar(row);
      skip.hidden = check.hidden = true;
      drill.hidden = false;
      drill.textContent = 'Phrase suivante →';
      drill.focus({preventScroll:true});
      get('.context-es').scrollIntoView({block:'nearest'});
      if (right) window.dispatchEvent(new CustomEvent('answer-feedback', {detail:{right:true}}));
      if(right)sfx.ok();
      return grade !== 'miss';
    }
    drillForm.onsubmit = e => { e.preventDefault(); verify(field.value); };
    skip.onclick = () => verify('');
    voiceInput(voice, text => verify(text,true));
  }
  drill.onclick = prompt;
  function showTime(i) {
    clearVoice();
    time = i;
    result.textContent = "";
    deck = [];
    drillForm.hidden = true;
    drill.hidden = false;
    drill.textContent = full ? 'Traduire une phrase →' : 'Varier la phrase →';
    const row = phrases(places.indexOf(current), times[i][0])[0];
    get('mark').textContent = row.form[0].toUpperCase() + row.form.slice(1);
    get('.context-es span').textContent = row.cue.split('___ ')[1];
    get('.context-fr').textContent = row.fr;
    grammar(row);
  }
  selector(get('.context-level'), ['Verbe seul', 'Phrase entière'], i => {
    full = i === 1;
    showTime(time);
  });

  function showPlace(i) {
    current = places[i];
    get('h2').textContent = current.title;
    get('.context-inf').textContent = 'yo · ' + current.verb;
    get('.context-note').textContent = current.note;
    get('.context-cafe').hidden = current.group !== cafe;
    showTime(time);
    get('h3').textContent = current.group.items.length + ' mots';
    const list = get('.context-words');
    list.replaceChildren();
    current.group.items.forEach((item, n) => {
      if (n === 0 || n === 5) {
        const label = document.createElement('h3');
        label.textContent = n === 0 ? 'Les essentiels' : 'Pour aller plus loin';
        list.append(label);
      }
      const card = document.createElement('details');
      card.innerHTML = `<summary><b lang="es"></b><span></span></summary>
        <p lang="es"></p><p></p>`;
      card.querySelector('b').textContent = item.es;
      card.querySelector('span').textContent = item.fr;
      card.querySelector('p').textContent = item.example;
      card.querySelector('p + p').textContent = item.translation;
      card.append(starButton(item));
      list.append(card);
    });
  }
  selector(get('.context-place'), places.map(p => p.label), i => { location.hash = '#situations/' + slugs[i]; });
  selector(get('.context-time'), times.map(t => t[1]), showTime);
  const index = Math.max(0, slugs.indexOf(slug));
  root.querySelectorAll('.context-place button').forEach((b,n)=>b.setAttribute('aria-pressed',String(index === n)));
  showPlace(index);
}
