import { creditUnit } from './trip-plan.js';
import { embeddedItem } from './grammar-drills.js';
import { openRules } from './rules.js';
import { pref as learningPref } from './learning-policy.js';
import { pathOptions, unitPath } from './unit-path.js';
import { scoreDetails, tierLabels, medalMoment, foldActions } from './bilan.js';
import { tourLane, tourTicket } from './chiva.js';
import { verbSwap, recordSwap, swapNote } from './verb-attribution.js';
import { showContrast } from './similar.js';
import { transferInfinitive } from './transfer.js';
import { pairIntroductions } from './word-links.js';
import { attachWordLinks } from './word-links.js';
import { batches } from './content-batches.js';
import { tagFeedback } from './feedback.js';
import { reviewFormat } from './adaptive-review.js';
import { dialogueList, dialogueSuggestion, openScenario, openPass, dialogueOpening } from './topic-study.js';
import { pickDialogue, unitSwipe } from './topic-view.js';
import { afterDialogue } from './scenario-progress.js';
import { verbPlan, practiceOrder, dialoguePlan } from './verb-prep.js';
import { observeSentence } from './sentence-memory.js';
import { showPartPractice } from './part-practice.js';
import { priority } from './coach.js';
import { showIssue } from './coach-ui.js';
import { mistakes } from './mistakes.js';
import { pathNudge } from './path.js';
import { guidedLesson, newTargets, expressRate, skipKnown, makePass, selectBatch, readPass, savePass, markPass, passResult, showStudyPage, studyHelp } from './guided-pass.js';
import { rememberTopic } from './next-step.js';
import { roundLength } from './rounds.js';
import { lessonBatch, lessonStage, wordLesson, wordContext, recentRepair } from './word-lesson.js';
import { wordCue, showGap, progressiveHint } from './word-cue.js';
import { memoryGroups, memoryPack } from './memory.js';
import { mountRelatedBooks } from './related-books.js';
import { withLibrary } from './library.js';
import { topics as catalogTopics } from './catalog.js';
import { allows, flowModes, feedbackExample } from './group-practice.js';
import { wordHints } from './word-hints.js';
import { socialExchange, socialRoles } from './social.js';
import { wordGroups } from './word-building.js';
import { difficultButton, eyeButton, studyEntry, promptHelp } from './known.js';
import { relatedCard } from './rule-links.js';
import { shuffle, createFlow, activeFilters, stageSuggestion, paceTracker, reviewFirst } from './flow.js';
import { sentenceTarget } from './free-engine.js';
import { progression, levelNames } from './levels.js';
import { flowControls } from './flow-controls.js';
import { createExchange } from './exchange.js';
import { dialogueTargets, mountExchange, prepareDialogue } from './exchange-ui.js';
import { promptGloss } from './prompt-gloss.js';
import { assessTurn, applyTurn } from './flow-feedback.js';
import { reviewAnswer } from './answer-parts.js';
import { targetLabel } from './target-kind.js';
import { contextNotice, acceptedAccent, compareAnswer, renderCorrection } from './correction.js';
import { playAnswer } from './playback.js';
import { grade, itemKey, today, countPractice } from './store.js';
import { packs } from './free-data.js';
import { verbButton, verbPage, showTable, tableExample } from './verb-sheet.js';
import { guidance } from './lesson.js';
import { hint, explain } from './conjugate.js';
import { resolveVerb } from './verb-roster.js';
import { TENSES, SUBJECTS } from './verbs.js';
import { sprintAvailability } from './sprint-plan.js';
import { openSprint } from './sprint.js';
import { pauseVoice, choiceIndex, answerControls, voiceInput, voiceChoices, quickWord } from './voice-input.js';
import { knownCombination } from './measures.js';
import { retired, evidenceFor, resting, needsMeaning, needsArticle, recordWord, sprintReady, observe } from './review.js';
import { afterIntro, introduce } from './introduce.js';
import { sfx, speak, hasVoice } from './audio.js';
import { openRepairs, openRecall, repairButton } from './recall.js';
import { mountPlacement } from './placement.js';
import { metadata } from './taxonomy.js';
import { starButton, keyFor } from './stars.js';

const add = (parent,tag,text,cls) => {
  const node=document.createElement(tag);
  if (cls) node.className=cls;
  node.textContent=text;
  parent.append(node);
  return node;
};
function button(parent,text,fn,cls='') {
  const b=add(parent,'button',text,cls);
  b.type='button';
  b.onclick=fn;
  return b;
}
export function shell(title,cls) {
  pauseVoice();
  window.speechSynthesis?.cancel();
  const dialog=add(document.body,'dialog','','lex-quiz '+cls);
  dialog.setAttribute('aria-label',title);
  const header=add(dialog,'header','');
  add(header,'strong',title);
  button(header,'×',()=>dialog.close()).setAttribute('aria-label','Fermer');
  const body=add(dialog,'div','','quiz-body');
  dialog.onclose=()=>{window.speechSynthesis?.cancel();dialog.remove()};
  return {dialog,body};
}

// One compact recommendation per skill, plus the full inventory on demand.
export function verbNudge(parent,st,save,forms,{inventory=false,resume,skip}={}){
  const plan=verbPlan(st,forms);
  if(!plan.rows.length || !inventory && !plan.gaps.length && !plan.meanings.length)return;
  const host=add(parent,inventory?'details':'div','','form-plan');
  let suggestedSkills;
  const help=()=>{
    pauseVoice();
    window.speechSynthesis?.cancel();
    host.closest('dialog')?.dispatchEvent(new Event('studyhelp'));
  };
  function unit({inf,tense,person}){
    help();
    document.dispatchEvent(new CustomEvent('practiceskill',{detail:{inf,tense,person,resume,suggestedSkills}}));
  }
  function quick(row) {
    help();
    if(row.card){
      observe(st,row.card,'shown');
      save();
    }
    miniLesson(row,st,save,{prep:true});
  }
  let filter;
  if(inventory){
    host.classList.add('form-inventory');
    add(host,'summary','Conjugaisons');
    filter=add(host,'select','');
    filter.setAttribute('aria-label','Maîtrise des conjugaisons');
    if(plan.gaps.length)filter.add(new Option('En priorité','next'));
    for(const [value,text] of [['','Tous'],['weak','À préparer'],['ready','Déjà pratiqués']])filter.add(new Option(text,value));
    filter.onchange=()=>draw(verbPlan(st,forms));
    host.ontoggle=()=>{
      if(!host.open || !host.isConnected)return;
      help();
      draw(verbPlan(st,forms));
    };
  }else{
    const head=add(host,'div','','prep-head');
    add(head,'b',plan.gaps.length?'Verbes · '+plan.gaps.length+' à préparer':'Sens à découvrir');
    if(skip)button(head,'Passer',()=>{host.remove();skip()},'prep-skip');
  }
  const list=add(host,'div','','form-list');
  function draw({rows,gaps,meanings},all=false){
    list.replaceChildren();
    suggestedSkills=gaps.map(r=>r.id);
    const scope=filter?.value ?? 'next';
    const compact=!inventory && gaps.length>1;
    const selected=scope==='next' ? (all ? gaps : gaps.slice(0,3)) : rows;
    for(const row of selected){
      const {inf,tense,person,ready,score,ending,irregular,card,fr}=row;
      if(scope==='weak' && ready || scope==='ready' && !ready)continue;
      const block=add(list,'div','','form-nudge'+(compact?' prep-compact':''));
      const copy=add(block,'div','','form-copy');
      const pattern=irregular ? 'Irr.' : '-'+ending.toUpperCase();
      const title=TENSES[tense].fr.split(' (')[0];
      add(copy,'b',inf+(fr?' · '+fr:''));
      const subject=SUBJECTS.find(p=>p.f===person).s;
      add(copy,'small',pattern+' · '+title+' · '+(compact?'':subject+' · ')+score+' %');
      block.append(verbButton(inf,{tense,person,card,onOpen:help,label:compact?'':'Tableau'}));
      const short=button(block,compact?'Essai':'Essayer ici',()=>quick(row),'quiz-back');
      short.setAttribute('aria-label','Essayer ici · '+inf+' · '+title+' · '+subject);
      const lesson=button(block,'Unité ›',()=>unit(row),'quiz-back prep-unit');
      lesson.setAttribute('aria-label','Unité · '+inf+' · '+title+' · '+subject);
    }
    if(!inventory){
      if(gaps.length>3 && !all)button(list,'Voir les '+gaps.length+' unités',()=>draw(plan,true),'quiz-back');
      for(const {inf,fr,score,tense} of meanings){
        const line=add(list,'div','','prep-meaning');
        add(line,'b',inf+' · '+fr);
        add(line,'small',TENSES[tense].fr.split(' (')[0]+' · '+score+' %');
      }
    }else if(!list.children.length)add(list,'small','Aucun verbe avec ce filtre.');
  }
  if(!inventory)draw(plan);
  return host;
}

export function offerPreparation(panel,scene,st,save,begin){
  const plan=dialoguePlan(st,scene);
  if(!plan.rows.length && !plan.terms.length)return false;
  const practice=(forms,done)=>miniLesson(forms[0],st,save,{prep:true,forms,done});
  prepareDialogue(panel,scene,st,save,plan,practice,begin);
  return true;
}

