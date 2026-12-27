import { scoreDetails } from './bilan.js';
import { showContrast } from './similar.js';
import { reviewFirst } from './flow.js';
import { tagFeedback } from './feedback.js';
import { feedbackExample } from './group-practice.js';
import { wordCue, showGap } from './word-cue.js';
import { targetLabel, choiceDeck, choiceTargets } from './target-kind.js';
import { playAnswer } from './playback.js';
import { openRecall } from './recall.js';
import { afterIntro, introduce } from './introduce.js';
import { reportChoice } from './review.js';
import { countPractice } from './store.js';
import { voiceChoices } from './voice-input.js';
import { sfx } from './audio.js';
import { names } from './directions.js';
import { starButton } from './stars.js';

function shuffle(values) {
  const copy = [...values];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Five scored questions followed by one unscored retry per missed question.
export function makeQuiz(source,st) {
  const items=choiceTargets(source);
  const unique = [...new Set(items.map(item => item.es))];
  if (unique.length < 4) throw new RangeError('Il faut au moins quatre réponses.');
  const deck = choiceDeck(items,st,shuffle);
  const cards = shuffle(items).slice(0, 5);
  if (cards.length === 4) cards.push(shuffle(cards.slice(0, 3))[0]);
  let index = 0;
  let score = 0;
  let recovered = 0;

  return {
    studied: () => [...new Set(cards.slice(0,5).map(card=>card.source || card))],
    missed: () => [...new Set(cards.slice(5).map(card=>card.source || card))],
    next() {
      const item = cards[index];
      if (!item) return null;
      const number = ++index;
      const options=deck.options(item);
      let answered = false;
      return {
        item, number, options,
        answer(es) {
          if (answered || !options.includes(es)) return;
          answered = true;
          const right = es === item.es;
          if (number <= 5) {
            if (right) score++;
            else cards.push(item);
          } else if (right) recovered++;
          return right;
        },
      };
    },
    done() { return index === cards.length; },
    summary() {
      return { score, recovered, practice: cards[5] || cards[0] };
    },
  };
}

export function openQuiz(group,st,save,onAttempt) {
  if(new Set(choiceTargets(group.items).map(item=>item.es)).size<4)
    return openRecall(st,save,group.items.map(item=>item.source || item),false,onAttempt);
  const modal = document.createElement('dialog');
  modal.className = 'lex-quiz';
  modal.setAttribute('aria-label', 'Quiz · ' + group.title);
  function add(parent, tag, text, className) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (tag === 'button') el.type = 'button';
    el.textContent = text;
    parent.append(el);
    return el;
  }
  const header = add(modal, 'header', '');
  add(header, 'strong', group.title);
  const close = add(header, 'button', '×');
  close.setAttribute('aria-label', 'Fermer le quiz');
  close.onclick = () => modal.close();
  modal.onclose = () => { window.speechSynthesis?.cancel(); modal.remove(); };
  const body = add(modal, 'div', '', 'quiz-body');
  let quiz;

  function begin() {
    quiz = makeQuiz(group.items,st);
    advance();
  }
  function heading(label, title) {
    add(body, 'div', label, 'quiz-label');
    const h = add(body, 'h2', title);
    h.tabIndex = -1;
    h.focus({ preventScroll: true });
    modal.scrollTop = 0;
  }
  function example(parent, item) {
    add(parent, 'strong', item.example || item.source?.es || item.es).lang = 'es';
    add(parent, 'div', item.translation || item.source?.fr || item.fr);
    if (item.englishExample) add(parent, 'div', item.englishExample).lang = 'en';
  }
  function finish() {
    const { score, recovered, practice } = quiz.summary();
    heading('Au premier essai', score + ' / 5');
    scoreDetails(body.querySelector('h2'),quiz.missed());
    if (score < 5) add(body, 'p', 'Réponses corrigées au deuxième essai · ' + recovered + ' / ' + (5 - score));
    const panel = add(body, 'div', '', 'quiz-panel');
    add(panel, 'div', 'À toi dans Speak', 'quiz-label');
    add(panel, 'p', !practice.example ? 'Utilise ce mot dans une phrase à voix haute.' : 'Dis cette phrase à voix haute, puis essaie de la reformuler sans regarder.');
    example(panel, practice);
    const weak=st && reviewFirst(score,5,st.settings.paceBand);
    if(weak)add(body,'button','Revoir mes erreurs','quiz-next').onclick=()=>{
      modal.close();
      openQuiz({...group,items:quiz.missed()},st,save,onAttempt);
    };
    if(st) add(body, 'button', 'Ces mots de mémoire', weak?'quiz-back':'quiz-next').onclick = () => {
      modal.close();
      openRecall(st,save,quiz.studied(),false,onAttempt);
    };
    if(!weak)add(body, 'button', 'Rejouer', st?'quiz-back':'quiz-next').onclick = begin;
    add(body, 'button', 'Terminer', 'quiz-back').onclick = () => modal.close();
  }
  function advance() {
    window.speechSynthesis?.cancel();
    body.replaceChildren();
    const question = quiz.next();
    tagFeedback(modal,{topic:group.id,mode:'quiz',word:question?.item.id,turn:question?.number});
    if (!question) return finish();
    const { item, options, number } = question;
    const label = number <= 5 ? 'Question ' + number + ' / 5' : 'Deuxième essai ' + (number - 5) + ' / ' + (5 - quiz.summary().score);
    const cue=wordCue(item);
    heading(label + ' · ' + targetLabel(item) + ' en ' + names[group.to || 'es'], cue.prompt);
    showGap(body,cue);
    body.querySelector('h2').lang = group.from || 'fr';
    const assisted=st && number<=5 && introduce(body,item,st,save);
    if(!assisted && group.from==='es') playAnswer(item.fr);
    const list = add(body, 'div', '', 'quiz-choices');
    const feedback = add(body, 'div', '');
    feedback.setAttribute('role', 'status');
    feedback.setAttribute('aria-atomic', 'true');
    let clearVoice;
    for (const es of options) {
      const button = add(list, 'button', es);
      button.lang = group.to || 'es';
      button.onclick = () => {
        const right = question.answer(es);
        if (right === undefined) return;
        const sample=!cue.full && (!right || item.example && item.example!==item.es) && feedbackExample(st,item);
        if (st && number <= 5) countPractice(st);
        reportChoice(item, right, number, assisted, (group.to || 'es')==='es'?es:null);
        if (number <= 5) onAttempt?.('words', item.source || item, !right ? 'miss' : assisted ? 'help' : 'right');
        body.querySelector('.new-cue')?.remove();
        clearVoice();
        if (right) sfx.ok(); else sfx.miss();
        if (right) window.dispatchEvent(new CustomEvent('answer-feedback', { detail: { right: true } }));
        for (const choice of list.children) {
          choice.disabled = true;
          if (choice.textContent === item.es) choice.className = 'quiz-right';
          else if (choice === button) choice.className = 'quiz-wrong';
        }
        feedback.className = 'quiz-panel';
        const verdict = add(feedback, 'div', right ? 'Bravo ! ' : 'La bonne réponse est ');
        playAnswer(cue.full || item.source?.es || item.es);
        if (!right) add(verdict, 'b', item.es).lang = group.to || 'es';
        if (!right && group.to!=='fr')showContrast(feedback,es,item.es,st?.notebook?.cards);
        if (item.tip) add(feedback, 'p', item.tip);
        if(cue.full)body.querySelector('.word-gap').textContent=cue.full;
        else if (sample) example(feedback, sample);
        feedback.append(starButton(item.source || item));

        const next = add(body, 'button', quiz.done() ? 'Voir mon score' : 'Continuer', 'quiz-next');
        if(right && button.dataset.spoken)next.dataset.advance='spoken';
        next.onclick = advance;
        next.focus({ preventScroll: true });
        next.scrollIntoView({ block: 'nearest' });
      };
    }
    afterIntro(body,list,()=>{clearVoice=voiceChoices(body,list.children,group.to || 'es',true,item.es,cue)});
  }
  document.body.append(modal);
  modal.showModal();
  begin();
  return modal;
}
