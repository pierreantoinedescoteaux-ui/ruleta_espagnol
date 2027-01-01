import { grammarAttempt, grammarGap } from './grammar-evidence.js';
import { scoreDetails } from './bilan.js';
import { rememberChoice } from './similar.js';
import { reviewAnswer } from './answer-parts.js';
import { promptGloss } from './prompt-gloss.js';
import { promptHelp } from './known.js';
import { reviewFirst } from './flow.js';
import { assessTurn, applyTurn } from './flow-feedback.js';
import { tagFeedback } from './feedback.js';
import { gradeComponent, trackPart, showPartPractice } from './part-practice.js';
import { roundLength } from './rounds.js';
import { observeSentence } from './sentence-memory.js';
import { countPractice } from './store.js';
import { feedbackExample } from './group-practice.js';
import { wordCue, showGap, progressiveHint } from './word-cue.js';
import { grammarMiss, repairCards, recordRepair, retryRepairs } from './repair-practice.js';
import { queueRepair } from './repairs.js';
import { creditVariant, acceptedAccent, contextNotice, renderCorrection } from './correction.js';
import { playAnswer } from './playback.js';
import { checkWord, needsArticle, reviewDate, recordWord } from './review.js';
import { keyFor, starButton } from './stars.js';
import { answerControls, voiceInput, quickWord } from './voice-input.js';
import { hasVoice, speak, sfx } from './audio.js';

// A completed model is exposure, not proof that the learner produced
// the visible words. Give contextual evidence only for a whole, unaided
// answer. The focus card has its own independent schedule.
export function observeRecall(st,card,model,sample,answer,helped) {
  const options={exclude:card};
  if(model.includes(' '))observeSentence(st,model,options);
  if(sample && sample!==model)observeSentence(st,sample,options);
  if(answer && answer.trim().includes(' ') &&
      (checkWord(answer,{es:model})==='exact' || checkWord(answer,card)==='exact')){
    observeSentence(st,answer,{...options,kind:'context',helped});
  }
}

// This short queue drills one word in context. It cannot award recall for
// the full sentence or feed another repair into the same queue.
export function openRepairs(st,persist,rows=st.repairs) {
  const cards=repairCards(st,rows);
  return openRecall(st,persist,cards,true);
}