// The detour is local to the current turn. It cannot move a course gate or
// give credit for independently producing a form that was just revealed.
function miniLesson(row,st,save,{consulted,prep=false,forms,done}) {
  const {inf,tense,person}=row;
  const {body,dialog}=shell(forms?'Verbes du dialogue':inf+' · '+TENSES[tense].fr,'mini-lesson');
  const targets=forms || (prep ? practiceOrder(row) : [(person+1)%5,(person+3)%5,person])
    .map(person=>({...row,person}));
  let index=0,correct=0,dispose;
  const panel=add(body,'section','');
  function ask(){
    window.speechSynthesis?.cancel();
    panel.replaceChildren();
    dialog.scrollTop=0;
    const {inf,tense,person,card}=targets[index];
    tagFeedback(dialog,{form:[inf,tense,person].join('|'),turn:index+1});
    const verb=resolveVerb(inf,card);
    const form=verbPage(inf,tense).rows[person];
    const answer=form.prefix+form.mark+form.suffix;
    add(panel,'p',(index+1)+' / '+targets.length+' · '+TENSES[tense].fr+' · '+form.subject+' · '+inf,'quiz-label');
    if(!prep)add(panel,'p',hint(verb,tense,person).base);
    const input=add(panel,'input','');
    input.setAttribute('aria-label','Conjugue '+inf);
    input.lang='es';
    input.autocomplete='off';
    input.spellcheck=false;
    function check(value,spoken=false) {
      const amber=acceptedAccent(value,answer);
      const ok=amber || compareAnswer(value,answer).exact;
      if (!ok && spoken) { input.value=value; return false; }
      const swap=!ok && verbSwap(st,{inf,tense,person,v:verb},value);
      // Skip forms the learner just looked up, the target shown among the
      // choices, and blank reveals. Only independent retrieval informs hints.
      if(!prep && !consulted && !amber && index<2 && value.trim() && !row.options.includes(answer)){
        if(swap)recordSwap(st,swap,{visible:true});
        else grade(st,itemKey(inf,tense,person),ok?3:0,{count:false});
        save();
      }else if(forms && ok && !amber){
        grade(st,itemKey(inf,tense,person),2,{count:false,assisted:true});
        save();
      }
      dispose?.();
      panel.replaceChildren();
      const feedback=add(panel,'div',ok?'¡Eso!':'À retenir','quiz-panel');
      if(!prep || forms || amber)playAnswer(answer);
      if(value && (!ok || amber)) renderCorrection(feedback,value,answer,amber);
      else add(feedback,'strong',form.subject+' · '+answer).lang='es';
      if(swap)add(feedback,'small',swapNote(swap));
      if(prep && !forms){
        const {es,fr}=tableExample(inf,tense,person,card);
        add(feedback,'p',es).lang='es';
        add(feedback,'small',fr);
      }else add(feedback,'p',explain(verb,tense,person).rule);
      if(ok)correct++;
      ++index;
      const end=forms?'Commencer le dialogue':prep?'Reprendre':'Revenir à la phrase';
      const last=index===targets.length;
      const next=button(panel,last?end:'Continuer',last?()=>dialog.close('done'):ask,'quiz-next');
      next.dataset.advance=last?'off':'normal';
      if(prep && last && correct<Math.ceil(targets.length*2/3))button(panel,'Réessayer',()=>{
        correct=index=0;
        ask();
      },'quiz-back');
      next.focus();
    }
    button(panel,'Vérifier',()=>check(input.value),'quiz-next');
    input.onkeydown=e=>{if(e.key==='Enter')check(input.value)};
    dispose=voiceInput(panel,text=>check(text,true),'es',!prep);
    if(prep || !st.settings.autoMic)input.focus();
  }
  dialog.addEventListener('close',()=>{
    dispose?.();
    if(dialog.returnValue==='done')done?.();
  });
  dialog.showModal();
  if(prep && !forms){
    if(row.fr)add(panel,'b',row.fr);
    button(panel,'Conjuguer au '+TENSES[tense].fr.split(' (')[0]+' · 3 essais',ask,'quiz-next');
    showTable(add(panel,'section','','verb-sheet'),inf,tense,person,row.card);
  }else ask();
  return dialog;
}

export function book(pack,st,save,progress,practice,tools){
  const all=pack.items.concat(pack.extraWords || []);
  const title=pack.reviewOnly ? pack.title : pack.title+' · '+all.length+(all.length===1?' fiche':' fiches');
  const {dialog,body}=shell(title,'free-book');
  unitSwipe(dialog);
  tools?.(dialog,body);
  if(pack.scene)button(body,'Explorer le lieu ›',()=>{
    dialog.close();
    practice.close();
    location.hash='#situations/'+pack.scene;
  },'quiz-back book-scene');
  if(pack.openParent)button(body,'‹ '+pack.parentTitle,()=>{
    dialog.close();
    practice.close();
    pack.openParent();
  },'quiz-back book-parent');
  mountRelatedBooks(dialog,body,pack,st,save,bookEntry);
  const groups=pack.reviewOnly ? memoryGroups(st,all) : [1,2,3,0].map(level=>({
    title:levelNames[level], cards:all.filter(c=>progress.rankOf(c)===level)
  }));
  // Read supporting cards directly from compatible slots, including new
  // packs. They have their own review keys and never inflate the level goal.
  const extra=new Map();
  const seen=new Set(all.map(keyFor));
  for(const frame of pack.frames || [])for(const slot of Object.values(frame.slots)){
    for(const {card} of slot.support || []){
      if(seen.has(keyFor(card)))continue;
      seen.add(keyFor(card));
      const label=metadata(card).category;
      if(!extra.has(label))extra.set(label,[]);
      extra.get(label).push(card);
    }
  }
  for(const [label,cards] of extra)groups.push({title:'En plus · '+label,cards,extra:true});
  const weak=pack.reviewOnly ? [] : groups.flatMap(g=>g.cards.filter(progress.weak));
  if(weak.length){
    const filter=button(body,'À revoir · '+weak.length,()=>{
      const active=filter.getAttribute('aria-pressed')!=='true';
      filter.setAttribute('aria-pressed',String(active));
      for(const el of body.querySelectorAll('details,[data-book-group]'))el.hidden=active && !el.hasAttribute('data-weak');
    },'book-filter');
    filter.setAttribute('aria-pressed','false');
  }
  for(const group of groups){
    const {cards,title}=group;
    if(!cards.length)continue;
    const head=add(body,group.extra?'h4':'h3',title+' · '+cards.length);
    head.dataset.bookGroup='';
    if(pack.reviewOnly)head.dataset.band=group.band;
    else if(cards.some(progress.weak))head.dataset.weak='';
    if(group.extra) button(head,'De mémoire',()=>{
      pauseVoice();
      openRecall(st,save,cards);
    },'book-extra');
    for(const item of cards){
      bookEntry(body,item,st,save,{title,tense:pack.tableTense,weak:!pack.reviewOnly && progress.weak(item)});
    }
  }
  dialog.showModal();
}

export function bookEntry(body,item,st,save,{title,tense='pres',weak=false,draw,onPlace}){
  const entry=add(body,'details','');
  const summary=add(entry,'summary','');
  const copy=add(summary,'span','','word-copy');
  const rule=wordGroups.some(group=>group.items.includes(item)) && !onPlace;
  const placed=()=>{onPlace?.();save()};
  summary.append(eyeButton(st,placed,item,rule));
  const label=add(copy,'b',item.es);
  label.lang='es';
  const gender=wordHints(item,{compact:true});
  if(gender)label.append(gender);
  if(weak){
    entry.dataset.weak='';
    add(copy,'small','À revoir','book-weak');
  }
  add(copy,'span',wordCue(item).prompt);
  const kind=targetLabel(item),context=(Array.isArray(item.tags)?item.tags.slice(1).join(' · '):item.tags) || title;
  if(context && context!==kind && context!==kind+'s')add(entry,'small',kind+' · '+context);
  add(entry,'strong',item.example).lang='es';
  add(entry,'p',item.translation);
  entry.append(starButton(item));
  const table=verbButton(item.es,{card:item,tense});
  if(!table.disabled) entry.append(table);
  if(hasVoice()) button(entry,'Écouter',()=>speak(item.example || item.es,st.settings.rate));
  studyEntry(entry,st,save,item,draw);
  attachWordLinks(entry,entry,item,st,save);
  return {entry,summary,copy};
}

const profileText=value=>typeof value==='string'?value.trim().slice(0,36):'';

export function openPlacement(pack,st,save,progress,onPractice,shown){
  return mountPlacement(shell('Tester mes acquis','recall placement'),pack,st,save,progress,onPractice,shown);
}

export function openWordReview(st,save,items,title='Révision',onAttempt,back){
  if(!items.length)return;
  const pack=memoryPack(st,items,title);
  return openFree(pack.id,st,save,'mix',pack,{review:true,manual:true,limit:items.length,onAttempt,back});
}
export function expressPicker(parent,cards,st,save,close,returnToList){
  const menu=add(parent,'div','','express-picker');
  const toggle=button(menu,'',()=>{
    row.hidden=!row.hidden;
    toggle.setAttribute('aria-expanded',String(!row.hidden));
  },'express-open');
  toggle.setAttribute('aria-expanded','false');
  const row=add(menu,'div','');
  row.hidden=true;
  for(const [mode,label] of [['learn','Apprendre'],['words','Quiz seul'],['recall','De mémoire']]){
    button(row,label,()=>{
      const available=newTargets(st,cards);
      if(!available.length){menu.remove();return}
      const back=returnToList?.();
      close();
      openExpress(available,mode,st,save,back?{back,finish:mode==='learn'?null:{label:'Mes mots',run:back}}:undefined);
    },'express-'+mode);
  }
  menu.refresh=()=>{
    const count=newTargets(st,cards).length;
    // Keep the last row still while the learner cycles or removes a mark.
    toggle.textContent=count?'⚡ Nouveaux mots · '+count:'Tous les mots sont connus ou déjà vus';
    toggle.disabled=!count;
    if(count)menu.hidden=false;
    if(!count){
      row.hidden=true;
      toggle.setAttribute('aria-expanded','false');
    }
  };
  menu.refresh();
  if(toggle.disabled)menu.hidden=true;
  return menu;
}

export function openExpress(cards,mode,st,save,subject){
  const learn=mode==='learn';
  const batch=learn?lessonBatch(st,cards,shuffle):pairIntroductions(shuffle(cards)).slice(0,roundLength(st.settings));
  if(!batch.length)return subject?.back?.();
  const pool=learn?[...new Set([...cards,...(subject?.later || [])])]:batch;
  const custom=memoryPack(st,pool,subject?.title || 'Nouveaux mots');
  return openFree(custom.id,st,save,learn?'words':mode,
    {...custom,rows:[],social:[],express:learn?pool:cards,subject,lesson:learn && batch},{manual:true});
}

// A deliberate request to recall marked items takes precedence over due
// dates and shelf mastery for this visit. Don't preview the answer first.
export function openFlagged(items,st,save,back){
  const cards=items.filter(c=>evidenceFor(st,c).difficultSince!=null && !c.contextOnly);
  if(!cards.length)return back?.();
  const batch=shuffle(cards).slice(0,roundLength(st.settings));
  const rest=cards.filter(c=>!batch.includes(c));
  const pack=memoryPack(st,batch,'Mots difficiles');
  return openFree(pack.id,st,save,'recall',{...pack,rows:[],social:[],back,
    express:batch,flags:{rest}},{manual:true});
}

