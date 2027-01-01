import {nextContextScenario} from './scenario-progress.js';
import {practice as transferPractice} from './transfer-ui.js';
import { setupWelcome } from './welcome.js';
import { setupOffline } from './offline.js';
import { scoreDetails } from './bilan.js';
import { mountTour, refreshTour } from './chiva.js';
import { learningControls } from './learning-settings.js';
import { filterTiles, fold } from './choices.js';
import { swapNote } from './verb-attribution.js';
import { updateAlbum } from './postcards.js';
import { mountVoyage } from './voyage.js';
import { companionTopic } from './trip-sections.js';
import { editGoal, drawGoal, progressToday, resumePlan } from './goal-ui.js';
import { verbTransfer } from './transfer.js';
import { memoryPack } from './memory.js';
import { unitPath, pathOptions } from './unit-path.js';
import { feedbackTools, tagFeedback, connectNotebook } from './feedback.js';
import { reviewFormat } from './adaptive-review.js';
import { openMeeting } from './meeting.js';
import { observeSentence } from './sentence-memory.js';
import { setupJourney } from './journey-ui.js';
import { priority } from './coach.js';
import { suggest } from './coach-ui.js';
import { pathState, stops as caliStops } from './path.js';
import { showPath, openPath, renderPath } from './path-ui.js';
import { homeTopicPlan, rulePlan } from './next-step.js';
import { topicArt } from './topic-art.js';
import { openWordReview, openFree, openExpress } from './free.js';
import { roundLength } from './rounds.js';
import { openRules } from './rules.js';
import { grammarPath } from './grammar-order.js';
import { adaptiveRule } from './rule-engine.js';
import { setupLookup } from './lookup.js';
import { repairModel, sharedExpression } from './repairs.js';
import { setupGloss } from './gloss.js';
import { setupQuickSettings } from './quick-settings.js';
import { acceptedAccent, compareAnswer, renderCorrection, verbContrast } from './correction.js';
import { setupPlayback } from './playback.js';
import { mountTopics, refreshTopicRings, openPractice, topicEntry, openTopicById } from './topics.js';
import { setupAdvance } from './advance.js';
import { mistakes, recoverRepairs } from './mistakes.js';
import { setupSearch } from './search.js';
import { goals, route as venueOrder } from './route-plan.js';
import { endingHint, verbButton } from './verb-sheet.js';
import { readPlace, guidance, venueArt } from './lesson.js';
import { continueDrill, verbPlan, compareFamilies, openDrill, drillDeck, focus, focusPool, needsPrimer, drillOutcome, regularPlan, reviewPlan } from './drill.js';
import { rememberChoice } from './similar.js';
import { roulettePrompt, showInfinitive, supplyInfinitive, rouletteSwap, frenchMiss, attemptsForm, scoreRoulette } from './roulette-recall.js';
import { cheer, recordings } from './rewards.js';
import { fitAnswerSheets, stopVoice } from './voice-input.js';
import { renderContexts } from './contexts.js';
import { studyCards } from './study-cards.js';
import { conversationShelves, conversationMenu, searchDialogues, openWordHome } from './word-home.js';
import { setupMemory } from './memory-ui.js';
import { keyFor } from './stars.js';
import { dueWords, recordWord, evidenceFor } from './review.js';
import { openRecall, openRepairs } from './recall.js';
import { setupStars, normalizeSaved } from './stars.js';
import { openCafe } from './cafe.js';
import { renderLexicon } from './lexicon.js';
import { units, courseProgress, courseSession } from './course.js';
import { renderUnitMap, renderMap, openGate, landmark, cities as stops } from './map.js';
import { setupMic } from './mic.js';
import { matchesEditedLine, speechResult, speechDelay } from './spoken.js';
import { chapters } from './chapters.js';
import { tripSession } from './trip.js';
import { isUnlocked, openJourney } from './itinerary.js';
import { roster, formCue } from './verb-roster.js';
import { VERBS, TENSES } from './verbs.js';
import { conjugate, explain, hint } from './conjugate.js';
import { example } from './sentences.js';
import * as store from './store.js';
import {mountCloud,importedFile} from './cloud-backup.js';
import { multiSelect } from './verb-filters.js';
import { repeatedMiss, gradeFor, keepRound, logAttempt, readRound } from './verb-round.js';
import { startPlazaMusic, stopPlazaMusic, configureAudio, startSessionMusic, stopSessionMusic, setMicActive, sfx, speak, unlock, voiceName, pickVoice, hasVoice } from './audio.js';

