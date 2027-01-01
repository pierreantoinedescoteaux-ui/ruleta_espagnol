import { pathOptions, unitPath } from './unit-path.js';
import { medalMoment } from './bilan.js';
import { settleMarks } from './mark-cycle.js';
import { grammarPatterns } from './grammar-patterns.js';
import { ruleButton } from './rules.js';
import { multiSelect } from './filter-menu.js';
import { wordStrength } from './review.js';
import { placementDelay } from './learning-policy.js';
import { knownCombination } from './measures.js';
import { tagFeedback } from './feedback.js';
import { byFrequency, mountFrequency, showRank } from './frequency.js';
import { dialogueList, dialogueSuggestion, sampleDialogue, manualContinuation, topicGroups, metals } from './topic-study.js';
import { allows, flowModes, practicePack, filteredLines } from './group-practice.js';
import { topicPlan } from './next-step.js';
import { mountLobby } from './topic-lobby.js';
import { progression } from './levels.js';
import { miniature, topicArt } from './topic-art.js';
import { subjectLinks } from './connections.js';
import { scenarioStatus } from './scenario-progress.js';
import { mountRelatedBooks, vocabularyLabel } from './related-books.js';
import { flowForms } from './flow.js';
import { dialogueReady, topicForms } from './verb-prep.js';
import { lessonStage } from './word-lesson.js';
import { openExpress, expressPicker, shell, bookEntry, openFree, verbNudge } from './free.js';

function node(parent,tag,text,cls=''){
  const el=document.createElement(tag);
  el.textContent=text;
  el.className=cls;
  parent.append(el);
  return el;
}
function button(parent,text,fn,cls='quiz-back'){
  const el=node(parent,'button',text,cls);
  el.type='button';
  el.onclick=fn;
  return el;
}

// Leave vertical scroll, pinch zoom, carousels and every interactive target
// to the browser. A horizontal gesture must start and finish on this sheet.
const controls='button,input,select,textarea,label,a,summary,[role="button"],[contenteditable],.topic-children,.book-links';
export function unitSwipe(dialog,navigate=direction=>{
  if(direction<0)dialog.requestClose ? dialog.requestClose() : dialog.close();
}){
  let start;
  const clear=()=>{start=null};
  const listen=(type,run)=>dialog.addEventListener(type,run,{passive:true});
  listen('touchstart',event=>{
    clear();
    if(event.touches.length!==1 || event.target.closest(controls) || window.getSelection()?.toString())return;
    const {clientX:x,clientY:y}=event.touches[0];
    if(x<20 || x>innerWidth-20)return;
    start={x,y,top:dialog.scrollTop};
  });
  dialog.addEventListener('scroll',clear,{capture:true,passive:true});
  listen('touchcancel',clear);
  listen('touchend',event=>{
    if(!start)return;
    const {x,y,top}=start;
    clear();
    if(event.touches.length || !dialog.open || dialog.scrollTop!==top)return;
    const touch=event.changedTouches[0];
    const dx=touch.clientX-x,dy=touch.clientY-y;
    if(Math.abs(dx)>=64 && Math.abs(dy)<=44 && Math.abs(dx)>2*Math.abs(dy))navigate(dx<0?1:-1);
  });
}
function section(parent,level){
  const box=node(parent,'section','','tier');
  box.dataset.tier=level;
  node(box,'h3',metals[level]);
  return box;
}
function entry(parent,def,state,suggested,launch){
  const buttonEl=button(parent,'',()=>launch(def),'scenario-entry');
  buttonEl.dataset.scenario=def.id;
  if(suggested?.id===def.id)buttonEl.classList.add('suggested');
  const copy=node(buttonEl,'span',def.title);
  if(def.steps)node(copy,'small',def.steps.length+' répliques');
  node(buttonEl,'b',state.mastered?'✓':state.score?state.score+' %':'›');
  return buttonEl;
}