// Small lookalike groups use the same introduction, graded choices, speech,
// progress and recall as the new-word route. Distractors never become targets.
export function openSimilar(group,st,save,back,nextGroup){
  const targets=shuffle(group.targets);
  const pack=memoryPack(st,targets,group.personal?'Mots proches · À revoir':'Mots proches');
  return openFree(pack.id,st,save,'words',{...pack,rows:[],social:[],express:targets,
    contrast:group.cards,personalPair:group.personal && group.cards,distractors:group.cards,back,nextGroup},{manual:true});
}

export function openFree(id,st,save,initial='mix',customPack=null,resume=null) {
  const journey=resume?.journey;
  const linear=resume?.linear===true;
  const remember=(mode,selection,guided)=>!resume?.previewTier && rememberTopic(st,pack,mode,selection,guided,linear);
  const earned=()=>st.topicProgress?.[id]?.earned || 0;
  let shownMedal=earned(),exchanges=0;
  function celebrate(host){
    if(earned()<=shownMedal)return;
    shownMedal=earned();
    medalMoment(host,pack,shownMedal);
    unlocked=0;
  }
  function follow(row){
    dialog.close();
    resume?.leave?.();
    document.dispatchEvent(new CustomEvent('followstop',{detail:row.id}));
  }
  const pack=customPack || withLibrary(packs.find(p=>p.id===id),catalogTopics.find(t=>t.pack===id),st.notebook.cards);
  const {dialog,body}=shell(pack.title,'free-round');
  // Only an explicit Back returns to the picker. Programmatic closes
  // (search, switching lesson, finish) must never reopen an old menu.
  const back=resume?.back || pack.subject?.back || pack.back;
  if(back){
    dialog.querySelector('header [aria-label="Fermer"]').onclick=()=>{dialog.close();back()};
    dialog.addEventListener('cancel',e=>{e.preventDefault();dialog.close();back()});
  }
  const express=pack.express;
  let rate=1;
  let lesson=pack.lesson && wordLesson(st,pack.lesson,{reserve:pairIntroductions(express),pace:()=>Math.min(10,4*rate)});
  const performer=batches.find(b=>b.reward && b.unit===id);
  if(performer)dialog.style.setProperty('--performer','url("assets/topics/'+performer.art+'.webp")');
  const progress=progression(pack,st);
  let manual=!!resume?.manual;
  let adaptive=!!resume?.review;
  if(manual)progress.explore?.(resume.level);
  const filters=()=>pack.practiceItems ? {pace:progress.scope().pace} :
    {...(customPack ? {} : activeFilters(id,st.settings)),...progress.scope()};
  // A temporary filter narrows the session, never the saved level membership.
  const subset=pack.practiceItems && {...pack,items:pack.practiceItems,extraWords:[]};
  const social=pack.social || socialRoles(id,pack.items);
  const definitions=journey ? [] : dialogueList(pack,progress);
  const bookmark=(manual?st.settings.manualScenes:st.settings.sceneBookmarks)?.[id];
  if(initial==='talk' && resume && !resume.scenario && bookmark?.kind==='pass' && !pack.practiceItems)
    progress.resumePass?.(bookmark.level);
  let chosenScene=resume?.scenario || (initial==='talk' && resume &&
    definitions.find(d=>d.id===bookmark?.id && d.level===(progress.info().level || 3)));
  let restoring=!!chosenScene && (resume?.restore ?? true);
  let testing=resume?.testing;
  let completedScene, dialogueLevel;
  const flow=createFlow(id,st,{...filters(),social,resuming:!!resume,related:relatedCard,extraWords:pack.practiceItems?[]:pack.extraWords,extraRows:pack.practiceItems?[]:pack.extraRows},subset || customPack);
  const pass=initial==='talk' && resume && !chosenScene && !pack.reviewOnly && !pack.practiceItems
    ? flow.restoreBatch(bookmark) : null;
  if(!manual && !pass && progress.finishPass?.())flow.configure(filters());
  const initialSelection=resume?.selected || pack.selectedModes;
  flow.selectModes(initialSelection);
  const eligible=!journey && !pack.reviewOnly && !pack.practiceItems;
  const carry=eligible && !manual && resume?.guided && !resume.restart && st.settings.activePasses?.[id];
  if(carry && (initial==='words' || initial==='recall')){
    progress.resumePass?.(carry.level);
    flow.configure(filters());
  }
  let group=lesson ? null : express ? makePass(initial,pack.practiceItems.slice(),0) : carry && readPass(st,id,progress.scope(),initial);
  let unlocked=0;
  function announce(){
    if(!unlocked)return;
    celebrate(panel);
    if(st.settings.sound)sfx.fanfare();
    unlocked=0;
  }
  function update(type,targets,outcome,retry=false){
    const keepLevel=!journey && type!=='sprint' && (mode==='words' || mode==='recall' || !!planned);
    if(progress.record({type,targets,outcome,retry,day:today(),keepLevel})){
      unlocked=progress.info().stages.filter(stage=>stage.earned).length;
      flow.configure(filters());
    }
    controls.setLevel(progress.info());
  }
  const memory=Object.create(null);
  const recentWords=[];
  const counts=new Map();
  let mode=Object.hasOwn(flowModes,initial)?initial:'mix';
  let task,dispose,bind,marked=false,assisted=false,queue=pass?.cards.slice() || [],limit=pass?1:0,planned=pass;
  dialog.addEventListener('studyhelp',()=>{if(!marked)assisted=true});
  const controls=journey ? journey.mount(dialog,body,ask) : flowControls({dialog,body,pack,st,save,topic:progress,vocabularyOnly:!!customPack,adaptive:()=>adaptive,guided:()=>!!group,
    onMode:(next,...args)=>{
      if(next!=='talk' || !definitions.length){
        manual=true;
        adaptive=false;
        changeMode(next,...args);
        // Applying an exercise is an explicit choice, even if the learner
        // leaves before answering. Opening and dismissing the menu is not.
        if(eligible){
          remember(next,controls.selection());
          save();
        }
        return;
      }
      controls.setMode(mode,controls.selection());
      pickDialogue(pack,st,progress,selectScene);
    },getSupply:value=>{
      const supply=flow.supply(adaptive?'words':value,!!group?.rolling);
      if(adaptive && st.settings.reviewFresh!==0 && pack.studyPool?.length)
        supply.here+=pack.studyPool.filter(c=>needsMeaning(st,c)).length;
      return supply;
    },
    onPlacement:()=>{
      const shown=task && (marked || assisted || task.type==='words') ? task.card : null;
      const check=openPlacement(pack,st,save,progress,(next,selection)=>{
        if(selection){
          dialog.close();
          openFree(id,st,save,next,selection);
        } else {
          flow.configure(filters());
          changeMode(next);
        }
      },shown);
      check.addEventListener('close',()=>{
        if(dialog.open)controls.setLevel(progress.info());
      });
    },
    onBook:()=>{ if(!marked)assisted=true; book(subset || pack,st,save,progress,dialog) },
    onSprint:()=>{
      const cards=pack.practiceItems || progress.scope().cards;
      const level=progress.info().level;
      const round=openSprint({...pack,items:cards},st,save,(card,right)=>{
        if(level!==progress.info().level)return;
        update('sprint',[card],right?'right':'miss');
        save();
      },(type,card,outcome)=>{
        if(level===progress.info().level)update(type,[card],outcome);
      });
      round.addEventListener('close',announce);
    },
    onLevel:level=>{
      manual=true;
      group=null;
      lesson=null;
      chosenScene=null;
      restoring=false;
      testing=mode==='talk';
      progress.explore?.(level);
      save();
      flow.configure(filters());
      counts.clear();
      recentWords.length=0;
      queue=[];
      limit=0;
      planned=null;
      if(mode==='talk' && level && definitions.length && !definitions.some(d=>d.level===level))
        return changeMode('words');
      if(customPack && mode==='mix'){
        const selection=controls.selection();
        const valid=selection.filter(m=>allows(pack,progress.scope().cards,m,level));
        if(valid.length!==selection.length)return changeMode(valid.length===1?valid[0]:'mix',[],valid.length>1?valid:[]);
      }
      ask();
    },
    onSettings:()=>flow.configure(filters())
  });
  tourLane(body);
  const panel=add(body,'section','');
  const speedLabel=express && add(body.querySelector('.flow-bar'),'strong','','express-rate');
  if(express){
    dialog.classList.add('express-round');
    if(pack.contrast)dialog.classList.add('contrast-round');
    queue=lesson ? [] : group.cards.slice();
    limit=lesson ? lesson.length() : queue.length;
    speedLabel.textContent='×1';
  }
  const prepared=new Set();
  const restore=event=>{
    if(event.target.id==='quick-settings' && dialog.open && !marked)showProgress();
    // A late close from the topic picker must not replace a fresh auto-listener.
    if(panel.querySelector(".voice-input"))return;
    if(dialog.open && event.target!==dialog && !document.querySelector('dialog[open]:not(.free-round,.subject-home)')) bind?.(false);
  };
  document.addEventListener('close',restore,true);
  dialog.addEventListener('close',()=>{
    document.removeEventListener('close',restore,true);
    dispose?.();
    window.speechSynthesis?.cancel();
    document.dispatchEvent(new Event('reviewchange'));
  });
  function selectScene(def){
    manual=true;
    adaptive=false;
    const current=progress.info().level || 3;
    if(current!==def.level){
      testing=true;
      progress.explore?.(def.level);
      controls.setLevel(progress.info());
      flow.configure(filters());
      save();
    }
    changeMode('talk',[],[],{scenario:def});
  }
  function changeMode(next,cards=[],selection=[],plan=null){
    lesson=null;
    chosenScene=plan?.scenario;
    restoring=false;
    flow.selectModes(selection);
    if(group && !manual)savePass(st,id,null);
    group=plan?.group || null;
    if(group && !manual){
      remember(next,[],true);
      savePass(st,id,group);
      save();
    }
    const sameLine=!marked && task?.row && ['gap','full'].includes(mode) && ['gap','full'].includes(next);
    mode=next;
    queue=cards.slice();
    planned=plan;
    limit=plan ? cards.length || plan.limit || 0 : 0;
    if(limit)counts.delete(mode);
    controls.setMode(mode,selection);
    // Switching from visible choices to production is a scaffold.
    if(sameLine){ task.type=next; assisted=true; }
    ask(!!sameLine);
  }
  function seriesSize(){
    if(limit)return limit;
    if(mode==='talk')return flowModes.talk.every;
    const size=roundLength(st.settings);
    if(adaptive && mode==='mix'){
      // Freeze the useful size at the start. A cooling card must not
      // shrink the denominator again after it has already been answered.
      const available=counter().reviewSize??=flow.reviewCount();
      const scope=Math.min(resume?.limit || size,available || flow.wordCount());
      // A one-card repair can graduate from a choice to a production
      // check, without forcing a full-length round on a tiny collection.
      return Math.min(size,Math.max(1,scope));
    }
    if(!journey && !pack.reviewOnly && (mode==='words' || mode==='recall'))
      return Math.min(size,flow.wordCount());
    return size;
  }
  function changePace(next){
    if(!next)return;
    const pace=progress.pace();
    controls.adaptPace(next);
    if(next>pace && st.settings.sound)sfx.combo(2);
  }
  function counter(){
    if(!counts.has(mode))counts.set(mode,{n:0,right:0,solo:0,xp:0,errors:[],cards:new Set(),missed:new Set(),focusKeys:new Set(),recognized:new Set(),repairs:new Set(),produced:new Set()});
    return counts.get(mode);
  }
  function showProgress(){
    const {n,right}=counter();
    controls.progress(n,Math.max(n+1,seriesSize()),right);
  }
  function record(outcome,solved=outcome==='right'){
    if(marked)return false;
    marked=true;
    flow.record(task,outcome,solved);
    if(!express && !journey && !adaptive && (!manual || mode!=='talk'))remember(mode,controls.selection(),!manual && (!!group || mode==='talk' && !!planned?.batch));
    if(group && !group.rolling)markPass(group,task.card,task.targetOutcome==='right' || task.protectedGap ? 'right' : outcome,solved);
    if(task.card)resume?.onAttempt?.(task.type,task.card,task.targetOutcome || outcome);
    if(task.type==='talk') {
      if(task.attempted)countPractice(st);
      const used=outcome==='miss'?task.misses:task.hits;
      const targets=dialogueTargets(pack.items,used);
      // The actual dialogue lines have already updated their context streaks.
      if(outcome==='right')for(const card of targets)recordWord(st,card,'recalled',Date.now(),null);
      update('talk',targets,outcome);
    } else if(!journey || !task.scheduled)update(task.type,[task.card],task.targetOutcome || outcome,task.retry);
    if(journey){
      if(solved)st.xp+=outcome==='right'?5:2;
      journey.answer(outcome);
      return null;
    }
    if(express){
      if(!lesson || st.settings.paceBand!=='off')rate=expressRate(rate,solved);
      speedLabel.textContent='×'+rate.toLocaleString('fr-FR');
    }else changePace(flow.suggestPace());
    const count=counter();
    if(task.card)count.cards.add(task.card);
    if(task.localized)(count.localized??=new Set()).add(task.card);
    else count.localized?.delete(task.card);
    if(task.card){
      if((task.targetOutcome || outcome)==='miss')count.missed.add(task.card);
      else if(solved)count.missed.delete(task.card);
    }
    if(mode==='talk'){
      count.outcome=outcome;
      count.unused=task.unused;
    }
    if((task.targetOutcome || outcome)==='miss'){
      if(task.row?.inf){
        const {inf,tense,person}=task.row;
        if(!task.skipForm)count.focusKeys.add(itemKey(inf,tense,person));
      }else if(task.card)count.focusKeys.add(keyFor(task.card.source || task.card));
    }
    if(task.type==='words' && solved)count.recognized.add(task.card);
    if((task.targetOutcome || outcome)==='right' && task.card && !task.retry)count.produced.add(task.card);
    if((task.targetOutcome || outcome)==='right' && !task.retry)count.solo++;
    if(!solved && task.card){
      const sentence=task.row?.es || task.context?.example;
      (count.errors??=[]).push({card:task.card,es:sentence || task.card.es,fr:sentence ? task.row?.fr || task.context?.translation : task.card.fr});
    }
    count.n++;
    if(solved) {
      count.right++;
      const gain=outcome==='right' ? 5 : 2;
      count.xp+=gain;
      st.xp+=gain;
    }
    if(lesson){
      lesson.answer(task.card,task.targetOutcome || outcome);
      if(group?.rolling){
        group.cursor=count.n;
        group.right=count.right;
        group.red=count.missed;
        group.errors=count.errors;
        group.history=lesson.snapshot();
      }
      limit=lesson.length();
    }
    if(group){
      group.xp=count.xp;
      if(!manual)savePass(st,id,group);
    }
    save();
    if(adaptive && mode==='mix'){
      // A reply may have retired several terms still in the queue. Finish
      // on the real attempt count instead of forcing a resting term back.
      if(count.reviewSize && !flow.reviewCount(1))count.reviewSize=count.n;
      else if(count.n===1 && seriesSize()===1 && task.type==='words' && solved &&
          outcome==='right' && reviewFormat(st,task.card)==='recall'){
        limit=2;
        count.recallCheck=true;
      }
    }
    if(!lesson && !group && count.n>=seriesSize() && !count.check){
      count.check=flow.paceCheck(mode);
      if(count.check)limit=count.n+1;
    }
    controls.progress(count.n,Math.max(count.n,seriesSize()),count.right);
    // Switching modes while reading feedback starts a fresh series next time.
    if(lesson ? lesson.next() : count.n<seriesSize())return null;
    counts.delete(mode);
    if(count.n && !pack.practiceItems && !pack.reviewOnly && !resume?.previewTier){
      count.plan=creditUnit(st,id);
      if(count.plan){save();document.dispatchEvent(new Event('reviewchange'))}
    }
    return count;
  }
  function advance(gate) {
    if(!gate)return ask();
    // The final feedback still has its full listening time. Stop on the
    // checkpoint itself, without loading or exposing the next question.
    bind=null;
    dispose?.();
    dispose=null;
    const {n,right,xp}=gate;
    const {dialog:summary,body:inside}=shell(pack.title,'round-summary');
    tagFeedback(summary,{topic:id,mode,level:progress.info().level,scenario:completedScene?.id});
    const card=add(inside,'section','','round-result');
    if(gate.plan)add(card,'p',gate.plan.won?'★ Journée réussie':'Séance du plan terminée','plan-earned');
    controls.movePace(inside);
    const talk=mode==='talk';
    if(talk){
      add(card,'h2','Dialogue terminé');
      if(completedScene)add(card,'span',completedScene.title,'scene-progress');
      if(progress.dialogueCoverage && !pack.practiceItems && !journey){
        const {total,solo,guided,remaining}=progress.dialogueCoverage(dialogueLevel);
        const detail=add(card,'details','','talk-coverage');
        // Tier-wide coverage and multi-day mastery are context, never the
        // grade for the two or three replies the learner just gave.
        add(detail,'summary','Progression du niveau');
        if(completedScene?.score)add(detail,'p','Maîtrise du dialogue · '+completedScene.score+' %');
        add(detail,'p','Mots utilisés · '+(total-remaining.length)+' / '+total);
        for(const [label,list] of [['Sans aide',solo],['Avec aide',guided],['À utiliser',remaining]]){
          if(!list.length)continue;
          add(detail,'b',label+' · '+list.length);
          add(detail,'p',list.map(c=>c.es).join(' · ')).lang='es';
        }
      }
      const result={help:'Avec aide',self:'Autoévaluation',miss:'À revoir',right:'Sans aide'};
      add(card,'strong',result[gate.outcome]+(xp?' · +'+xp+' XP':''));
    }else{
      const stars=right===0?0:right/n>=.9?3:right/n>=.6?2:1;
      const rating=add(card,'div','','round-stars');
      rating.setAttribute('aria-label',stars+' étoiles sur 3');
      for(let i=0;i<3;i++)add(rating,'span',i<stars?'★':'☆');
      add(card,'h2',right===n?'¡Perfecto!':stars>=2?'¡Muy bien!':'¡Ánimo!').lang='es';
      add(card,'p','Série terminée');
      const errors=gate.errors || [];
      const missed=new Set(errors.map(r=>r.card));
      const score=add(card,'strong',right+' / '+n+'   ·   +'+xp+' XP');
      scoreDetails(score,errors,{cards:[...gate.cards].filter(c=>!missed.has(c)),mark:c=>difficultButton(st,save,c)});
    }
    tourTicket(card);
    // An exchange records one verdict for all turns. Help is not a failed
    // session, and the lifetime scenario score is not this run's accuracy.
    const poor=talk ? gate.outcome==='miss' : reviewFirst(right,n,st.settings.paceBand);
    if(express){
      const missed=[...gate.missed],remaining=lesson?[]:newTargets(st,express);
      const practiced=[...gate.cards].filter(c=>!gate.missed.has(c) && !needsMeaning(st,c));
      let first=true;
      function next(label,run){
        const launch=button(card,label,()=>{summary.close();dialog.close();run()},first?'quiz-next':'quiz-back');
        launch.dataset.advance='off';
        first=false;
      }
      if(gate.repairs.size)repairButton(card,st,save,gate.repairs);
      if(pack.flags){
        if(pack.flags.rest.length)next('Mots suivants',()=>openFlagged(pack.flags.rest,st,save,back));
        next('Terminer',()=>back?.());
        summary.addEventListener('close',()=>{if(dialog.open)dialog.close()},{once:true});
        summary.showModal();
        return;
      }
      const repair=()=>next('Revoir mes erreurs · '+missed.length,()=>openWordReview(st,save,missed,'Révision',null,back));
      if(lesson){
        const pending=lesson.pending();
        const rest=express.filter(c=>!lesson.cards.includes(c) && lessonStage(st,c));
        const retry=pending.some(c=>lessonStage(st,c)!=='context');
        if(retry)next('Reprendre · '+pending.length,()=>openExpress(express,'learn',st,save,pack.subject));
        if(rest.length || !retry && pending.length){
          next(retry?'Passer aux mots suivants':'Suite · '+Math.min(4,rest.length+pending.length),
            ()=>openExpress(retry?rest:express,'learn',st,save,pack.subject));
        }else if(pack.subject?.onward && (!retry || pending.every(c=>recentRepair(st,c))))pack.subject.onward(next,'learn',retry);
        if(pack.subject?.finish)next(pack.subject.finish.label,pack.subject.finish.run);
        if(pack.subject?.infinitives){
          const inf=transferInfinitive(st,[...gate.produced].filter(c=>!lessonStage(st,c)));
          if(inf)next('Conjuguer · '+inf,()=>document.dispatchEvent(new CustomEvent('studyform',{detail:{inf}})));
        }
        if(pack.subject?.guided)next('Parcours du thème',pack.subject.guided);
        next('Terminer',()=>back?.());
        summary.addEventListener('close',()=>{if(dialog.open)dialog.close()},{once:true});
        summary.showModal();
        return;
      }
      if(poor && missed.length)repair();
      if(pack.contrast){
        if(practiced.length)next('De mémoire · '+practiced.length,()=>{
          const batch=memoryPack(st,practiced,'Mots proches');
          openFree(batch.id,st,save,'recall',{...batch,back,express:practiced,rows:[],social:[],nextGroup:pack.nextGroup},{manual:true});
        });
        next('Autre groupe',pack.nextGroup);
      }else if(pack.nextGroup)next('Autre groupe',pack.nextGroup);
      else if(remaining.length)next('Encore · '+Math.min(remaining.length,roundLength(st.settings)),
        ()=>openExpress(remaining,mode,st,save,pack.subject));
      else if(pack.subject?.onward)pack.subject.onward(next,mode);
      else add(card,'p','Tous les mots de cette sélection ont été vus.');
      if(!poor && missed.length)repair();
      if(!pack.nextGroup && practiced.length && mode==='words'){
        next('De mémoire · '+practiced.length,()=>{
          const batch=memoryPack(st,practiced,'De mémoire');
          openFree(batch.id,st,save,'recall',{...batch,subject:pack.subject},{manual:true,limit:practiced.length});
        });
      }else if(!pack.nextGroup && !poor && practiced.length){
        const batch=memoryPack(st,practiced,'En phrases');
        if(allows(batch,practiced,'full'))next('En phrases',()=>openFree(batch.id,st,save,'full',
          {...batch,subject:pack.subject},{manual:true,limit:Math.min(practiced.length,roundLength(st.settings))}));
      }
      if(pack.subject?.finish)next(pack.subject.finish.label,pack.subject.finish.run);
      else if(pack.subject && (!remaining.length || mode==='recall'))next('Parcours du thème',pack.subject.guided || (()=>{
        document.dispatchEvent(new CustomEvent('studyunit',{detail:{id:pack.subject.id}}));
      }));
      button(card,'Terminer',()=>{summary.close();dialog.close()},'quiz-back');
      summary.addEventListener('close',()=>{if(dialog.open)dialog.close()},{once:true});
      summary.showModal();
      return;
    }
    const won=earned()>shownMedal;
    celebrate(card);
    const words=mode==='words' || mode==='recall';
    const toRecall=mode==='mix' ? [...gate.recognized].filter(c=>!sprintReady(st,c)) : [];
    const musical=pack.reviewOnly && !toRecall.length &&
      (mode==='mix' || mode==='recall') && sprintAvailability(pack.items,st).timed;
    const focus=!gate.repairs.size && gate.focusKeys.size>=2 &&
      priority(st,mistakes(st),gate.focusKeys);
    const route=!focus && !toRecall.length && !words && !talk && pathNudge(st,pack,gate,mode);
    const result=group && passResult(group,st.settings);
    if(result){
      // Keep the actual session score, but route a localized lapse to
      // its own cloze instead of an automatic retry of the whole card.
      if(gate.repairs.size && gate.localized)result.retry=result.retry.filter(c=>!gate.localized.has(c));
      const history=st.settings.batchScores={...st.settings.batchScores};
      if(!group.repair)history[id+'|'+group.level]=Math.round(result.score);
    }
    const rolling=group?.rolling;
    const step=adaptive && mode==='mix' ? null : rolling ? flow.followUp('recall',gate.cards) : flow.followUp(mode,group?.all || gate.cards);
    // Explicit Mix combinations, grammar practice and coaching detours keep
    // their own manual controls. Only a supported word pass can count down.
    const suggested=step && (words || (!focus && !gate.repairs.size && !(route && mode==='gap') &&
      stageSuggestion({mode,correct:right,total:n,distinct:gate.produced.size,
        talk:step.mode==='talk',full:step.mode==='full',band:st.settings.paceBand})));
    // A guided word pass can continue to the authored dialogue on request.
    // Only continue with outstanding retrievals. A failed repair never
    // schedules another automatic retry.
    const consolidate=group && !manual && mode==='recall' && result.passed
      ? group.cards.filter(c=>!gate.localized?.has(c) && !(group.repair && result.retry.includes(c)) &&
          ['recall','repair','check'].includes(lessonStage(st,c))) : [];
    const end=rolling || talk || !consolidate.length && !suggested && (words || mode==='full' && planned) && (!result || result.passed);
    const lastLevel=talk?dialogueLevel:group?.level ?? progress.info().level;
    if(talk)exchanges++;else exchanges=0;
    const more=talk && exchanges<2 && planned?.cards && gate.unused?.length && flow.continueBatch(gate.unused,
      [...(planned.tried || []),planned.cards[0]]);
    if(end && progress.finishPass?.()){
      flow.configure(filters());
      controls.setLevel(progress.info());
    }
    const actions=[];
    function option(label,run,auto=false){
      const primary=!actions.length;
      actions.push(run);
      const index=String(actions.length);
      const btn=button(inside,label,()=>summary.close(index),primary?'quiz-next':'quiz-back');
      btn.dataset.advance=auto?'round':'off';
    }
    const guidedDialogue=talk && completedScene && resume?.continueDialogue;
    if(guidedDialogue){
      option('Continuer',()=>{
        dialog.close();
        resume.leave?.();
        guidedDialogue();
      });
      option('Rejouer',()=>selectScene(definitions.find(d=>d.id===completedScene.id)));
    }
    function review(){
      if(focus?.kind==='forms'){
        dialog.close();
        document.dispatchEvent(new CustomEvent('focusforms',{detail:focus.items.map(it=>it.key)}));
        return;
      }
      const items=focus?focus.items:toRecall;
      const notify=(type,c,outcome)=>update(type,[c],outcome);
      const view=focus?.kind==='words' ? openWordReview(st,save,items,'Révision',notify)
        : openRecall(st,save,items,false,notify,items.length);
      view.addEventListener('close',()=>{if(dialog.open)ask()},{once:true});
    }
    function batch(next,level){
      // Accepting the earned next tier is a deliberate start. A detour
      // never replaces an unfinished guided pass, even at the same tier.
      if(manual && eligible && talk && next==='words' && level>dialogueLevel &&
          !st.settings.activePasses?.[id] && !st.settings.sceneBookmarks?.[id] &&
          progress.info().stages.filter(s=>s.earned).length+1===level)manual=false;
      if(level){
        if(manual)progress.explore?.(level);
        else progress.choose(level);
        controls.setLevel(progress.info());
        save();
        flow.configure(filters());
      }
      recentWords.length=0;
      if(!manual && eligible && next==='words')return startGuided();
      if(!manual && eligible && (group || talk || planned) && (next==='words' || next==='recall')){
        const scope=progress.scope();
        const cards=selectBatch(st,scope,{recent:group?.all,lastScore:st.settings.batchScores?.[id+'|'+scope.level],
          onlyReview:next==='recall'});
        if(!cards.length && scope.cards.every(c=>knownCombination(st,c) || resting(st,c) || scope.priority?.(c)===0))return knownEnd();
        if(cards.length){
          changeMode(next,cards,[],{group:makePass(next,cards,scope.level)});
          return;
        }
      }
      const size=flow.startBatch(next);
      changeMode(next,[],[],{limit:Math.min(size,roundLength(st.settings))});
    }
    const weakRound=words && poor;
    const manualFocus=!group && focus && (!words || weakRound || st.settings.advanceSeconds===0);
    if(focus)add(card,'small',focus.reason,'coach-reason');
    const nextStep=talk && !more ? afterDialogue(st,definitions,dialogueLevel,completedScene,progress.info()) : {};
    function otherTopic(){
      dialog.close();
      resume?.leave?.();
      document.getElementById('app-search').click();
    }
    const focusRepair=poor && [...gate.repairs].some(r=>st.repairs.includes(r));
    if(focusRepair || !group && !words && !manualFocus && poor){
      if(focusRepair)option('Revoir les phrases',()=>{
        const view=openRepairs(st,save,[...gate.repairs]);
        view?.addEventListener('close',()=>{if(dialog.open)dialog.close()},{once:true});
      });
      else if(talk && !guidedDialogue)option('Revoir le dialogue',()=>{
        const scene=definitions.find(d=>d.id===completedScene?.id);
        if(scene)selectScene(scene);else changeMode('talk');
      });
      else if(gate.missed.size || gate.cards.size)option('Revoir mes erreurs',()=>{
        const items=[...(gate.missed.size?gate.missed:gate.cards)];
        const view=openWordReview(st,save,items,'Révision',(type,c,outcome)=>update(type,[c],outcome));
        view?.addEventListener('close',()=>{if(dialog.open)dialog.close()},{once:true});
      });
    }
    const progressLevel=progress.info().recommended;
    const handoff=eligible && !adaptive && (rolling || talk || won || earned() && end);
    const {next,gap}=handoff ? pathOptions(unitPath(st),id) : {};
    const complete=won || earned() && lastLevel && lastLevel<=earned();
    const move=()=>option('Suite · '+next.title,()=>follow(next));
    const moving=next && linear && (complete || talk && exchanges>=2);
    if(moving)move();
    if(rolling && poor && gate.missed.size)option('Revoir mes erreurs · '+gate.missed.size,()=>{
      const view=openWordReview(st,save,[...gate.missed],'Révision',(type,c,outcome)=>update(type,[c],outcome));
      view?.addEventListener('close',()=>dialog.close(),{once:true});
    });
    if(complete && progressLevel && (rolling || talk || won))
      option('Continuer · '+tierLabels[progressLevel],()=>batch('words',progressLevel));
    if(talk){
      // Let the learner finish the remaining meanings in a compatible
      // exchange or in sentences. Never repeat a missed anchor forever.
      if(more)option('Suite · '+flowModes[more.mode].label,()=>{
        progress.resumePass?.(dialogueLevel);
        flow.configure(filters());
        changeMode(more.mode,more.cards,[],more);
      });
      if(nextStep.scene && exchanges<2){
        const prefix=nextStep.easier?'Plus facile':'Dialogue';
        option(prefix+' · '+nextStep.scene.title,()=>selectScene(nextStep.scene));
      }
      if(nextStep.words && !(complete && progressLevel===nextStep.words)){
        const level=nextStep.words;
        const label=level!==dialogueLevel ? 'Mots · Niveau '+level :
          flow.remainingWords().length?'Nouveaux mots':'Réviser les mots';
        option(label,()=>batch('words',level));
      }
      if(nextStep.moreTopics && !next)option('Autre thème',otherTopic);
      if(completedScene){
        const again=definitions.find(d=>d.id===completedScene.id);
        if(!guidedDialogue)option('Rejouer',()=>selectScene(again));
        option('Autre dialogue',()=>{
          let selected=false;
          const picker=pickDialogue(pack,st,progress,def=>{selected=true;selectScene(def)});
          picker.addEventListener('close',()=>{if(dialog.open && !selected)dialog.close()},{once:true});
        });
      }else option('Autre dialogue',()=>changeMode('talk'));
    }
    if(manualFocus)option('Revoir · '+focus.title,review);
    if(group && !rolling && !result.passed && result.retry.length){
      // A single targeted repair can run automatically. Further attempts
      // remain a deliberate choice so a missed form cannot trap a learner.
      option('Revoir · '+result.retry.length,()=>changeMode(mode,result.retry,[],{
        group:makePass(mode,result.retry,group.level,group.all,true),retry:true
      }),result.autoRetry);
    }
    if(!group && weakRound && !focus && (!focusRepair || gate.missed.size)){
      const missed=gate.missed.size?[...gate.missed]:[...gate.cards];
      option(gate.missed.size?'Revoir mes erreurs':'Réviser les mots',()=>changeMode(mode,missed,[],{retry:true}));
    }
    if(consolidate.length)option((group.repair?'Encore un rappel':'Deuxième rappel')+' · '+consolidate.length,()=>{
      const cards=shuffle(consolidate);
      changeMode('recall',cards,[],{group:makePass('recall',cards,group.level,group.all,true)});
    },true);
    if(suggested && (!rolling || step.mode!=='recall'))option(flowModes[step.mode].label,()=>{
      if(group && step.mode==='recall')step.group=makePass('recall',step.cards,group.level);
      changeMode(step.mode,step.cards,[],step);
    },!rolling && !consolidate.length && words && !manualFocus && (group ? result.passed : !weakRound));
    if(words && !rolling && flow.remainingWords().length)
      option('Rester · '+flowModes[mode].label,()=>batch(mode));
    if(words && !rolling && (!group ? !weakRound : result.passed) && gate.missed.size && !focus)
      option('Revoir mes erreurs',()=>changeMode(mode,[...gate.missed],[],{retry:true}));
    if(end){
      // Reprendre after a completed pass starts fresh vocabulary. A
      // partial dialogue above keeps its own exact bookmark until finish.
      if(!manual && !journey && !pack.reviewOnly && !pack.practiceItems){
        if(group && !manual && (!rolling || complete))savePass(st,id,null);
        remember('words',[],true);
        save();
      }
      const here=flow.remainingWords().length;
      const current=progress.info().level;
      const level=lastLevel && current>lastLevel && current;
      if(!nextStep.words && !complete){
        if(here)option(level?'Mots · Niveau '+level:'Nouveaux mots',()=>batch('words',level));
        else option('Réviser les mots',()=>{manual=true;adaptive=true;changeMode('mix')});
      }
      if(!next && !nextStep.moreTopics)option('Autre thème',otherTopic);
    }
    if(next && !moving)move();
    if(gap)option('Étape passée · '+gap.title,()=>follow(gap));
    if(moving){
      st.settings.lastGoal={kind:'path',after:id};
      save();
    }
    if(!group && focus && !manualFocus)option('Revoir · '+focus.title,review);
    if(toRecall.length && !focus)option('De mémoire · '+toRecall.length,review);
    if(!poor && pack.infinitives){
      const inf=transferInfinitive(st,[...gate.produced].filter(c=>!gate.missed.has(c)));
      if(inf)option('Conjuguer · '+inf,()=>{
        dialog.close();
        document.dispatchEvent(new CustomEvent('studyform',{detail:{inf}}));
      });
      option('Autres infinitifs',()=>{dialog.close();document.dispatchEvent(new Event('verbvocabulary'))});
    }
    if(!poor && pack.subject && (mode==='recall' || mode==='full')){
      const talk=mode==='full' && pack.subject.talk;
      option(talk?'Dialogues du thème':'Parcours du thème',()=>{
        dialog.close();
        document.dispatchEvent(new CustomEvent('studyunit',{detail:{id:pack.subject.id,talk}}));
      });
    }
    if(musical && !pack.infinitives)option('♫ Sprint',()=>{dialog.close();openSprint(pack,st,save)});
    if(!suggested && route)option('Parler · '+route.title,()=>{
      dialog.addEventListener('close',async()=>{
        const {openPath}=await import('./path-ui.js');
        openPath(st,save,route.index);
      },{once:true});
      dialog.close();
    });
    if(mode==='recall' && step?.mode==='talk'){
      const phrase=flow.followUp('gap',gate.cards);
      if(phrase)option('Phrase entière',()=>changeMode('full',phrase.cards,[],phrase));
    }
    if(!focusRepair)repairButton(inside,st,save,gate.repairs);
    if(!end && !words)option(suggested?'Encore · '+flowModes[mode].label:'Continuer',()=>ask());
    if(pack.openParent)option('‹ '+pack.parentTitle,()=>{dialog.close();pack.openParent()});
    option('Terminer',()=>{
      if(group && !manual && !moving){
        savePass(st,id,null);
        remember('words',[],true);
        save();
      }
      dialog.close();
    });
    const closeSummary=()=>summary.close();
    dialog.addEventListener('close',closeSummary,{once:true});
    summary.addEventListener('close',()=>{
      dialog.removeEventListener('close',closeSummary);
      controls.movePace();
      if(!dialog.open)return;
      const run=actions[Number(summary.returnValue)-1];
      if(run)run();
      else dialog.close();
    },{once:true});
    if(st.settings.sound && right)sfx.fanfare();
    if(rolling || talk)foldActions(inside);
    summary.showModal();
    inside.querySelector('.quiz-next').focus();
  }
  function knownEnd(){
    panel.replaceChildren();
    if(express && lesson && lesson.pending().length){
      const rest=express.filter(c=>!lesson.cards.includes(c) && lessonStage(st,c));
      add(panel,'p','Mots passés · progression inchangée.');
      if(rest.length)button(panel,'Mots suivants',()=>{
        dialog.close();
        openExpress(rest,'learn',st,save,pack.subject);
      },'quiz-next');
      button(panel,'Terminer',()=>{dialog.close();back?.()},'quiz-back');
      return;
    }
    if(eligible && !manual){
      progress.finishPass();
      progress.applyFoundation();
      savePass(st,id,null);
      const {next}=pathOptions(unitPath(st),id);
      const level=progress.info().recommended;
      const onward=linear && next;
      if(onward)st.settings.lastGoal={kind:'path',after:id};
      save();
      celebrate(panel);
      add(panel,'p','Aucun nouveau mot à travailler pour le moment.');
      if(onward)button(panel,'Suite · '+next.title,()=>follow(next),'quiz-next');
      const stage=progress.info().stages[level-1];
      if(level>1 && stage && !stage.earned){
        add(panel,'p',tierLabels[level]+' · '+stage.mastered+' / '+stage.total+
          ' produits sans aide · '+stage.days+' / 3 jours de pratique.','tier-tally');
      }
      const pool=progress.scope().cards.filter(c=>!retired(evidenceFor(st,c)) && !knownCombination(st,c));
      if(pool.length)button(panel,'Tester de mémoire',()=>{
        manual=true;
        changeMode('recall',shuffle(pool).slice(0,roundLength(st.settings)),[],{});
      },onward?'quiz-back':'quiz-next');
      const def=dialogueSuggestion(st,definitions,earned() || level || 3);
      if(def)button(panel,'Dialogue · '+def.title,()=>selectScene(def),onward || pool.length?'quiz-back':'quiz-next');
      if(level && level!==group?.level && progress.scope().cards.some(c=>lessonStage(st,c)))
        button(panel,'Continuer · '+tierLabels[level],()=>startGuided(),onward || def?'quiz-back':'quiz-next');
      if(next && !onward)button(panel,'Suite · '+next.title,()=>follow(next),def || pool.length?'quiz-back':'quiz-next');
      button(panel,'Terminer',()=>dialog.close(),'quiz-back');
      foldActions(panel);
      return;
    }
    add(panel,'p','Ces mots sont déjà connus.');
    const fresh=newTargets(st,express || pack.practiceItems || progress.scope().cards);
    if(fresh.length)button(panel,'Nouveaux mots',()=>{
      if(express){
        dialog.close();
        openExpress(fresh,lesson?'learn':mode,st,save,pack.subject);
      }else{
        const scope=progress.scope();
        const cards=selectBatch(st,{...scope,cards:fresh});
        changeMode('words',cards,[],{group:makePass('words',cards,scope.level)});
      }
    },'quiz-next');
    if(!fresh.length && pack.subject?.onward)pack.subject.onward((label,fn)=>button(panel,label,()=>{dialog.close();fn()},'quiz-next'),lesson?'learn':mode);
    if(pack.nextGroup)button(panel,'Autre groupe',()=>{dialog.close();pack.nextGroup()},'quiz-next');
    button(panel,'Terminer',()=>dialog.close(),fresh.length?'quiz-back':'quiz-next');
  }
  function startGuided(saved){
    const scope=progress.scope();
    ({lesson,group}=guidedLesson(st,scope,progress.pace,saved,st.settings.batchScores?.[id+'|'+scope.level]));
    mode='words';
    planned={group};
    queue=[];
    limit=lesson.length();
    counts.delete(mode);
    const count=counter();
    count.n=group.cursor;
    count.right=group.right || 0;
    count.xp=group.xp || 0;
    count.cards=new Set(group.history.last.keys());
    count.missed=new Set(group.red);
    count.errors=group.errors || [];
    remember(mode,[],true);
    controls.setMode(mode);
    ask();
  }
  function ask(keep=false){
    bind=null;
    dispose?.();
    dispose=null;
    window.speechSynthesis?.cancel();
    panel.replaceChildren();
    dialog.scrollTop=0;
    delete panel.dataset.task;
    tagFeedback(dialog,{topic:id,mode,level:progress.info().level});
    if(customPack && !allows(pack,pack.practiceItems || progress.scope().cards,mode,progress.scope().level)){
      mode='mix';
      controls.setMode(mode);
      keep=false;
    }
    if(lesson && !keep){
      const next=lesson.next();
      if(group?.rolling){
        savePass(st,id,group.cards.length?group:null);
        save();
      }
      if(!next){
        if(counter().n)return advance(counter());
        return knownEnd();
      }
      if(lesson.cards.some(c=>needsMeaning(st,c)) &&
        showStudyPage(panel,makePass('words',lesson.cards,0),st,save,()=>{
          if(group?.rolling){progress.placement?.();flow.configure(filters());save()}
          ask();
        },null,true,counter().n===0?pack.subject?.discover:0)){
        task=undefined;
        showProgress();
        return;
      }
      // Borrow one decision from a sentence in this lesson. No vocabulary
      // turn is consumed. Returning or dismissing resumes the same word.
      if(group?.rolling && !manual && !pack.reviewOnly && !pack.flags &&
         group.cursor>=4){
        const seen=new Set(group.decisions || []);
        if(seen.size<learningPref(st.settings,'grammarInsert') && group.cursor>=4*(1+seen.size)){
          const item=embeddedItem(st,[...group.history.last.keys()],seen);
          if(item){
            group.decisions=[...seen,item.key];
            savePass(st,id,group);
            task=undefined;
            showProgress();
            openRules(st,save,null,null,null,{item,done:()=>{if(dialog.open)ask()}});
            return;
          }
        }
      }
      const stage=lesson.stage(next);
      const type=stage==='quiz'?'words':'recall';
      task=flow.next(type,next,lesson.snapshot().failures.has(next),false,true);
      task.checkKnown=stage==='check';
      if(stage==='context')task.context=wordContext(next);
      limit=lesson.length();
      controls.setMode(task.type);
      assisted=false;
    }
    if(group && !lesson && !keep && !pack.flags && skipKnown(group,st)){
      queue=group.cards.slice(group.cursor);
      limit=group.cards.length;
      if(!manual)savePass(st,id,limit?group:null);
      save();
      if(!queue.length){
        if(limit)return advance(counter());
        const checks=group.all.filter(c=>lessonStage(st,c)==='check');
        if(checks.length && mode==='words')
          return changeMode('recall',checks,[],{group:makePass('recall',checks,group.level)});
        group=planned=null;
        return knownEnd();
      }
    }
    if(group)controls.setLevel(progress.info());
    if(group && !lesson && !keep && !pack.flags && (express ? queue.length && (pack.contrast || needsMeaning(st,queue[0])) : group.cursor===0) && showStudyPage(panel,group,st,save,()=>{
      if(!express){progress.placement?.();save()}
      ask();
    },pack.personalPair,!express && !manual)){
      task=undefined;
      showProgress();
      return;
    }
    if(journey){
      const turn=journey.current(panel);
      if(!turn)return;
      task=flow.scheduled(turn);
      assisted=!!journey.state.aided;
    }else if(!keep && !lesson){
      const check=counter().check;
      task=flow.next(mode,check || queue.shift(),!!check || planned?.retry,adaptive);
      if(check)task.paceCheck=true;
      assisted=false;
    }
    marked=false;
    controls.setLevel(progress.info());
    showProgress();
    announce();
    panel.dataset.task=task.type;
    tagFeedback(dialog,{topic:id,mode:task.type,level:progress.info().level,
      word:task.card?.id,exercise:task.row?.id});
    completedScene=null;
    if(task.type==='talk'){
      const {flowName,flowCity}=st.settings;
      const automatic=mode==='talk' && !chosenScene && planned?.batch && !pack.reviewOnly && !pack.practiceItems;
      const sequence=automatic && planned.draft ? planned.draft.sequence : progress.startConversation();
      save();
      const {cards,level}=progress.scope();
      const focus=mode==='mix' || planned ? task.focus : '';
      // Alternate a shared outing with existing authored stories when both
      // are available. Preserve the order of the existing story sequence.
      const shared=social.some(r=>r.pool.filter(c=>cards.includes(c)).length>=2);
      const useShared=planned ? !!planned.role : shared && (customPack || (mode==='talk' && sequence%2===0));
      const chapter=shared && !customPack && mode==='talk' ? Math.floor(sequence/2) : sequence;
      const generate=random=>useShared
        ? socialExchange(planned ? [planned.role] : social,{level,sequence:chapter,focus,scope:cards,memory:automatic?{}:memory,random})
        : createExchange(id,{initiator:chapter%2===0,focus,batch:planned?.batch,level,sequence:chapter,random,
          profile:{name:profileText(flowName),city:profileText(flowCity)}});
      const preflight=mode==='talk' && !journey && !pack.reviewOnly;
      const definition=preflight && (chosenScene || (!planned && dialogueSuggestion(st,definitions,level)));
      const named=definition && openScenario(st,definition,sequence,restoring,save,manual);
      const followed=automatic && openPass(st,pack,planned,level,sequence,generate,save,manual);
      if(named || followed){
        remember('talk',[],!manual);
        save();
      }
      if(named){
        restoring=false;
        add(panel,'div',definition.title,'quiz-label scene-title');
        if(testing){
          const tip=add(panel,'div','Ta progression guidée reste inchangée.','scene-test');
          setTimeout(()=>tip.remove(),3000);
          testing=false;
        }
      }
      const {scene}=followed || (named ? {scene:named} :
        !journey && !pack.reviewOnly ? dialogueOpening(st,generate) : {scene:generate(Math.random)});
      dialogueLevel=definition?.level || level;
      tagFeedback(dialog,{topic:id,mode:'talk',level:dialogueLevel,
        scenario:definition?.id || planned?.role?.id,draw:sequence});
      if(preflight)scene.studyHelp=(instruction,turn,markHelp)=>studyHelp(st,save,instruction,turn,markHelp);
      if(preflight && progress.talkWindow && !pack.practiceItems){
        const track=paceTracker(progress.talkWindow());
        scene.reportTurn=(solved,retry)=>{
          changePace(track({mode:'talk',pace:progress.pace(),solved,retry,
            available:flow.supply('words').here,band:st.settings.paceBand}));
          save();
        };
      }
      if(!pack.practiceItems && !journey && progress.usedInDialogue){
        scene.usedInDialogue=(matches,hits,solo)=>{
          progress.usedInDialogue(matches,hits,solo);
          scene.noteUse?.(matches,hits);
          save();
        };
      }
      // Replays of the same scenario can require a different verb. Do
      // not suppress a new preparation just because the title is the same.
      const pattern=preflight && JSON.stringify(scene.requirements);
      function begin(){
        if(preflight){
          prepared.add(pattern);
          if(!scene.resume?.prepared)scene.checkpoint?.(null,{prepared:true});
        }
        scene.studyItems=pack.items;
        dispose=mountExchange(panel,scene,st,complete,miss,()=>ask(),save);
      }
      if(preflight && !scene.resume?.index && !scene.resume?.prepared && !prepared.has(pattern) &&
        offerPreparation(panel,scene,st,save,begin))return;
      begin();
      function complete(outcome,hits,misses,attempted){
        task.attempted=attempted;
        if(outcome==='right' || outcome==='help')scene.commit?.();
        task.misses=misses;
        task.hits=hits;
        const verdict=outcome==='right' && assisted?'help':outcome;
        if(followed){
          task.unused=scene.unused();
          scene.finish(verdict);
        }
        if(named){
          if(resume?.continueDialogue)st.settings.lastContextDialogue=definition.id;
          completedScene=named.finish(verdict);
        }
        const gate=record(verdict,outcome==='right');
        return ()=>advance(gate);
      }
      function miss(word){
        // Save a known miss immediately, even if the learner closes mid-scene.
        const [card]=dialogueTargets(pack.items,[word]);
        if(card){recordWord(st,card,'miss');save()}
      }
      return;
    }
    const {type,card,row}=task;
    const whole=type==='full',production=whole || type==='recall' || (type==='gap' && row.options.length===1);
    const context=row?.aim || targetLabel(card);
    const eyebrow=lesson ? (type==='words'?'Quiz':task.checkKnown?'Vérification':task.context?.infinitive?'Quel verbe à l’infinitif ?':task.context?'En contexte':'De mémoire') :
      journey ? task.section : counter().recallCheck && type==='recall' ? 'Même mot · de mémoire' : task.paceCheck ? 'Encore un essai' : task.scheduled ? 'Rappel · '+flowModes[type].label : row?.aim || (mode==='mix'?flowModes[type].label:context);
    const title=add(panel,'div',eyebrow,'quiz-label');
    title.tabIndex=-1;
    title.focus({preventScroll:true});
    if(task.fallback)add(panel,'small',task.fallback);
    const cue=wordCue(card);
    if(journey)journey.prompt(panel,task);
    const prompt=add(panel,'h2',task.context?.translation || task.intent || row?.fr || cue.prompt);
    if(task.context?.infinitive)add(panel,'p',cue.prompt,'lesson-verb');
    if(task.context?.gap)showGap(panel,task.context);
    let promptClosed=false;
    if(production)promptGloss(prompt,task.context?.example || row?.es || cue.full || card.es,{card,onHelp:hit=>{
      if(!promptClosed && (promptHelp(st,save,task,hit) || task.context?.infinitive && hit.inf===card.es)){
        task.targetHelp=true;
        journey?.markHelp();
      }
    }});
    let line;
    if(!row && cue.gap){
      showGap(panel,cue);
      line=panel.querySelector('.word-gap');
    }
    if(row){
      line=add(panel,'p',row.before+'___'+row.after,'free-line');
      line.lang='es';
      line.hidden=whole;
    }
    const taught=journey && row ? false : introduce(panel,card,st,save,false);
    if(taught)assisted=true;
    if(row?.inf){
      const {inf,tense,person}=row;
      const tools=add(panel,'div','','free-grammar');
      tools.append(verbButton(inf,{tense,person,label:inf,onOpen:()=>{assisted=true;journey?.markHelp()}}));
      if(guidance(st,inf,tense,person)!=='known'){
        button(tools,'Réviser · '+TENSES[tense].fr.split(' (')[0],()=>{
          miniLesson(row,st,save,{consulted:assisted});
          journey?.markHelp();
          assisted=true;
        });
      }
    }
    const work=add(panel,'div','');
    if(journey)journey.actions(panel,()=>{assisted=true});
    if(taught)afterIntro(panel,null,()=>{
      if(!journey && !group && !row && evidenceFor(st,card).known){
        progress.placement?.();save();
        const pool=pack.practiceItems || progress.scope().cards;
        return pool.every(c=>evidenceFor(st,c).known)?knownEnd():ask();
      }
      respond();
    },type==='recall');
    else respond();

    function respond(){
      if(production){
        const form=add(work,'form','','free-say');
        if(type==='recall' && needsArticle(card))add(form,'p','Avec l’article','article-note');
        const field=add(form,'input','');
        field.lang='es';
        field.spellcheck=false;
        field.autocomplete='off';
        field.autocapitalize='off';
        field.setAttribute('autocorrect','off');
        field.placeholder=whole?'Ta phrase en espagnol':!row && cue.gap?'Mot ou phrase entière':'Ta réponse en espagnol';
        field.setAttribute('aria-label',field.placeholder);
        const check=(text,spoken=false,immediate=false)=>{
          if(!text.trim())return false;
          const result=assessTurn(task,text.trim(),st);
          if(spoken && !result.right){field.value=text;return false}
          finish(result,immediate);
          return true;
        };
        form.onsubmit=e=>{e.preventDefault();check(field.value)};
        const mic=add(form,'div','');
        const submit=add(form,'button','Vérifier','quiz-next');
        submit.type='submit';
        const actions=add(form,'div','','flow-help');
        const hint=add(form,'div','','recall-hint');
        hint.setAttribute('role','status');
        field.before(hint);
        answerControls(field,submit,actions);
        const more=button(actions,'Indice',null,'quiz-back');
        progressiveHint(more,hint,row?.es || card.es,()=>{assisted=true;journey?.markHelp()});
        button(actions,'Je ne sais pas',()=>finish(assessTurn(task,'')),'quiz-back');
        bind=auto=>{dispose=voiceInput(mic,(text,candidates,immediate)=>check(text,true,immediate),
          'es',auto,{quick:type==='recall' && !cue.gap ? quickWord(card.es) : undefined,targets:row?[whole ? row.es : row.answer]:cue.targets})};
      } else {
        const options=row?.options || (pack.contrast ? shuffle(pack.contrast.map(c=>c.es)) : task.options);
        const list=add(work,'div','','quiz-choices');
        const choices=options.map(option=>button(list,option,event=>
          finish(assessTurn(task,option,st),!!event.currentTarget.dataset.spoken)));
        choices.forEach(c=>c.lang='es');
        if(!row)bind=auto=>{dispose=voiceChoices(work,choices,'es',auto,card.es,cue)};
        else bind=auto=>{dispose=voiceInput(work,(text,candidates)=>{
          const answers=options.map(option=>{
            const variant={...row,alternatives:[],es:row.before+option+row.after};
            return option+' / '+sentenceTarget(variant,text);
          });
          const i=choiceIndex(text,answers,candidates);
          if(i<0)return false;
          choices[i].click();
        },'es',auto,{targets:options.flatMap(o=>[o,row.before+o+row.after])})};
      }
      if(lesson)button(work,'Passer ce mot',()=>{
        if(marked)return;
        lesson.skip(task.card);
        ask();
      },'lesson-skip');
      bind(true);
    }

    function finish(result,immediate=false){
      if(marked || !work.isConnected)return;
      bind=null;
      dispose?.();
      dispose=null;
      work.remove();
      panel.querySelector('.new-cue')?.remove();
      panel.querySelector('.free-grammar')?.remove();
      if(journey)journey.feedback(panel);
      promptClosed=true;
      if(task.intent)prompt.textContent=row.fr;
      prompt.className='answered';
      const {right,text,expected}=result;
      const compare=(whole || result.example) && result.uncertain && !result.amber;
      const model=whole || result.example || (result.equivalent && !row) ? expected:row?.es || cue.full || card.es;
      if(!row && cue.full){
        if(result.scope==='other')line.remove();
        else line.textContent=cue.full;
      }
      if(production && text && (!right || result.amber) && (!compare || result.parts?.aligned)){
        if(type==='recall' && result.scope==='other')add(panel,'b',contextNotice);
        renderCorrection(panel,text,expected,result.amber,result.parts);
        if(result.supportError){
          const hint=result.supportError==='agreement'?'Accord à revoir':'Mot à revoir';
          add(panel,'small',hint+' · '+result.support.card.es+' · '+result.support.card.fr,'support-error');
        }
      } else {
        if(compare){
          add(panel,'p','Ta formulation','quiz-label');
          add(panel,'p',text,'free-attempt').lang='es';
          add(panel,'p','Une réponse possible','quiz-label');
          if(line)panel.append(line);
        }
        line??=add(panel,'p','','free-line');
        line.lang='es';
        line.hidden=false;
        line.textContent=model;
        line.classList.add(right?'correct':'corrected');
      }
      if(type==='full' && !right && result.parts?.target?.kind==='exact')add(panel,'b',contextNotice);
      if(result.note)add(panel,'p',result.note,'support-error');
      if(result.issue && result.issue.kind!=='spelling' && !result.supportError)showIssue(panel,result.issue);
      const reviewParts=!result.amber && (compare || result.parts || type==='recall' && (result.comparison?.kind==='typo' || result.comparison?.pronoun) && result.scope!=='other') && reviewAnswer(panel,result);
      const feedback=add(panel,'div','','quiz-panel');
      feedback.setAttribute('role','status');
      if(!production && !right) {
        const note=add(feedback,'div','Ton choix · ','choice-miss');
        add(note,'s',text).lang='es';
        if(!row)showContrast(feedback,text,card.es,st.notebook?.cards);
      }
      if(task.context?.gap)panel.querySelector('.word-gap')?.remove();
      const sample=task.context || (!journey && !row && !result.example && !cue.full && feedbackExample(st,card));
      const second=row?row.reply:sample.example;
      if(second && second!==model){
        add(feedback,'strong',second).lang='es';
        add(feedback,'div',row?row.replyFr:sample.translation);
      }
      const lines=row?[model,second].filter(Boolean):[model];
      playAnswer(lines);
      if(hasVoice()) {
        const replay=button(feedback,'',()=>speak(lines,st.settings.rate),'free-replay');
        replay.setAttribute('aria-label','Réécouter');
        replay.innerHTML='<svg width="23" height="23" aria-hidden="true"><use href="assets/symbols.svg#speaker-high"/></svg>';
      }
      feedback.append(starButton(card));
      if(!row && metadata(card).pos==='Verbe'){
        const table=verbButton(card.es,{card});
        if(!table.disabled)feedback.append(table);
      }
      function commit(self=false){
        if(marked)return;
        const outcome=applyTurn(st,task,result,{assisted,self,repairs:journey?.repairs || counter().repairs});
        if(cue.full)observeSentence(st,cue.full,{exclude:card});
        const protectedGap=type==='recall' && !result.example && result.scope==='other';
        if(protectedGap && !assisted && !task.targetHelp)task.protectedGap=true;
        const gate=record(outcome,right || task.targetOutcome==='right' || protectedGap);
        if(right){
          if(!unlocked)sfx.ok();
          if(!result.parts?.changes.some(p=>p.swap))window.dispatchEvent(new CustomEvent('answer-feedback',{detail:{right:true}}));
        } else if(outcome==='miss' && result.issue?.kind!=='order')sfx.miss();
        if(mode==='words'){
          const prior=recentWords.indexOf(card);
          if(prior!==-1)recentWords.splice(prior,1);
          recentWords.push(card);
          if(recentWords.length>5)recentWords.shift();
        }
        return gate;
      }
      if(reviewParts){
        // Commit the suggested selection once, including when closing this
        // feedback. A later question must never receive the previous result.
        const pending=task;
        function finishReview(){
          dialog.removeEventListener('close',finishReview);
          if(task===pending && panel.contains(reviewParts) && !marked)return commit();
        }
        dialog.addEventListener('close',finishReview);
        const go=button(panel,'Continuer',()=>{
          const gate=finishReview();
          if(!showPartPractice(panel,st,result,save))return advance(gate);
          reviewParts.remove();
          panel.append(go);
          go.onclick=()=>advance(gate);
          go.dataset.advance='normal';
        },'quiz-next');
        // Leave enough time to read and override each suggested grade.
        go.dataset.advance='off';
        go.focus({preventScroll:true});
      } else {
        const gate=commit();
        const isolated=showPartPractice(panel,st,result,save);
        if(!gate)announce();
        const follow=!gate && counter().recallCheck && type==='words';
        const go=button(panel,follow?'Encore une fois de mémoire':'Continuer',()=>advance(gate),'quiz-next');
        if(express && right)go.dataset.expressRate=String(rate);
        if(isolated)go.dataset.advance='normal';
        else if(right && immediate && !result.amber)go.dataset.advance='spoken';
        go.focus({preventScroll:true});
        if(!lesson && !express && !journey && !gate && mode==='words' && recentWords.length===5)
          button(panel,'Ces mots de mémoire',()=>changeMode('recall',recentWords.slice()),'quiz-back flow-memory');
      }
      dialog.scrollTop=0;
    }
  }
  dialog.showModal();
  controls.setMode(mode,initialSelection);
  if(!manual && eligible && resume?.guided && ['words','recall'].includes(mode)){
    if(!group || group.rolling || group.cards.slice(group.cursor).length && group.cards.slice(group.cursor).every(c=>!lessonStage(st,c) || progress.scope().priority(c)===0)){
      if(!group?.rolling)group=null;
      startGuided(group || undefined);
      return dialog;
    }
    // Retain the exact checkpoint for an older saved fixed pass.
    if(group){
      planned={group,retry:group.repair};
      limit=group.cards.length;
      queue=group.cards.slice(group.cursor);
      const count=counter();
      count.n=group.cursor;
      count.xp=group.xp || 0;
      count.right=group.cursor-group.red.size;
      count.cards=new Set(group.cards.slice(0,group.cursor));
      count.missed=new Set(group.red);
      count.errors=[...group.red].map(card=>({card,es:card.es,fr:card.fr}));
      remember(mode,[],true);
      if(!manual)savePass(st,id,group);
      save();
      if(group.cursor===group.cards.length){
        counts.delete(mode);
        advance(count);
        return dialog;
      }
    }
  }
  ask();
  return dialog;
}
