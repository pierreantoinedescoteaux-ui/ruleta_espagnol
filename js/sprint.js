import { reportChoice } from './review.js';
import {voiceChoices} from './voice-input.js';
import { startSprintMusic, stopSprintMusic, sfx } from './audio.js';
import { makeQuiz } from './quiz.js';
import { names } from './directions.js';
import { load } from './store.js';

const seconds = 30;

export function openSprint(group) {
  const modal = document.createElement('dialog');
  modal.className = 'lex-quiz sprint';
  modal.setAttribute('aria-label', 'Sprint · ' + group.title);
  function add(parent, tag, text, cls = '') {
    const el = document.createElement(tag);
    el.className = cls;
    el.textContent = text;
    parent.append(el);
    return el;
  }
  const header = add(modal, 'header', '');
  add(header, 'strong', 'Sprint · ' + group.title);
  const close = add(header, 'button', '×');
  close.setAttribute('aria-label', 'Fermer le sprint');
  close.onclick = () => modal.close();
  const bar = add(modal, 'div', '', 'sprint-bar');
  const counter = add(bar, 'strong', '30 s');
  counter.setAttribute('role', 'timer');
  const mute = add(bar, 'button', 'Rythme');
  mute.hidden = !load().settings.sound || !(window.AudioContext || window.webkitAudioContext);
  mute.setAttribute('aria-pressed', String(!mute.hidden));
  const pause = add(bar, 'button', 'Pause');
  pause.hidden = true;
  const progress = add(modal, 'progress', '');
  progress.max = progress.value = seconds;
  progress.setAttribute('aria-label', 'Secondes restantes');
  const band=add(modal,'div','','sprint-band');
  const caption=add(band,'span','');
  const players=['Conga','Basse','Maracas','Bongó'].map(name=>{
    const player=add(band,'i','');
    player.title=name;
    player.setAttribute('aria-hidden','true');
    return player;
  });
  function conduct(score) {
    band.hidden=false;
    caption.textContent=['Ton groupe','+ Conga','+ Basse','+ Maracas','+ Bongó','¡Fiesta!'][score];
    players.forEach((player,i)=>player.classList.toggle('on',score>i));
  }
  band.hidden=true;
  const body = add(modal, 'div', '', 'quiz-body');
  const resume = add(modal, 'button', 'Reprendre', 'sprint-resume');
  resume.hidden = true;
  let listen, clearVoice, quiz, deadline, ticker, left = seconds;

  function remaining() {
    return deadline == null ? left : Math.max(0, (deadline - performance.now()) / 1000);
  }
  function update() {
    const value = remaining();
    progress.value = value;
    counter.textContent = value ? Math.ceil(value) + ' s' : 'Sans chrono';
    if (!value) stop();
  }
  function stop() {
    left = remaining();
    deadline = null;
    clearInterval(ticker);
    stopSprintMusic();
    pause.hidden = true;
  }
  function beginTimer() {
    if (!left) return;
    deadline = performance.now() + left * 1000;
    pause.hidden = false;
    if (mute.getAttribute('aria-pressed') === 'true') startSprintMusic(quiz.summary().score, remaining);
    ticker = setInterval(update, 80);
    update();
  }
  mute.onclick = () => {
    const active = mute.getAttribute('aria-pressed') !== 'true';
    mute.setAttribute('aria-pressed', String(active));
    if (active && deadline != null) startSprintMusic(quiz.summary().score, remaining);
    else stopSprintMusic();
  };
  pause.onclick = () => {
    if (deadline == null) return;
    stop();
    clearVoice?.();
    band.hidden=body.hidden=true;
    resume.hidden = false;
    resume.focus();
  };
  resume.onclick = () => {
    resume.hidden = true;
    band.hidden=body.hidden=false;
    listen();
    beginTimer();
    body.querySelector('h2').focus();
  };
  function onVisibility() {
    if (document.hidden) pause.onclick();
  }
  document.addEventListener('visibilitychange', onVisibility);
  modal.onclose = () => {
    clearVoice?.();
    stop();
    document.removeEventListener('visibilitychange', onVisibility);
    modal.remove();
  };
  function heading(label, text, lang = 'fr') {
    body.replaceChildren();
    add(body, 'div', label, 'quiz-label');
    const h = add(body, 'h2', text);
    h.lang = lang;
    h.tabIndex = -1;
    h.focus({ preventScroll: true });
    modal.scrollTop = 0;
  }
  function begin() {
    quiz = makeQuiz(group.items);
    conduct(0);
    left = seconds;
    next();
  }
  function next() {
    const question = quiz.next();
    if (!question) {
      const {score, recovered} = quiz.summary();
      heading('Au premier essai', score + ' / 5');
      add(body, 'p', left ? 'Temps de réponse cumulé · ' + Math.ceil(seconds - left) + ' s' : 'Série terminée à ton rythme.');
      if (score < 5) add(body, 'p', 'Réponses corrigées · ' + recovered + ' / ' + (5 - score));
      add(body, 'button', 'Rejouer', 'quiz-next').onclick = begin;
      add(body, 'button', 'Terminer', 'quiz-back').onclick = () => modal.close();
      return;
    }
    const {item, options, number} = question;
    const label = number <= 5 ? number + ' / 5' : 'Deuxième essai';
    heading(label + ' · En ' + names[group.to || 'es'], item.fr, group.from || 'fr');
    const list = add(body, 'div', '', 'quiz-choices');
    for (const answer of options) {
      const choice = add(list, 'button', answer);
      choice.lang = group.to || 'es';
      choice.onclick = () => {
        const right = question.answer(answer);
        if (right === undefined) return;
        reportChoice(item, right, number);
        clearVoice?.();
        conduct(quiz.summary().score);
        stop();
        if (number <= 5) update();
        if (right) {
          window.dispatchEvent(new CustomEvent('answer-feedback', { detail: { right: true } }));
          if (mute.getAttribute('aria-pressed') === 'true') {
            if (quiz.done()) sfx.fanfare();
            else sfx.ok();
          }
        }
        for (const option of list.children) {
          option.disabled = true;
          if (option.textContent === item.es) option.className = 'quiz-right';
          else if (option === choice) option.className = 'quiz-wrong';
        }
        const feedback = add(body, 'div', right ? 'Bravo ! ' : 'Réponse attendue · ', 'quiz-panel');
        feedback.setAttribute('role', 'status');
        add(feedback, 'b', item.es).lang = group.to || 'es';
        add(feedback, 'strong', item.example).lang = 'es';
        add(feedback, 'div', item.translation);
        const go = add(body, 'button', quiz.done() ? 'Voir mon score' : 'Continuer', 'quiz-next');
        go.onclick = next;
        go.focus();
      };
    }
    listen=()=>{clearVoice=voiceChoices(body,list.children,group.to || 'es')};
    listen();
    progress.hidden = number > 5;
    if (number <= 5) beginTimer();
    else counter.textContent = 'Sans chrono';
  }
  document.body.append(modal);
  modal.showModal();
  heading('Révision express', '5 questions en 30 secondes');
  if (!mute.hidden) add(body, 'p', 'Tes bonnes réponses font entrer les musiciens un à un. Le rythme baisse pendant l’écoute au micro.');
  add(body, 'p', 'Le chrono s’arrête pendant les corrections. À zéro, continue à ton rythme, sans pénalité.');
  add(body, 'button', 'Démarrer', 'quiz-next').onclick = begin;
}