export function pickDialogue(pack,st,progress,launch,words){
  const defs=dialogueList(pack,progress);
  const {body,dialog}=shell('Dialogues · '+pack.title,'scenario-list');
  tagFeedback(dialog,{topic:pack.id});
  const current=progress.info().level;
  const suggested=dialogueSuggestion(st,defs,current);
  const sequence=progress.sequence();
  for(const level of [1,2,3]){
    const list=defs.filter(d=>d.level===level);
    const box=section(body,level);
    if(!list.length){
      node(box,'small','Pas encore disponible');
      if(words)button(box,'Apprendre les mots',()=>{dialog.close();words(level)});
    }
    for(const def of list){
      const sample=sampleDialogue(st,def,sequence);
      const control=entry(box,def,scenarioStatus(st,def),suggested,d=>{
        dialog.close();
        launch({...d,preview:{sequence,indices:sample.indices}});
      });
      // An elective visit to a later medal keeps the guided path intact.
      // Offer its saved turn here, where the learner chose that visit.
      const continuation=manualContinuation(st,def);
      if(continuation){
        node(control.firstChild,'small','Reprendre · Réplique '+continuation.turn);
        control.dataset.resume='true';
        continue;
      }
      const ready=dialogueReady(st,sample);
      control.dataset.ready=String(ready);
      if(!ready)node(control.firstChild,'small','À préparer');
    }
  }
  const suggestedButton=body.querySelector('.suggested');
  if(suggestedButton?.dataset.ready==='true')node(suggestedButton.firstChild,'small','Conseillé');
  unitSwipe(dialog);
  dialog.showModal();
  return dialog;
}

