import { makeQuiz } from './quiz.js';
import { names } from './directions.js';
import { load } from './store.js';

const seconds = 30;

// Two bars of son clave, with a low drum joining in the last 15 seconds.
function percussion() {
  let ctx, timer, beat = 0;
  function stop() {
    clearInterval(timer);
    ctx?.close().catch(() => {});
    ctx = null;
  }
  function start(remaining) {
    if (ctx || !load().settings.sound) return;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      ctx.resume().catch(() => {});
    } catch { return; }
    let time = ctx.currentTime + 0.02;
    timer = setInterval(() => {
      if (time < ctx.currentTime) time = ctx.currentTime;
      while (time <= ctx.currentTime + 0.08) {
        const left = remaining();
        const clave = [0, 3, 6, 10, 12].includes(beat);
        if (clave || (left < 15 && [4, 7, 11, 15].includes(beat))) {
          const osc = ctx.createOscillator(), gain = ctx.createGain();
          osc.frequency.setValueAtTime(clave ? 1450 : 260, time);
          if (!clave) osc.frequency.exponentialRampToValueAtTime(145, time + 0.1);
          gain.gain.setValueAtTime(0.0001, time);
          gain.gain.exponentialRampToValueAtTime(clave ? 0.08 : 0.15, time + 0.003);
          gain.gain.exponentialRampToValueAtTime(0.0001, time + (clave ? 0.05 : 0.13));
          osc.connect(gain).connect(ctx.destination);
          osc.start(time);
          osc.stop(time + 0.14);
        }
        beat = (beat + 1) % 16;
        time += 30 / (96 + (seconds - left) * 1.6);
      }
    }, 30);
  }
  return { start, stop };
}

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
  const pulse = percussion();
  const mute = add(bar, 'button', 'Rythme');
  mute.hidden = !load().settings.sound || !(window.AudioContext || window.webkitAudioContext);
  mute.setAttribute('aria-pressed', String(!mute.hidden));
  const pause = add(bar, 'button', 'Pause');
  pause.hidden = true;
  const progress = add(modal, 'progress', '');
  progress.max = progress.value = seconds;
  progress.setAttribute('aria-label', 'Secondes restantes');
  const body = add(modal, 'div', '', 'quiz-body');
  const resume = add(modal, 'button', 'Reprendre', 'sprint-resume');
  resume.hidden = true;
  let quiz, deadline, ticker, left = seconds;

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
    pulse.stop();
    pause.hidden = true;
  }
  function beginTimer() {
    if (!left) return;
    deadline = performance.now() + left * 1000;
    pause.hidden = false;
    if (mute.getAttribute('aria-pressed') === 'true') pulse.start(remaining);
    ticker = setInterval(update, 80);
    update();
  }
  mute.onclick = () => {
    const active = mute.getAttribute('aria-pressed') !== 'true';
    mute.setAttribute('aria-pressed', String(active));
    if (active && deadline != null) pulse.start(remaining);
    else pulse.stop();
  };
  pause.onclick = () => {
    if (deadline == null) return;
    stop();
    body.hidden = true;
    resume.hidden = false;
    resume.focus();
  };
  resume.onclick = () => {
    resume.hidden = true;
    body.hidden = false;
    beginTimer();
    body.querySelector('h2').focus();
  };
  function onVisibility() {
    if (document.hidden) pause.onclick();
  }
  document.addEventListener('visibilitychange', onVisibility);
  modal.onclose = () => {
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
        stop();
        if (number <= 5) update();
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
    progress.hidden = number > 5;
    if (number <= 5) beginTimer();
    else counter.textContent = 'Sans chrono';
  }
  document.body.append(modal);
  modal.showModal();
  heading('Révision express', '5 questions en 30 secondes');
  add(body, 'p', 'Le chrono s’arrête pendant les corrections. À zéro, continue à ton rythme, sans pénalité.');
  add(body, 'button', 'Démarrer', 'quiz-next').onclick = begin;
}
