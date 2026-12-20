import { reportChoice } from './review.js';
import { voiceInput, voiceChoices, choiceIndex, pauseVoice } from './voice-input.js';
import { cafe } from './cafe-data.js';
import { starButton } from './stars.js';
import { VERBS } from './verbs.js';
import { conjugate } from './conjugate.js';
import { speak, hasVoice, sfx } from './audio.js';

const forms = conjugate(VERBS.find(v => v.inf === 'tomar'), 'pres');
const subjects = ['yo', 'tú', 'él / ella / usted', 'nosotros / nosotras', 'ellos / ellas / ustedes'];
const words = cafe.items.slice(0, 5);

export function tomarSheet() {
  return `<div class="tomar-sheet">
    <p>Pour dire « prendre » ou « boire », utilise <b lang="es">tomar</b>. Au présent, enlève <b>-ar</b> et ajoute la terminaison qui correspond à la personne.</p>
    <table lang="es"><caption>Tomar · presente</caption>
    <tbody>${forms.map((form, i) => `<tr><th scope="row">${subjects[i]}</th><td>tom<b>${form.slice(3)}</b></td></tr>`).join('')}</tbody></table>
    <p><b lang="es">Tomo un tinto.</b> Je prends un café noir. Tu peux omettre <i lang="es">yo</i> car la terminaison <b>-o</b> indique déjà « je ».</p>
  </div>`;
}

const prompts = [
  [0, 'Je prends un café noir.', '___ un tinto.'],
  [1, 'Tu prends un café noir ?', '¿___ un tinto?'],
  [2, 'Vous prenez un café noir ? (à une personne)', '¿___ usted un tinto?'],
  [2, 'Vous buvez du lait ? (à une personne)', '¿___ usted leche?'],
  [3, 'Nous buvons du lait.', '___ leche.'],
];

