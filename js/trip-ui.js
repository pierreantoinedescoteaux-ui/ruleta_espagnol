import { drawDay } from './plan-calendar.js';
import { defaultSections, sections } from './trip-sections.js';
import { draftTrip } from './trip-plan.js';
import { today, validPlan } from './goal-calendar.js';

const date=day=>new Date(day+'T12:00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'short'});
const node=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;return el};
export function tripSummary(row){
  return row.credit+' / '+row.target+' étapes';
}

export function tripEditor(st,dialog,current,update,start,links){
  const root=dialog.querySelector('.trip');
  const plan=current?.type==='trip'?current:null;
  const get=sel=>root.querySelector(sel);
  root.innerHTML=`
    <label class="trip-date"><span>Échéance<br><b></b></span><input type="date" required></label>
    <div class="trip-today">
      <strong></strong><p></p><small></small>
      <button type="button" class="trip-test"></button>
    </div>
    <div class="plan-day"></div>
    <details class="trip-scope"><summary></summary></details>
    <details class="trip-dates"><summary>Prévisions et repères</summary>
      <h3>Programme estimé</h3><div class="trip-agenda"></div>

      <h3>Plan initial · cumul</h3><ol></ol>
    </details>
    <details class="trip-custom"><summary>Défis personnels et notes</summary>
      <small>Un par section. Les coches restent séparées du score.</small><div class="trip-notes"></div>
    </details>
    <details class="trip-method"><summary>Rythme et validation</summary>
      <label>Min par séance ≈ <input type="number" min="1" max="60" required step="1" inputmode="numeric"></label>
      <label>Conversation en plus (min)<input class="trip-extra" type="number" min="0" max="120" required step="1" inputmode="numeric"></label>
      <p>Une séance = une situation, sa correction et une variante à improviser. Durée indicative, non chronométrée. Les autres leçons de la carte restent séparées. La conversation libre est facultative (0 pour la masquer). Le rythme s’ajuste au travail restant. Seul un changement de date ou de sélection recalcule les repères.</p>
      <p></p>
    </details>`;
  const deadline=get('[type=date]'),minutes=get('[type=number]'),extra=get('.trip-extra');
  const d=new Date(); d.setDate(d.getDate()+30);
  deadline.value=plan?.by || today(d);
  minutes.value=plan?.minutes || 5;
  extra.value=plan?(plan.extra??0):15;
  const controls=sections.map(group=>{
    const label=node('label',''),box=document.createElement('input');
    box.type='checkbox';
    box.checked=(plan?.groups || defaultSections).includes(group.id);
    label.append(box,node('span',group.title+' · '+group.goals.length));
    get('.trip-scope').append(label);
    const card=node('div','');
    const note=document.createElement('input'),tick=document.createElement('input');
    const saved=plan?.notes.find(n=>n.id===group.id);
    note.type='text';note.maxLength=180;note.placeholder='Ajouter un défi perso ou une note';
    note.ariaLabel='Note · '+group.title;
    note.value=saved?.text || '';
    tick.type='checkbox';tick.checked=!!saved?.checked;
    tick.ariaLabel='Défi personnel fait · '+group.title;
    const title=node('b',''),line=node('div','');
    note.oninput=()=>{tick.hidden=!note.value.trim();tick.checked=false};
    tick.hidden=!note.value.trim();
    line.append(note,tick);card.append(title,line);
    get('.trip-notes').append(card);
    return {group,box,note,tick,title,card};
  });
  root.oninput=update;
  const selection=()=>controls.filter(c=>c.box.checked);
  const draft=()=>draftTrip(st,{by:deadline.value,minutes:minutes.valueAsNumber,
    ...(plan?.extra===undefined && plan && extra.valueAsNumber===0?{}:{extra:extra.valueAsNumber}),
    groups:selection().map(c=>c.group.id),
    notes:controls.filter(c=>c.note.value.trim()).map(c=>({id:c.group.id,text:c.note.value,checked:c.tick.checked}))
  },plan);
  function render(value,row,dirty,agendaOnly){
    const test=get('.trip-test'), headline=get('strong'), caption=get('.trip-today p'), detail=get('small');
    const daily=get('.plan-day');
    get('.trip-date b').textContent=deadline.value?date(deadline.value):'';
    daily.hidden=!agendaOnly || !row || dirty;
    root.classList.toggle('scheduled',!daily.hidden);
    if(!daily.hidden)drawDay(daily,st,value,row,start,links);
    else daily.replaceChildren();
    test.hidden=true;
    caption.textContent=detail.textContent='';
    get('.trip-scope summary').textContent='Sections · '+selection().length;
    get('.trip-dates').hidden=get('.trip-custom').hidden=!row;
    if(!row){
      headline.textContent=!selection().length?'Choisis au moins une section.':!deadline.value || deadline.value<today()?
        'Choisis une date à partir d’aujourd’hui.':'Indique 1 à 60 min par séance et 0 à 120 min de conversation.';
      return;
    }
    const quota=Math.max(0,row.total-row.done);
    const paused=!row.done && !row.queue.length && !row.finished && row.nextDue;
    const waiting=row.agenda?.info.items.some(x=>!x.done) && !quota;
    headline.textContent=row.finished?'Objectif atteint':paused?'Prochain rappel · '+date(row.nextDue):
      quota?'Aujourd’hui · '+quota+' séance'+(quota>1?'s':'')+' ≈ '+quota*value.minutes+' min':waiting?'Suite en attente':'Journée réussie';
    caption.textContent=tripSummary(row)+' · '+row.status+(value.extra && !row.finished?' · + '+value.extra+' min de conversation':'');
    get('.trip-method summary').textContent='Rythme et validation · '+Math.min(row.required,row.checked)+'/'+row.required;
    detail.textContent=(!row.finished && row.readyBy>value.by?'Reporte au moins au '+date(row.readyBy)+' pour laisser le temps aux rappels. ':
      row.agenda?.late.length || row.balance<0?'Rythme ajusté sans retirer de défi. Tu peux changer la date. ':'')+
      (dirty && row.queue.length?'Suite · '+row.queue[0].title:'');
    if(agendaOnly && !dirty && !row.finished && row.exam.length){
      test.hidden=false;
      test.textContent='Mini-bilan · '+row.exam.length+' situation'+(row.exam.length>1?'s':'');
      test.onclick=()=>start(row.exam,true);
    }
    for(const {group,title,card,box} of controls){
      card.hidden=!box.checked;
      if(card.hidden)continue;
      const rows=row.groups.find(g=>g.id===group.id).rows;
      title.textContent=group.title+' · '+rows.filter(r=>r.pass).length+'/'+rows.length;
    }
    get('.trip-method p:last-child').textContent=row.passed+' / '+row.size+' réussis sans aide · '+Math.min(row.required,row.checked)+' / '+row.required+' confirmations. Confirme au moins 70 % des objectifs dans une autre situation après deux jours ou plus. Réponses libres autoévaluées.';
    const agenda=get('.trip-agenda');
    agenda.replaceChildren();
    for(const slot of row.schedule){
      const line=node('p','');
      line.append(node('b',date(slot.day)+' · '+slot.tasks.length*value.minutes+' min'),
        node('span',slot.tasks.map((task,i)=>(i<slot.reviews?'↻ ':'')+task.title).join(' · ')));
      agenda.append(line);
    }
    if(!row.finished)agenda.append(node('small','↻ Rappel dans une autre situation. Les dates supposent une réussite sans aide. Durées hors conversation libre.'));
    else agenda.append(node('p','Tous les défis sont validés.'));
    const timeline=get('ol');
    timeline.replaceChildren();
    for(const point of row.timeline){
      const li=node('li','');
      li.append(node('span',date(point.by)),node('b',point.target+' / '+row.target),
        node('span',row.credit>=point.target?'✓':point.by<today()?'En retard':''));
      timeline.append(li);
    }
    if(!row.timeline.length)timeline.append(node('li','Tous les repères étaient déjà atteints.'));
    if(!dirty && row.queue.length && row.queue.length===row.exam.length && row.queue.every((t,i)=>t===row.exam[i]))test.hidden=true;
  }
  return {draft,render,changed:value=>JSON.stringify(value)!==JSON.stringify(plan),
    enable:active=>{
      root.hidden=!active;
      for(const input of root.querySelectorAll('input'))input.disabled=!active;
    },
    valid:value=>validPlan(value) && (value.by>=today() || value.by===plan?.by)};
}