function openLibrary({topic:pack,authored},st,save,progress,groups,defs,{launch,tools,initialType,initialTier,resume}){
  const {body,dialog}=shell(pack.title,'free-book tier-book');
  const bar=node(body,'div','','tier-filters');
  function filter(name,label,items,initial){
    const select=node(bar,'select','');
    select.name='tier-'+name;
    select.setAttribute('aria-label',label);
    for(const [value,text] of items)select.add(new Option(text,value));
    return multiSelect(select,[String(initial || '')],()=>{
      render();
      body.scrollTop=0;
    },document,{direct:true,tri:true});
  }
  const levels=filter('level','Niveau du carnet',[['','Tous niveaux'],...groups.map(g=>[g.level,metals[g.level]])],initialTier);
  const groupsByType=[['verbs','Verbes'],['words','Mots'],['scenarios','Dialogues']].filter(([k])=>groups.some(g=>g[k].length));
  const kind=filter('kind','Type de fiche',[['','Tous types'],...groupsByType],initialType);
  const mastery=filter('mastery','Maîtrise',[['','Toutes les fiches'],['pending','À travailler'],['secure','Maîtrisées']]);
  const secure=c=>wordStrength(st,c)>=85;
  const frequency=pack.id==='theme-7' && mountFrequency(bar,()=>{render();body.scrollTop=0});
  if(frequency)bar.after(frequency.parentNode.querySelector('small'));
  const note=node(body,'p','','known-note');
  note.onlearningchange=()=>note.textContent='✓ Assez bien · '+placementDelay(st.settings,false)+'     ✓✓ Maîtrisé · '+placementDelay(st.settings,true)+' · ∞ Sans rappel';
  note.onlearningchange();
  const place=button(body,'Indiquer mes acquis · toute l’unité',()=>{
    document.dispatchEvent(new CustomEvent('placewords',{detail:{title:pack.title,items:pack.items.concat(pack.extraWords || []),back:changed=>{
      if(changed && dialog.open){progress.placement();render()}
    }}}));
  },'word-placement');
  const page=node(body,'div','','tier-sections');
  unitSwipe(dialog,direction=>{
    const selected=levels.values();
    if(levels.exclusions().length || selected.length>1)return;
    const index=groups.findIndex(group=>String(group.level)===selected[0]);
    if(direction<0 && index<=0)return dialog.close();
    const next=groups[index+direction];
    if(!next)return;
    levels.refresh([String(next.level)]);
    render();
    dialog.scrollTop=0;
    body.scrollTop=0;
  });
  function render(){
    tagFeedback(dialog,{topic:pack.id,level:levels.values().join('+') || 'all',kind:kind.values().join('+') || 'all'});
    page.replaceChildren();
    const wanted=groupsByType.filter(([key])=>kind.matches(key));
    mastery.button.hidden=note.hidden=!wanted.some(([key])=>key!=='scenarios');
    place.hidden=note.hidden || !groups.some(g=>[...g.words,...g.verbs].some(r=>!r.card.base && !r.card.contextOnly));
    const visible=groups.filter(group=>levels.matches(String(group.level)))
      .map(group=>{
        const include=row=>mastery.matches(secure(row.card)?'secure':'pending');
        const sort=rows=>rows.filter(include).sort((a,b)=>Number(secure(a.card))-Number(secure(b.card)));
        const verbs=sort(group.verbs);
        return {...group,words:sort(group.words),verbs:frequency.value ? byFrequency(verbs,frequency.value) : verbs,
          scenarios:mastery.active() && !mastery.button.hidden?[]:group.scenarios};
      });
    if(wanted.length===1 && wanted[0][0]==='verbs' && !pack.reviewOnly){
      const cards=visible.flatMap(group=>group.verbs.map(item=>item.card));
      const rows=authored ? flowForms(pack.id) : pack.rows || [];
      verbNudge(page,st,save,topicForms(rows,cards,pack.tableTense,true),{inventory:true,resume});
    }
    const selectable=visible.flatMap(g=>wanted.flatMap(([k])=>k==='scenarios'?[]:g[k].map(row=>row.card)));
    const picker=selectable.length && expressPicker(page,selectable,st,save,()=>dialog.close());
    const additions=wanted.some(([k])=>k==='words')
      ? visible.flatMap(g=>g.words.map(item=>item.card)).filter(c=>c.wave===155 || c.wave===157) : [];
    if(additions.length)button(page,'Pratiquer les ajouts · '+additions.length,()=>{
      // A manual subset shares word history and leaves the unit bookmark alone.
      dialog.close();
      if(additions.some(c=>lessonStage(st,c)))
        return openExpress(additions,'learn',st,save,{title:pack.title});
      const study=practicePack({title:pack.title,items:pack.items},pack.id);
      openFree(pack.id,st,save,'words',{...study,practiceItems:additions,
        rows:filteredLines(study,additions,[]),social:[]},{manual:true,level:0});
    },'quiz-next category-additions');
    for(const group of visible){
      if(!wanted.some(([key])=>group[key].length))continue;
      const box=section(page,group.level);
      for(const [key,label] of wanted){
        const items=group[key];
        if(!items.length)continue;
        node(box,'h4',label+' · '+items.length);
        for(const item of items){
          if(key==='scenarios'){
            entry(box,defs.find(d=>d.id===item.id),item,null,d=>{dialog.close();launch(d)});
          }else{
            const update=()=>{
              progress.placement();
              picker.refresh();
              refresh();
              if(mastery.active())settleMarks(page,()=>{if(row.isConnected)render()});
            };
            const {entry:row,copy}=bookEntry(box,item.card,st,save,{title:label,weak:progress.weak(item.card) && !secure(item.card),onPlace:update,draw:refresh});
            const score=node(copy,'small','','word-score');
            function refresh(){
              const linked=knownCombination(st,item.card);
              score.textContent=wordStrength(st,item.card)+' %'+(linked?' · éléments connus':'');
              row.dataset.state=secure(item.card)?'mastered':item.seen?'seen':'fresh';
            }
            refresh();
            if(frequency.value)showRank(copy,item.card);

          }
        }
      }
    }
    if(!page.childElementCount)node(page,'p',frequency.value || mastery.active()?'Aucun résultat avec ces filtres.':'Aucune fiche à ce niveau.');
  }
  render();
  tools?.(body,dialog);
  mountRelatedBooks(dialog,body,pack,st,save,bookEntry,({id,title,target},subset)=>{
    const related=practicePack(target,id);
    return openFree(id,st,save,'words',{...related,title,practiceItems:subset,
      rows:filteredLines(related,subset,[]),social:[]});
  });
  dialog.showModal();
  return dialog;
}

