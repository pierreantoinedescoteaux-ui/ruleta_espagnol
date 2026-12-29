import { shell, offerPreparation } from './free.js';
import { countPractice } from './store.js';
import { mountExchange } from './exchange-ui.js';
import { createMeeting, levels, lengths } from './meeting-engine.js';
import { prepareExchange } from './verb-prep.js';

function add(parent,tag,text='',name='') {
  const el=document.createElement(tag);
  el.className=name;
  el.textContent=text;
  parent.append(el);
  return el;
}

const goals=[
  'Fixer un jour et une heure.',
  'Choisir le lieu et proposer un autre plan.',
  'Négocier et rectifier un malentendu.',
  'Changer de programme et rectifier un malentendu.',
];

export function openMeeting(st,save) {
  const {body,dialog}=shell('Se revoir','free-round meeting');
  let {level,length}=st.settings.meeting || {};
  if(!Number.isInteger(level) || !levels[level])level=0;
  if(!lengths.includes(length))length=5;
  let dispose;
  dialog.addEventListener('close',()=>dispose?.(),{once:true});

  function configure(completed=false) {
    body.replaceChildren();
    dialog.scrollTop=0;
    if(completed)add(body,'div','✓ '+levels[level]+' · '+length+' / '+length,'quiz-label');
    const label=add(body,'label','','meeting-level');
    const choose=add(label,'select');
    choose.setAttribute('aria-label','Niveau');
    levels.forEach(name=>choose.add(new Option(name)));
    choose.selectedIndex=level;
    const goal=add(label,'span',goals[level]);
    const group=add(body,'fieldset','','meeting-length');
    add(group,'legend','Mes répliques');
    lengths.forEach(size=>{
      const label=add(group,'label');
      const radio=add(label,'input');
      radio.type='radio';
      radio.name='length';
      radio.value=String(size);
      radio.checked=length===size;
      radio.onchange=()=>{length=size};
      add(label,'span',String(size));
    });
    choose.onchange=()=>{
      level=choose.selectedIndex;
      goal.textContent=goals[level];
    };
    const start=add(body,'button',completed?'Autre rendez-vous':'Parler maintenant','quiz-next meeting-start');
    start.onclick=()=>{
      const {scene}=prepareExchange(random=>createMeeting({level,length,random,previous:st.settings.meeting?.indices}));
      st.settings.meeting={level,length,indices:scene.indices};
      save();
      body.replaceChildren();
      function begin(){
        dispose=mountExchange(body,scene,st,(_outcome,_hits,_misses,attempted)=>{
          if(attempted)countPractice(st);
          save();
          return ()=>configure(true);
        },undefined,undefined,save);
      }
      if(!offerPreparation(body,scene,st,save,begin))begin();
    };
    if(completed) {
      add(body,'button','Terminer','quiz-back').onclick=()=>dialog.close();
      start.focus({preventScroll:true});
    }
  }
  configure();
  dialog.showModal();
  return dialog;
}