export function openCafe(st, persist) {
  const dialog = document.createElement('dialog');
  dialog.className = 'cafe-lesson';
  dialog.setAttribute('aria-labelledby', 'cafe-title');
  document.body.append(dialog);
  const find = selector => dialog.querySelector(selector);
  let clearVoice;
  let score = 0;
  const review = [];

  function screen(step, title, content, next, action) {
    window.speechSynthesis?.cancel();
    clearVoice?.();
    dialog.innerHTML = `<header><span>Cartagena · ${step}</span>
      <button aria-label="Quitter la leçon">×</button></header>
      <section><h2 id="cafe-title" tabindex="-1">${title}</h2>
      ${content}${next ? `<button class="big go">${next}</button>` : ''}</section>`;
    find('header button').onclick = () => dialog.close();
    if (next) find('.go').onclick = action;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    find('h2').focus({ preventScroll: true });
  }

  function listen(el, text) {
    if (hasVoice()) el.onclick = () => { pauseVoice(); speak(text, st.settings.rate); };
    else el.hidden = true;
  }

  function glossary(container) {
    for (const item of words) {
      const row = document.createElement('div');
      row.className = 'cafe-word';
      row.innerHTML = '<div><b lang="es"></b><span></span><small lang="en"></small></div><button>Écouter</button>';
      row.querySelector('b').textContent = item.es;
      row.querySelector('span').textContent = item.fr;
      row.querySelector('small').textContent = item.en || '';
      row.querySelector('button').setAttribute('aria-label', 'Écouter ' + item.es);
      listen(row.querySelector('button'), item.es);
      row.append(starButton(item));
      container.append(row);
    }
  }

  function intro() {
    screen('Au café', 'Commander à boire', `<p>Écoute et répète. Garde tes mots préférés dans le Lexique avec l’étoile.</p>
      <div class="cafe-words"></div>`, 'Essayer sans la liste', recognize);
    glossary(find('.cafe-words'));
  }

  function recognize() {
    const target = words[Math.floor(Math.random() * 3)];
    screen('Vocabulaire', 'Que dit le serveur ?', `<p class="cafe-line" lang="es"></p>
      <button class="listen">Réécouter</button><div class="cafe-options"></div>`);
    find('.cafe-line').textContent = target.es;
    listen(find('.listen'), target.es);
    if (st.settings.autoplay) speak(target.es, st.settings.rate);
    for (const item of words.slice(0, 3)) {
      const button = document.createElement('button');
      button.textContent = item.fr;
      button.onclick = () => {
        reportChoice(target, item === target);
        screen('Vocabulaire', item === target ? '¡Eso! Bien vu !' : 'À retenir', '<p class="cafe-line"></p>', 'Découvrir la règle', rule);
        find('.cafe-line').textContent = target.es + ' · ' + target.fr;
        if (item === target) {
          sfx.ok();
          window.dispatchEvent(new CustomEvent('answer-feedback', { detail: { right: true } }));
        }
      };
      find('.cafe-options').append(button);
    }
    clearVoice = voiceChoices(find('section'), find('.cafe-options').children, 'fr');
  }

  function rule() {
    screen('Le présent', 'Un verbe, cinq formes', tomarSheet(), 'Pratiquer · 5 phrases', () => question(0));
  }

  function question(index) {
    const [person, fr, cue] = prompts[index];
    const form = forms[person];
    const sentence = cue.replace('___', form[0].toUpperCase() + form.slice(1));
    const step = `Tomar · ${index + 1}/5`;
    screen(step, fr, `<p class="cafe-line" lang="es">${cue}</p>
      <form><label for="cafe-answer">Dis ou écris la forme de <b lang="es">tomar</b>.</label>
      <input id="cafe-answer" lang="es" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" required>
      <button class="big go">Vérifier</button></form>
      <details><summary>Aide · vocabulaire</summary><div class="cafe-words"></div></details>
      <details class="cafe-rule"><summary>Voir la règle (avec aide)</summary>${tomarSheet()}</details>
      <button class="skip">Voir la réponse</button>`);
    glossary(find('.cafe-words'));
    let assisted = false;
    find('.cafe-rule').ontoggle = () => { assisted = true; };
    find('form').onsubmit = event => {
      event.preventDefault();
      const answer = find('input').value.trim().toLowerCase();
      if (answer) correct(answer === form);
    };
    find('.skip').onclick = () => correct(false);
    clearVoice = voiceInput(find('form'), text => {
      if (choiceIndex(text, [form, sentence]) !== -1) return correct(true);
      // Let learners edit a recognised alternative rather than treating
      // uncertainty from the browser as a conjugation mistake.
      const heard = choiceIndex(text, forms);
      if (heard !== -1) find('input').value = forms[heard];
      return false;
    });

    function correct(right) {
      const independent = right && !assisted && !find('.cafe-rule').open;
      if (independent) score++;
      else review.push(person);
      screen(step, right ? (independent ? '¡Muy bien! Très bien !' : 'Bien joué avec la règle !') : 'La forme à retenir',
        `<p class="cafe-line" lang="es">${sentence}</p><p>${fr}</p>
        <button class="listen">Écouter la phrase</button>
        <p lang="es">${subjects[person]} → tom<b>${form.slice(3)}</b></p>
        <details><summary>Revoir la règle</summary>${tomarSheet()}</details>`,
        index < 4 ? 'Phrase suivante' : 'À toi de parler', () => index < 4 ? question(index + 1) : transfer());
      listen(find('.listen'), sentence);
      if (right) {
        sfx.good();
        window.dispatchEvent(new CustomEvent('answer-feedback', { detail: { right: true } }));
      }
    }
  }

  function transfer() {
    st.cafeBest = Math.max(st.cafeBest || 0, score);
    persist();
    screen('Défi oral', 'À toi de poser la question', `<p>Demande à un ami ce qu’il boit sans lait. Dis toute la phrase à voix haute.</p>
      <details><summary>Un indice</summary><p>Commence par <b lang="es">¿Qué…?</b> et tutoie ton ami.</p></details>`,
      'Comparer ma phrase', finish);
    const heard = document.createElement('p');
    heard.setAttribute('role', 'status');
    find('.go').before(heard);
    clearVoice = voiceInput(find('section'), text => {
      heard.textContent = 'Transcription · ' + text;
    });
  }

  function finish() {
    screen('Bilan', '¡Listo! C’est fait !', `<p class="cafe-line" lang="es">¿Qué tomas sin leche?</p>
      <p>Qu’est-ce que tu bois sans lait ?</p><button class="listen">Écouter la question</button>
      <p><b>${score}/5</b> formes trouvées sans consulter la règle.</p>
      ${review.length ? `<p>À revoir · <span lang="es">${[...new Set(review)].map(i => forms[i]).join(' · ')}</span></p>` : ''}
      <p>Dans Speak, joue la scène au café et demande aussi l’addition.</p>
      <button class="again">Rejouer</button>`, 'Terminer', () => dialog.close());
    listen(find('.listen'), '¿Qué tomas sin leche?');
    find('.again').onclick = () => { score = 0; review.length = 0; intro(); };
  }

  const close = () => dialog.close();
  dialog.onclose = () => {
    window.removeEventListener('hashchange', close);
    window.speechSynthesis?.cancel();
    dialog.remove();
  };
  window.addEventListener('hashchange', close);
  intro();
}
