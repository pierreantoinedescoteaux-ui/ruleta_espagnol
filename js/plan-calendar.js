import { dayInfo,slotsFor } from './plan-days.js';
import { today,taskById } from './goal-calendar.js';
import { addDays } from './trip-plan.js';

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
function lesson(x,day,agenda,start){
  const task=agenda?.slots.includes(x) && agenda.available(x);
  const b=task && start?button('',()=>start([task])):node('div');
  b.className='plan-item';
  const name=node('span',title(x));
  let note=status(x,day);
  if(x.done && x.via!==x.id)note+=' · '+taskById(x.via).title;
  else if(!x.done && !task && x.day<=day && agenda?.slots.includes(x))note+=' · '+(x.review?'rappel en attente':'à réessayer plus tard');
  else if(task && task.id!==x.id)note+=' · '+task.title;
  if(!x.done && agenda && !agenda.slots.includes(x))note='Ancien plan';
  if(x.original && x.original!==x.id)note+=' · initialement « '+taskById(x.original).title+' »';
  name.append(node('small',note));
  b.append(node('b',x.done?'✓':x.review?'↻':'•'),name);
  if(task && start)b.append(node('i','›'));
  return b;
}

export function drawDay(host,st,plan,pace,start){
  const now=today(),agenda=pace.agenda,slots=slotsFor(plan,pace);
  const info=dayInfo(st,slots,now);
  host.replaceChildren();
  const top=node('div','','plan-top');
  const count=info.items.length?' · '+info.done+'/'+info.items.length:'';
  top.append(node('b','Prévu'+count),button('Calendrier  ›',()=>openCalendar(st,slots,agenda,start),'calendar-open'));
  host.append(top);
  const list=node('div','','plan-list');
  if(!info.items.length)list.append(node('p',pace.finished?'Plan terminé.':'Pas de séance attribuée aujourd’hui.'));
  for(const x of info.items)list.append(lesson(x,now,agenda,start));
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
  host.append(list);
  if(agenda?.late.length){
    const late=node('details','','plan-late');
    late.open=agenda.late.length<=2;
    late.append(node('summary','À rattraper · '+agenda.late.length));
    for(const x of agenda.late){
      const item=lesson(x,now,agenda,start);
      const note=item.querySelector('small');
      if(item.matches('button'))note.textContent=note.textContent.replace('En retard','Rattraper');
      note.prepend(date(x.day)+' · ');
      late.append(item);
    }
    host.append(late);
  }
  if(start && !pace.queue.length && agenda?.next){
    host.append(button((agenda.catchup.includes(agenda.next)?'Rattraper':'Avancer')+' · '+agenda.next.title,()=>start([agenda.next]),'day-ahead'));
  }
}

export function openCalendar(st,slots=[],agenda,start){
  const now=today();
  let selected=now;
  const dialog=node('dialog','','plan-calendar');
  dialog.ariaLabel='Calendrier de pratique';
  const head=node('div','','calendar-head');
  const close=button('×',()=>dialog.close());
  close.ariaLabel='Fermer le calendrier';
  head.append(node('strong','Mon calendrier'),button('Aujourd’hui',()=>draw(now,true)),close);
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
    detail.replaceChildren(node('h3',full(day)));
    const info=dayInfo(st,slots,day);
    const addTask=start?tasks=>{dialog.close();start(tasks)}:null;
    if(info.items.length){
      detail.append(node('strong','Programme · '+info.done+' / '+info.items.length));
      for(const x of info.items)detail.append(lesson(x,now,agenda,addTask));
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
    if(focus)grid.querySelector('[aria-pressed=true]').focus({preventScroll:true});
  }
  draw(now);
  document.body.append(dialog);
  dialog.onclose=()=>dialog.remove();
  dialog.showModal();
}
