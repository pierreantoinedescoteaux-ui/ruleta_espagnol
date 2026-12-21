import { roundLength } from './rounds.js';
import { countPractice } from './store.js';
import { feedbackExample } from './group-practice.js';
import { wordCue, showGap, progressiveHint } from './word-cue.js';
import { repairModel, queueRepair } from './repairs.js';
import { contextNotice, renderCorrection, supportingError } from './correction.js';
import { playAnswer } from './playback.js';
import { checkRecall, checkWord, needsArticle, recordWord } from './review.js';
import { keyFor, starButton } from './stars.js';
import { voiceInput, quickWord } from './voice-input.js';
import { hasVoice, speak, sfx } from './audio.js';

// This short queue drills one word in context. It cannot award recall for
// the full sentence or feed another repair into the same queue.
export function openRepairs(st,persist,rows=st.repairs) {
  const cards = rows.slice(0,5).map(row=>({
    es:row.target, cue:row.cue, example:repairModel(row), translation:row.fr,
  }));
  return openRecall(st,persist,cards,true);
}

// Limit the shortcut to repairs from this series, even when older rows are
// in Mes erreurs. Re-check after closing a partial drill or an interruption.
export function repairButton(parent,st,persist,batch){
  if(!batch.size)return;
  const pending=()=>st.repairs.filter(row=>batch.has(row));
  const button=document.createElement('button');
  button.className='quiz-back review-phrases';
  button.type='button';
  function refresh(){
    const count=pending().length;
    if(count)button.textContent='Phrases à revoir · '+count;
    else button.remove();
  }
  button.onclick=()=>openRepairs(st,persist,pending())?.addEventListener('close',refresh,{once:true});
  parent.append(button);
  refresh();
}