// Keep a short trail of topic entries, never a stack of open dialogs. This
// leaves the practice player and microphone with a single active screen.
const trails=new WeakMap();
function attachTrail(dialog,trail){
  if(!trail.length)return;
  trails.set(dialog,trail);
  const from=trail.at(-1);
  function back(){
    dialog.close();
    from.restore();
  }
  const control=button(dialog,'‹ '+from.title,back,'subject-back');
  control.setAttribute('aria-label','Retour à '+from.title);
  dialog.querySelector('header').after(control);
  dialog.addEventListener('cancel',event=>{event.preventDefault();back()});
}

function connections(body,pack,st,follow){
  const links=subjectLinks(pack);
  const nav=document.createElement('nav');
  nav.className='subject-links';
  nav.setAttribute('aria-label','Thèmes liés');
  const seen=new Set([pack.id]);
  for(const [key,label] of [['contexts','Situations'],['categories','Vocabulaire lié'],
                            ['parents','Thèmes'],['children','Sous-thèmes']]){
    const row=document.createElement('div');
    row.dataset.relation=key;
    row.setAttribute('role','group');
    row.setAttribute('aria-label',label);
    node(row,'span',label);
    const strip=node(row,'div','','connection-list');
    for(const link of links[key]){
      if(seen.has(link.id))continue;
      seen.add(link.id);
      const b=button(strip,key==='categories'?vocabularyLabel(link,st):link.title,()=>follow(link),'subject-link');
      b.dataset.linkId=link.id;
      b.setAttribute('aria-haspopup','dialog');
      if(topicArt(link.id))b.prepend(miniature(link.id));
    }
    if(strip.childElementCount)nav.append(row);
  }
  if(nav.childElementCount)body.append(nav);
}

