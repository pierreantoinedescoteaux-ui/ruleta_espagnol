import { swapNote } from './verb-attribution.js';
import { showIssue } from './coach-ui.js';
import { wordHints } from './word-hints.js';
import { eyeButton, studyEntry } from './known.js';
import { targetLabel } from './target-kind.js';
import { playAnswer } from './playback.js';
import { renderCorrection } from './correction.js';
import { openPractice } from './topics.js';
import { bookEntry } from './free.js';
import { mountRelatedBooks } from './related-books.js';
import { afterIntro, introduce } from './introduce.js';
import { activities } from './catalog.js';
import { libraryItems } from './library.js';
import { goals, nextGoal } from './route-plan.js';
import { answerControls, voiceInput, voiceChoices, stopVoice, pauseVoice } from './voice-input.js';
import { applyTurn } from './flow-feedback.js';
import { shuffle } from './flow.js';
import { multiSelect } from './verb-filters.js';
import { phrases, assessPhrase, venueReview } from './situations.js';
import { openDialogue } from './dialogue.js';
import { sprintAvailability } from './sprint-plan.js';
import { openSprint } from './sprint.js';
import { makeQuiz } from './quiz.js';
import { starButton } from './stars.js';
import { speak, hasVoice, sfx } from './audio.js';
import { verbButton, verbPage } from './verb-sheet.js';
import { reportChoice, practiceWords } from './review.js';
import { countPractice } from './store.js';
import { openRecall } from './recall.js';
import { application, guidance, readPlace } from './lesson.js';

const tenses = {pres:'Présent', pret:'Passé terminé', irA:'Futur proche', fut:'Futur simple', cond:'Conditionnel'};
const icons = {
  back:'<path d="M19 12H5m7-7-7 7 7 7"/>',
  book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1Zm0 0v14"/>',
  sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  close:'<path d="M6 6l12 12M6 18 18 6"/>',
};
const icon = name => '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+icons[name]+'</svg>';

function add(parent, tag, text, cls) {
  const el=document.createElement(tag);
  if(cls) el.className=cls;
  if(tag==='button') el.type='button';
  el.textContent=text;
  parent.append(el);
  return el;
}

function feedback(right) {
  if (!right) return sfx.miss();
  sfx.ok();
  window.dispatchEvent(new CustomEvent('answer-feedback',{detail:{right:true}}));
}

function listen(parent,text,speed) {
  if (!hasVoice()) return;
  const play=add(parent,'button','','ctx-sound');
  play.setAttribute('aria-label','Écouter en espagnol');
  play.innerHTML=icon('sound');
  play.onclick=()=>{pauseVoice();speak(text,speed())};
}

function book(place,st,setIndex,save) {
  pauseVoice();
  const modal=document.createElement('dialog');
  modal.className='place-book';
  modal.setAttribute('aria-label','Carnet · '+place.label);
  const header=add(modal,'header','');
  add(header,'strong',place.label+' · Carnet');
  const close=add(header,'button','');
  close.innerHTML=icon('close');
  close.setAttribute('aria-label','Fermer le carnet');
  close.onclick=()=>modal.close();
  const content=add(modal,'div','','book-body');
  const line=add(content,'div','','verb-line');
  add(line,'b',place.verb).lang='es';
  add(line,'span',place.verbFr);
  line.append(verbButton(place.verb));
  add(content,'p',place.note);
  mountRelatedBooks(modal,content,place,st,save,bookEntry);
  const active=place.rounds[setIndex];
  for (const set of [active,...place.rounds.filter(r=>r!==active)]) {
    add(content,'h3',set.title);
    for (const item of set.items) {
      const card=add(content,'details','','book-word');
      studyEntry(card,st,save,item);
      const summary=add(card,'summary','');
      const copy=add(summary,'span','','word-copy');
      summary.append(eyeButton(st,save,item));
      const label=add(copy,'b',item.es);
      label.lang='es';
      const gender=wordHints(item,{compact:true});
      if(gender)label.append(gender);
      add(copy,'span',item.fr);
      add(card,'p',item.example).lang='es';
      add(card,'p',item.translation);
      if(item.tip) add(card,'p',item.tip,'book-tip');
      const tools=add(card,'div','','book-actions');
      listen(tools,item.example,()=>st.settings.rate);
      tools.append(starButton(item));
    }
  }
  modal.onclose=()=>{window.speechSynthesis?.cancel(); modal.remove()};
  document.body.append(modal);
  modal.showModal();
}

