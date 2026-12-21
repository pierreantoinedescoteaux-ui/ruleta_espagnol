import { playAnswer } from './playback.js';
import { reportChoice, sprintReady } from './review.js';
import { voiceChoices } from './voice-input.js';
import { startSprintMusic, stopSprintMusic, sfx } from './audio.js';
import { openQuiz } from './quiz.js';
import { openRecall } from './recall.js';
import { names } from './directions.js';
import { load, save } from './store.js';
import { makeSprint, sprintPool, players, layersAt } from './sprint-plan.js';

const seconds = 6;

export function openSprint(group, st = load(), persist = () => save(st), onAttempt) {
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
  const counter = add(bar, 'strong', '');
  counter.setAttribute('role', 'timer');
  const mute = add(bar, 'button', 'Rythme');
  mute.hidden = !st.settings.sound || !(window.AudioContext || window.webkitAudioContext);
  mute.setAttribute('aria-pressed', String(!mute.hidden));
  const pause = add(bar, 'button', 'Pause');
  const progress = add(modal, 'progress', '');
  progress.max = seconds;
  progress.setAttribute('aria-label', 'Secondes restantes');
  const band = add(modal, 'div', '', 'sprint-band');
  const caption = add(band, 'span', '');
  caption.setAttribute('role', 'status');
  const musicians = players.map(({name}) => {
    const player = add(band, 'i', '');
    player.title = name;
    player.setAttribute('aria-hidden', 'true');
    return player;
  });
  const pair = add(band, 'div', '', 'sprint-pair');
  pair.setAttribute('aria-hidden','true');
  const body = add(modal, 'div', '', 'quiz-body');
  const resume = add(modal, 'button', 'Reprendre', 'sprint-resume');
  let quiz, question, clearVoice, deadline, ticker, left = 0, paused, feedback;
  const audible = () => mute.getAttribute('aria-pressed') === 'true';

  function conduct(score) {
    const layers = layersAt(score);
    const upcoming = players[layers];
    band.classList.remove('encore');
    band.dataset.dance = layers < 2 ? 'none' : layers === 2 ? 'solo' : 'duet';
    caption.textContent = upcoming ? upcoming.name + ' dans ' + (upcoming.at - score) : '¡Fiesta!';
    musicians.forEach((player,i) => player.classList.toggle('on', i < layers));
    if (audible()) startSprintMusic(layers);
  }
  function freeze() {
    clearInterval(ticker);
    if (deadline != null) {
      left = Math.max(0, (deadline - performance.now()) / 1000);
      deadline = null;
    }
    progress.value = left;
    counter.textContent = left ? Math.ceil(left) + ' s' : 'Sans chrono';
  }
  function listen(auto) {
    clearVoice = voiceChoices(body, body.querySelectorAll('.quiz-choices button'), group.to || 'es', auto);
    if (!left) return;
    deadline = performance.now() + left * 1000;
    ticker = setInterval(() => {
      const remaining = (deadline - performance.now()) / 1000;
      if (remaining <= 0) return freeze();
      progress.value = remaining;
      counter.textContent = Math.ceil(remaining) + ' s';
    }, 80);
  }
  function stop() {
    window.speechSynthesis?.cancel();
    clearVoice?.();
    freeze();
    stopSprintMusic();
    bar.hidden = progress.hidden = resume.hidden = true;
  }
  mute.onclick = () => {
    mute.setAttribute('aria-pressed', String(!audible()));
    if (!audible()) stopSprintMusic();
    else if (question && !paused) conduct(quiz.summary().score);
  };
  pause.onclick = () => {
    if (!question || paused) return;
    paused = true;
    stop();
    band.hidden = body.hidden = true;
    resume.hidden = false;
    resume.focus();
  };
  resume.onclick = () => {
    paused = false;
    resume.hidden = true;
    band.hidden = body.hidden = bar.hidden = false;
    progress.hidden = question.repair;
    conduct(quiz.summary().score);
    if (!feedback) listen(false);
    body.querySelector(feedback ? '.quiz-next' : 'h2').focus();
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
    h.focus({ preventScroll:true });
    modal.scrollTop = 0;
  }

  function intro() {
    bar.hidden = progress.hidden = band.hidden = resume.hidden = true;
    const pool = sprintPool(group.items.filter(item => sprintReady(st, item.source || item)));
    if (pool.length < 4) {
      heading('Échauffement · Sans chrono', 'Prépare ton sprint');
      add(body, 'p', 'Il te faut 4 mots familiers. Tu en as ' + pool.length + ' pour le moment.');
      const cards = sprintPool(group.items);
      if (cards.length >= 4) {
        add(body, 'button', 'Découvrir les mots', 'quiz-next').onclick = () => {
          modal.close();
          openQuiz({...group, items:cards}, st, persist);
        };
      }
      if (group.items.length) {
        const originals = group.items.map(item => item.source || item);
        const practice = originals.filter(item => !sprintReady(st, item));
        add(body, 'button', 'De mémoire', 'sprint-warmup').onclick = () => {
          modal.close();
          openRecall(st, persist, practice.length ? practice : originals);
        };
      }
      return;
    }
    heading('Révision · ' + pool.length + ' mots familiers', 'Fais entrer les musiciens');
    add(body, 'p', 'Chaque bonne réponse au premier essai compte. Une erreur ne retire aucun musicien.');
    add(body, 'p', '6 secondes par question. À zéro, continue sans chrono, sans pénalité.');
    add(body, 'button', 'Démarrer · 30 questions', 'quiz-next').onclick = () => begin(pool,30);
    add(body, 'button', 'Sprint court · 5 questions', 'sprint-short').onclick = () => begin(pool,5);
    add(body, 'button', 'Sprint continu', 'sprint-short sprint-continuous').onclick = () => begin(pool,Infinity);
    if (!mute.hidden) bar.hidden = false;
    pause.hidden = true;
    counter.textContent = 'Musique';
  }
  function begin(pool, length) {
    quiz = makeSprint(pool, length);
    pause.hidden = bar.hidden = band.hidden = false;
    next();
  }
  function finish(repair) {
    stop();
    const {score, recovered, unique, missed, length} = quiz.summary();
    const count = layersAt(score);
    band.classList.toggle('encore', count === 4);
    caption.textContent = count === 4 ? '¡Fiesta!' : count + ' / 4';
    if (!repair && audible() && count === 4) sfx.fanfare();
    heading('Au premier essai', score + ' / ' + length);
    add(body, 'p', unique + ' mots différents · ' + count + (count === 1 ? ' musicien' : ' musiciens'));
    if (repair) add(body, 'p', 'Mots corrigés · ' + recovered + ' / ' + missed.length);
    if (!repair && missed.length) {
      add(body, 'button', 'Reprendre mes erreurs · ' + missed.length, 'quiz-next').onclick = () => {
        quiz.repair();
        bar.hidden = false;
        next();
      };
    }
    add(body, 'button', 'Rejouer', missed.length && !repair ? 'sprint-short' : 'quiz-next').onclick = intro;
    add(body, 'button', 'Terminer', 'quiz-back').onclick = () => modal.close();
  }
  function next() {
    window.speechSynthesis?.cancel();
    const repaired = question?.repair;
    question = quiz.next();
    if (!question) return finish(repaired);
    const current = question;
    const {item, options, number, repair, total} = current;
    feedback = false;
    left = repair ? 0 : seconds;
    progress.hidden = repair;
    freeze();
    conduct(quiz.summary().score);
    const label = total === Infinity ? 'Sprint · ' + number : (repair ? 'Correction · ' : '') + number + ' / ' + total;
    heading(label + ' · En ' + names[group.to || 'es'], item.fr, group.from || 'fr');
    const list = add(body, 'div', '', 'quiz-choices');
    for (const answer of options) {
      const choice = add(list, 'button', answer);
      choice.lang = group.to || 'es';
      choice.onclick = () => {
        if (paused || question !== current || !modal.open) return;
        const right = current.answer(answer);
        if (right === undefined) return;
        feedback = true;
        freeze();
        clearVoice?.();
        if (!repair) {
          reportChoice(item, right);
          onAttempt?.(item.source || item,right);
        }
        if (right && !repair) {
          conduct(quiz.summary().score);
          window.dispatchEvent(new CustomEvent('answer-feedback', {detail:{right:true}}));
        }
        for (const option of list.children) {
          option.disabled = true;
          if (option.textContent === item.es) option.className = 'quiz-right';
          else if (option === choice) option.className = 'quiz-wrong';
        }
        const panel = add(body, 'div', right ? 'Bravo ! ' : 'Réponse attendue · ', 'quiz-panel');
        panel.setAttribute('role', 'status');
        playAnswer(item.source?.es || item.es);
        if (!right) add(panel, 'b', item.es).lang = group.to || 'es';
        if (item.example) add(panel, 'strong', item.example).lang = 'es';
        if (item.translation) add(panel, 'div', item.translation);
        if (total === Infinity && number % 15 === 0) {
          add(panel, 'strong', '¡Sigue así! · ' + quiz.summary().score + ' / ' + number);
          add(panel, 'button', 'Terminer', 'quiz-back').onclick = () => modal.close();
        }
        const go = add(body, 'button', number === total ? 'Voir mon score' : 'Continuer', 'quiz-next');
        go.onclick = () => { if (question === current && !paused) next(); };
        go.focus();
      };
    }
    listen(true);
  }
  document.body.append(modal);
  modal.showModal();
  intro();
  return modal;
}
