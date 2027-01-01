import { dayInfo,slotsFor } from './plan-days.js';
import { today,taskById } from './goal-calendar.js';
import { companionTopic } from './trip-sections.js';
import { miniature } from './topic-art.js';
import { addDays,tripPace } from './trip-plan.js';

const node=(tag,text='',cls='')=>{
  const n=document.createElement(tag);
  n.textContent=text;n.className=cls;
  return n;
};
const button=(text,fn,cls='')=>{
  const b=node('button',text,cls);
  b.type='button';b.onclick=fn;
  return b;
};
const date=(d,parts={day:'numeric',month:'short'})=>new Date(d+'T12:00:00').toLocaleDateString('fr-FR',parts);
const full=d=>date(d,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const title=x=>taskById(x.id)?.title;
const status=(x,day)=>{
  if(x.done)return x.done===x.day?'Réussi':(x.done<x.day?'En avance':'Rattrapé')+' · '+date(x.done);
  return x.day<day?'En retard':x.day===day?'À faire':'Prévu';
};
function lesson(x,day,agenda,start,links,st){
  const current=agenda?.slots.includes(x);
  const task=current && agenda.available(x);
  const identity=task || taskById(x.via || x.id);
  const topic=companionTopic(identity);
  const unit=topic && links?.topic(topic);
  const row=node('div','','plan-row');
  const started=current && identity && !x.done && st.settings.objectives?.[identity.id]?.retry;
  row.dataset.state=x.done?'done':started?'started':!task?'waiting':x.day<day?'late':'ready';
  // The image, unit title and situation share one real map destination.
  // Only the explicit challenge action can start an assessment.
  const b=unit?button('',unit.open,'plan-unit'):node('div');
  b.classList.add('plan-item');
  const name=node('span');
  name.append(node('span',unit?.title || title(x),'plan-title'));
  let note=status(x,day);
  if(x.done && x.via!==x.id)note+=' · '+taskById(x.via).title;
  else if(!x.done && !task && x.day<=day && agenda?.slots.includes(x))note+=' · '+(x.review?'rappel en attente':'à réessayer plus tard');
  else if(task && task.id!==x.id)note+=' · '+task.title;
  if(started)note=task?'En cours · '+(x.day<day?'En retard':'à reprendre'):'En cours · à réessayer plus tard';
  if(!x.done && agenda && !current)note='Ancien plan';
  if(x.original && x.original!==x.id)note+=' · initialement « '+taskById(x.original).title+' »';
  if(unit){
    b.setAttribute('aria-haspopup','dialog');
    b.append(miniature(topic));
    if(title(x)!==unit.title)name.append(node('small',title(x),'plan-situation'));
  }
  const state=node('small',note,'plan-state');
  const icon=node('b',x.done?'✓':started?'◐':x.review?'↻':'•');
  icon.ariaHidden='true';
  state.prepend(icon);
  name.append(state);
  b.append(name);
  if(unit)b.append(node('i','›'));
  row.append(b);
  if(task && start){
    const check=button('Défi',()=>start([task]),'plan-challenge');
    check.ariaLabel='Défi · '+task.title+' · '+note;
    check.setAttribute('aria-haspopup','dialog');
    row.append(check);
  }
  return row;
}

// Only explain the distinction where both destinations are offered.
function explainDay(list){
  if(list.querySelector('.plan-unit + .plan-challenge')){
    list.append(node('p','Ouvre l’unité pour t’entraîner. Réussis le défi pour valider l’étape.','plan-guide'));
  }
}

export function drawDay(host,st,plan,pace,start,links){
  const now=today(),agenda=pace.agenda,slots=slotsFor(plan,pace);
  const info=dayInfo(st,slots,now);
  host.replaceChildren();
  const top=node('div','','plan-top');
  const count=info.items.length?' · '+info.done+'/'+info.items.length:'';
  top.append(node('b','Défis du jour'+count),button('Calendrier  ›',()=>links.calendar(slots,agenda,start),'calendar-open'));
  host.append(top);
  const list=node('div','','plan-list');
  if(!info.items.length)list.append(node('p',pace.finished?'Plan terminé.':'Pas de séance attribuée aujourd’hui.'));
  for(const x of info.items)list.append(lesson(x,now,agenda,start,links,st));
  const extra=agenda?.list.filter(t=>!info.items.some(x=>agenda.available(x)===t)) || [];
  if(extra.length){
    const more=node('div','','plan-extra');
    more.append(node('b','Aussi dans ta séance'));
    for(const t of extra){
      const overdue=agenda.late.find(x=>agenda.available(x)===t);
      more.append(node('p',(overdue?'Rattrapage du '+date(overdue.day):'En plus')+' · '+t.title));
    }
    list.prepend(more);
  }
  explainDay(list);
  host.append(list);
  if(agenda?.late.length){
    const late=node('details','','plan-late');
    late.open=agenda.late.length<=2;
    late.append(node('summary','À rattraper · '+agenda.late.length));
    late.append(node('p','Chaque défi valide sa date d’origine.','catchup-note'));
    for(const x of agenda.late){
      const item=lesson(x,now,agenda,start,links,st);
      item.querySelector('.plan-state b').after(date(x.day)+' · ');
      late.append(item);
    }
    host.append(late);
  }
  if(start && !pace.queue.length && agenda?.next){
    host.append(button((agenda.catchup.includes(agenda.next)?'Rattraper':'Avancer')+' · '+agenda.next.title,()=>start([agenda.next]),'day-ahead'));
  }
}

export function openCalendar(st,slots=[],agenda,start,links,initialDay){
  let now=today(),selected=now;
  function refreshDate(){
    if(today()===now)return;
    const follow=selected===now;
    now=today();
    // Only the active trip can launch assignments. A saved history stays read-only.
    const plan=st.settings.learningGoal;
    if(start && plan?.type==='trip'){
      const pace=tripPace(st,plan,now);
      slots=slotsFor(plan,pace);
      agenda=pace.agenda;
    }
    draw(follow?now:selected,grid.contains(document.activeElement));
  }
  const dialog=node('dialog','','plan-calendar');
  dialog.setAttribute('closedby','any');
  dialog.ariaLabel='Calendrier de pratique';
  dialog.addEventListener('daychange',refreshDate);
  const head=node('div','','calendar-head');
  const close=button('×',()=>dialog.close());
  close.ariaLabel='Fermer le calendrier';
  head.append(node('strong','Mon calendrier'),button('Aujourd’hui',()=>{refreshDate();draw(now,true)}),close);
  const main=node('div','','calendar-scroll');
  const nav=node('div','','calendar-month');
  const month=node('b');
  month.setAttribute('aria-live','polite');
  const flip=delta=>{
    const d=new Date(selected+'T12:00:00');
    d.setMonth(d.getMonth()+delta,1);
    draw(today(d));
  };
  const prev=button('‹',()=>flip(-1)),next=button('›',()=>flip(1));
  prev.ariaLabel='Mois précédent';next.ariaLabel='Mois suivant';
  nav.append(prev,month,next);
  const grid=node('div','','calendar-grid');
  const key=node('div','','calendar-key');
  key.append(node('span','Pratiqué','ring-key'),node('span','Journée réussie','star-key'));
  const detail=node('div','','calendar-detail');
  detail.setAttribute('aria-live','polite');
  main.append(nav,grid,key,detail);
  dialog.append(head,main);
  function draw(day,focus=false){
    selected=day;
    const first=day.slice(0,7)+'-01';
    month.textContent=date(first,{month:'long',year:'numeric'});
    grid.replaceChildren();
    for(const c of 'LMMJVSD')grid.append(node('span',c));
    const lead=(new Date(first+'T12:00:00').getDay()+6)%7;
    for(let i=0;i<lead;i++)grid.append(node('span'));
    for(let d=first;d.slice(0,7)===day.slice(0,7);d=addDays(d,1)){
      const info=dayInfo(st,slots,d);
      const cell=button('',()=>draw(d,true));
      cell.dataset.day=d;
      cell.setAttribute('aria-pressed',String(d===day));
      if(d===now)cell.setAttribute('aria-current','date');
      const n=info.items.length;
      const caption=!n?'':info.complete?'★':info.done+'/'+n;
      cell.classList.toggle('practised',info.active);
      cell.classList.toggle('won',info.complete);
      cell.ariaLabel=[full(d),n?info.done+' sur '+n+' réussies':'',info.active?'Pratiqué':''].filter(Boolean).join(' · ');
      cell.append(node('b',String(Number(d.slice(-2)))),node('small',caption));
      grid.append(cell);
    }
    detail.replaceChildren(node('h3',(day===now?'Aujourd’hui · ':'')+date(day,{weekday:'short',day:'numeric',month:'long'})));
    const info=dayInfo(st,slots,day);
    const addTask=start?tasks=>{dialog.close();start(tasks,false,selected)}:null;
    if(info.items.length){
      detail.append(node('strong','Défis validés · '+info.done+' / '+info.items.length));
      for(const x of info.items)detail.append(lesson(x,now,agenda,addTask,links,st));
      explainDay(detail);
    }else detail.append(node('p','Aucune séance enregistrée pour cette date.'));
    if(day<=now){
      const {answers=0,tasks={}}=info.history||{};
      detail.append(node('strong','Pratique du jour'));
      if(!info.active)detail.append(node('p','Aucune activité enregistrée.'));
      for(const [id,n] of Object.entries(tasks)){
        detail.append(node('p',taskById(id).title+(n>1?' × '+n:'')));
      }
      if(answers)detail.append(node('p',answers+' réponse'+(answers>1?'s':'')+' en exercice'));
    }
    if(focus){
      const selectedButton=grid.querySelector('[aria-pressed=true]');
      selectedButton.focus({preventScroll:true});
      // On short phones the chosen date's first task can be below the fold.
      // Keep the date in view while exposing as much of its agenda as fits.
      const target=detail.querySelector('.plan-row') || detail;
      const edge=main.getBoundingClientRect();
      const delta=target.getBoundingClientRect().bottom-edge.bottom+8;
      if(delta>0)main.scrollTop+=Math.min(delta,Math.max(0,selectedButton.getBoundingClientRect().top-edge.top-5));
      else if(selectedButton.getBoundingClientRect().top<edge.top)selectedButton.scrollIntoView({block:'nearest'});
    }
  }
  draw(initialDay || now);
  document.body.append(dialog);
  dialog.onclose=()=>dialog.remove();
  dialog.showModal();
  if(initialDay)draw(initialDay,true);
  return dialog;
}