export function openRecall(st, persist, cards, repair = false, onAttempt, limit = roundLength(st.settings)) {
  const queue = cards.slice(0,limit);
  if (!queue.length) return;
  const modal = document.createElement('dialog');
  modal.className = 'lex-quiz recall';
  modal.setAttribute('aria-label',repair ? 'Phrases à compléter' : 'Rappel de vocabulaire');
  modal.innerHTML = `<header><strong>De mémoire</strong><button aria-label="Fermer">×</button></header>
    <progress aria-label="Fiches terminées"></progress><div class="quiz-body"></div>`;
  if (repair) modal.querySelector('header strong').textContent = 'Phrases à compléter';
  const body = modal.querySelector('.quiz-body');
  const bar = modal.querySelector('progress');
  bar.max = queue.length;
  bar.value = 0;
  let stop, correct = 0;
  const again = [];
  const phrases=new Set();
  modal.querySelector('header button').onclick = () => modal.close();
  modal.onclose = () => {
    stop?.();
    window.speechSynthesis?.cancel();
    modal.remove();
    document.dispatchEvent(new Event('reviewchange'));
  };

  function add(parent,tag,text,cls) {
    const el = document.createElement(tag);
    el.textContent = text;
    if (cls) el.className = cls;
    if (tag === 'button') el.type = 'button';
    parent.append(el);
    return el;
  }
  function heading(label,title) {
    body.replaceChildren();
    add(body,'div',label,'quiz-label');
    const h = add(body,'h2',title);
    h.tabIndex = -1;
    h.focus({preventScroll:true});
    modal.scrollTop = 0;
  }
  function next(studied=false) {
    window.speechSynthesis?.cancel();
    const card = queue[bar.value];
    if (!card) {
      heading(repair?'Bilan':'Sans indice',correct+' / '+queue.length);
      repairButton(body,st,persist,phrases);
      if (again.length) {
        add(body,'p',repair ? 'Encore à revoir' : 'À reprendre dans 10 minutes');
        for (const item of again) {
          const recap = add(body,'div',repair ? item.example : item.es+' · '+item.fr,'recap');
          if (repair) recap.lang='es';
          else {
            recap.replaceChildren();
            const cue=wordCue(item);
            add(recap,'span',cue.full || item.es).lang='es';
            recap.append(' · '+cue.prompt);
          }
        }
      } else if(!phrases.size) {
        add(body,'p',repair ? '¡Bravo! · Série réussie' : 'Bravo ! Les mots réussis reviendront à intervalles espacés.');
        sfx.fanfare();
      }
      add(body,'button','Terminer','quiz-next').onclick = () => modal.close();
      return;
    }
    // Pre-translation saves can lack a reliable meaning. Teach the
    // model first. There is no graded guess from an unexplained blank.
    if(repair && !card.translation && studied!==true){
      heading('À mémoriser',card.example);
      body.querySelector('h2').lang='es';
      playAnswer(card.example);
      add(body,'button','Masquer et compléter','quiz-next').onclick=()=>next(true);
      return;
    }
    const cue=repair ? null : wordCue(card);
    heading((bar.value+1)+' / '+queue.length+(repair ? ' · Mot manquant' : ''),repair ? card.cue : cue.prompt);
    if(cue)showGap(body,cue);
    if (repair) {
      const title=body.querySelector('h2');
      title.lang='es';
      if(card.translation){
        const meaning=add(body,'p',card.translation,'repair-meaning');
        title.before(meaning);
        title.setAttribute('aria-describedby','repair-meaning');
        meaning.id='repair-meaning';
      }
    }
    const form = add(body,'form','');
    if (needsArticle(card)) add(form,'p','Donne le nom avec son article.','article-note');
    const field = add(form,'input','');
    field.lang = 'es';
    field.autocomplete = 'off';
    field.autocapitalize = 'off';
    field.spellcheck = false;
    field.setAttribute('autocorrect','off');
    field.setAttribute('aria-label','Ta réponse en espagnol');
    if(repair || cue.gap)field.setAttribute('aria-label','Mot ou phrase entière');
    field.placeholder = field.getAttribute('aria-label');
    field.required = true;
    const clue = add(form,'div','','recall-hint');
    clue.setAttribute('role','status');
    const submit = add(form,'button','Vérifier','quiz-next');
    submit.type = 'submit';
    let helped = false, answered = false;
    const reveal = (text, rating, immediate=false) => {
      if (answered) return;
      answered = true;
      stop();
      const exact = rating === 'exact';
      const sample=repair || cue.full ? card : feedbackExample(st,card);
      const unaided = exact && !helped;
      const other=!exact && !repair && supportingError(text,card);
      if (unaided) correct++;
      else if(!other)again.push(card);
      if (text.trim()) countPractice(st);
      if(other){
        queueRepair(st,other.expected,other.comparison,card.translation,phrases);
      } else if (!repair) {
        recordWord(st,card,unaided ? 'recalled' : 'help');
        onAttempt?.('recall', card, unaided ? 'right' : helped || !text ? 'help' : 'miss');
      } else if (unaided) {
        st.repairs = st.repairs.filter(row=>row.target!==card.es || row.cue!==card.cue);
      }
      persist();
      bar.value++;
      form.remove();
      const feedback = add(body,'section','','quiz-panel'+(unaided ? '' : ' revise'));
      feedback.setAttribute('role','status');
      if(other){
        add(feedback,'b',contextNotice);
        renderCorrection(feedback,text,other.expected);
      } else if (text && !exact) {
        const model=repair && /\s/.test(text.trim()) ? card.example : card.es;
        renderCorrection(feedback,text,model);
      } else {
        add(feedback,'b',exact ? (helped ? 'Trouvé avec un indice' : '¡Muy bien! · Très bien !') : 'À retenir');
        if(!cue?.gap)add(feedback,'strong',card.es,'target').lang = 'es';
      }
      playAnswer(repair || cue.full ? card.example : card.es);
      if(other)body.querySelector('.word-gap').remove();
      else if(cue?.full)body.querySelector('.word-gap').textContent=cue.full;
      else{
        if (sample.example) add(feedback,'p',sample.example).lang = 'es';
        if (!repair && sample.translation) add(feedback,'p',sample.translation);
      }
      if (card.tip && !exact && !other) add(feedback,'p',card.tip,'recall-tip');
      if (hasVoice()) add(feedback,'button','Écouter').onclick = () => speak(cue?.full || [card.es,sample.example].filter(Boolean),st.settings.rate);
      if(!repair && !card.contextOnly) feedback.append(starButton(card));
      if (!repair && !other) {
        const due = st.wordReview[keyFor(card)].due;
        const date = new Date(due).toDateString() === new Date().toDateString()
          ? new Date(due).toLocaleTimeString('fr-CA',{hour:'2-digit',minute:'2-digit'})
          : new Date(due).toLocaleDateString('fr-CA',{day:'numeric',month:'short'});
        add(body,'p',unaided ? 'Prochain rappel · '+date : 'À reprendre dans 10 minutes','recall-date');
      }
      const go = add(body,'button',bar.value===queue.length ? 'Voir le bilan' : 'Continuer','quiz-next');
      if(exact && immediate)go.dataset.advance='spoken';
      go.onclick = ()=>next();
      go.focus({preventScroll:true});
      modal.scrollTop = 0;
      if (exact) {
        sfx.ok();
        window.dispatchEvent(new CustomEvent('answer-feedback',{detail:{right:true}}));
      } else sfx.miss();
    };
    const rate=text=>repair && checkWord(text,{es:card.example})==='exact'
      ? 'exact' : repair ? checkWord(text,card) : checkRecall(text,card);
    form.onsubmit = e => {
      e.preventDefault();
      const text = field.value.trim();
      if (text) reveal(text,rate(text));
    };
    stop = voiceInput(form, (text,candidates,immediate) => {
      field.value = text;
      const rating = rate(text);
      // An uncertain transcript remains editable without recording a miss.
      if (rating !== 'exact') return false;
      reveal(text,rating,immediate);
      return true;
    },'es',true,{quick:repair || cue.gap ? undefined : quickWord(card.es),targets:repair?[card.es,card.example]:cue.targets});
    const actions = add(form,'div','','recall-actions');
    const hint = add(actions,'button','Un indice');
    progressiveHint(hint,clue,card.es,()=>{helped=true});
    add(actions,'button','Voir la réponse').onclick = () => reveal('','miss');
  }
  document.body.append(modal);
  modal.showModal();
  next();
  return modal;
}
