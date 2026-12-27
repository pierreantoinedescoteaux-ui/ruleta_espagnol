import { scoreDetails } from './bilan.js';
import { tagFeedback } from './feedback.js';
import { roundLength } from './rounds.js';
import { feedbackExample } from './group-practice.js';
import { wordCue, showGap } from './word-cue.js';
import { playAnswer } from './playback.js';
import { batchButtons, introduce } from './introduce.js';
import { showContrast } from './similar.js';
import { needsIntro, reportChoice, sprintReady } from './review.js';
import { voiceChoices } from './voice-input.js';
import { startSprintMusic, pauseSprintMusic, stopSprintMusic, sfx } from './audio.js';
import { openQuiz } from './quiz.js';
import { openRecall } from './recall.js';
import { keyFor } from './stars.js';
import { names } from './directions.js';
import { countPractice, load, save } from './store.js';
import { makeSprint, sprintAvailability, sprintMinimum, players, layersAt, studyCards } from './sprint-plan.js';

const seconds = 6;

export function openSprint(group, st = load(), persist = () => save(st), onAttempt, onStudyAttempt) {
  const modal = document.createElement('dialog');
  modal.className = 'lex-quiz sprint';
  modal.setAttribute('aria-label', 'Sprint · ' + group.title);
  function add(parent, tag, text, cls = '') {
    const el = document.createElement(tag);
    el.className = cls;
    // Only feedback and study cards opt in. Never start a Sprint automatically.
    if (tag === 'button' && cls.includes('quiz-next')) el.dataset.advance = 'off';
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
  let quiz, batch, question, clearVoice, deadline, ticker, left = 0, paused, feedback;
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
    clearVoice = voiceChoices(body, body.querySelectorAll('.quiz-choices button'), group.to || 'es', auto, true, wordCue(question.item));
    if (!left) return;
    deadline = performance.now() + left * 1000;
    ticker = setInterval(() => {
      const remaining = (deadline - performance.now()) / 1000;
      if (remaining <= 0) return freeze();
      progress.value = remaining;
      counter.textContent = Math.ceil(remaining) + ' s';
    }, 80);
  }
  function endTurn() {
    window.speechSynthesis?.cancel();
    clearVoice?.();
    freeze();
    progress.hidden = resume.hidden = pause.hidden = true;
    bar.hidden=mute.hidden;
    counter.textContent='Musique';
  }
  mute.onclick = () => {
    mute.setAttribute('aria-pressed', String(!audible()));
    if (!audible()) pauseSprintMusic();
    else if (quiz && !paused) startSprintMusic(layersAt(quiz.summary().score));
  };
  pause.onclick = () => {
    if (!question || paused) return;
    paused = true;
    endTurn();
    pauseSprintMusic();
    bar.hidden = band.hidden = body.hidden = true;
    resume.hidden = false;
    resume.focus();
  };
  resume.onclick = () => {
    paused = false;
    resume.hidden = true;
    pause.hidden = band.hidden = body.hidden = bar.hidden = false;
    progress.hidden = question.repair;
    conduct(quiz.summary().score);
    if (!feedback) listen(false);
    body.querySelector(feedback ? '.quiz-next' : 'h2').focus();
  };
  function onVisibility() {
    if (document.hidden) pause.onclick();
    else if (!paused && quiz && audible()) startSprintMusic(layersAt(quiz.summary().score));
  }
  document.addEventListener('visibilitychange', onVisibility);
  modal.onclose = () => {
    endTurn();
    stopSprintMusic();
    document.removeEventListener('visibilitychange', onVisibility);
    document.removeEventListener('close',refreshStart,true);
    modal.remove();
  };
  function heading(label, text, lang = 'fr') {
    tagFeedback(modal,{topic:group.id});
    body.replaceChildren();
    add(body, 'div', label, 'quiz-label');
    const h = add(body, 'h2', text);
    h.lang = lang;
    h.tabIndex = -1;
    h.focus({ preventScroll:true });
    modal.scrollTop = 0;
  }

  // Show every unseen meaning before opening the shared recall check. A
  // cancellation or a hint never unlocks that card. No Sprint timer runs here.
  function study(cards, done) {
    endTurn();
    question = null;
    const originals = cards.map(item => item.source || item);
    const unseen = originals.filter(item => needsIntro(st,item));
    function present() {
      if (!modal.open) return;
      window.speechSynthesis?.cancel();
      if (unseen.length) {
        heading('Sans chrono', 'À retenir');
        introduce(body, unseen.shift(), st, persist);
        const next=add(body, 'button', unseen.length ? 'Mot suivant' : 'De mémoire', 'quiz-next');
        next.dataset.advance='study';
        next.onclick=present;
        return;
      }
      heading('Sans chrono', 'De mémoire');
      const recall = openRecall(st, persist, originals, false, onStudyAttempt, originals.length);
      recall.addEventListener('close', () => {
        if (modal.open) done();
      }, {once:true});
    }
    present();
  }

  function offerStudy(continueSprint) {
    // Only explicitly global sessions offer fresh catalog cards. A
    // filtered topic or collection always stays inside its selected scope.
    const cards = quiz.study(st, group.items.concat(group.studyPool || []),10);
    if (!cards.length) return false;
    const row=batchButtons(body,cards.length,n=>{
      if (paused || !row.isConnected) return;
      const batch=cards.slice(0,n);
      study(batch, () => {
        const added = quiz.unlock(st, batch);
        for(const c of batch)if(sprintReady(st,c))earned.add(c);
        heading('Sans chrono', added+' / '+n+(added===1?' mot ajouté':' mots ajoutés'));
        if (!added) add(body, 'p', 'Retrouve un mot sans indice pour l’ajouter au sprint.');
        add(body, 'button', 'Reprendre le sprint', 'quiz-next').onclick = continueSprint;
        add(body, 'button', 'Terminer', 'quiz-back').onclick = () => modal.close();
      });
    });
    row.classList.add('sprint-study');
    return true;
  }

  // Keep newly earned additions available on Replay without widening the
  // original selection to unrelated catalog entries.
  const earned=new Set();
  const refreshStart=event=>{
    if(event.target.id==='quick-settings' && modal.open && body.querySelector('.sprint-lengths'))intro();
  };
  document.addEventListener('close',refreshStart,true);
  function intro() {
    quiz=null;
    stopSprintMusic();
    bar.hidden = progress.hidden = band.hidden = resume.hidden = true;
    const {ready:pool, pool:cards, available, timed} = sprintAvailability([...group.items,...earned], st);
    if (!timed) {
      heading('Échauffement · Sans chrono', 'Prépare ton sprint');
      add(body, 'p', 'Retrouve ' + sprintMinimum + ' mots sans aide · ' + pool.length + ' / ' + sprintMinimum);
      if (available) {
        add(body, 'button', 'Découvrir les mots', 'quiz-next').onclick = () => {
          modal.close();
          openQuiz({...group, items:cards}, st, persist, onStudyAttempt);
        };
      }
      const practice = studyCards(st, cards, pool, sprintMinimum - pool.length);
      if (practice.length) {
        add(body, 'button', 'De mémoire', 'sprint-warmup').onclick = () => study(practice, intro);
      }
      return;
    }
    const size=roundLength(st.settings);
    const awaiting=cards.filter(c=>!sprintReady(st,c) && !needsIntro(st,c));
    const remaining=pool.filter(c=>!st.sprintRecent?.includes(keyFor(c.source || c)));
    heading('6 s par mot', pool.length+' mots prêts');
    if(pool.length<size)add(body,'p','Les mots reviendront après un tour complet.');
    else if(remaining.length && remaining.length<pool.length)
      add(body,'p',remaining.length+' à jouer avant de refaire un tour.');
    add(body,'button','Démarrer · '+size+' questions','quiz-next').onclick=()=>begin(pool,size);
    const lengths=add(body,'div','','sprint-lengths');
    if(size!==5)add(lengths,'button','Court · 5','sprint-short').onclick=()=>begin(pool,5);
    if(size!==30)add(lengths,'button','Long · 30','sprint-short sprint-long').onclick=()=>begin(pool,30);
    add(lengths,'button','Continu','sprint-short sprint-continuous').onclick=()=>begin(pool,Infinity);
    if(awaiting.length){
      const batch=studyCards(st,awaiting,pool,10);
      add(body,'p',awaiting.length+' à débloquer de mémoire','sprint-pending');
      batchButtons(body,batch.length,n=>study(batch.slice(0,n),intro)).classList.add('sprint-study');
    }
    if (!mute.hidden) bar.hidden = false;
    pause.hidden = true;
    counter.textContent = 'Musique';
  }
  function begin(pool, length) {
    batch = length;
    quiz = makeSprint(pool, length, st);
    pause.hidden = bar.hidden = band.hidden = false;
    next();
  }
  function finish(repair) {
    endTurn();
    question=null;
    const {score, recovered, unique, missed, length} = quiz.summary();
    const count = layersAt(score);
    band.classList.toggle('encore', count === 4);
    caption.textContent = count === 4 ? '¡Fiesta!' : count + ' / 4';
    if (!repair && audible() && count === 4) sfx.fanfare();
    heading('Au premier essai', score + ' / ' + length);
    scoreDetails(body.querySelector('h2'),missed);
    add(body, 'p', unique + ' mots différents · ' + count + (count === 1 ? ' musicien' : ' musiciens'));
    if (repair) add(body, 'p', 'Mots corrigés · ' + recovered + ' / ' + missed.length);
    const more = () => {
      if (!quiz.extend()) return;
      bar.hidden = false;
      next();
    };
    add(body, 'button', 'Continuer · +'+batch, 'quiz-next sprint-more').onclick = more;
    offerStudy(more);
    if (!repair && missed.length) {
      add(body, 'button', 'Reprendre mes erreurs · ' + missed.length, 'sprint-short').onclick = () => {
        quiz.repair();
        bar.hidden = false;
        next();
      };
    }
    add(body, 'button', 'Rejouer', 'sprint-short').onclick = intro;
    add(body, 'button', 'Terminer', 'quiz-back').onclick = () => modal.close();
  }
  function next() {
    pause.hidden=false;
    window.speechSynthesis?.cancel();
    const repaired = question?.repair;
    question = quiz.next();
    if (!question) return finish(repaired);
    const current = question;
    const {item, options, number, repair, total} = current;
    if (!repair) persist();
    feedback = false;
    left = repair ? 0 : seconds;
    progress.hidden = repair;
    freeze();
    conduct(quiz.summary().score);
    const label = total === Infinity ? 'Sprint · ' + number : (repair ? 'Correction · ' : '') + number + ' / ' + total;
    const cue=wordCue(item);
    heading(label + ' · En ' + names[group.to || 'es'], cue.prompt, group.from || 'fr');
    tagFeedback(modal,{topic:group.id,mode:repair?'repair':'sprint',turn:number,word:item.id});
    showGap(body,cue);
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
        const sample=!cue.full && feedbackExample(st,item);
        if (!repair) {
          countPractice(st);
          reportChoice(item,right,1,false,(group.to || 'es')==='es'?answer:null);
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
        playAnswer(cue.full || item.source?.es || item.es);
        if (!right) add(panel, 'b', item.es).lang = group.to || 'es';
        if(!right && (group.to || 'es')==='es')showContrast(panel,answer,item.es,st.notebook?.cards);
        if(cue.full)body.querySelector('.word-gap').textContent=cue.full;
        else{
          if (sample.example) add(panel, 'strong', sample.example).lang = 'es';
          if (sample.translation) add(panel, 'div', sample.translation);
        }
        if (total === Infinity && number % 15 === 0) {
          add(panel, 'strong', '¡Sigue así! · ' + quiz.summary().score + ' / ' + number);
          add(panel, 'button', 'Terminer', 'quiz-back').onclick = () => modal.close();
        }
        const go = add(body, 'button', number === total ? 'Voir mon score' : 'Continuer', 'quiz-next');
        go.onclick = () => { if (question === current && !paused) next(); };
        const studyBreak = !repair && number % 5 === 0 && number < total && offerStudy(() => {
          bar.hidden = false;
          next();
        });
        if (!studyBreak && !(total === Infinity && number % 15 === 0)) {
          if (right && !repair && choice.dataset.spoken) go.dataset.advance='spoken';
          else delete go.dataset.advance;
        }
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