{
  const $ = (id) => document.getElementById(id);
  const warning=$('save-warning');
  let unsaved='';
  function saveStatus(reason){
    if(unsaved===reason)return;
    unsaved=reason;
    $('save-alert').hidden=!reason;
    if(!reason){
      warning.close();
      $('save-msg').textContent='';
      return;
    }
    const message={
      conflict:'Une autre fenêtre a modifié la sauvegarde. Exporte cette séance avant de rouvrir Ruleta. Les deux versions restent séparées.',
      full:'Espace insuffisant ou stockage bloqué. Libère de la place sans effacer les données de Ruleta, puis réessaie.',
      damaged:'Sauvegarde illisible. Elle est protégée. Importe une copie valide dans Réglages pour la remplacer.',
      blocked:'Stockage inaccessible. Exporte cette séance avant de rouvrir Ruleta hors navigation privée.'
    }[reason];
    $('save-reason').textContent=message;
    $('save-msg').textContent=message;
    $('save-retry').hidden=reason!=='full';
    if(!warning.open)warning.showModal();
  }
  $('save-alert').onclick=()=>warning.showModal();
  $('save-back').onclick=()=>warning.close();
  $('save-download').onclick=()=>$('btn-export').click();
  $('save-retry').onclick=()=>{
    if(!store.save(st))$('save-reason').textContent='Toujours impossible. Exporte ta progression avant de fermer Ruleta.';
  };
  const st = store.load(saveStatus);
  window.addEventListener('storage',store.checkSession);
  store.rollDay(st);
  configureAudio(st.settings);
  const persist = options => {
    if(updateAlbum(st).length)voyage.refresh();
    refreshTour();
    return store.save(st,{staged:options?.staged===true});
  };
  mountTour(st,persist);
  const voyage=mountVoyage(st,persist,()=>$('next-step').click());
  updateAlbum(st);
  $('goal-open').onclick=()=>editGoal(st,persist,renderGoal);
  const startScheduled=event=>{
    const origin=event.currentTarget;
    resumePlan(st,()=>{
      renderGoal();
      (origin.hidden ? $('goal-open') : origin).focus({preventScroll:true});
    },origin.dataset.task || origin.dataset.trip,persist);
  };
  $('goal-catchup').onclick=startScheduled;
  $('goal-setting').onclick=()=>editGoal(st,persist,renderGoal,true);
  connectNotebook(st,persist);
  if(recoverRepairs(st))persist();
  setupStars(st, persist);
  setupPlayback(st);
  setupAdvance(st);
  $('rules-open').onclick=()=>openRules(st,persist);
  mountTopics($('free-topics'),st,persist);

  const memory=setupMemory(st,persist,verbs=>startGame(false,null,null,null,verbs));
  const sessions=setupJourney(st,persist,memory.custom);
  $('talk-sessions').onclick=()=>$('session-pick').click();
  const shelf=$('speech-shelf');
  const startMeeting=()=>openMeeting(st,persist);
  $('meeting-start').onclick=()=>{shelf.close();startMeeting()};
  function conversations(inShelf){
    const host=document.querySelector(inShelf?'.talk-links':'.all-talk');
    const rows=conversationShelves(st);
    const situations=grammarPath.filter(l=>adaptiveRule(l) && (!inShelf || l.id==='questions'))
      .map(l=>({rule:l.id,title:l.id==='questions'?'Grammaire · Questions':l.title,
        art:'assets/topics/'+l.art+'.webp',terms:[l.title,...l.aliases].join(' ')}));
    conversationMenu(host,[...(inShelf?rows.slice(0,3):rows),...situations],(id,rule,source)=>{
      if(rule)return openRules(st,persist,rule);
      // The chooser belongs to the list that launched it. Keep the query and scroll intact.
      openTopicById(id,st,persist,{chooser:true,back:()=>source.focus({preventScroll:true})});
    });
    if(!inShelf){
      const path=$('town-path');
      const dialogues=searchDialogues($('talk-matches'),rows,(id,dialogue,back,focus)=>openTopicById(id,st,persist,{dialogue,back,focus}));
      renderPath(path,st,persist);
      filterTiles($('talk-search'),host,$('talk-empty'),parts=>{
        let count=dialogues(parts),found=0;
        for(const b of path.querySelectorAll('[data-terms]')){
          b.hidden=!parts.every(t=>fold(b.dataset.terms).includes(t));
          if(!b.hidden)found++;
        }
        const venues=document.querySelector('#v-town .streets');
        // The illustrated plaza already marks the four locations. Only
        // move their list above the results for an active search.
        const before=parts[0]?$('talk-matches'):$('btn-cafe');
        if(venues.nextElementSibling!==before)before.before(venues);
        let matches=0;
        for(const link of venues.children){
          link.hidden=!parts.every(t=>fold(link.dataset.terms).includes(t));
          if(!link.hidden)matches++;
        }
        venues.hidden=!matches;
        count+=matches;
        path.hidden=!found;
        path.querySelector('.cali-start').hidden=!!parts[0];
        return count+found;
      });
    }else{
      shelf.querySelector('.talk-continue')?.remove();
      const pending=rows.find(r=>r.continuation);
      if(!pending)return;
      const {id,title,turn}=pending.continuation;
      const button=document.createElement('button');
      button.className='talk-continue';
      const hint=document.createElement('small');
      hint.textContent='Reprendre · Réplique '+turn;
      button.append(hint,pending.title+' ›');
      button.setAttribute('aria-label',hint.textContent+' · '+pending.title+' · '+title);
      button.onclick=()=>{
        shelf.close();
        openTopicById(pending.id,st,persist,{resumeDialogue:id,back:()=>$('speaking').click()});
      };
      // A paused Cali phrase keeps its familiar position at the top.
      host.previousElementSibling.before(button);
    }
  }
  // Keep the initiating shelf and search on the browser's own history stack.
  // The back arrow and phone Back should both unwind one step.
  const townLink=shelf.querySelector('a[href="#plaza"]');
  const plainTap=e=>!e.button && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
  function leaveSpeech(link){
    history.replaceState({...history.state,speechScroll:shelf.querySelector('.quiz-body').scrollTop,
      speechLink:link.hash},'');
    history.pushState({fromSpeech:true},'',link.href);
    route();
  }
  townLink.onclick=e=>{
    if(!plainTap(e))return;
    e.preventDefault();
    $('talk-search').value='';
    leaveSpeech(townLink);
    const input=$('talk-search');
    input.scrollIntoView({block:'center'});
    input.focus({preventScroll:true});
  };
  // Reuse the same eligible scenes, paused turn and recommendation as Parler.
  // Do not turn an exhausted conversation into a new rules round.
  function continueDialogue(){
    const rows=conversationShelves(st);
    const back=()=>$('next-step').focus({preventScroll:true});
    const selected=nextContextScenario(st,rows);
    if(!selected)return $('speaking').click();
    const {topic,dialogue,restore}=selected;
    openTopicById(topic,st,persist,{[restore?'resumeDialogue':'dialogue']:dialogue,back,continueDialogue});
  }
  document.addEventListener('continue-dialogue',continueDialogue);
  $('speaking').onclick=()=>{conversations(true);shelf.showModal();shelf.scrollTop=0};
  shelf.querySelector('header button').onclick=()=>shelf.close();
  document.addEventListener('verbvocabulary',()=>memory.reviewVerbs(chooseTense));
  document.addEventListener('learnwords',()=>openWordHome(st,persist,memory));
  $('word-placement').onclick=()=>memory.place();
  document.addEventListener('placewords',({detail})=>memory.place(detail?.back,detail));
  document.addEventListener('wordbook',()=>memory.openWords());
  document.addEventListener('studyunit',({detail})=>{
    openTopicById(detail.id,st,persist,detail.talk?'talk':'guided');
  });
  document.addEventListener('studyform',({detail})=>{
    const plan=verbPlan(st,detail.inf,detail.tense || 'pres');
    if(plan)repeatDrill(plan);
  });
  $('memory-play').onclick=()=>openWordHome(st,persist,memory);
  // All due-review links draw from the same schedule, including one-word recalls.
  function startDue(){
    const cards=dueWords(st,studyCards(st).values());
    if(!cards.length)return refreshReview();
    return cards.length===1 && reviewFormat(st,cards[0],true)==='recall'
      ? openRecall(st,persist,cards) : openWordReview(st,persist,cards);
  }
  function refreshReview() {
    if (sceneView==='home' || sceneView==='done') renderGoal();
    if(sceneView==='home') memory.refresh();
    const snapshot = mistakes(st);
    if (sceneView === 'errors') renderErrors(snapshot);
    const button = $('lex-review');
    if(button){
      const count = dueWords(st,studyCards(st).values()).length;
      button.hidden = count === 0;
      button.textContent = 'Révision · ' + count + (count === 1 ? ' mot' : ' mots');
      button.onclick = startDue;
    }
  }
  window.addEventListener('word-choice', ({detail})=>{
    if(!detail.right && detail.answer)rememberChoice(st,detail.item,detail.answer);
    recordWord(st,detail.item,detail.right ? (detail.assisted ? 'guided' : 'seen') : 'miss');
    persist();
    refreshReview();
  });
  document.addEventListener('reviewchange',()=>{
    refreshReview();
    if (sceneView==='home') renderHome();
    else {
      refreshTopicRings(st);
      if(sceneView==='town'){
        renderPath($('town-path'),st,persist);
        $('talk-search').oninput();
      }
    }
  });
  document.addEventListener('wordschange',refreshReview);
  // Keep open agendas in sync with the home button, including after mobile sleep.
  // st.day can already have changed when a lesson finishes across midnight.
  let displayedDay=store.today(),midnightTimer;
  function refreshDay(){
    const day=store.today();
    if(document.hidden || day===displayedDay)return false;
    displayedDay=day;
    refreshReview();
    for(const sheet of document.querySelectorAll('dialog[open].daily-editor,dialog[open].plan-calendar')){
      sheet.dispatchEvent(new Event('daychange'));
    }
    return true;
  }
  function watchMidnight(){
    clearTimeout(midnightTimer);
    if(document.hidden)return;
    const next=new Date();
    next.setHours(24,0,0,0);
    midnightTimer=setTimeout(()=>{refreshDay();watchMidnight()},Math.max(50,next-Date.now()+50));
  }
  watchMidnight();
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden && !refreshDay())refreshReview();
    watchMidnight();
  });
  window.addEventListener('pageshow',()=>{refreshDay();watchMidnight()});
  window.addEventListener('focus',refreshDay);
  setInterval(()=>{
    if (document.hidden || refreshDay()) return;
    if (sceneView==='done') renderGoal();
    else if (sceneView==='home' || sceneView==='lexicon') refreshReview();
  },60000);
  function cafeStatus() {
    $('cafe-status').textContent = st.cafeBest == null ? 'Essayer ›' : 'Record ' + st.cafeBest + '/5 ›';
  }
  $('btn-cafe').onclick = () => openCafe(st, () => { persist(); cafeStatus(); });
  try { navigator.storage?.persist?.(); } catch (e) { /* optional */ }

  const PERSONS = ['yo', 'tú', 'él / ella / usted', 'nosotros', 'ellos / ellas / ustedes'];

  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
  const lower = (s) => s.toLowerCase().replace(/\s+/g, ' ').trim();
  const PRON = /^(yo|tu|tú|el|él|ella|usted|nosotros|nosotras|ellos|ellas|ustedes)\s+/i;

  // ---------- routing ----------
  const VIEWS = { recherche:'search', plaza: 'town', lexique: 'lexicon', carte: 'map', rondes: 'map', accueil: 'home', jouer: 'play', fin: 'done', erreurs: 'errors', reglages: 'settings' };
  const music = $('plaza-music');
  const world = $('world');
  let sceneView,animation;
  function quiet() {
    stopPlazaMusic();
    music.setAttribute('aria-pressed','false');
  }
  function worldSound() {
    // Browsing, word practice and nested controls share one uninterrupted
    // track. Sprint owns its own pause/mute state, even with settings open.
    if (document.hidden || document.querySelector('dialog.sprint[open]')) return quiet();
    if (sceneView==='play' && st.settings.sessionMusic===true) {
      quiet();
      return startSessionMusic(0);
    }
    if (st.settings.worldMusic !== true) return quiet();
    music.setAttribute('aria-pressed', String(startPlazaMusic(sceneView)));
  }
  music.onclick = () => {
    st.settings.worldMusic = music.getAttribute('aria-pressed') !== 'true';
    persist();
    worldSound();
  };
  document.addEventListener('visibilitychange', worldSound);
  new MutationObserver(worldSound).observe(document.body, {attributes:true,subtree:true,attributeFilter:['open']});
  let mapReturn;
  const unitView={filter:'all',anchor:null};
  function launchStop(unit){
    // Every stop opens its own sheet. Resume only from the sheet's action.
    if(unit.kind==='grammar')return openRules(st,persist,unit.lesson,null,null,null,true);
    if(unit.kind==='topic')return openTopicById(unit.id,st,persist,{linear:true,fromMap:true});
    const plan=unit.irregular?verbPlan(st,unit.inf,unit.tense):regularPlan(unit.tense,false,unit.ending);
    const goal=st.settings.lastGoal;
    const saved=goal?.kind==='drill' && !goal.assessment && !goal.reviewAll &&
      goal.skills?.length===1 && goal.skills[0]===unit.id && goal.tense===plan.tense &&
      (!goal.focusInf || goal.focusInf===plan.focusInf) && readRound(st,goal);
    openDrill(st,chosen=>startGame(false,null,null,chosen,null,saved && {...saved,drill:chosen}),
      {...plan,lesson:true,fromMap:true},[],saved,unit);
  }
  function showUnits(){
    renderUnitMap(st,launchStop,chooseTense,unitView);
  }
  function followStop(id){
    const next=unitPath(st).find(row=>row.id===id);
    if(!next)return;
    if(location.hash!=='#carte')history.pushState({},'','#carte');
    unitView.anchor=id;
    unitView.filter='all';
    unitView.omit=[];
    route();
    launchStop(next);
  }
  document.addEventListener('followstop',e=>followStop(e.detail));
  // An exercise can replace its dialog several times. Redraw the medals only
  // when the last dialog closes and the learner is actually back at the map.
  let repaintMap;
  document.addEventListener('close',()=>{
    if(sceneView!=='map' || !unitView.anchor)return;
    cancelAnimationFrame(repaintMap);
    repaintMap=requestAnimationFrame(()=>{
      if(sceneView==='map' && location.hash==='#carte' && !document.querySelector('dialog[open]'))showUnits();
    });
  },true);
  let topicSkills=[];
  function chooseTense(placement=false) {
    const saved=st.settings.lastGoal?.kind==='drill' && readRound(st,st.settings.lastGoal);
    openDrill(st,(plan,round)=>startGame(false,null,null,{...plan,fromMap:sceneView==='map'},null,round),
      placement===true ? {placement:true} : sceneView==='map' ? {compose:true} : undefined,topicSkills,saved || undefined);
  };
  function repeatDrill(plan) {
    if (plan.skills?.length && needsPrimer(st,plan)) {
      openDrill(st, next=>startGame(false,null,null,{...next,resume:plan.resume,fromMap:plan.fromMap}),
        {...plan,lesson:!plan.resume});
    } else startGame(false,null,null,plan);
  }
  $('choose').onclick = chooseTense;
  document.addEventListener('practiceskill',({detail})=>{
    if (Array.isArray(detail.suggestedSkills)) topicSkills=detail.suggestedSkills;
    openDrill(st,plan=>{
      for(const modal of [...document.querySelectorAll('dialog[open]')].reverse())modal.close();
      startGame(false,null,null,{...plan,resume:detail.resume});
    },detail);
  });
  const welcome=setupWelcome(store.newProfile(),index=>openPath(st,persist,index,{guided:true}),startMeeting,()=>chooseTense(true));
  const updateSearch = setupSearch({
    tools:{welcome:()=>welcome(),words:()=>memory.place(),verbs:()=>chooseTense(true),goal:()=>$('goal-open').click()},
    startTopic:(id,view)=>openTopicById(id,st,persist,view),
    st,route,startCourse,startMeeting,startSession:sessions.open,startPath:()=>openPath(st,persist),startRules:(id,mode)=>openRules(st,persist,id,null,mode),startMemory:memory.open,startWords:memory.openWords,startPhrases:(id,mode)=>openPractice(id,st,persist,mode),startDrill:plan=>startGame(false,null,null,plan),startFree:()=>startGame()
  });

  // Re-tapping the active Lexique tab returns to the category shelf.
  document.querySelector('#tabs a[data-v=lexicon]').onclick = event => {
    if (sceneView !== 'lexicon' || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    if (history.state?.lexicon || $('lex-query').value) {
      history.pushState({},'', '#lexique');
      renderLexicon(st,persist);
    }
    window.scrollTo(0,0);
  };

  // Suspend a venue while looking something up, including its draft and quiz.
  // Keep at most one suspended lesson and never resume recording automatically.
  let activeVenue, suspended;
  function switchVenue(v) {
    const container = $('v-contexts');
    if (activeVenue) {
      activeVenue.leave();
      if (v==='search' && history.state?.originId && activeVenue.origin===history.state.originId) {
        suspended={...activeVenue,id:history.state.originId,nodes:[...container.childNodes]};
        container.replaceChildren();
      }
      activeVenue=null;
    }
    if (v!=='contexts') return;
    if (suspended && suspended.id===history.state?.draft) {
      activeVenue=suspended;
      suspended=null;
      container.dataset.place=activeVenue.slug;
      container.replaceChildren(...activeVenue.nodes);
      activeVenue.resume();
    } else {
      activeVenue=renderContexts(container,location.hash.split('/')[1],st,persist);
      activeVenue.origin=Date.now();
      history.replaceState({...history.state,venueId:activeVenue.origin},'');
    }
  }
  function show(v) {
    sceneView = v;
    if (v !== 'play') stopSessionMusic();
    const dock = $(v + '-world');
    if (dock && world.parentElement !== dock) dock.append(world);
    worldSound();
    document.querySelectorAll('.view').forEach((s) => { s.hidden = s.id !== 'v-' + v; });
    document.querySelectorAll('.tabs a').forEach((a) => {
      if (a.dataset.v === v) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    document.body.classList.toggle('playing', v === 'play' || v === 'done');
    if (v === 'home') { renderHome(); refreshReview(); }
    if (v === 'done') renderGoal();
    if(v==='town' || v==='done'){
      animation??=import('./plaza.js').then(module=>module.mount($('plaza'))).catch(()=>{
        $('plaza').hidden=true;
      });
    }
    if (v === 'town') { conversations(false);cafeStatus(); $('st-xp').textContent = st.xp; }
    switchVenue(v);
    if (v === 'errors') renderErrors();
    if (v === 'settings') renderSettings();
    window.scrollTo(0, 0);
    if (v !== 'play') mic.reset();
    else if (!busy && !$('ask').hidden && game.mode === 'voice') mic.ready(true);
    if (v === 'lexicon') renderLexicon(st, persist);
    if (v === 'map') {
      if(location.hash==='#rondes'){
        renderMap(st,startCourse,chooseTense,mapReturn);
        if(returnToVerbs){
          const link=$('v-map').querySelector('.route-swap');
          link.textContent='‹ Verbes';
          link.href=returnToVerbs;
          link.onclick=e=>{
            e.preventDefault();
            if(!playedFromWall)return history.back();
            // A played round has inserted #jouer or #fin before this map.
            // The labelled return goes to the wall, never back into a round.
            history.replaceState(null,'',returnToVerbs);
            route();
          };
        }
      }
      else showUnits();
    } // Keep the map anchor with its filters while switching tabs.
    if (v !== 'play' && v !== 'done') mapReturn = null;
    updateSearch(v);
  }
  function route() {
    const prior=sceneView;
    stopVoice();
    document.querySelectorAll('dialog[open]').forEach(d=>d.close());
    window.speechSynthesis?.cancel();
    // Surface the existing device-specific install guide on the shared
    // account link. On other routes keep it with the offline checks.
    const install=$('offline-install'),join=$('join-install');
    const direct=location.hash==='#compte';
    if(direct)join.append(install);
    else if(join.contains(install))$('device-speech').after(install);
    $('v-settings').classList.toggle('join-page',direct);
    $('join-intro').hidden=$('join-settings').hidden=join.hidden=!direct;
    if(direct){
      show('settings');
      $('cloud-panel').open=true;
      return;
    }
    if(location.hash==='#objectif'){
      history.replaceState({},'','#accueil');
      show('home');
      $('goal-open').click();
      return;
    }
    if (location.hash.split('/')[0] === '#regles') {
      show('home');
      const sheet=openRules(st,persist,location.hash.split('/')[1]);
      sheet.addEventListener('close',()=>{
        if(location.hash.split('/')[0]==='#regles') history.replaceState({},'','#accueil');
      },{once:true});
      return;
    }
    if (location.hash.split('/')[0] === '#situations') return show('contexts');
    const v = VIEWS[location.hash.slice(1)] || 'home';
    if ((v === 'play' && !game) || (v === 'done' && !finished)) { location.replace('#accueil'); return show('home'); }
    show(v);
    if(v==='town'){
      const back=document.querySelector('#v-town .home-link');
      const fromShelf=history.state?.fromSpeech;
      back.textContent=fromShelf?'‹ Parler':'‹ Accueil';
      back.onclick=fromShelf?e=>{e.preventDefault();history.back()}:null;
      const slug=history.state?.returnVenue;
      if(prior==='contexts' && slug){
        const origin=[...document.querySelectorAll(history.state.viaMap?'#places a':'.streets a')].find(a=>a.hash==='#situations/'+slug);
        origin?.focus({preventScroll:true});
        origin?.scrollIntoView({block:'center'});
      }
    }
    if(v==='home' && ['town','contexts'].includes(prior) && history.state?.speechScroll!=null){
      $('speaking').click();
      shelf.querySelector('.quiz-body').scrollTop=history.state.speechScroll;
      const source=[...shelf.querySelectorAll('a')].find(a=>a.hash===history.state.speechLink);
      (source || townLink).focus({preventScroll:true});
    }
    if(returnToVerbs && location.hash!=='#rondes' && v!=='play' && v!=='done'){
      const restore=returnToVerbs===location.href;
      returnToVerbs=null;
      if(restore)chooseTense();
    }
  }
  addEventListener('hashchange', route);

  // ---------- home ----------
  const currentStop = () => chapters.findLastIndex((_, i) => isUnlocked(st, i));
  // A visit from the verb wall has a different return destination from Carte.
  let returnToVerbs,playedFromWall;
  document.addEventListener('verbrounds',()=>{
    returnToVerbs=location.href;
    playedFromWall=false;
    location.hash='#rondes';
  });
  $('route-open').onclick = () => { location.hash = '#rondes'; };
  $('stories').onclick = () => openJourney(st, startTrip);
  const cities = stops.map(([name]) => name);
  for (const slug of venueOrder) {
    const {place} = readPlace(st.settings, slug);
    const link = document.createElement('a');
    link.href = '#situations/' + slug;
    const image = new Image();
    image.src = venueArt(slug);
    image.alt = '';
    const label = document.createElement('b');
    label.textContent = slug==='bus'?'Bus':place.label;
    link.dataset.terms=['Lieux de Cali',place.label,slug,...place.rounds.map(r=>r.title)].join(' ');
    link.append(image, label);
    const spoken=link.cloneNode(true);
    spoken.onclick=e=>{
      if(!plainTap(e))return;
      e.preventDefault();
      leaveSpeech(spoken);
    };
    $('talk-venues').append(spoken);
    const enterVenue=e=>{
      if(!plainTap(e) || sceneView!=='town')return;
      e.preventDefault();
      history.replaceState({...history.state,returnVenue:slug,viaMap:e.currentTarget!==link},'');
      history.pushState({fromTown:true},'',link.href);
      route();
    };
    link.onclick=enterVenue;
    document.querySelector('#places a[href="'+link.hash+'"]').onclick=enterVenue;
    document.querySelector('.streets').append(link);
  }
  function renderJourney() {
    const {current:n, count, done} = courseProgress(st);
    const started = count > 0 || st.courseStep != null;
    const i = Math.floor(n / 4), j = n % 4;
    const unit = units[i];
    document.body.dataset.stop = currentStop();
    document.querySelector('#route-open img').src = landmark(i);
    $('stage').textContent = 'Grammaire · '+cities[i];
    $('stop').textContent = unit.title;
    $('distance').textContent = done ? '¡Bravo ! Parcours terminé' :
      j === 3 ? 'Défi · Objectif 4/5' : `Leçon ${j+1}/3 · ${unit.rounds[j].title}`;
    $('btn-course').textContent = done ? 'Rejouer le défi' : j === 3 ? 'Passer le défi' : started ? 'Continuer →' : 'Commencer →';
    $('btn-course').onclick = () => startCourse(i,j);
    $('course-book').onclick = () => openGate(st,startCourse,i,j);
    const {place,slug,round} = readPlace(st.settings,st.settings.lastPlace);
    $('quick-place').href = '#situations/'+slug;
    const order=goals(place);
    const rank=order.indexOf(round);
    $('place-title').textContent = place.rounds[round].title;
    document.querySelector('#place-open img').src = venueArt(slug);
    $('place-distance').textContent = place.label+' · '+(rank+1)+'/'+order.length;
    $('quick-place').textContent = 'Pratiquer →';
    $('place-track').replaceChildren(...order.map((_,k)=>{
      const mark=document.createElement('i');
      mark.classList.toggle('reached',k<=rank);
      return mark;
    }));
    $('btn-play').textContent = `Roulette · ${st.settings.spins}`;
    $('track').replaceChildren();
    for (let k = 0; k < 4; k++) {
      const dot = document.createElement('i');
      dot.classList.toggle('reached', store.passedRound(st,i*4+k));
      $('track').append(dot);
    }
  }
  document.addEventListener('verb-start-changed',renderNext);
  function renderNext(){
    showPath(st,persist);
    const previous=st.settings.lastGoal;
    const legacyRun=previous?.kind==='place' && previous.slug==='gym' && previous.round===3;
    const goal=legacyRun ? st.settings.topicBookmarks?.run || {kind:'topic',id:'run',mode:'words',guided:true} : previous;
    const action=$('next-step');
    const link=$('topic-link');
    const other=$('other-step');
    action.before(link);
    other.hidden=true;
    other.onclick=null;
    other.removeAttribute('aria-label');
    const upcoming=transferPractice.next(st);
    const enterContext=()=>upcoming?.handoff?document.dispatchEvent(new Event('continue-dialogue')):
      openRules(st,persist,null,null,'transfer');
    function secondary(label,launch){
      other.textContent=label+' ›';
      other.onclick=launch;
      other.hidden=false;
    }
    let contextFirst=false;
    link.hidden=true;
    function showTopic(plan,label){
      const {topic}=plan;
      const art=topicArt(topic.artId || topic.id);
      showGoal(topic.title,art,()=>openTopicById(topic.id,st,persist,{plan,linear:plan.linear??true}),label);
      if(contextFirst){
        other.before(link);
        other.textContent=label+' ›';
        other.setAttribute('aria-label',label+' · '+topic.title);
      }
      showUnitLink(topic,art);
    }
    function showUnitLink(topic,art){
      link.hidden=false;
      link.querySelector('img').src=art;
      link.querySelector('span').textContent=topic.title;
      link.setAttribute('aria-label',topic.title+' · Progrès et carnet');
      link.onclick=()=>openTopicById(topic.id,st,persist);
    }
    action.hidden=false;
    let optional=false;
    function showGoal(title,image,launch,verb='Reprendre'){
      if(contextFirst)return secondary(verb+' · '+title,launch);
      action.toggleAttribute('data-optional',optional);
      action.querySelector('small').textContent=optional?'En bonus':verb;
      const heading=action.querySelector('b');
      heading.textContent=title;
      const ending=title.match(/ -[a-záéíóúñ]+$/i);
      if(ending){
        heading.textContent=title.slice(0,ending.index+1);
        const suffix=document.createElement('span');
        suffix.className='suffix';
        suffix.textContent=ending[0].slice(1);
        heading.append(suffix);
      }
      action.querySelector('img').src=image || 'assets/topics/bridge.webp';
      action.onclick=launch;
    }
    delete action.dataset.trip;
    if(st.settings.learningGoal?.type==='trip'){
      const pace=progressToday(st);
      optional=!!(pace.agenda?.info.complete || pace.finished);
      const [task]=pace.queue;
      if(task){
        if(upcoming)secondary('Continuer en contexte',enterContext);
        action.dataset.trip=task.id;
        const id=companionTopic(task);
        const topic=id && topicEntry(id,st,persist)?.topic;
        return showGoal(topic?.title || task.title,topicArt(id),startScheduled,pace.agenda?.catchup.includes(task)?'Rattraper':'Séance du jour');
      }
    }
    // A trial can leave a real conversation in progress without a unit bookmark.
    const {pos,turn}=pathState(st);
    if(!goal && !st.settings.transferStep && turn){
      const scene=caliStops[pos];
      const resume=()=>{
        const exercise=openPath(st,persist,pos,{guided:true});
        // Like the guide, keep Android Back on Home even after a cold start.
        history.pushState({...history.state,caliResume:true},'');
        const back=()=>exercise.close();
        window.addEventListener('popstate',back,{once:true});
        exercise.addEventListener('close',()=>{
          window.removeEventListener('popstate',back);
          if(history.state?.caliResume)history.back();
        },{once:true});
      };
      showGoal(scene.title,topicArt(scene.topic),resume,'Reprendre · '+(turn+1)+'/3');
      if(upcoming)secondary('Continuer en contexte',enterContext);
      return;
    }
    // The conversation cursor and a paused unit are independent bookmarks.
    if(upcoming){
      showGoal(upcoming.topic || upcoming.name,'assets/topics/meet.webp',enterContext,!$('first-visit').hidden?'Grammaire en contexte':'Continuer en contexte');
      if(goal?.kind==='transfer' || !goal && st.settings.transferStep)return;
      contextFirst=true;
    }
    if(goal?.kind==='path'){
      const {next}=pathOptions(unitPath(st),goal.after);
      if(next)return showGoal(next.title,next.art?'assets/topics/'+next.art+'.webp':topicArt(next.id),()=>followStop(next.id),'Suite');
    }
    if(goal?.kind==='topic'){
      const plan=homeTopicPlan(st,topicEntry(goal.id,st,persist),goal);
      if(plan)return showTopic(plan,'Reprendre');
    }
    const rule=rulePlan(goal);
    if(rule)return showGoal(rule.title,topicArt('theme-2'),()=>openRules(st,persist,null,rule));
    if(goal?.kind==='place'){
      const {place,slug}=readPlace(st.settings,goal.slug);
      if(slug===goal.slug && Number.isInteger(goal.round) && place.rounds[goal.round]){
        const mode=goal.mode==='phrases'?'phrases':'words';
        return showGoal(place.rounds[goal.round].title,venueArt(slug),()=>{
          history.pushState({round:goal.round,mode},'','#situations/'+slug);
          route();
        });
      }
    }
    const saved=readRound(st,goal);
    if(saved){
      const title=saved.drill?.title || (saved.drill?'Verbes':'Roulette');
      return showGoal(title+' · '+saved.n+'/'+saved.len,topicArt('theme-7'),
        ()=>startGame(false,null,null,saved.drill,undefined,saved));
    }
    if(goal?.kind==='drill' && Object.hasOwn(focus,goal.tense) &&
        ['ar','er','ir','all'].includes(goal.ending) &&
        focusPool(goal.tense,goal.irregular,goal.ending,st).length){
      if(!goal.round && !goal.assessment && goal.skills?.length && Array.isArray(st.settings.familiarSkills) && st.settings.familiarSkills.length){
        const next=continueDrill(st);
        return showGoal(next.title,topicArt('theme-7'),()=>repeatDrill(next),'Continuer');
      }
      const {tense,irregular,ending}=goal;
      const family=ending==='all'?'':' · -'+ending.toUpperCase();
      const extra=Array.isArray(goal.skills)?{skills:goal.skills,title:goal.title,focusInf:goal.focusInf,assessment:goal.assessment}:{};
      return showGoal(extra.title || focus[tense][0]+family,topicArt('theme-7'),
        ()=>repeatDrill({tense,irregular,ending,...extra}));
    }
    if(goal?.kind==='roulette')return showGoal('Roulette',topicArt('theme-7'),()=>startGame());
    const {current:n, count, done}=courseProgress(st);
    if(goal?.kind==='course' || (!goal && count && !done)){
      const i=Math.floor(n/4), j=n%4;
      return showGoal(units[i].rounds[j]?.title || 'Défi · '+units[i].title,landmark(i),()=>startCourse(i,j),done?'Rejouer':'Reprendre');
    }
    if(contextFirst && goal)return;
    const path=unitPath(st).filter(row=>row.kind==='topic' && !row.id.startsWith('mine:'));
    const priority=row=>!row.medal?0:row.medal<3?1:2;
    for(const next of path.sort((a,b)=>priority(a)-priority(b))){
      const first=homeTopicPlan(st,topicEntry(next.id,st,persist),{mode:'words',guided:true});
      if(first)return showTopic(first,next.progress?'Reprendre':'Commencer');
    }
    showGoal('Verbes',topicArt('theme-7'),chooseTense,'Continuer');
  }
  function renderGoal() {
    const previousDay=st.day;
    store.rollDay(st);
    if(previousDay!==st.day && sceneView==='home')sessions.refresh();
    const pace=drawGoal(st);
    const step=$('next-step');
    const planned=pace?.queue[0]?.id;
    if(previousDay!==st.day || step.dataset.trip!==planned || step.hasAttribute('data-optional')!==!!(pace?.agenda?.info.complete || pace?.finished))renderNext();
  }
  function renderHome() {
    voyage.refresh();
    sessions.refresh();
    renderNext();
    refreshTopicRings(st);
    cafeStatus();
    renderJourney();
    const r = store.rank(st.xp);
    $('st-xp').textContent = st.xp;
    $('st-best').textContent = st.bestCombo;
    $('rank-line').textContent = r.name;

    const due = store.dueCount(st);
    $('due-line').textContent = due ? `${due} carte${due > 1 ? 's' : ''} à revoir aujourd’hui.` : '';
  }

  // ---------- game ----------
  let game = null;
  // Keep the saved preference for the next visit. A denied permission on
  // this visit should never leave a learner with only a reveal button.
  let voiceUnavailable=!(window.SpeechRecognition || window.webkitSpeechRecognition);
  window.addEventListener('mic-denied',()=>{
    voiceUnavailable=true;
    if(game?.mode==='voice' && !$('v-play').hidden && !$('ask').hidden && !busy)
      $('input-swap').click();
  });
  let finished = false;
  let cur = null;
  let busy = false, pauseSpinMic = false;

  let editingSpeech = false;
  const mic = setupMic(transcript => {
    if (busy || !game || $('v-play').hidden || $('ask').hidden) return;
    const match=speechResult(transcript,cur,!$('guide').hidden);
    const amber=match.amber || check(transcript).amber;
    const ok=amber || match.exact;
    const heard = $('heard');
    if (!ok) {
      mic.ready(true);
      heard.hidden = false;
      heard.textContent = `J’ai entendu « ${transcript} ». `;
      const edit = document.createElement('button');
      edit.className = 'chip';
      edit.type = 'button';
      edit.textContent = 'Corriger';
      edit.onclick = () => {
        $('answer').value = transcript;
        $('input-swap').click();
        editingSpeech = true;
      };
      heard.append(edit);
      return;
    }
    reveal({ok, amber, typed:transcript, spoken:transcript,model:match.model});
  }, active => {
    setMicActive(active);
    if (active) $('heard').hidden = true;
  }, text => speechDelay(text,cur,!$('guide').hidden));

  function startCourse(i,j) {
    mapReturn = i*4+j;
    startGame(false, null, {i,j});
  }

  function startTrip(i, j) {
    if (!isUnlocked(st, i)) return;
    startGame(false, { i, j });
  }

  function startGame(review = false, trip = null, course = null, drill = null, infinitives, saved) {
    const reviewing=review && store.weakItems(st,review);
    if (review && !reviewing.length || drill?.reviewAll && !reviewPlan(st)) return;
    unlock();
    finished = false;
    const session = saved?.session || (drill ? drillDeck(st,drill) : course ? courseSession(course.i, course.j) : trip ? tripSession(chapters[trip.i], trip.j) : store.makeSession(st, { review, infinitives }));
    const len = course || trip || drill ? session.len : review ? Math.min(st.settings.spins, reviewing.length) : st.settings.spins;
    game = { attempts:[], focusKeys:new Set(), review, fromSearch:sceneView==='search', session, len, trip, course, drill, infinitives, mode: voiceUnavailable?'type':st.settings.mode, n: 0, combo: 0, best: 0, xp: 0, res: [], ...saved };
    document.body.dataset.stop = trip?.i ?? currentStop();
    if (drill) {
      game.targetGrades??=[];
      $('mission-name').textContent = drill.title || focus[drill.tense][0] + (drill.irregular ? ' · Irréguliers' : '') +
        (drill.ending && drill.ending!=='all' ? ' · -'+drill.ending.toUpperCase() : '');
      $('mission-tip').textContent = drill.assessment ? 'Vise 14 réponses sur 15 sans aide.' :
        session.targeted ? 'Retour ciblé · formes à consolider et rappel.' :
        drill.reviewAll || drill.skills?.length>1 ? 'Observe le temps et la personne à chaque tour.' :
        drill.irregular ? 'Observe le radical et la terminaison.' : focus[drill.tense][1];
    }
    if (course) {
      const unit = units[course.i];
      $('mission-name').textContent = unit.title + ' · ' + (unit.rounds[course.j]?.title ?? 'Défi');
      $('mission-tip').textContent = 'Objectif · 4 bonnes réponses sur 5';
    }
    document.body.classList.toggle('learning', !!course);
    if (trip) {
      const chapter = chapters[trip.i];
      const lesson = chapter.lessons[trip.j];
      $('mission-name').textContent = chapter.name + ' · ' + (lesson?.title ?? 'Défi');
      $('mission-tip').textContent = lesson?.tip ?? 'Réussis au moins 4 phrases sur 5. Évalue chaque réponse après avoir vérifié le verbe.';
    }
    if(returnToVerbs)playedFromWall=true;
    location.hash = '#jouer';
    show('play');
    renderCombo(false);
    spin(saved?.current);
  }

  function renderDots() {
    $('dots').innerHTML = Array.from({ length: game.len }, (_, i) => {
      const g = game.res[i];
      return `<i class="${g === undefined ? (i === game.n ? 'cur' : '') : g >= 2 ? 'ok' : g === 1 ? 'mid' : 'bad'}"></i>`;
    }).join('');
  }

  const mult = () => Math.min(5, 1 + Math.floor(game.combo / 3));
  function renderCombo(pop) {
    const m = mult();
    $('mult').textContent = 'x' + m;
    const c = $('combo');
    c.className = 'combo' + (m > 1 ? ' l' + m : '') + (pop ? ' pop' : '');
    const k = m >= 5 ? 3 : game.combo % 3;
    c.querySelectorAll('.pips i').forEach((p, i) => p.classList.toggle('on', i < k));
  }

  function setReel(id, main, sub) {
    const r = $(id);
    const b = r.querySelector('b');
    b.textContent = main;
    b.classList.toggle('long', main.length > 8);
    r.querySelector('em').textContent = sub || '';
  }

  function renderGuide() {
    const guided = !cur.prompt.french && (!!(game.trip || game.course) || st.settings.guided !== false);
    $('btn-guide').hidden = cur.prompt.french || !!(game.trip || game.course);
    $('btn-guide').setAttribute('aria-pressed', String(guided));
    $('btn-guide').textContent = guided ? 'Guidé' : 'Libre';
    $('guide').hidden = !guided;
    $('prompt').textContent = guided
      ? 'Dis le verbe ou la phrase complète.'
      : 'Dis seulement le verbe conjugué au micro.';
    $('answer').placeholder = cur.prompt.french ? 'Conjugue en espagnol…' :
      guided ? 'Écris le verbe manquant…' : 'Écris la forme du verbe…';
  }

  const forgot=document.createElement('button');
  forgot.id='forgot-infinitive';
  forgot.type='button';
  forgot.className='chip';
  forgot.textContent='J’ai oublié l’infinitif';
  $('help-note').after(forgot);
  forgot.onclick=()=>{
    if(busy || !game || $('ask').hidden || !supplyInfinitive(st,cur))return;
    setReel('r-verb',cur.v.inf,cur.prompt.card.fr);
    showSupport();
    renderCue();
    keepRound(st,game,cur);
    persist();
    if(game.mode==='type')$('answer').focus();
  };
  function showSupport(){
    const note=$('help-note');
    forgot.hidden=!cur.prompt.french || !!cur.hinted;
    note.hidden=!cur.support && !cur.supplied;
    note.textContent=cur.support==='table' ? 'Avec tableau · entraînement guidé' :
      cur.support ? 'Avec indice' : 'Infinitif à revoir dans Mes mots. À toi de le conjuguer.';
  }
  function assist(source){
    if(!game || $('ask').hidden || !cur)return;
    cur.hinted=true;
    if(cur.support!=='table')cur.support=source;
    showSupport();
    keepRound(st,game,cur);
    persist();
  }
  $('v-play').addEventListener('studyhelp',()=>assist('hint'));

  function renderCue(){
    const {cue,prompt:{french}}=cur;
    $('gloss').hidden = !game.course;
    $('gloss').textContent = french ? '' : cue.vocabulary;
    $('guide-fr').textContent = french ? '' : cue.fr;
    const blank = document.createElement('span');
    blank.className = 'blank';
    blank.textContent = '___';
    blank.setAttribute('aria-label', 'verbe à compléter');
    if (french) $('guide-es').replaceChildren();
    else $('guide-es').replaceChildren(cue.before, blank, cue.after);
    renderGuide();
  }

  function spin(restored){
    editingSpeech = false;
    mic.reset();
    $('heard').hidden = true;
    busy = true;
    pauseSpinMic = false;
    cur = restored || game.session.next();
    cur.prompt = roulettePrompt(st,cur,game);
    forgot.disabled=true;
    showSupport();
    const {card,french} = cur.prompt;
    tagFeedback($('v-play'),{mode:french?'fr-es':'es-es',form:cur.key,skill:cur.skill});
    // A drill title or rule may explicitly name the verb.
    $('mission').hidden = french || !(game.trip || game.course || game.drill);
    cur.forms = conjugate(cur.v, cur.tense);
    const table = verbButton(cur.v.inf,{card:cur.v,compare:compareFamilies(game.drill),
      tense:cur.tense,person:cur.subject,label:'Tableau',
      onOpen(){assist('table');mic.reset();window.speechSynthesis?.cancel()},
      onClose(){if(game?.mode==='voice' && !$('ask').hidden && !busy)mic.ready(true)}
    });
    if (french) table.setAttribute('aria-label','Aide · voir la conjugaison');
    table.disabled=true;
    $('ask-verb').replaceChildren(table);
    if(game.n>0 || restored){
      keepRound(st,game,cur);
      persist();
    }
    cur.form = cur.forms[cur.subject.f];
    const cue = cur.cue ?? (cur.v.imported ? formCue : example)(cur.v, cur.tense, cur.subject, cur.form);
    cur.cue = cue;
    renderCue();
    renderDots();
    $('reveal').hidden = true;
    $('ask').hidden = false;
    $('hint').hidden = true;
    $('hint').replaceChildren();
    $('btn-hint').hidden = false;
    $('btn-hint').disabled = true;
    $('verdict').hidden = true;
    const typing = game.mode === 'type';
    $('input-swap').textContent = typing ? 'Micro' : 'Clavier';
    $('voice-ask').hidden = typing;
    $('type-ask').hidden = !typing;
    $('answer').value = '';
    $('r-tense').className = 'reel t-' + cur.tense;

    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const reels = [
      ['r-verb', () => { const v = VERBS[Math.floor(Math.random() * VERBS.length)]; return [french ? v.fr : v.inf, '']; },
        french ? [card.fr, '→ espagnol'] : [cur.v.inf, card?.fr || cur.v.fr]],
      ['r-tense', () => { const k = Object.keys(TENSES); const t = TENSES[k[Math.floor(Math.random() * k.length)]]; return [french ? t.fr : t.name, '']; },
        french ? [focus[cur.tense][0], ''] : [TENSES[cur.tense].name, TENSES[cur.tense].fr]],
      ['r-subj', () => [['yo', 'tú', 'él', 'ella', 'usted', 'nosotros', 'ellos', 'ustedes'][Math.floor(Math.random() * 8)], ''], [cur.subject.s, '']],
    ];
    const stops = reduce ? [0, 0, 0] : [650, 950, 1250];
    const start = performance.now();
    let lastTick = 0;
    reels.forEach(([id]) => {
      setReel(id,'…','');
      $(id).classList.add('spin');
      $(id).classList.remove('land');
    });
    const done = new Set();
    function frame(t) {
      if (!game || cur.cue !== cue) return;
      const el = t - start;
      if (t - lastTick > 70) {
        lastTick = t;
        let any = false;
        reels.forEach(([id, rand, fin], i) => {
          if (done.has(i)) return;
          if (el >= stops[i]) {
            done.add(i);
            setReel(id, ...fin);
            if (id==='r-verb' && !french && !$('v-play').hidden && showInfinitive(st,cur.prompt)) persist();
            $(id).classList.remove('spin'); $(id).classList.add('land');
            sfx.land();
          } else { setReel(id, ...rand()); any = true; }
        });
        if (any) sfx.tick();
      }
      if (done.size < 3) requestAnimationFrame(frame);
      else {
        busy = false;
        forgot.disabled=false;
        table.disabled = false;
        $('btn-hint').disabled = false;
        if(restored?.feedback){
          const {ok,amber,attempted,manual}=restored.feedback;
          reveal(manual ? null : {ok,amber,attempted},true);
          return;
        }
        if (game.mode === 'voice' && !$('v-play').hidden) {
          mic.ready(true);
          if (!pauseSpinMic && st.settings.autoMic === true && !document.querySelector('dialog[open]')) mic.autoStart?.();
        }
        if (game.mode === 'type') setTimeout(() => $('answer').focus(), 50);
      }
    }
    requestAnimationFrame(frame);
  }

  function showHint() {
    const h = hint(cur.v, cur.tense, cur.subject.f);
    const box = $('hint');
    box.innerHTML = '';
    const a = document.createElement('div'); a.textContent = `${cur.v.inf} = ${cur.prompt.card?.fr || h.fr}`;
    const b = document.createElement('div'); b.textContent = h.base;
    const vocab = document.createElement('div');
    vocab.textContent = cur.cue.vocabulary;
    if (cur.tense === 'irA') b.textContent = 'ir (voy, vas, va, vamos, van) + a + infinitif';
    box.append(a, vocab, b);
    if (h.extra) { const c = document.createElement('span'); c.textContent = h.extra; box.append(c); }
    box.hidden = false;
    $('btn-hint').hidden = true;
    assist('hint');
  }

  function check(text) {
    // Let the learner edit a misheard sentence without retyping just the verb.
    if (!$('guide').hidden) {
      if(editingSpeech && matchesEditedLine(text,cur))return {ok:true};
      const match=speechResult(text,cur,true);
      if(match.amber)return {ok:true,amber:true,typed:text,model:match.model};
    }
    const input = lower(text);
    const pronoun = input.match(PRON)?.[1];
    if (pronoun && norm(pronoun.replace('nosotras', 'nosotros')) !== norm(cur.subject.s)) {
      return { ok: false, typed: input, wrongSubject: true };
    }
    const t = input.replace(PRON, '');
    const want = lower(cur.form);
    if (!t) return { ok: false, typed: '' };
    const result = compareAnswer(t, want);
    const amber=!result.exact && acceptedAccent(t,want);
    return { ok:result.exact || amber, amber, close:result.status==='close', typed:t };
  }

  function reveal(result,restoring=false) {
    if (busy || !game || $('ask').hidden) return;
    const attribution=restoring ? (cur.feedback?.ask ? 'ask' : null) : frenchMiss(st,cur,result);
    const ask=attribution==='ask';
    cur.swap=restoring?undefined:rouletteSwap(st,cur,result);
    cur.otherVerb=!!cur.swap && !attribution;
    cur.wordOnly=attribution==='word';
    cur.alternative=attribution==='alternative';
    if(cur.alternative)result={...result,ok:true};
    cur.amber=!!result?.amber;
    cur.correct=!!result?.ok;
    if(cur.amber)cur.hinted=true;
    observeSentence(st,cur.cue.es);
    cur.attempted = !!(result?.ok || result?.typed || result?.attempted);
    if (editingSpeech) game.mode = 'voice';
    mic.reset();
    sfx.reveal();
    const autoGrade = !!result && !!(ask || !attemptsForm(cur) || game.course || game.drill || (cur.amber && st.settings.advanceSeconds!==0));
    if (result?.ok && !restoring && !cur.support) {
      cheer(game.combo + 1, mult());
      cur.cheered = true;
    }
    document.querySelector('.grades').hidden = autoGrade;
    document.querySelector('.gq').hidden = autoGrade;
    $('continue').hidden = !autoGrade || ask;
    if (autoGrade) $('continue').onclick = advanceGrade;
    $('ask').hidden = true;
    $('reveal').hidden = false;
    const subj = cur.subject.s;
    $('ans-subj').textContent = subj + (subj === 'usted' ? ' (se conjugue comme él)' : subj === 'ustedes' ? ' (se conjugue comme ellos)' : '');
    $('ans-form').textContent = cur.form;
    $('ex-fr').textContent = cur.cue.fr;
    $('ex-txt').textContent = cur.cue.es;
    const e = explain(cur.v, cur.tense, cur.subject.f);
    $('rule-title').textContent = cur.contrast ? 'Forme régulière · '+cur.form : e.title;
    $('rule-line').textContent = cur.contrast
      ? cur.exception.s+' '+cur.forms[cur.exception.f]+' ↔ '+subj+' '+cur.form : e.rule;
    $('rule-why').textContent = cur.contrast
      ? 'Cette forme compte pour la famille -'+cur.ending.toUpperCase()+'.'
      : cur.tense === 'irA'
      ? `Avec « ${subj} », ir devient « ${cur.form.split(' ')[0]} ». Ajoute « a », puis « ${cur.v.inf} » sans le conjuguer.`
      : e.why;
    const help = guidance(st,cur.v.inf,cur.tense,cur.subject.f);
    document.querySelector('#reveal .rule').hidden = !cur.contrast &&
      (help==='known' || (help!=='exception' && !!result?.ok && !cur.hinted));
    $('answer-verb').replaceChildren(verbButton(cur.v.inf,{card:cur.v,compare:compareFamilies(game.drill),tense:cur.tense,person:cur.subject,label:cur.v.inf+' · '+(cur.prompt.card?.fr || cur.v.fr)}));

    document.querySelectorAll('.grades button').forEach((b) => b.classList.remove('sug'));
    document.querySelector('.grades [data-g="3"]').disabled=!!cur.support;
    const v = $('verdict');
    $('miss-choice')?.remove();
    if (result) {
      v.hidden = false;
      if(!attemptsForm(cur)){
        v.className='verdict '+(cur.alternative?'ok':'acc');
        const reason=cur.swap?.actual ? cur.swap.actual.es+' = '+cur.swap.actual.fr+' · '+cur.swap.target.es+' = '+cur.swap.target.fr :
          verbContrast(result.typed,cur.form) || '« '+result.typed+' » est la forme d’un autre verbe';
        v.textContent=cur.otherVerb ? swapNote(cur.swap) : cur.wordOnly
          ? reason+'. Revois « '+cur.v.inf+' » dans Mes mots. Score de conjugaison inchangé.'
          : '« '+result.typed+' » convient aussi. On travaillait ici le verbe '+cur.v.inf+'.';
      }
      else if (result.ok && cur.support) {
        v.className='verdict acc';
        v.textContent=cur.support==='table'?'Correct avec le tableau':'Correct avec un indice';
      }
      else if (result.amber && result.typed) {
        v.className='verdict acc';
        v.replaceChildren();
        renderCorrection(v,result.typed,result.model || cur.form,true);
      }
      else if (result.spoken) { v.className = 'verdict ok'; v.textContent = '¡Bien!'; }
      else if (result.ok) { v.className = 'verdict ok'; v.textContent = '¡Perfecto!'; }
      else if (result.close) {
        v.className = 'verdict acc';
        v.replaceChildren();
        renderCorrection(v,result.typed,cur.form);
      }
      else if (result.wrongSubject) { v.className = 'verdict bad'; v.textContent = `Tu as écrit « ${result.typed} ». Le sujet demandé est « ${subj} ».`; }
      else { v.className = 'verdict bad'; v.textContent = result.typed ? `Pas tout à fait : tu as écrit « ${result.typed} ».` : 'Pas de souci, regarde bien la forme.'; }
      const sug = result.ok ? (cur.hinted ? 2 : 3) : 0;
      document.querySelector(`.grades [data-g="${sug}"]`).classList.add('sug');
    }
    // When no verb can be identified, let the learner attribute the
    // difficulty before any score is written or a timer can advance.
    if(ask){
      const panel=document.createElement('div');
      panel.id='miss-choice';
      const word=document.createElement('button');
      word.type='button';
      word.textContent='J’ai oublié l’infinitif';
      word.onclick=()=>{cur.wordOnly=true;gradeIt(0)};
      panel.append(word);
      if(autoGrade){
        const form=document.createElement('button');
        form.type='button';
        form.textContent='J’ai oublié la conjugaison';
        form.onclick=()=>gradeIt(0);
        panel.append(form);
      }
      $('answer-verb').after(panel);
    }
    if(autoGrade && !ask)recordGrade(result.ok ? 3 : 0);
    else {
      cur.feedback={ok:cur.correct,amber:cur.amber,attempted:cur.attempted,manual:!result};
      if(ask)cur.feedback.ask=true;
      keepRound(st,game,cur);
      persist();
    }
    if (!restoring && st.settings.autoplay) speak([cur.form, cur.cue.es], st.settings.rate);
    $('reveal').scrollIntoView({ behavior: 'smooth', block: 'start' });
    // Compare the same person across regular verbs of one family. An
    // irregular form is always its own target. Do not interrupt on typos.
    if(!restoring && result && !result.ok && !result.wrongSubject &&
        !game.drill?.assessment && repeatedMiss(game.attempts,cur,result)){
      $('rule-line').textContent=endingHint(cur.v.inf,cur.tense,cur.subject);
      document.querySelector('#reveal .rule').hidden=false;
      $('answer-verb').querySelector('button').click();
    }
  }

  function toast(main, sub) {
    const t = $('toast');
    t.hidden = true;
    t.innerHTML = '';
    t.append(main);
    if (sub) { const s = document.createElement('small'); s.textContent = sub; t.append(s); }
    void t.offsetWidth;
    t.hidden = false;
    clearTimeout(toast.h);
    toast.h = setTimeout(() => { t.hidden = true; }, 1400);
  }

  function recordGrade(g) {
    if(cur.graded)return;
    cur.graded=true;
    g=gradeFor(cur,g);
    if(game.drill && !cur.correct)g=Math.min(g,2);
    logAttempt(game,cur,g);
    const before = mult();
    if(game.course){
      st.settings.lastGoal={kind:'course'};
      const step=game.course.i*4+game.course.j;
      if (!store.passedRound(st,step)) st.courseStep=step;
    }
    else if(game.drill){
      if(!cur.contrast && attemptsForm(cur))game.targetGrades.push(g);
      const {tense,irregular,ending='all',skills,title,focusInf,assessment,resume,reviewAll}=game.drill;
      if(!resume && !reviewAll)st.settings.lastGoal={kind:'drill',tense,irregular,ending,skills,title,focusInf,assessment};
    }else if(!game.review && !game.trip && !game.infinitives)st.settings.lastGoal={kind:'roulette'};
    const lastGoal = st.lastGoalDay;
    scoreRoulette(st,cur,g);
    if(attemptsForm(cur)){
      if(g===0)game.focusKeys.add(cur.key);
      else game.focusKeys.delete(cur.key);
    }
    const complete=(attemptsForm(cur) || game.drill) && game.session.requeue(cur.key,g,cur);
    if(game.drill && complete)game.len=game.n+1;
    if (g === 0) game.combo = 0;
    else if (g >= 2 && !cur.support) game.combo++;
    game.best = Math.max(game.best, game.combo);
    st.bestCombo = Math.max(st.bestCombo, game.combo);
    const gain = cur.support && g>=2 ? (cur.support==='table'?2:4) : [0, 4, 8, 10][g] * mult();
    game.xp += gain;
    st.xp += gain;
    game.res[game.n] = g;
    if (st.lastGoalDay !== lastGoal) {
      setTimeout(() => toast('¡Meta cumplida!', `${st.streak} jour${st.streak > 1 ? 's' : ''} de suite`), 900);
    }
    keepRound(st,game);
    persist();

    const after = mult();
    if (g >= 2) {
      startSessionMusic(game.res.filter(x => x >= 2).length);
      if (!cur.cheered && !cur.support) cheer(game.combo,after);
    }
    if (after > before) sfx.combo(after);
    else if (g === 3) sfx.good();
    else if (g >= 1) sfx.ok();
    else sfx.miss();
    renderCombo(after > before);
  }

  function gradeIt(g){
    if (busy || !game || $('reveal').hidden) return;
    recordGrade(g);
    advanceGrade();
  }
  function advanceGrade(){
    if(busy || !game || $('reveal').hidden || !cur.graded)return;
    window.speechSynthesis?.cancel();
    game.n++;
    if (game.n >= game.len) return finish();
    spin();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function tripResult(good) {
    const { i, j } = game.trip;
    const key = `${i}-${j}`;
    const passed = j < 2 || good >= 4;
    if (passed && !st.badges.includes(key)) {
      st.badges.push(key);
      persist();
    }
    const next = chapters[i + 1];
    $('outcome').textContent = j < 2
      ? `Leçon terminée · ${good}/4 réponses réussies`
      : !passed ? `${good}/5 · Il faut 4 bonnes réponses pour réussir ce défi.`
      : next ? `Défi réussi · Direction ${next.name} !` : '¡Lo lograste! Voyage terminé.';
    const advance = passed && j === 2 && next;
    $('btn-again').textContent = j === 0 ? 'Leçon suivante' : j === 1 ? 'Passer le défi'
      : advance ? 'Partir à ' + next.name : 'Rejouer le défi';
    $('btn-again').onclick = () => advance ? startTrip(i+1, 0) : startTrip(i, Math.min(j+1, 2));
  }

  function courseResult(good) {
    const {i,j} = game.course;
    const earned = store.advanceCourse(st,i,j,good);
    persist();
    const {current, count, total, done} = courseProgress(st);
    const step = 4*i+j;
    const retry = good < 4;
    const next = retry || done ? step : current;
    // A jump back to an earlier gap is optional. Carte stays at the round
    // just played when there is no later unfinished round.
    mapReturn = earned && done ? total : earned && next > step ? next : step;
    $('outcome').textContent = retry ? `${good}/5 · Vise 4 bonnes réponses pour passer.`
      : `${earned && done ? 'Parcours terminé' : 'Progression'} · ${count} / ${total}`;
    $('btn-again').textContent = retry ? 'Réessayer' : done ? 'Rejouer'
      : Math.floor(next/4) !== i ? 'Continuer · ' + units[Math.floor(next/4)].title
      : next%4 === 3 ? 'Passer le défi' : next < step ? 'Reprendre la ronde ' + (next%4+1) : 'Étape suivante';
    $('btn-again').onclick = () => startCourse(Math.floor(next/4),next%4);
  }

  function returnToPractice(resume){
    addEventListener('hashchange',()=>{
      if(location.hash==='#accueil')resume();
    },{once:true});
    location.hash='#accueil';
  }

  function drillResult(plan,score) {
    const {passed,independent,next}=drillOutcome(st,plan,score);
    const again=$('btn-again'), outcome=$('outcome');
    const options=document.createElement('div');
    options.id='verb-followup';
    $('btn-home').after(options);
    const action=(text,handler)=>{
      const button=document.createElement('button');
      button.type='button';
      button.textContent=text;
      button.onclick=handler;
      options.append(button);
    };
    $('btn-home').textContent='Terminer';
    const practice=plan.assessment ? regularPlan(plan.tense) : plan;
    const continueWith=target=>repeatDrill({...target,fromMap:plan.fromMap});
    const review=reviewPlan(st);
    if(plan.assessment){
      outcome.hidden=false;
      outcome.textContent=independent+'/15 sans aide. '+(passed
        ? 'Temps validé. Confirme les formes un autre jour.'
        : 'Vise 14/15 sans aide pour passer au temps suivant.');
      if(independent===14)outcome.textContent+=' Une forme à revoir.';
    }
    if(next && passed){
      again.textContent='Suite · '+(next.skills.length===3 ? focus[next.tense][0] : next.title);
      again.onclick=()=>continueWith(next);
      st.settings.lastGoal={kind:'drill',...next};
      persist();
      action(plan.assessment?'Pratiquer':'Rejouer',()=>continueWith(practice));
    }else{
      again.textContent=plan.assessment?'Pratiquer':plan.reviewAll?'Réviser encore':'Rejouer';
      again.onclick=()=>continueWith(practice);
      if(next && !plan.assessment)action('Suite · '+next.title,()=>continueWith(next));
    }
    if(plan.assessment)action('Refaire le test',()=>continueWith(plan));
    if(review && !plan.reviewAll)action('Réviser mes verbes',()=>continueWith(review));
    action('Choisir un autre exercice',()=>openDrill(st,continueWith));
  }

  function addTransfer(){
    const {missed,rows,items}=verbTransfer(st,game.attempts);
    if(!missed.length && !rows.length)return;
    const actions=$('verb-followup') || document.createElement('div');
    if(!actions.id){actions.id='verb-followup';$('btn-home').after(actions)}
    const go=document.createElement('button');
    go.type='button';
    if(missed.length){
      go.textContent='Revoir les infinitifs · '+missed.length;
      go.onclick=()=>returnToPractice(()=>openExpress(missed,'learn',st,persist,
        {title:'Sens des verbes',infinitives:true,back:chooseTense}));
    }else{
      go.textContent='Essayer en phrases';
      go.onclick=()=>returnToPractice(()=>{
        const pack={...memoryPack(st,items,'Verbes en phrases'),rows,social:[]};
        openFree(pack.id,st,persist,'full',pack,{manual:true,limit:Math.min(rows.length,st.settings.spins)});
      });
    }
    go.className='verb-transfer';
    actions.prepend(go);
  }

  function finish() {
    $('verb-followup')?.remove();
    renderDots();
    const plan=game.focusKeys.size>=2 && priority(st,{forms:store.weakItems(st,game.focusKeys)},game.focusKeys);
    suggest($('focus-done'),plan,startFocus);
    const good = game.res.filter((g) => g >= 2).length;
    $('outcome').hidden = !game.trip && !game.course;
    const forgotten=game.attempts.filter(a=>a.wordOnly || a.supplied).length;
    if(forgotten){
      const forms=game.attempts.filter(attemptsForm);
      const score=forms.length ? 'Formes sans aide · '+forms.filter(a=>a.grade===3).length+'/'+forms.length :
        'Aucune conjugaison évaluée';
      $('outcome').textContent=score+' · '+forgotten+(forgotten===1?' oubli d’infinitif':' oublis d’infinitif');
      $('outcome').hidden=false;
    }
    const exit = game.course ? '#rondes' : game.drill?.fromMap ? '#carte' : '#accueil';
    $('btn-home').textContent = exit === '#rondes' ? 'Rondes' : exit === '#carte' ? 'Carte' : 'Accueil';
    $('btn-home').onclick = () => { location.hash = exit; };
    const resume=game.drill?.resume;
    if(resume){
      $('btn-home').textContent='Reprendre le thème';
      $('btn-home').onclick=()=>returnToPractice(resume);
    }
    if (game.course) courseResult(good);
    else if (game.trip) tripResult(good);
    else if (game.review) {
      const more=store.weakItems(st).length;
      $('btn-again').textContent=more?'Réviser · '+more:'Mes erreurs';
      $('btn-again').onclick=()=>{if(more)startGame(true);else location.hash='#erreurs'};
      if(more){
        $('btn-home').textContent='Mes erreurs';
        $('btn-home').onclick=()=>{location.hash='#erreurs'};
      }
    }
    else if(game.drill && !resume)drillResult(game.drill,game.targetGrades);
    else {
      $('btn-again').textContent = 'Rejouer';
      const {drill:plan,infinitives}=game;
      $('btn-again').onclick = () => plan ? repeatDrill(plan) : startGame(false,null,null,null,infinitives);
    }
    const measured=forgotten && !game.course && !game.trip
      ? game.attempts.filter(attemptsForm).map(row=>row.grade) : game.res;
    const errors=measured.filter(g=>game.drill?.assessment ? g<3 : g<=1).length;
    const acc=measured.length ? Math.round(100*(measured.length-errors)/measured.length) : 0;
    const gate = good >= 4 && (game.course?.j === 3 || game.trip?.j === 2);
    const place = game.course?.i ?? game.trip?.i ?? 0;
    if(!game.course && !game.trip && !resume)addTransfer();
    world.dataset.city = place;
    world.dataset.points = good;
    world.dataset.gate = String(gate);
    $('done-title').textContent = gate ? '¡Lo lograste!' : acc >= 90 ? '¡Qué nota!' : acc >= 70 ? '¡Bien hecho!' : acc >= 40 ? '¡Vamos bien!' : '¡Ánimo!';
    $('done-gloss').textContent = gate ? 'Défi réussi · ' + (game.course ? cities[place] : chapters[place].name)
      : acc >= 90 ? 'Génial !' : acc >= 70 ? 'Bravo !' : acc >= 40 ? 'En bonne voie !' : 'Courage !';
    $('done-xp').textContent = game.xp;
    $('done-acc').textContent = measured.length?acc+'%':'—';
    $('done-combo').textContent = game.best;
    $('done-miss').textContent = errors;
    const stats=$('done-acc').closest('.stats');
    stats.parentNode.querySelector('.score-details')?.remove();
    const {all}=roster(st);
    const misses=game.attempts.filter(a=>(!forgotten || game.course || game.trip || attemptsForm(a)) &&
      a.grade<(game.drill?.assessment ? 3 : 2)).map(a=>{
        const [inf,tense,f]=a.key.split('|'),verb=all.get(inf);
        return {es:a.person+' · '+(verb?conjugate(verb,tense)[f]:inf),fr:inf+' · '+TENSES[tense].fr};
      });
    scoreDetails($('done-acc'),misses,{after:stats});
    game = null;
    finished = true;
    location.hash = '#fin';
    show('done');
    if(gate) sfx.gate(); else if(good) sfx.fanfare();
    if(acc>=70 && !matchMedia('(prefers-reduced-motion: reduce)').matches) confetti();
  }

  // ---------- confetti ----------
  function confetti() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = $('confetti'), x = c.getContext('2d');
    const W = (c.width = innerWidth * devicePixelRatio), H = (c.height = innerHeight * devicePixelRatio);
    const cols = ['#FFCD00', '#D7193A', '#00A3A1', '#E6007E', '#FFFFFF', '#1F8A5B'];
    const ps = Array.from({ length: 160 }, () => ({ x: Math.random() * W, y: -Math.random() * H * 0.6, vx: (Math.random() - 0.5) * 4, vy: 3 + Math.random() * 5, r: Math.random() * 6, s: (6 + Math.random() * 8) * devicePixelRatio, c: cols[Math.floor(Math.random() * cols.length)] }));
    const t0 = performance.now();
    (function f(t) {
      x.clearRect(0, 0, W, H);
      ps.forEach((p) => { p.x += p.vx; p.y += p.vy * devicePixelRatio; p.r += 0.1; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); });
      if (t - t0 < 4000) requestAnimationFrame(f); else x.clearRect(0, 0, W, H);
    })(t0);
  }

  // ---------- errors ----------
  $('review-empty').querySelector('button').onclick=memory.openWords;
  document.addEventListener('focusforms',e=>startGame(new Set(e.detail)));
  function startFocus(plan){
    if(plan.kind==='words')return openWordReview(st,persist,plan.items);
    if(plan.kind==='repairs')return openRepairs(st,persist,plan.items);
    startGame(new Set(plan.items.map(it=>it.key)));
  }
  function renderErrors({forms,words,repairs,total}=mistakes(st)) {
    suggest($('focus-review'),priority(st,{forms,words,repairs}),startFocus);
    const host=$('review-groups');
    const catalog=studyCards(st);
    const due=dueWords(st,catalog.values());
    const flagged=[...catalog.values()].filter(c=>evidenceFor(st,c).difficultSince!=null && !c.contextOnly);
    const missed=new Set(words.map(keyFor));
    const alsoMissed=due.filter(c=>missed.has(keyFor(c))).length;
    const dueAction=$('due-review'),flagAction=$('flag-review');
    const count=n=>n+(n===1?' mot':' mots');
    dueAction.hidden=!due.length;
    dueAction.querySelector('small').textContent=count(due.length)+(alsoMissed?' · dont '+alsoMissed+(alsoMissed===1?' erreur':' erreurs'):'');
    dueAction.onclick=startDue;
    flagAction.hidden=!flagged.length;
    flagAction.querySelector('small').textContent=count(flagged.length)+' dans Mes mots';
    flagAction.onclick=()=>memory.openWords({view:'all',difficult:true});
    $('review-desk').hidden=dueAction.hidden && flagAction.hidden;
    $('mistake-title').hidden=!total;
    $('review-empty').hidden=!!total || !$('review-desk').hidden;
    function group(id,label,subtitle,art,items,launch,describe) {
      let section=$(id);
      if(!section){
        section=$('review-group').content.firstElementChild.cloneNode(true);
        section.id=id;
        host.append(section);
      }
      const play=section.querySelector('.review-play');
      const list=section.querySelector('ul');
      if(id==='weak-forms'){
        play.id='btn-review2';
        list.id='weak';
      }
      section.hidden=play.hidden=!items.length;
      if(!items.length){
        section.querySelector('details').open=false;
        list.replaceChildren();
        return;
      }
      play.querySelector('img').src='assets/topics/'+art+'.webp';
      play.querySelector('b').textContent=label;
      play.querySelector('small').textContent=subtitle;
      play.querySelector('.review-count').textContent=items.length;
      play.setAttribute('aria-label','Réviser · '+label+' · '+items.length);
      play.onclick=()=>launch(items);
      const summary=section.querySelector('summary');
      summary.setAttribute('aria-label','Voir les réponses · '+label);
      summary.title='Voir les réponses';
      const details=section.querySelector('details');
      function draw(){
        if(!details.open)return;
        list.replaceChildren();
        for(const item of items){
          const [es,fr]=describe(item);
          const li=document.createElement('li');
          const retry=document.createElement('button');
          retry.type='button';
          const box=document.createElement('span');
          const word=document.createElement('b');
          word.lang='es';
          if(id==='weak-phrases'){
            const [left,right]=item.cue.split('___');
            const mark=document.createElement('mark');
            mark.textContent=item.target;
            word.append(left,mark,right);
          }else word.textContent=es;
          const meaning=document.createElement('small');
          meaning.textContent=fr;
          box.append(word,meaning);
          retry.append(box,play.querySelector('svg').cloneNode(true));
          retry.onclick=()=>launch([item]);
          li.append(retry);
          list.append(li);
        }
      }
      details.ontoggle=draw;
      draw();
    }
    // A single turn can leave a short expression and a slot inside it.
    // Name the two exercises only when the highlighted token really overlaps.
    const linked=words.length===1 && repairs.length===1 && sharedExpression(words[0].es,repairs[0]);
    $('linked-reviews').hidden=!linked;
    host.classList.toggle('linked-reviews',!!linked);
    group('weak-words',linked?'Traduire l’expression':'Mots et expressions',linked?'De mémoire':'Traduire en espagnol','writing',words,
      items=>openWordReview(st,persist,items),item=>[item.es,item.fr]);
    group('weak-phrases',linked?'Compléter la phrase':'Phrases à compléter',linked?'Même expression en contexte':'Un mot en contexte','link',repairs,
      items=>openRepairs(st,persist,items),row=>[repairModel(row),row.fr || 'À mémoriser']);
    const {all}=roster(st);
    group('weak-forms','Conjugaisons','Conjuguer au temps indiqué','verbs',forms,
      items=>startGame(items.length===1?items[0].key:true),it=>{
        const v=all.get(it.inf);
        return [conjugate(v,it.tense)[it.f],it.inf+' · '+TENSES[it.tense].fr+' · '+PERSONS[it.f]];
      });
  }

  // ---------- settings ----------
  $('pool-all').value=String(VERBS.length);

  // Audition the same samples used by exercises, including in quick settings.
  const clips=$('cheer-clips');
  const clipStatus=$('cheer-status');
  let lastSample=0;
  function syncSamples(){
    lastSample++;
    for(const button of clips.children)button.disabled=!st.settings.sound;
    clipStatus.textContent=st.settings.sound?'':'Active les effets sonores pour écouter.';
  }
  for(const [es,fr,name] of recordings){
    const button=document.createElement('button');
    button.type='button';
    button.innerHTML='<svg width="20" height="20" aria-hidden="true"><use href="assets/symbols.svg#speaker-high"/></svg><span><b lang="es"></b><small></small></span>';
    button.querySelector('b').textContent=es;
    button.querySelector('small').textContent=fr;
    button.setAttribute('aria-label','Écouter '+es);
    button.onclick=async()=>{
      const token=++lastSample;
      clipStatus.textContent='';
      window.speechSynthesis?.cancel();
      const started=await sfx.praise(name);
      if(token===lastSample && !started)clipStatus.textContent='Lecture indisponible. Réessaie dans un instant.';
    };
    clips.append(button);
  }
  function showPassLength(){
    $('pass-length').textContent='Parcours · '+roundLength(st.settings)+' questions maximum';
  }
  const learning=learningControls(st,persist);
  const prefs = document.querySelectorAll('#v-settings [data-k]:not(.learning-options *)');
  const tenseButtons = document.querySelectorAll('#v-settings [data-tense]');
  for (const field of prefs) {
    field.onchange = () => {
      const value = field.type === 'checkbox' ? field.checked :
        /^\d+$/.test(field.value) ? Number(field.value) : field.value;
      st.settings[field.dataset.k] = value;
      if(field.dataset.k==='spins')showPassLength();
      if(field.dataset.k==='sound')syncSamples();
      configureAudio(st.settings);
      if(['worldMusic','worldTheme','sessionMusic'].includes(field.dataset.k))worldSound();
      persist();
    };
  }
  for (const button of tenseButtons) {
    button.onclick = () => {
      const key = button.dataset.tense;
      const tenses = st.settings.tenses;
      if (tenses[key] && Object.values(tenses).filter(Boolean).length === 1) return;
      tenses[key] = !tenses[key];
      button.setAttribute('aria-pressed', String(tenses[key]));
      persist();
    };
  }
  // The first 20 are included in the first 40. Either set can be
  // combined with the learner's notebook without duplicating a verb.
  const poolMenu=multiSelect(document.querySelector('[data-k=pool]'),[],values=>{
    const size=values.includes('40')?40:values.includes('20')?20:0;
    st.settings.pool=size || (values.includes('mine')?'mine':VERBS.length);
    st.settings.poolAddMine=!!size && values.includes('mine');
    syncPool();
    persist();
  },document,{direct:true});
  function syncPool(){
    const mode=st.settings.pool;
    const values=[20,40].includes(mode)?[String(mode)]:[];
    if((mode==='mine' || values.length && st.settings.poolAddMine) && !$('pool-mine').disabled)values.push('mine');
    poolMenu.refresh(values);
  }
  function renderSettings() {
    learning.render();
    renderGoal();
    showPassLength();
    syncSamples();
    const {mine,all}=roster(st);
    $('pool-all').textContent='Tous ('+all.size+')';
    $('pool-mine').disabled=$('pool-mine').hidden=!mine.size;
    $('pool-mine').textContent='Mes ajouts ('+mine.size+')';
    if (!mine.size && st.settings.pool==='mine') st.settings.pool=VERBS.length;
    for (const field of prefs) {
      const value = st.settings[field.dataset.k];
      if (field.type === 'checkbox') field.checked = !!value;
      else field.value = String(value);
    }
    syncPool();
    for (const button of tenseButtons) {
      button.setAttribute('aria-pressed', String(!!st.settings.tenses[button.dataset.tense]));
    }
    pickVoice();
    $('voice-info').textContent = hasVoice() ? voiceName() : 'Lecture vocale indisponible.';
    $('btn-test-voice').disabled = !hasVoice();
  }

  // ---------- backup ----------
  $('btn-export').onclick = () => {
    const blob = new Blob([store.exportData(st)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `ruleta-sauvegarde-${store.today()}.json`;
    document.body.append(a); a.click(); a.remove();
    $('save-msg').textContent = 'Fichier exporté. Si rien ne se télécharge, utilise « Copier ».';
  };
  $('btn-copy').onclick = async () => {
    try { await navigator.clipboard.writeText(store.exportData(st)); $('save-msg').textContent = 'Copié ! Colle-le dans une note pour le garder.'; }
    catch (e) { $('save-msg').textContent = 'Impossible de copier ici.'; }
  };
  function restoreProfile(text,fromFile=false) {
    try {
      const next=store.restoredProfile(text);
      next.saved = normalizeSaved(next.saved);
      recoverRepairs(next);
      updateAlbum(next);
      if (!store.save(next,{restore:true})) {
        $('save-msg').textContent = 'Import impossible. Vérifie le stockage. Ta progression reste intacte.';
        return;
      }
      if(fromFile)importedFile();
      Object.assign(st, next);
      refreshTour();
      learning.clearUndo();
      configureAudio(st.settings);
      worldSound();
      renderSettings();
      $('save-msg').textContent = `Progression importée : ${Object.keys(st.items).length} cartes, ${st.xp} XP. Micro automatique désactivé après import.`;
      return true;
    } catch (e) { $('save-msg').textContent = 'Ce fichier n’est pas une sauvegarde Ruleta.'; }
  }
  mountCloud(restoreProfile);
  $('imp').onchange = async (ev) => {
    const f = ev.target.files[0];
    if (!f) return;
    try { restoreProfile(await f.text(),true); }
    catch { $('save-msg').textContent = 'Lecture du fichier impossible.'; }
    finally { ev.target.value = ''; }
  };
  $('btn-test-voice').onclick = () => speak('Hola parce, ¿qué más? ¿Bailamos salsa esta noche?', st.settings.rate);

  // ---------- events ----------
  $('btn-play').onclick = () => startGame(false);
  $('btn-quit').onclick = () => {
    if(game?.drill?.resume)returnToPractice(game.drill.resume);
    else if (game?.fromSearch) history.back();
    else location.hash = game?.course ? '#rondes' : game?.drill?.fromMap ? '#carte' : game?.review ? '#erreurs' : '#accueil';
    game=null;
    window.speechSynthesis?.cancel?.();
  };
  $('btn-guide').onclick = () => {
    st.settings.guided = st.settings.guided === false;
    renderGuide();
    persist();
  };
  $('input-swap').onclick = () => {
    editingSpeech = false;
    const typing = game.mode !== 'type';
    game.mode = typing ? 'type' : 'voice';
    $('input-swap').textContent = typing ? 'Micro' : 'Clavier';
    $('voice-ask').hidden = typing;
    $('type-ask').hidden = !typing;
    mic.ready(!typing && !busy);
    if(typing) $('answer').focus();
  };
  $('btn-hint').onclick = showHint;
  $('btn-show').onclick = () => reveal(null);
  $('btn-giveup').onclick = () => reveal({ ok: false, typed: '' });
  $('type-ask').onsubmit = (e) => { e.preventDefault(); reveal(check($('answer').value)); };
  $('accents').innerHTML = ['á', 'é', 'í', 'ó', 'ú', 'ñ'].map((c) => `<button type="button">${c}</button>`).join('');
  $('accents').onclick = (e) => {
    if (e.target.tagName !== 'BUTTON') return;
    const i = $('answer');
    const p = i.selectionStart ?? i.value.length;
    i.value = i.value.slice(0, p) + e.target.textContent + i.value.slice(i.selectionEnd ?? p);
    i.focus(); i.setSelectionRange(p + 1, p + 1);
  };
  document.querySelectorAll('.sp').forEach((b) => { b.onclick = () => speak(cur.form, b.dataset.rate); });
  $('ex').onclick = () => speak(cur.cue.es, st.settings.rate);
  document.querySelectorAll('.grades button').forEach((b) => { b.onclick = () => gradeIt(+b.dataset.g); });

  setupOffline(()=>{
    if(unsaved)warning.showModal();
    else location.reload();
  },()=>!unsaved && sceneView==='home' && !document.querySelector('dialog[open]'));

  fitAnswerSheets();
  setupGloss(st,persist);
  function pauseMic() {
    pauseSpinMic = true;
    mic.reset();
    mic.ready(!busy && game?.mode === 'voice' && !$('ask').hidden && !$('v-play').hidden);
  }
  setupQuickSettings(st, persist, {renderSettings, renderHome, pauseMic});
  setupLookup(st,persist,pauseMic,welcome);
  $('feedback-settings').append(feedbackTools($('v-settings')));
  route();
  document.documentElement.setAttribute('data-started','');
  if(unsaved && !warning.open)warning.showModal();
}
