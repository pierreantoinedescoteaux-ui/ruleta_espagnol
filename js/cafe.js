import { recordSwap, swapNote, verbSwap } from './verb-attribution.js';
import { tagFeedback } from './feedback.js';
import { countPractice, grade, itemKey } from './store.js';
import { playAnswer } from './playback.js';
import { guidance } from './lesson.js';
import { verbButton } from './verb-sheet.js';
import { voiceInput, choiceIndex, pauseVoice } from './voice-input.js';
import { cafe } from './cafe-data.js';
import { starButton } from './stars.js';
import { VERBS } from './verbs.js';
import { conjugate } from './conjugate.js';
import { speak, hasVoice, sfx } from './audio.js';

const forms = conjugate(VERBS.find(v => v.inf === 'tomar'), 'pres');
const words = cafe.items.filter(item =>
  ['tinto', 'con', 'sin', 'azucar', 'jugo', 'agua', 'hielo'].includes(item.id.split('.')[1]));

// One round covers each Latin American present-tense ending once.
const prompts = [
  ['yo', 'Je prends un café noir.', '___ un tinto.'],
  ['tú', 'Tu prends un café noir sans sucre ?', '¿___ un tinto sin azúcar?'],
  ['usted', 'Vous prenez un jus ? (une personne)', '¿___ usted un jugo?'],
  ['nosotros', 'Nous prenons deux jus.', '___ dos jugos.'],
  ['ustedes', 'Vous prenez de l’eau avec des glaçons ? (plusieurs personnes)', '¿___ ustedes agua con hielo?'],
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
    tagFeedback(dialog,{topic:'cafe'});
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

  function question(person) {
    const [subject, fr, cue] = prompts[person];
    const form = forms[person];
    const sentence = cue.replace('___', form[0].toUpperCase() + form.slice(1));
    const step = `Au café · ${person + 1}/${prompts.length}`;
    const firstTry = person === 0 && st.cafeBest == null && guidance(st,'tomar','pres',0)==='new';
    const last = person === prompts.length - 1;
    let assisted = false, answered = false;
    screen(step, fr, `<p class="cafe-line" lang="es">${cue}</p>
      <div class="cafe-reference"><span><b lang="es">Tomar</b> · Présent · <b lang="es">${subject}</b></span></div>
      ${firstTry ? '<p class="cafe-hint">Pour « prendre » ou « boire », garde <b lang="es">tom-</b> et change la fin. Le tableau peut t’aider.</p>' : ''}
      <form><label for="cafe-answer">Dis ou écris le verbe manquant.</label>
      <input id="cafe-answer" lang="es" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" required>
      <button class="big go">Vérifier</button></form>
      <details><summary>Les mots du café</summary><div class="cafe-words"></div></details>
      <button class="skip">Voir la réponse</button>`);
    tagFeedback(dialog,{topic:'cafe',form:'tomar|pres|'+person,turn:person+1});
    find('.cafe-reference').append(verbButton('tomar', {
      tense: 'pres', person, onOpen() { pauseVoice(); assisted = true; },
    }));
    glossary(find('.cafe-words'));
    find('form').onsubmit = event => {
      event.preventDefault();
      const answer = find('input').value.trim();
      if (answer) correct(choiceIndex(answer, [form, sentence]) !== -1,false,answer);
    };
    find('.skip').onclick = () => correct(false, true);
    clearVoice = voiceInput(find('form'), text => {
      if (choiceIndex(text, [form, sentence]) !== -1) return correct(true);
      // Let learners edit a recognised alternative rather than treating
      // uncertainty from the browser as a conjugation mistake.
      const heard = choiceIndex(text, forms);
      if (heard !== -1) find('input').value = forms[heard];
      return false;
    });

    function correct(right, skipped = false, actual='') {
      if (answered || !dialog.open) return;
      answered = true;
      const independent = right && !assisted;
      if (!skipped) countPractice(st);
      const spec={inf:'tomar',tense:'pres',person};
      const swap=!right && actual && (verbSwap(st,spec,actual) ||
        verbSwap(st,spec,actual,{after:cue.split('___')[1]}));
      if(swap)recordSwap(st,swap,{visible:true,assisted});
      else if (!right || independent) {
        grade(st,itemKey('tomar','pres',person),right ? 3 : 0,{count:false});
      }
      if (independent) score++;
      else review.push(person);
      if (last) st.cafeBest = Math.max(st.cafeBest || 0, score);
      persist();
      document.dispatchEvent(new Event('reviewchange'));
      screen(step, right ? (independent ? '¡Muy bien! Très bien !' : 'Bien joué avec le tableau !') : 'La forme à retenir',
        `<p class="cafe-line" lang="es">${sentence}</p><p>${fr}</p>
        <button class="listen">Écouter la phrase</button>
        <div class="cafe-reference"><span lang="es">${subject} → tom<b>${form.slice(3)}</b></span></div>`,
        last ? 'Voir le bilan' : 'Phrase suivante', last ? finish : () => question(person + 1));
      find('.cafe-reference').append(verbButton('tomar', { tense: 'pres', person }));
      if(swap){
        const note=document.createElement('p');
        note.textContent=swapNote(swap);
        find('.cafe-reference').after(note);
      }
      playAnswer(sentence);
      listen(find('.listen'), sentence);
      if (right) {
        sfx.good();
        window.dispatchEvent(new CustomEvent('answer-feedback', { detail: { right: true } }));
      }
    }
  }

  function finish() {
    screen('Bilan', '¡Listo! C’est fait !', `<p><b>${score}/5</b> sans consulter le tableau · Record ${st.cafeBest}/5</p>
      ${review.length ? `<p>À revoir · <span lang="es">${review.map(i => forms[i]).join(' · ')}</span></p>` : ''}
      <button class="challenge">Défi oral facultatif</button>
      <button class="again">Rejouer</button>`, 'Terminer', () => dialog.close());
    find('.challenge').onclick = transfer;
    find('.again').onclick = () => { score = 0; review.length = 0; question(0); };
  }

  function transfer() {
    screen('Défi oral', 'À toi de poser la question', `<p>Demande à un ami s’il prend un jus avec des glaçons.</p>
      <details><summary>Un indice</summary><p>Tutoie ton ami. Pour « avec des glaçons », dis <b lang="es">con hielo</b>.</p></details>
      <p role="status"></p>`, 'Comparer ma phrase', () => {
      const transcript = find('[role="status"]').textContent;
      screen('Défi oral', 'Une réponse possible', `<p class="cafe-line" lang="es">¿Tomas un jugo con hielo?</p>
        <p>Tu prends un jus avec des glaçons ?</p>
        <p class="cafe-heard"></p><button class="listen">Écouter la phrase</button>`, 'Terminer', () => dialog.close());
      find('.cafe-heard').textContent = transcript;
      playAnswer('¿Tomas un jugo con hielo?');
      listen(find('.listen'), '¿Tomas un jugo con hielo?');
    });
    const heard = find('[role="status"]');
    clearVoice = voiceInput(find('section'), text => {
      heard.textContent = 'Transcription · ' + text;
    });
  }

  const close = () => dialog.close();
  dialog.onclose = () => {
    window.removeEventListener('hashchange', close);
    window.speechSynthesis?.cancel();
    dialog.remove();
  };
  window.addEventListener('hashchange', close);
  question(0);
}