// Sample each selected goal before repeating one. A shared word can
// appear in several goals but should occupy only one of the five slots.
export function goalCards(place,sets) {
  if(sets.length===1)return place.rounds[sets[0]].items;
  const cards=[];
  const groups=shuffle(sets);
  for(let i=0;i<5;i++){
    const items=place.rounds[groups[i%groups.length]].items;
    const next=shuffle(items).find(card=>!cards.some(c=>c.es===card.es));
    if(next)cards.push(next);
  }
  return cards;
}

export function renderContexts(root, requested, st, persist) {
  const {place,index,slug,round}=readPlace(st.settings,requested);
  const preset=history.state?.round;
  let set=Number.isInteger(preset) && place.rounds[preset] ? preset : round, mode='words', times=['pres'], full=false, last, deck=[];
  let sets=[set];
  let quiz, turn, bindVoice, resumeDialogue;
  const attempts=place.rounds.map(()=>0);
  let reps=0;
  function celebrate(target,earned) {
    if(slug==='gym' && earned && ++reps%5===0) {
      const lift=add(target,'div','','gym-lift');
      lift.setAttribute('aria-hidden','true');
    }
  }
  root.dataset.place=slug;
  root.innerHTML=`<div class="contexts">
    <header><a href="#plaza" aria-label="Retour aux situations">${icon('back')}</a>
      <h1>${place.label}</h1>
      <button class="find-words" aria-label="Ouvrir le carnet de vocabulaire" aria-haspopup="dialog">${icon('book')}</button>
    </header>
    <nav class="ctx-modes" aria-label="Pratique">
      ${activities.map(({id,label})=>`<button data-mode="${id}">${label}</button>`).join('')}
    </nav>
    <article class="work"></article>
  </div>`;
  const get=q=>root.querySelector(q);
  const work=get('.work');
  if(history.state?.fromSearch || history.state?.fromTown || history.state?.fromSpeech) {
    const back=get('header a');
    if(history.state.fromSpeech)back.setAttribute('aria-label','Retour à Parler');
    if(history.state.fromSearch)back.setAttribute('aria-label','Retour aux résultats');
    back.onclick=e=>{e.preventDefault();history.back()};
  }
  function attempted(){
    st.settings.lastGoal={kind:'place',slug,round:set,mode};
    persist();
  }
  function remember(next) {
    st.settings.lastPlace=slug;
    st.settings['round.'+slug]=next;
    persist();
  }
  remember(set);
  get('.find-words').onclick=()=>book(place,st,set,persist);

  function clear() {
    stopVoice();
    window.speechSynthesis?.cancel();
    bindVoice=null;
  }
  const modes={};
  const sprintItems=()=>libraryItems(place.group,st.notebook.cards);
  get('[data-mode=sprint]').hidden=!sprintAvailability(sprintItems(),st).available;
  const overlays = {
    talk: () => openDialogue(slug, resume => {
      resumeDialogue=resume;
      document.getElementById('app-search').click();
    }, () => { countPractice(st); persist(); }, st, persist),
    sprint: () => openSprint({...place.group,items:sprintItems()},st,persist)
  };
  const panels = {words:()=>startWords(set), phrases:startPhrases};
  function selectMode(next) {
    if (Object.hasOwn(overlays,next)) {
      // Preserve the question underneath. A closed dialog never restarts a microphone.
      pauseVoice();
      window.speechSynthesis?.cancel();
      overlays[next]();
      return;
    }
    if (next===mode && work.childElementCount) return;
    // Keep the live question, draft and listeners when changing tabs.
    const listen=bindVoice;
    clear();
    if(work.childElementCount) modes[mode]={nodes:[...work.childNodes],listen};
    mode=next;
    for (const id of Object.keys(panels)) {
      get('[data-mode="'+id+'"]').setAttribute('aria-pressed',String(mode===id));
    }
    work.replaceChildren();
    if (modes[mode]) {
      work.append(...modes[mode].nodes);
      bindVoice=modes[mode].listen;
      delete modes[mode];
      bindVoice?.(false);
    } else panels[mode]();
  }
  root.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>selectMode(b.dataset.mode));
  // The other exercise dialogs borrow the shared voice control.
  const restore = event => {
    if (!event.target.matches('dialog.dialogue, dialog.sprint, dialog.recall, dialog.free-round, dialog.cafe-lesson')) return;
    if (!root.hidden && bindVoice && !document.querySelector('dialog[open]')) bindVoice(false);
  };
  document.addEventListener('close',restore,true);


  const selectedWords=()=>[...new Map(sets.flatMap(i=>place.rounds[i].items.map(card=>[card.es,card]))).values()];
  function chooseScope(picker,selected,change){
    const {button}=multiSelect(picker,selected,change,document,{direct:true,required:true});
    button.addEventListener('click',clearMicForModal);
  }
  function startWords(next,selection=[next]) {
    clear();
    set=next;
    sets=selection;
    remember(set);
    quiz=makeQuiz(goalCards(place,sets),st);
    turn=quiz.next();
    ask();
  }

  function ask() {
    clear();
    const task=!turn;
    const item=task ? application(index,set,attempts[set]) : turn.item;
    const retry=turn?.number>5;
    const number=task ? 6 : Math.min(turn.number,5);
    work.innerHTML=`<div class="ctx-top"><select class="set-pick" aria-label="Objectif de la série"></select>
        <b>${retry ? 'Reprise' : number+' / 6'}</b></div>
      <div class="ctx-track" aria-hidden="true"></div>
      <div class="ctx-prompt"><small>${task ? 'En situation' : retry ? 'Encore une fois' : targetLabel(item)+' en espagnol'}</small>
        <h2 tabindex="-1"></h2></div>
      <div class="ctx-choices"></div><div class="ctx-response" role="status"></div>`;
    const picker=get('.set-pick');
    goals(place).forEach(i=>picker.add(new Option(place.rounds[i].title,i)));
    chooseScope(picker,sets.map(String),values=>{
      const selected=values.map(Number);
      startWords(selected.includes(set)?set:selected[0],selected);
    });
    for(let i=1;i<=6;i++) add(get('.ctx-track'),'i','',i===number?'now':i<number?'past':'');
    const q=get('.ctx-prompt h2');
    q.textContent=item.fr;
    if(task) {
      add(get('.ctx-prompt'),'p',item.cue,'ctx-cue').lang='es';
    }
    const assisted=!task && !retry && introduce(get('.ctx-prompt'),item,st,persist);
    const choices=get('.ctx-choices');
    const response=get('.ctx-response');
    const options=task ? item.options : turn.options;
    for(const option of options) {
      const btn=add(choices,'button',option);
      btn.lang='es';
      btn.onclick=()=>{
        if(btn.disabled) return;
        const right=task ? option===item.es : turn.answer(option);
        if(right===undefined)return;
        clear();
        get('.new-cue')?.remove();
        if(!retry)countPractice(st);
        attempted();
        if (!task) reportChoice(item,right,turn.number,assisted,option);
        feedback(right);
        playAnswer(task ? item.example : item.es);
        for(const c of choices.children) {
          c.disabled=true;
          if(c.textContent===item.es)c.className='correct';
          else if(c===btn)c.className='missed';
          else c.hidden=true;
        }
        response.classList.toggle('mistake',!right);
        celebrate(response,right && !retry);
        const line=add(response,'div','','answer-line');
        add(line,'b',right ? '¡Eso! · Bien joué' : 'Réponse · '+item.es);
        listen(line,item.example,()=>st.settings.rate);
        add(response,'p',item.example,'answer-model').lang='es';
        add(response,'p',task ? item.fr : item.translation);
        if(!task) {
          const go=add(response,'button',quiz.done()?'En situation →':'Continuer →','ctx-go');
          if(right && btn.dataset.spoken)go.dataset.advance='spoken';
          go.onclick=()=>{turn=quiz.next();ask();get('.ctx-prompt h2').focus({preventScroll:true})};
          go.focus({preventScroll:true});
        } else {
          if (right) attempts[set]++;
          else reportChoice(place.rounds[set].items.find(card=>card.es===item.es),false);
          const score=quiz.summary().score;
          add(response,'p',score+' / 5 au premier essai · '+(right?'Phrase réussie':'Phrase à revoir'),'ctx-score');
          const nextSet=sets[(sets.indexOf(set)+1)%sets.length];
          const next=sets.length>1 ? {slug,round:nextSet,title:place.rounds[nextSet].title} : nextGoal(slug,set);
          const repeat=!right || score<4;
          const changePlace=next.slug!==slug;
          const label='Suite · '+(changePlace ? next.place.label : next.title);
          if(!repeat)st.settings.lastGoal={kind:'place',slug:next.slug,mode:'words',
            round:changePlace ? readPlace(st.settings,next.slug).round : next.round};
          if (repeat) remember(set);
          else if (!changePlace) remember(next.round);
          else {
            // Keep the next venue's own cursor, including a goal chosen by search.
            st.settings['round.'+slug]=goals(place)[0];
            st.settings.lastPlace=next.slug;
            persist();
          }
          const advance=()=>{
            if (!changePlace) return startWords(next.round,sets.length>1 ? sets : [next.round]);
            location.hash='#situations/'+next.slug;
          };
          const replay=()=>startWords(set,sets);
          const go=add(response,'button',repeat?'Rejouer cette série':label+' →','ctx-go');
          go.onclick=repeat?replay:advance;
          add(response,'button',repeat?label:'Rejouer cette série','ctx-link').onclick=repeat?advance:replay;
          go.focus({preventScroll:true});
        }
        response.scrollIntoView({block:'nearest'});
      };
    }
    bindVoice=null;
    afterIntro(work,choices,()=>{
      bindVoice=(auto=true)=>voiceChoices(work,choices.children,'es',auto,task ? false : item.es);
      bindVoice();
    });
    const more=add(work,'div','','ctx-more');
    add(more,'button','De mémoire','ctx-link').onclick=()=>{
      clearMicForModal();
      openRecall(st,persist,practiceWords(st,selectedWords()));
    };
    const practice={cafe:'coffee',gym:'gym',salsa:'salsa'}[slug];
    if(practice)add(more,'button','Pratique libre','ctx-link').onclick=()=>{
      clearMicForModal();
      openPractice(practice,st,persist);
    };
    if(slug==='cafe') add(more,'button','Commande guidée','ctx-link').onclick=()=>{
      clearMicForModal();
      document.getElementById('btn-cafe').click();
    };
  }
  function clearMicForModal(){
    pauseVoice();
    window.speechSynthesis?.cancel();
  }

  function startPhrases() {
    work.innerHTML=`<div class="ctx-top"><select class="tense-pick" aria-label="Temps du verbe"></select>
      <select class="level-pick" aria-label="Difficulté"><option>Verbe</option><option>Phrase</option></select></div>
      <div class="verb-line"><b lang="es">${place.verb}</b><span>${place.verbFr}</span></div>
      <div class="ctx-phrase"></div>`;
    const picker=get('.tense-pick');
    for(const [key,name] of Object.entries(tenses))picker.add(new Option(name,key));
    chooseScope(picker,times,selected=>{times=selected;deck=[];prompt()});
    get('.level-pick').selectedIndex=Number(full);
    get('.level-pick').onchange=e=>{full=!!e.target.selectedIndex;prompt()};
    prompt();
  }
  function prompt() {
    clear();
    if(!deck.length) deck=times.flatMap(time=>phrases(slug,time));
    let n=Math.floor(Math.random()*deck.length);
    if(deck[n].es===last && deck.length>1) n=(n+1)%deck.length;
    const [row]=deck.splice(n,1);
    const time=row.tense;
    last=row.es;
    const support=guidance(st,row.inf,time,row.person);
    const line=get('.verb-line');
    line.querySelector('button')?.remove();
    const panel=get('.ctx-phrase');
    panel.innerHTML=`<h2 class="context-fr" tabindex="-1"></h2>
      <p class="ctx-cue" lang="es" ${full?'hidden':''}></p>
      <form class="context-form">
        <input aria-label="Réponse en espagnol" id="variant" lang="es" autocomplete="off" autocorrect="off" autocapitalize="none" required spellcheck="false">
        <button type="submit" class="ctx-go">Vérifier</button>
        <div class="context-voice"></div>
        <button type="button" class="ctx-link context-skip">Voir la réponse</button>
      </form><div class="context-result" role="status"></div>`;
    get('.context-fr').textContent=row.fr;
    get('.ctx-cue').textContent=row.cue;
    const field=get('#variant');
    field.placeholder=full?'Ta phrase en espagnol':'Le verbe conjugué';
    const form=get('.context-form');
    answerControls(field,get('.context-form .ctx-go'));
    const result=get('.context-result');
    let assisted=false;
    line.append(verbButton(row.inf,{tense:time,person:row.person,onOpen:()=>{assisted=true}}));
    function verify(text,spoken=false){
      if(form.hidden) return;
      const {task,result:answer}=assessPhrase(text,row,full,st);
      if (spoken && !answer.right) {field.value=text;return false}
      clear();
      form.hidden=true;
      get('.ctx-cue').hidden=true;
      const ok=answer.right;
      attempted();
      applyTurn(st,task,answer,{assisted});
      persist();
      document.dispatchEvent(new Event('reviewchange'));
      if(answer.issue?.kind!=='order')feedback(ok);
      celebrate(result,ok);
      playAnswer(row.es);
      const swap=answer.swap || answer.parts?.target?.swap;
      if(swap)add(result,'small',swapNote(swap));
      if(answer.amber){
        renderCorrection(result,text,answer.expected,true,answer.parts);
      } else if(task.type==='full' && !ok && text) {
        renderCorrection(result,text,answer.expected,false,answer.parts);
        if(answer.issue && answer.issue.kind!=='spelling')showIssue(result,answer.issue);
        if(!answer.uncertain && !answer.parts && !answer.comparison.expectedWord && answer.scope!=='primary' && answer.issue?.kind!=='order')reportChoice(venueReview(row,true),false);
      } else {
        if(!ok && !swap && answer.comparison.status==='close')reportChoice(venueReview(row,full),false);
        add(result,'b',ok?'¡Muy bien! · Très bien !':answer.comparison.kind==='accent'?'Attention à l’accent':'Le modèle');
        add(result,'p',row.es,'answer-model').lang='es';
        if(!ok && text) add(result,'p','Ta réponse · '+text);
      }
      if(!ok && support!=='known' && (task.type==='gap' || (answer.scope==='primary' && !answer.issue))){
        const hint=verbPage(row.inf,time).rule;
        add(result,'p',hint,'ctx-note');
      }
      const tools=add(result,'div','','book-actions');
      const speed=add(tools,'select','');
      speed.setAttribute('aria-label','Vitesse d’écoute');
      for(const [k,name] of Object.entries({lent:'Lent',normal:'Normal',natif:'Rapide'}))speed.add(new Option(name,k));
      speed.value=st.settings.rate;
      tools.hidden=!hasVoice();
      listen(tools,row.es,()=>speed.value);
      const next=add(result,'button','Phrase suivante →','ctx-go');
      next.onclick=()=>{prompt();get('.context-fr').focus({preventScroll:true})};
      next.focus({preventScroll:true});
    }
    form.onsubmit=e=>{e.preventDefault();if(field.value.trim())verify(field.value.trim())};
    get('.context-skip').onclick=()=>verify('');
    bindVoice=(auto=true)=>voiceInput(get('.context-voice'),text=>verify(text,true),'es',auto);
    bindVoice();
  }
  const initial=history.state?.mode;
  selectMode(Object.hasOwn(panels,initial) ? initial : 'words');
  if (Object.hasOwn(overlays,initial)) selectMode(initial);
  return {
    slug,
    leave(){document.removeEventListener('close',restore,true)},
    resume(){
      document.addEventListener('close',restore,true);
      if (resumeDialogue) {
        const restore = resumeDialogue;
        resumeDialogue = null;
        restore();
      } else bindVoice?.(false);
    }
  };
}
