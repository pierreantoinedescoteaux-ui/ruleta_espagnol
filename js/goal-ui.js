import { companionTopic } from './trip-sections.js';
import { openCalendar } from './plan-calendar.js';
import { archiveDays,practiceRun } from './plan-days.js';
import { addDays, selectLesson, tripPace } from './trip-plan.js';
import { tripEditor, tripSummary } from './trip-ui.js';
// Home, the Android shortcut and the settings drawer share one editor.
// Drafts live only in the sheet. A preview is never a learning event.
import { today, validPlan, rollDay } from './goal-calendar.js';
import { goalWord, alreadyLearned, wordPace, subjectWords } from './goal-words.js';
import { levelPace } from './independent.js';
import { mapTopics,openTopicById } from './topics.js';
import { newTargets } from './guided-pass.js';
import { wordShelves } from './word-home.js';
import { openExpress, openWordReview } from './free.js';
import { roundLength } from './rounds.js';
import { tagFeedback } from './feedback.js';

const byId=id=>document.getElementById(id);
const plural=(n,s)=>s+(n>1 || !n?'s':'');
const shortDate=day=>new Date(day+'T12:00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'});
const fold=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();

export function progressToday(st,plan=st.settings.learningGoal,day=today()){
  if(plan?.type==='trip')return tripPace(st,plan,day);
  if(plan?.type==='level'){
    const pace=levelPace(st,plan,day);
    const finished=pace.covered===pace.size;
    return {...pace,finished,label:'Cap '+plan.band,
      unit:plural(pace.total,'défi'),description:plan.band+' · '+shortDate(plan.by),
      status:finished?'Parcours terminé':!pace.days?'Date dépassée':''};
  }
  if(plan?.type==='words'){
    const pace=wordPace(st,plan,day);
    const label=plan.themes.length===1 ? mapTopics(st).find(t=>t.id===plan.themes[0])?.title : null;
    return {...pace,label:label || 'Nouveaux mots',unit:plural(pace.total,'mot'),
      description:plan.count+' '+plural(plan.count,'mot')+' / jour',
      status:pace.total?'':'Thème terminé',finished:pace.total===0};
  }
  const total=plan?.count ?? st.settings.goal;
  return {label:'Aujourd’hui',done:st.day===day?st.dayCount:0,total,
    description:total+' '+plural(total,'réponse')+' / jour',unit:plural(total,'réponse')};
}
function summary(row){
  return row.status || row.done+' / '+row.total+' '+row.unit;
}
function openLesson(st,save,id,task){
  const dialog=openTopicById(id,st,save);
  if(dialog)selectLesson(st,id,task,dialog);
  return dialog;
}
export function resumePlan(st,back,lateId,save){
  const plan=st.settings.learningGoal;
  if(plan?.type!=='trip')return;
  const pace=tripPace(st,plan);
  // Recheck eligibility at launch. An old shortcut must never start a different lesson.
  const queue=lateId?[...pace.queue,...(pace.agenda?.catchup || [])].filter(t=>t.id===lateId):pace.queue;
  if(pace.finished || !queue.length)return byId('goal-open').click();
  const dialog=openLesson(st,save,companionTopic(queue[0]),queue[0]);
  dialog?.addEventListener('close',back,{once:true});
}
export function drawGoal(st){
  const r=progressToday(st);
  const shortcut=byId('goal-catchup');
  shortcut.hidden=true;
  delete shortcut.dataset.task;
  if(st.settings.learningGoal?.type==='trip'){
    const badge=byId('goal-trip');
    const left=Math.max(0,r.total-r.done);
    badge.hidden=false;
    const {minutes,extra}=st.settings.learningGoal;
    const won=r.agenda?.info.complete;
    const waiting=r.agenda?.info.items.some(x=>!x.done);
    const work=won?'Journée réussie':r.finished?'Objectif atteint':!r.done && !left?'Prochaine séance · '+r.nextDue.slice(8)+'/'+r.nextDue.slice(5,7):!left?(waiting?'Suite en attente':'Journée terminée'):
      left+' séance'+(left>1?'s':'')+' aujourd’hui · ≈ '+left*minutes+' min';
    const late=r.agenda?.catchup[0];
    if(!r.finished && late && late!==r.queue[0]){
      shortcut.hidden=false;
      shortcut.dataset.task=late.id;
      shortcut.textContent='Rattraper · '+(mapTopics(st).find(t=>t.id===companionTopic(late))?.title || late.title);
    }
    let status=r.status;
    if(!shortcut.hidden && r.agenda.late.length===1 && r.days && r.readyBy<=st.settings.learningGoal.by)status='';
    // The overall credit balance does not tell us whether tomorrow is free.
    if(won && !r.finished && r.days && r.readyBy<=st.settings.learningGoal.by && !r.agenda.late.length){
      const tomorrow=addDays(today(),1);
      const assigned=r.agenda.slots.filter(x=>x.day===tomorrow);
      const todo=assigned.filter(x=>!x.done).length;
      status=!assigned.length?'Demain · repos':todo?'Demain · '+todo+' '+plural(todo,'séance')+' à faire':'Demain · déjà fait';
    }
    const details=[r.finished?'':status,extra && !r.finished?'+'+extra+' min de conversation':''].filter(Boolean);
    byId('goal-open').classList.toggle('day-won',!!won);
    badge.textContent=[work,details.join(' · ')].filter(Boolean).join('\n');
    byId('goal-label').textContent='Mon plan › '+r.label.replace(/^\d+\/\d+/,shortDate(st.settings.learningGoal.by).replace(/ \d{4}$/,''))+(r.days && !r.finished?' · '+r.days+' j':'');
    byId('goal-txt').textContent=r.credit+' / '+r.target;
    const streak=practiceRun(st);
    byId('goal-fire').textContent=byId('st-streak').textContent=streak;
    byId('goal-open').classList.toggle('met',r.finished);
    byId('goal-open').setAttribute('aria-label','Mon programme et calendrier · '+r.description+' · '+r.days+' jours de pratique restants · '+tripSummary(r)+' · '+badge.textContent+' · Série de '+streak+' jours');
    byId('goal-bar').style.width=100*r.credit/r.target+'%';
    byId('goal-value').textContent=r.description;
    byId('done-goal').textContent=tripSummary(r)+' · '+r.status;
    return r;
  }
  byId('goal-open').classList.remove('day-won');
  byId('goal-trip').hidden=true;
  const complete=r.finished || r.total>0 && r.done>=r.total;
  byId('goal-label').textContent=r.label;
  byId('goal-txt').textContent=summary(r);
  byId('goal-fire').textContent=st.streak;
  byId('st-streak').textContent=st.streak;
  byId('goal-open').classList.toggle('met',complete);
  byId('goal-open').setAttribute('aria-label','Objectif du jour · '+r.label+' · '+summary(r)+' · Série de '+st.streak+' '+plural(st.streak,'jour')+' · Modifier');
  byId('goal-bar').style.width=(complete?100:r.total?100*r.done/r.total:0)+'%';
  byId('goal-value').textContent=r.description;
  const left=r.total-r.done;
  byId('done-goal').textContent=r.status || (left>0
    ? 'Encore '+left+' '+plural(left,r.unit.replace(/s$/,''))+' pour l’objectif du jour.'
    : st.lastGoalDay===st.day?'Objectif du jour atteint · '+st.streak+' '+plural(st.streak,'jour')+' de suite.'
    :'Quota atteint · '+summary(r));
}