export function openSubject(entry,st,save,{advanced,tools,view,visit,tier:requested,linear=view?.linear===true}={}){
  const {topic:pack,authored}=entry;
  const {body,dialog}=shell(pack.title,'subject-home');
  dialog.querySelector('header strong').prepend(miniature(pack.artId || pack.id));
  function restoreHome(plan){
    const home=openSubject(entry,st,save,{advanced,tools,visit,tier:requested,linear,view:plan?{plan}:undefined});
    attachTrail(home,trails.get(dialog) || []);
    return home;
  }
  function follow({id,target}){
    const trail=trails.get(dialog) || [];
    const previous=trail.find(from=>from.id===id);
    const top=dialog.scrollTop;
    dialog.close();
    if(previous)return previous.restore();
    function restore(){
      const home=restoreHome();
      const source=[...home.querySelectorAll('.subject-link')].find(b=>b.dataset.linkId===id);
      if(source){
        source.focus({preventScroll:true});
      }
      home.scrollTop=top;
    }
    attachTrail(visit(target),[...trail,{id:pack.id,title:pack.title,restore}]);
  }
  let displayed=st.topicProgress?.[pack.id]?.earned || 0;
  function draw(){
    body.replaceChildren();
    const progress=progression(pack,st);
    // Bulk edits in the lexicon can complete a foundation while the unit is closed.
    // Only claim it on entry, leaving bookmarked rounds and higher tiers alone.
    if(progress.applyFoundation?.())save();
    const defs=dialogueList(pack,progress);
    const groups=topicGroups(pack,st,progress,defs);
    const activeLevel=progress.info().level, level=activeLevel || 3;
    // An untouched selector follows the path as medals are earned. Exploring
    // another level only affects this visit and never replaces the saved pass.
    const tier=requested ?? activeLevel;
    const visiting=tier!==activeLevel;
    tagFeedback(dialog,{topic:pack.id,level:tier});
    const goal=st.settings.topicBookmarks?.[pack.id] || st.settings.lastGoal;
    const saved=topicPlan(st,entry,goal?.kind==='topic' && goal.id===pack.id ? goal : undefined);
    const resume=saved && (saved.mode!=='talk'||defs.length) ? saved : null;
    const label=visiting?'Pratiquer':resume?'Reprendre · '+flowModes[resume.mode].label:'Pratiquer';
    function watch(round,focus){
      if(!round)return;
      unitSwipe(round);
      round.addEventListener('close',()=>{
        if(!dialog.open)return;
        const top=dialog.scrollTop;
        displayed=st.topicProgress?.[pack.id]?.earned || 0;
        draw();
        body.querySelector(focus)?.focus({preventScroll:true});
        dialog.scrollTop=top;
      },{once:true});
      return round;
    }
    function play(mode,plan,focus='.lobby-start'){
      const settings={...plan,linear:linear && !plan.manual,reopen:restoreHome,leave:()=>dialog.close()};
      return watch(openFree(pack.id,st,save,mode,authored?null:pack,settings),focus);
    }
    function scenario(def,back,continueDialogue){
      const restore=st.settings.manualScenes?.[pack.id]?.id===def.id;
      play('talk',{scenario:def,level:def.level,restore,manual:true,testing:level!==def.level && !restore,back,continueDialogue},'.lobby-talk');
    }
    function learn(n){
      if(n && activeLevel!==n){progress.choose(n);save()}
      play('words',{guided:true,restart:true},'.lobby-modes');
    }
    const talks=defs.length?()=>pickDialogue(pack,st,progress,scenario,learn):null;
    function start(mode,plan=resume){
      if(!mode && visiting && plan===resume)return play('mix',{manual:true,level:tier,previewTier:true});
      if(mode==='words')return learn(tier);
      if(mode==='review')return play('mix',{review:true,manual:true,level:tier},'.lobby-review');
      if(plan?.mode==='talk'){
        // A search can open a short generated exchange without a named scenario.
        if(plan.manual && !defs.length)return play('talk',plan);
        const draft=(plan.manual ? st.settings.manualScenes : st.settings.sceneBookmarks)?.[pack.id];
        if(draft?.kind==='pass')return play('talk',plan);
        const pending=defs.find(d=>d.id===draft?.id);
        const target=pending || dialogueSuggestion(st,defs,activeLevel);
        if(target)return play('talk',{...plan,scenario:target,restore:!!pending,level:target.level});
        return play('words',{guided:true});
      }
      return play(plan?.mode || 'words',plan || {guided:true});
    }
    function library(initialType='',initialTier=tier){
      const book=openLibrary(entry,st,save,progress,groups,defs,{launch:scenario,tools,initialType,initialTier,resume:restoreHome});
      book.addEventListener('close',()=>{
        if(!dialog.open)return;
        draw();
        body.querySelector(initialType ? '.lobby-type[data-type="'+initialType+'"]' : '.lobby-book')?.focus({preventScroll:true});
      },{once:true});
    }
    function modes(){
      const {body:list,dialog:picker}=shell('Séance sur mesure','subject-modes');
      tagFeedback(picker,{topic:pack.id});
      const launch=fn=>{picker.close();fn()};
      const level=tier;
      const preview=progression(pack,st);
      preview.explore(level);
      const cards=preview.scope().cards;
      const chosen=new Set();
      const group=node(list,'fieldset','','format-grid');
      node(group,'legend','Un ou plusieurs exercices');
      const captions={words:['Quiz','writing'],recall:['De mémoire','questions'],
        gap:['À trous','bridge'],full:['Phrase entière','meet']};
      for(const [m,[label,art]] of Object.entries(captions)){
        if(!authored && !allows(pack,cards,m))continue;
        const choice=button(group,label,()=>{
          if(chosen.has(m))chosen.delete(m);else chosen.add(m);
          choice.setAttribute('aria-pressed',String(chosen.has(m)));
          run.textContent=chosen.size?'Pratiquer · '+chosen.size:'Tout mélanger';
          run.dataset.mode=chosen.size?'chosen':'mix';
        },'format-card');
        choice.dataset.mode=m;
        choice.setAttribute('aria-pressed','false');
        const icon=node(choice,'img','');
        icon.alt='';
        icon.src='assets/topics/'+art+'.webp';
        choice.prepend(icon);
      }
      // A custom set is local to this round. A single choice uses the same
      // route as before. Multiple choices use the in-lesson mix engine.
      const run=button(list,'Tout mélanger',()=>launch(()=>{
        const selected=[...chosen];
        play(selected.length===1?selected[0]:'mix',
          {manual:true,level,selected:selected.length>1?selected:[]},'.lobby-modes');
      }),'quiz-next run-formats');
      run.dataset.mode='mix';
      button(list,'Recommencer la leçon',()=>launch(()=>start('words')),'quiz-back lobby-learn');
      if(talks)button(list,'Choisir un dialogue',()=>launch(talks));
      // Authored and venue packs already have Mix. Their former extra button
      // silently launched that same exercise instead of opening any options.
      if(!authored && !pack.scene)button(list,'Options avancées',()=>launch(()=>watch(advanced(),'.lobby-modes')),'quiz-back subject-advanced');
      unitSwipe(picker);
      picker.showModal();
    }
    mountLobby(body,{groups,level:activeLevel,tier,resume:label,start,openBook:library,openModes:modes,
      openScenarios:talks,chooseLevel(n){
        requested=n===activeLevel?undefined:n;
        draw();
      }});
    if(tier){
      const {done,total}=progress.tally(tier);
      if(total){
        const info=progress.info();
        const stage=info.stages[tier-1];
        const help=node(body,'details','','tier-help');
        const name=metals[tier];
        const line=stage.earned?name+' obtenu':name+' · '+done+' / '+total+' acquis';
        node(help,'summary',line,'tier-tally');
        node(help,'p','Vu = rencontré. Solide = 85 % ou plus pour un mot ou un verbe.');
        node(help,'p',tier===1
          ? 'Bronze : travaille toutes les fiches. Pour en valider 80 %, retrouve les mots sans aide ou atteins 60 % sans erreur en attente.'
          : 'Le compteur suit les nouvelles fiches. Pour la médaille, revois aussi les niveaux précédents et retrouve 85 % des mots sans aide sur plusieurs jours.');
        body.querySelector('.lobby-main').before(help);
      }
    }
    const rank=st.topicProgress?.[pack.id]?.earned || 0;
    if(rank>displayed){
      medalMoment(body,pack,rank);
      displayed=rank;
    }
    const base=progress.tally(1);
    if((!tier || !visiting) && (rank || base.total && base.done/base.total>=.7)){
      const {next}=pathOptions(unitPath(st),pack.id);
      if(next){
        const go=button(body,'Suite · '+next.title,()=>{
          dialog.close();
          document.dispatchEvent(new CustomEvent('followstop',{detail:next.id}));
        },'tier-next');
        const main=body.querySelector('.lobby-main');
        if(linear && rank && !resume)main.before(go);
        else main.after(go);
      }
    }
    const grammar=grammarPatterns.filter(l=>l.topics.includes(pack.title));
    const shelf=grammar.length>1?node(body,'details','','topic-grammar'):body;
    if(shelf!==body)node(shelf,'summary','Grammaire en phrase · '+grammar.length);
    for(const lesson of grammar)shelf.append(ruleButton(st,save,lesson.id,lesson.title));
    if(visit)connections(body,pack,st,follow);
    const route=view;
    view=null;
    if(route?.guided && route.back){
      // Direct launch from Mots. Keep the same unit and guided bookmark,
      // but one Back should return to the actual launching surface.
      const plan=resume?.guided ? resume : {mode:'words',guided:true};
      start(null,{...plan,back:()=>{dialog.close();route.back()}});
    }else if(route==='guided')start(null,resume?.guided ? resume : {mode:'words',guided:true});
    else if((route?.resumeDialogue || route?.dialogue) && talks){
      const def=defs.find(d=>d.id===route.dialogue || (d.id===route.resumeDialogue && manualContinuation(st,d)));
      if(def){
        const i=route.focus,key=def.focusSlot;
        const pinned=Number.isInteger(i) && def.slots?.[key]?.[i] && (!def.allowed || def.allowed.includes(i));
        const choice=route.preview?{...def,preview:route.preview}:def;
        scenario(pinned?{...choice,forced:{[key]:i}}:choice,()=>{dialog.close();route.back()},route.continueDialogue);
      }
      else talks();
    }else if(route==='talk' && talks)talks();
    else if(route?.plan)start(null,route.plan);
  }
  unitSwipe(dialog);
  dialog.showModal();
  draw();
  return dialog;
}