// Limit the shortcut to repairs from this series, even when older rows are
// in Mes erreurs. Re-check after closing a partial drill or an interruption.
export function repairButton(parent,st,persist,batch,onEmpty){
  if(!batch.size)return;
  const pending=()=>st.repairs.filter(row=>batch.has(row));
  const button=document.createElement('button');
  button.className='quiz-back review-phrases';
  button.type='button';
  function refresh(){
    const count=pending().length;
    if(count)button.textContent=count===1?'Réessayer en contexte':'Réessayer en contexte · '+count;
    else {button.remove();onEmpty?.()}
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
  let stop, correct = 0, helped = false, replay=false;
  modal.addEventListener('studyhelp',()=>{helped=true});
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
    tagFeedback(modal,{mode:repair?'repair':'recall',word:card?.id,turn:card && bar.value+1});
    if (!card) {
      heading(repair?'Bilan':'Sans indice',correct+' / '+queue.length);
      scoreDetails(body.querySelector('h2'),again.map(item=>repair?{es:item.example,fr:item.translation}:item));
      const weak=again.length && reviewFirst(correct,queue.length,st.settings.paceBand);
      const end=document.createElement('button');
      end.type='button';
      end.textContent='Terminer';
      end.className=weak?'quiz-back':'quiz-next';
      end.onclick=()=>modal.close();
      repairButton(body,st,persist,phrases,()=>{if(!weak)end.className='quiz-next'});
      const retry=body.querySelector('.review-phrases');
      if (again.length || correct<queue.length) {
        if(!retry)add(body,'p',repair ? 'Encore à revoir':'À reprendre dans 10 minutes');
      } else if(!phrases.size) {
        add(body,'p',repair ? '¡Bravo! · Série réussie' : 'Bravo ! Les mots réussis reviendront à intervalles espacés.');
        sfx.fanfare();
      }
      if(weak)add(body,'button','Revoir mes erreurs · '+again.length,'quiz-next').onclick=()=>{
        const failed=again.splice(0);
        replay=true;
        const retry=repair && retryRepairs(st,failed);
        queue.splice(0,queue.length,...(retry?.length?retry:failed));
        correct=bar.value=0;
        bar.max=queue.length;
        next();
      };
      if(retry && !weak){
        retry.className='quiz-next review-phrases';
        end.className='quiz-back';
      }
      body.append(end);
      return;
    }
    // Pre-translation saves can lack a reliable meaning. Teach the
    // model first. There is no graded guess from an unexplained blank.
    if(repair && !card.translation && studied!==true){
      heading('À mémoriser',card.example);
      body.querySelector('h2').lang='es';
      playAnswer(card.example);
      const ready=add(body,'button','Masquer et compléter','quiz-next');
      ready.dataset.advance='study';
      ready.onclick=()=>next(true);
      return;
    }
    const cue=repair ? null : wordCue(card);
    heading((bar.value+1)+' / '+queue.length+(repair ? ' · '+card.label : ''),repair ? card.cue : cue.prompt);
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
    helped=false;
    let answered=false;
    const task={type:'recall',card,grammarRetry:replay};
    const prompt=body.querySelector(repair?'.repair-meaning':'h2');
    if(prompt)promptGloss(prompt,repair?card.example:cue.full || card.es,{card,onHelp:hit=>{
      if(!answered && (repair || promptHelp(st,persist,task,hit)))helped=true;
    }});
    const reveal = (text, result, immediate=false,self=false) => {
      if (answered) return;
      answered = true;
      stop();
      const {right,amber}=result;
      const exact=right && !amber;
      const sample=repair || cue.full ? card : feedbackExample(st,card);
      const unaided = exact && !helped;
      const other=!result.example && result.scope==='other' && result;
      if(result.example || result.review){
        const outcome=applyTurn(st,task,result,{assisted:helped,self,repairs:phrases});
        const grade=task.targetOutcome || outcome;
        if(grade==='right' || (result.right && outcome==='right' && grade==='self'))correct++;
        else if(grade==='miss' || grade==='help')again.push(card);
        onAttempt?.('recall',card,grade);
      }else{
        if ((right || other) && !helped) correct++;
        else if(!other && !amber)again.push(card);
        if (text.trim()) countPractice(st);
        if(!helped && !self && !studied && !replay){
          if(repair)grammarGap(st,card.example,card.cue,text);
          else grammarAttempt(st,task,result);
        }
        if(!repair && !helped && !self)grammarMiss(st,task,result,phrases);
        if(other){
          queueRepair(st,other.expected,other.comparison,card.translation,phrases);
        } else if(result.equivalent){
          creditVariant(st,card,result.expected,helped,task.helped);
        } else if(amber){
          if(!repair)recordWord(st,card,'corrected');
        } else if(!repair && !helped && !self && gradeComponent(st,card,result,task.helped,phrases)){
          if(again.at(-1)===card)again.pop();
          onAttempt?.('recall',card,'self');
        } else if (!repair) {
          recordWord(st,card,unaided ? 'recalled' : !right && !helped && text.trim() ? 'miss' : 'help',
            Date.now(),!!cue.full && checkWord(text,{es:cue.full})==='exact');
          onAttempt?.('recall', card, unaided ? 'right' : helped || !text ? 'help' : 'miss');
        } else recordRepair(st,card,unaided);
        if(!repair)trackPart(st,task,result,{assisted:helped,self,repairs:phrases});
      }
      if(!repair && !right && !self && !helped && !result.example && !result.localized && !result.uncertain && result.scope!=='other')
        rememberChoice(st,card,text);
      const model=result.example?.es || (repair || cue.full ? card.example : card.es);
      if(!repair && !result.example && !result.localized && !result.review && !result.equivalent)observeRecall(st,card,model,sample.example,unaided && !studied ? text : '',task.helped);
      persist();
      bar.value++;
      form.remove();
      const feedback = add(body,'section','','quiz-panel'+(unaided ? '' : ' revise'));
      feedback.setAttribute('role','status');
      if(other){
        add(feedback,'b',contextNotice);
        renderCorrection(feedback,text,other.expected);
      } else if (text && !exact) {
        const correction=result.expected || (repair && /\s/.test(text.trim()) ? card.example : card.es);
        renderCorrection(feedback,text,correction,amber,result.parts,repair ? card.example : undefined);
      } else {
        add(feedback,'b',exact ? (helped ? 'Trouvé avec un indice' : '¡Muy bien! · Très bien !') : 'À retenir');
        if(!cue?.gap)add(feedback,'strong',result.equivalent?result.expected:card.es,'target').lang = 'es';
      }
      playAnswer(model);
      if(other)body.querySelector('.word-gap').remove();
      else if(cue?.full)body.querySelector('.word-gap').textContent=cue.full;
      else{
        if (sample.example) add(feedback,'p',sample.example).lang = 'es';
        if (!repair && sample.translation) add(feedback,'p',sample.translation);
      }
      if (card.tip && (repair || !exact) && !other && !feedback.querySelector('.recall-tip')) add(feedback,'p',card.tip,'recall-tip');
      if (hasVoice()) add(feedback,'button','Écouter').onclick = () => speak(cue?.full || [card.es,sample.example].filter(Boolean),st.settings.rate);
      if(!repair && !card.contextOnly) feedback.append(starButton(card));
      if(result.note)add(feedback,'p',result.note);
      // An equivalent may have its own schedule, or no course card at all.
      const due = reviewDate(st,card);
      if (!repair && !other && !amber && !result.localized && !result.example && !result.equivalent && Number.isFinite(due)) {
        const date = new Date(due).toDateString() === new Date().toDateString()
          ? new Date(due).toLocaleTimeString('fr-CA',{hour:'2-digit',minute:'2-digit'})
          : new Date(due).toLocaleDateString('fr-CA',{day:'numeric',month:'short'});
        add(body,'p',unaided ? 'Prochain rappel · '+date : due<=Date.now() ? 'À reprendre' : 'À reprendre dans 10 minutes','recall-date');
      }
      const isolated=showPartPractice(body,st,result,persist);
      const go = add(body,'button',bar.value===queue.length ? 'Voir le bilan' : 'Continuer','quiz-next');
      if(isolated)go.dataset.advance='normal';
      else if(exact && immediate)go.dataset.advance='spoken';
      go.onclick = ()=>next();
      go.focus({preventScroll:true});
      modal.scrollTop = 0;
      if (right) {
        sfx.ok();
        if(!result.parts?.changes.some(p=>p.swap))window.dispatchEvent(new CustomEvent('answer-feedback',{detail:{right:true}}));
      } else sfx.miss();
    };
    const rate=text=>{
      if(!repair)return assessTurn(task,text,st);
      const expected=/\s/.test(text.trim())?card.example:card.es;
      const amber=acceptedAccent(text,expected);
      return {expected,amber,right:amber || checkWord(text,{es:expected})==='exact'};
    };
    form.onsubmit = e => {
      e.preventDefault();
      const text = field.value.trim();
      if(!text)return;
      const result=rate(text);
      if(!repair && !result.right && result.scope!=='other' && (result.comparison?.kind==='typo' || result.comparison?.pronoun ||
          result.example && (result.uncertain || result.parts?.changes.some(p=>p.form)))){
        stop();
        form.hidden=true;
        const options=add(body,'div','','flow-decide');
        if(result.uncertain && !result.parts?.aligned)add(options,'p',result.expected).lang='es';
        else renderCorrection(options,text,result.expected,false,result.parts);
        reviewAnswer(options,result);
        const go=add(options,'button','Continuer','quiz-next');
        go.dataset.advance='off';
        go.onclick=()=>{
          if(!options.isConnected || answered)return;
          options.remove();
          reveal(text,result);
          if(!result.partPractice)next();
        };
        go.focus({preventScroll:true});
        return;
      }
      reveal(text,result);
    };
    stop = voiceInput(form, (text,candidates,immediate) => {
      field.value = text;
      const rating = rate(text);
      // An uncertain transcript remains editable without recording a miss.
      if (!rating.right) return false;
      reveal(text,rating,immediate);
      return true;
    },'es',true,{quick:repair || cue.gap ? undefined : quickWord(card.es),targets:repair?[card.es,card.example]:cue.targets});
    const actions = add(form,'div','','recall-actions');
    answerControls(field,submit,actions);
    const hint = add(actions,'button','Indice');
    progressiveHint(hint,clue,card.es,()=>{helped=true});
    add(actions,'button','Voir la réponse').onclick = () => reveal('',{right:false});
  }
  document.body.append(modal);
  modal.showModal();
  next();
  return modal;
}