function startWords(st,save,plan){
  // Keep each batch in one theme. If every word has been introduced,
  // go back for ones still waiting for a first independent success.
  const shelves=wordShelves(st).filter(r=>!plan.themes.length || plan.themes.includes(r.id));
  const groups=shelves.map(row=>{
    const available=subjectWords(st,row.id).filter(c=>goalWord(c) && !alreadyLearned(st,c));
    return {...row,available,fresh:row.fresh.filter(c=>goalWord(c) && !alreadyLearned(st,c))};
  }).filter(r=>r.available.length);
  const row=groups.sort((a,b)=>Number(!a.fresh.length)-Number(!b.fresh.length) ||
    a.tier-b.tier || Number(b.id===st.settings.wordTheme)-Number(a.id===st.settings.wordTheme))[0];
  if(!row)return byId('memory-play').click();
  const cards=row.fresh.length?row.fresh:newTargets(st,row.available);
  if(cards.length)openExpress(cards,'learn',st,save,{...row,back:()=>byId('goal-open').click()});
  else openWordReview(st,save,row.available.slice(0,roundLength(st.settings)),row.title);
}

export function editGoal(st,save,render,settings=false,returnDay){
  const dialog=document.createElement('dialog');
  dialog.className='daily-editor';
  dialog.setAttribute('aria-labelledby','daily-heading');
  tagFeedback(dialog,{section:'daily-goal'});
  dialog.innerHTML=`
    <div class="daily-head"><h2 id="daily-heading">Mon objectif</h2><button type="button" aria-label="Fermer">×</button></div>
    <form>
      <div class="daily-options">
        <div class="goal-method" role="group" aria-label="Type d’objectif">
          <button type="button" value="answers">Réponses</button>
          <button type="button" value="words">Mots</button>
          <button type="button" value="level">Niveau</button>
          <button type="button" value="trip">Plan</button>
        </div>
        <section class="quantity-goal">
          <label for="daily-number"></label>
          <div class="goal-stepper">
            <button type="button" aria-label="Diminuer">−</button>
            <input id="daily-number" type="number" required min="1" max="999" step="1" inputmode="numeric">
            <button type="button" aria-label="Augmenter">+</button>
          </div>
        </section>
        <section class="level-goal">
          <label>Cap visé<select id="daily-level"><option>A1</option><option>A2</option><option value="B1">B1 · aperçu</option></select></label>
          <label>Échéance<input id="daily-date" type="date" required></label>
        </section>
        <details class="theme-goal">
          <summary></summary>
          <input type="search" placeholder="Chercher un thème" aria-label="Chercher un thème">
          <div class="theme-items"></div>
        </details>
        <div class="trip" hidden></div>
        <button type="button" class="plan-edit" hidden></button>
        <div class="goal-preview" aria-live="polite"><strong></strong><p></p></div>
        <p class="goal-note"></p>
        <button class="level-report" type="button">Bilan par niveau · A1 à B1  ›</button>
        <button class="activity-history" type="button">Calendrier de pratique  ›</button>
      </div>
      <footer><small role="alert"></small><button type="submit" class="big go"></button></footer>
    </form>`;
  document.body.append(dialog);
  const get=sel=>dialog.querySelector(sel);
  const qty=get('#daily-number'),level=get('#daily-level'),deadline=get('#daily-date');
  const themes=get('details'),list=get('.theme-items'),search=get('[type=search]');
  const submit=get('[type=submit]'),alert=get('[role=alert]');
  const current=st.settings.learningGoal;
  const mode=current?.type || 'answers';
  // Leave the draft underneath the assessment, including unsaved dates.
  get('.level-report').onclick=async()=>{
    const {openObjectives}=await import('./independent-ui.js');
    if(dialog.open && !document.getElementById('objectives'))openObjectives(st);
  };
  get('.activity-history').onclick=()=>showCalendar((mode==='trip'?current:st.settings.savedTrip)?.slots);
  let type=mode,agendaOnly=mode==='trip' && !settings;
  const values={answers:st.settings.goal,words:current?.count || 20};
  const chosen=new Set(current?.themes || []);
  let rows;
  const later=new Date();
  later.setDate(later.getDate()+30);
  deadline.min=today();
  deadline.value=current?.by || today(later);
  level.value=current?.band || 'A2';
  const close=()=>dialog.close();
  get('.daily-head button').onclick=close;
  let suspended=false;
  dialog.onclose=()=>{if(!suspended && !dialog.open)dialog.remove()};
  // Keep the editor and its unsaved draft intact while browsing history.
  // A launched session reopens a fresh agenda to reflect any earned credit.
  let catalog;
  const links={
    calendar:showCalendar,
    topic(id){
      catalog??=new Map(mapTopics(st).map(row=>[row.id,row.title]));
      const title=catalog.get(id);
      return title && {title,open:task=>{
        const completed=()=>current?.slots?.filter(x=>x.done).length;
        const before=completed();
        const unit=openLesson(st,save,id,task);
        unit?.addEventListener('close',()=>{
          if(!dialog.open || completed()===before)return;
          const expanded=get('.plan-late')?.open;
          update();
          if(expanded && get('.plan-late'))get('.plan-late').open=true;
        },{once:true});
      }};
    }
  };
  function showCalendar(slots,agenda,start){
    const origin=document.activeElement,opened=today();
    suspended=true;
    close();
    const calendar=openCalendar(st,slots,agenda,start,links,returnDay);
    returnDay=undefined;
    calendar.addEventListener('close',()=>{
      if(!dialog.isConnected)return;
      suspended=false;
      if(opened!==today())refreshDate();else update();
      dialog.showModal();
      const target=dialog.contains(origin)?origin:get('.calendar-open');
      target?.focus({preventScroll:true});
    });
  }

  function launchTrip([task]){
    links.topic(companionTopic(task))?.open(task);
  }
  const trip=tripEditor(st,dialog,current?.type==='trip'?current:st.settings.savedTrip,update,launchTrip,links);
  function choices(){
    if(rows)return;
    rows=mapTopics(st).filter(r=>subjectWords(st,r.id).some(goalWord))
      .sort((a,b)=>a.title.localeCompare(b.title,'fr'));
    const all={id:'',title:'Tous les thèmes'};
    for(const {id,title} of [all,...rows]){
      const label=document.createElement('label'),box=document.createElement('input');
      box.type='checkbox';
      box.value=id;
      label.append(box,document.createTextNode(title));
      list.append(label);
      box.onchange=()=>{
        if(!id)chosen.clear();
        else if(box.checked)chosen.add(id);
        else chosen.delete(id);
        update();
      };
    }
    search.oninput=()=>{
      for(const label of list.children)label.hidden=!!label.firstChild.value && !fold(label.textContent).includes(fold(search.value.trim()));
    };
  }
  themes.ontoggle=()=>{if(dialog.open && type==='words')update()};
  const draft=()=>type==='trip'?trip.draft():type==='level'?{type,band:level.value,by:deadline.value}
    :type==='words'?{type,count:qty.valueAsNumber,themes:[...chosen].sort()}:{type,count:qty.valueAsNumber};
  function changed(plan){
    if(type!==mode)return true;
    if(type==='trip')return trip.changed(plan);
    if(type==='level')return plan.band!==current.band || plan.by!==current.by;
    if(type==='answers')return plan.count!==st.settings.goal;
    return plan.count!==current.count || plan.themes.length!==current.themes.length ||
      plan.themes.some(id=>!current.themes.includes(id));
  }
  function update(){
    alert.textContent='';
    const plan=draft();
    get('footer').hidden=false;
    const isTrip=type==='trip';
    get('.goal-preview').hidden=get('.goal-note').hidden=isTrip;
    get('.activity-history').hidden=isTrip || !st.settings.practiceDays;
    if(isTrip){
      const valid=trip.valid(plan);
      const row=valid?tripPace(st,plan):null;
      const dirty=changed(plan);
      trip.render(plan,row,dirty,agendaOnly);
      // A single destination per row. Retain the footer only for editing
      // or an adaptive assignment without its own visible row.
      get('footer').hidden=agendaOnly && !dirty && (!row?.queue.length ||
        [...get('.plan-day').querySelectorAll('[data-assignment]')].some(r=>r.dataset.assignment===row.queue[0].id));
      submit.disabled=!valid;
      submit.textContent=dirty?'Enregistrer':!agendaOnly?(settings?'Fermer':'Retour au programme'):!row?.queue.length?'Fermer':
        'Ouvrir · '+links.topic(companionTopic(row.queue[0])).title;
      return;
    }
    if(type==='words'){
      choices();
      for(const box of list.querySelectorAll('input'))box.checked=box.value?chosen.has(box.value):!chosen.size;
      get('summary').textContent=themes.open?'Choisir les thèmes':!chosen.size?'Tous les thèmes':chosen.size===1?
        rows.find(r=>chosen.has(r.id))?.title || 'Thème indisponible':chosen.size+' thèmes';
    }
    const valid=type==='level'?validPlan(plan):qty.validity.valid;
    const row=valid?progressToday(st,plan):null;
    const expired=type==='level' && (!valid || !row.days);
    const dirty=changed(plan);
    const disabled=!valid || expired;
    submit.disabled=disabled;
    submit.textContent=dirty?'Enregistrer':settings || row?.finished?'Fermer':type==='answers'?'Continuer':type==='words'?'Apprendre des mots':'Faire un défi';
    get('.goal-preview strong').textContent=expired?'Choisis une date à partir d’aujourd’hui':!valid?'Choisis entre 1 et 999':summary(row);
    get('.goal-preview p').textContent=!valid?'':type==='level'?
      row.covered+' / '+row.size+' objectifs · '+row.days+' '+plural(row.days,'jour')+' '+plural(row.days,'restant'):
      type==='words' && row.remaining?'Encore '+row.remaining.length+' '+plural(row.remaining.length,'mot')+' dans ta sélection'+
      (row.total<plan.count && row.total?' · quota ajusté':''):
      'Série · '+st.streak+' '+plural(st.streak,'jour');
    get('.goal-note').textContent=type==='level'?
      'Rythme estimé chaque matin depuis A1. Une réussite sans aide par objectif, autoévaluation comprise. Niveau non certifié.':
      type==='words'?'Un mot compte une fois, au premier quiz ou rappel réussi sans aide. Les coches et les expressions ne comptent pas.':
      'Une réponse par essai, même en révision. Ta série augmente au maximum une fois par jour.';
  }
  function choose(next){
    type=next;
    const timed=type==='level';
    for(const b of dialog.querySelectorAll('.goal-method button'))b.setAttribute('aria-pressed',String(b.value===type));
    trip.enable(type==='trip');
    get('.quantity-goal').hidden=qty.disabled=timed || type==='trip';
    get('.level-goal').hidden=level.disabled=deadline.disabled=!timed;
    themes.hidden=type!=='words';
    if(themes.hidden)themes.open=false;
    if(!qty.disabled)qty.value=values[type];
    get('[for=daily-number]').textContent=type==='answers'?'Réponses par jour':'Nouveaux mots par jour';
    update();
  }
  for(const b of dialog.querySelectorAll('.goal-method button'))b.onclick=()=>choose(b.value);
  qty.oninput=()=>{values[type]=qty.value;update()};
  for(const [i,b] of [...dialog.querySelectorAll('.goal-stepper button')].entries()){
    b.onclick=()=>{if(i)qty.stepUp();else qty.stepDown();qty.oninput()};
  }
  level.onchange=deadline.oninput=update;
  get('form').onsubmit=e=>{
    e.preventDefault();
    if(document.activeElement===search || submit.disabled)return;
    const plan=draft();
    if(type==='level' && plan.by<today()){update();return}
    if(type==='trip' && !trip.valid(plan)){update();return}
    if(changed(plan)){
      const before=st.settings.learningGoal,amount=st.settings.goal;
      const stored=st.settings.savedTrip;
      const history=st.settings.practiceDays;
      if(type==='trip'){
        const old=before?.type==='trip'?before:stored;
        if(old?.slots && old.slots!==plan.slots){
          st.settings.practiceDays=structuredClone(history || {});
          archiveDays(st,old,plan);
        }
        delete st.settings.savedTrip;
      }
      else if(before?.type==='trip')st.settings.savedTrip=before;
      if(type==='answers'){
        st.settings.goal=plan.count;
        delete st.settings.learningGoal;
      }else st.settings.learningGoal=plan;
      if(save({staged:true})===false){
        st.settings.goal=amount;
        if(history)st.settings.practiceDays=history;
        else delete st.settings.practiceDays;
        if(stored)st.settings.savedTrip=stored;
        else delete st.settings.savedTrip;
        if(before)st.settings.learningGoal=before;
        else delete st.settings.learningGoal;
        alert.textContent='Sauvegarde impossible. Réessaie.';
        return;
      }
      render();
      close();
      return;
    }
    if(type==='trip'){
      if(!agendaOnly){
        if(settings)close();
        else setAgenda(true);
        return;
      }
      const {queue}=tripPace(st,plan);
      if(queue.length)launchTrip(queue);
      else close();
      return;
    }
    close();
    if(settings || progressToday(st,plan).finished)return;
    if(type==='answers')byId('next-step').click();
    else if(type==='words')startWords(st,save,plan);
    else import('./independent-ui.js').then(m=>m.openObjectives(st,false,plan));
  };
  function refreshDate(){
    rollDay(st);
    deadline.min=today();
    // Recalculate from the current inputs, keeping any unsubmitted draft.
    update();
  }
  dialog.addEventListener('daychange',refreshDate);
  rollDay(st);
  choose(mode);
  function setAgenda(show){
    if(agendaOnly!==show){
      agendaOnly=show;
      update();
    }
    const edit=get('.plan-edit');
    dialog.classList.toggle('agenda-only',show);
    get('#daily-heading').textContent=show?'Mon programme':'Mon objectif';
    edit.hidden=!show;
    get('.level-report').hidden=show;
    edit.textContent='Modifier le plan · '+shortDate(current.by);
    edit.onclick=()=>setAgenda(false);
    get('.daily-options').scrollTop=0;
    if(dialog.open)get(show?'.calendar-open':'.goal-method [aria-pressed=true]')?.focus({preventScroll:true});
  }
  if(agendaOnly)setAgenda(!get('.plan-day').hidden);
  dialog.showModal();
  if(returnDay)get('.calendar-open')?.click();
}
