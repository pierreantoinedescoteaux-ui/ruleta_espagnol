import { phrases } from './situations.js';
import { openDialogue } from './dialogue.js';
import { openSprint } from './sprint.js';
const slugs = ['cafe','bus','salsa','gym'];
import { cafe } from './cafe-data.js';
import { vocabGroups } from './vocab.js';
import { groups } from './lexicon-data.js';
import { VERBS } from './verbs.js';
import { conjugate } from './conjugate.js';
import { openQuiz } from './quiz.js';
import { starButton } from './stars.js';
import { speak, hasVoice } from './audio.js';
import { load } from './store.js';

const topic = title => vocabGroups.find(group => group.title === title);
const questions = groups.find(group => group.title === 'Poser des questions');
const places = [
  {
    label: 'Au café', title: 'Un café à Cartagena', group: cafe,
    verb: 'tomar', object: 'un tinto', fr: ['Je prends', 'J’ai pris', 'Je vais prendre'], end: 'un café noir.',
    note: 'En Colombie, un tinto est un café noir. Pour demander du lait, commande un café con leche.',
  },
  {
    label: 'Transports', title: 'Trouver son chemin',
    group: { title: 'Se déplacer', items: [
      ...questions.items.filter(item => ['dónde', 'adónde', 'cómo'].includes(item.es)),
      ...topic('Dans les transports').items,
    ] },
    verb: 'llegar', object: 'a la terminal', fr: ['J’arrive', 'Je suis arrivé(e)', 'Je vais arriver'], end: 'à la gare routière.',
    note: 'Pour demander le chemin, ajoute « cómo » devant le verbe. ¿Cómo llego a la terminal?',
  },
  {
    label: 'Salsa', title: 'Une soirée à Cali', group: topic('Une soirée salsa à Cali'),
    verb: 'bailar', object: 'salsa', fr: ['Je danse', 'J’ai dansé', 'Je vais danser'], end: 'la salsa.',
    note: 'Pour inviter quelqu’un, passe de « je » à « nous ». ¿Bailamos? signifie « On danse ? ».',
  },
  {
    label:'Gym', title:'À la salle de sport', verb:'entrenar', object:'en el gimnasio',
    fr:['Je m’entraîne','Je me suis entraîné(e)','Je vais m’entraîner'], end:'à la salle de sport.',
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
  ['pres', 'Présent', 'Pour dire ce que tu fais, remplace -ar par -o avec yo.'],
  ['pret', 'Passé', 'Pour une action terminée, remplace -ar par -é avec yo. Pense à l’accent.'],
  ['irA', 'Futur proche', 'Pour parler de ton projet, garde le verbe à l’infinitif après voy a.'],
];

export function renderContexts(root, slug) {
  root.innerHTML = `<div class="contexts">
    <header><a href="#accueil">← La plaza</a><small>Colombie · Pratique libre</small><h1>Situations</h1></header>
    <div class="context-place" role="group" aria-label="Situation"></div>
    <article>
      <h2></h2><span class="context-inf" lang="es"></span>
      <div class="context-time" role="group" aria-label="Temps"></div>
      <div aria-live="polite">
        <p class="context-es" lang="es"><mark></mark> <span></span></p>
        <p class="context-fr"></p>
        <p class="context-rule"></p>
      </div>
      <button class="context-listen">Écouter la phrase</button>
      <button class="context-drill">Varier la phrase →</button>
      <form class="context-form" hidden>
        <label for="variant"></label>
        <input id="variant" lang="es" placeholder="Forme espagnole" required autocomplete="off" spellcheck="false">
        <button>Vérifier</button>
        <span role="status"></span>
      </form>
    </article>
    <p class="context-note"></p>
    <button class="context-cafe">Leçon guidée · Au café →</button>
    <div class="context-modes"><button>Conversation</button><button>Sprint · 30 s</button></div>
    <div class="context-head"><h3></h3><button>Quiz · 5 questions</button></div>
    <div class="context-words"></div>
  </div>`;
  const get = q => root.querySelector(q);
  let current = places[0];
  let time = 0;
  const listen = get('.context-listen');
  listen.hidden = !hasVoice();
  listen.onclick = () => speak(get('.context-es').textContent, load().settings.rate);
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
  let last;
  get('.context-drill').onclick = () => {
    const pool = phrases(places.indexOf(current), times[time][0]).filter(row => row.es !== last);
    const row = pool[Math.floor(Math.random()*pool.length)];
    last = row.es;
    drillForm.hidden = false;
    get('mark').textContent = row.cue;
    get('.context-es span').textContent = '';
    get('.context-fr').textContent = row.fr;
    get('.context-inf').textContent = row.inf;
    get('.context-rule').hidden = true;
    listen.hidden = true;
    const field = get('input');
    const result = get('[role=status]');
    result.textContent = '';
    field.value = '';
    field.disabled = false;
    get('form button').hidden = false;
    get('label').textContent = 'Complète avec '+row.inf+' au '+times[time][1].toLowerCase()+'.';
    field.focus();
    drillForm.onsubmit = e => {
      e.preventDefault();
      const answer = field.value.toLowerCase().trim().replace(/ +/g,' ').normalize();
      result.textContent = answer === row.form ? '¡Eso! Bien joué !' : 'À retenir · '+row.form;
      get('mark').textContent = row.es;
      get('.context-rule').textContent = 'Forme à retenir · ' + row.inf + ' → ' + row.form;
      get('.context-rule').hidden = false;
      field.disabled = true;
      get('form button').hidden = true;
      listen.hidden = !hasVoice();
      get('.context-drill').focus();
    };
  };
  function showTime(i) {
    drillForm.hidden = true;
    get('.context-inf').textContent = 'yo · ' + current.verb;
    get('.context-rule').hidden = false;
    listen.hidden = !hasVoice();
    time = i;
    const verb = VERBS.find(v => v.inf === current.verb) || {inf: current.verb};
    const [key, , rule] = times[i];
    const form = conjugate(verb, key)[0];
    get('mark').textContent = form[0].toUpperCase() + form.slice(1);
    get('.context-es span').textContent = current.object + '.';
    get('.context-fr').textContent = current.fr[i] + ' ' + current.end;
    get('.context-rule').textContent = key === 'pret' && verb.inf === 'llegar'
      ? 'Pour garder le son de « g » devant -é, llegar prend un u. On écrit llegué.'
      : rule;
  }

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
