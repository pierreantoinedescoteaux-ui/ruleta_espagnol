import { labels } from './mark-cycle.js';
import { stops } from './path.js';

const byId=id=>document.getElementById(id);
const seenKey='ruleta.guide.v1';
const topics=[
  ['meet','Je peux me présenter.','Je sais dire d’où je viens.'],
  ['invite','Je peux proposer une sortie.'],
  ['time','Je peux fixer une heure et un lieu.'],
  ['cafe','Je peux commander à boire et à manger.']
];
const skills=topics.flatMap(([id,...tasks])=>tasks.map(text=>({id,text})));
const levels=[
  ['Je débute','Quelques mots, pas encore de phrases.'],
  ['J’ai des bases','Je me présente et je comprends des questions simples.'],
  ['Je me débrouille','Je peux faire des projets et réagir à un imprévu.']
];
const startingAnswers=[[0,0,0,0,0],[1,1,2,2,2],[1,1,1,1,1]];
const element=(tag,text,cls)=>{
  const el=document.createElement(tag);
  if(text)el.textContent=text;
  if(cls)el.className=cls;
  return el;
};
function button(label,fn,cls=''){
  const b=element('button',label,cls);
  b.type='button';
  b.onclick=fn;
  return b;
}

// The sample and tentative answers belong to this dialog. They can select
// a real lesson but never write placement, a CEFR level or learning evidence.
export function startingPoint(answers){
  return skills.find((_,i)=>answers[i]!==1)?.id ?? 'meeting';
}
export function setupWelcome(firstVisit,openStop,openMeeting,openVerbs){
  const invite=byId('first-visit');
  // Keep visual and keyboard order identical. On a first visit let the trial
  // and the three practice choices come before the two suggested lessons.
  const doors=byId('doors');
  const homePosition=doors.previousElementSibling;
  const hide=()=>{
    if(invite.hidden)return;
    invite.hidden=true;
    homePosition.after(doors);
    try{localStorage.setItem(seenKey,'1')}catch{}
  };
  if(firstVisit && ['', '#accueil', '#compte'].includes(location.hash)){
    try{invite.hidden=!!localStorage.getItem(seenKey)}catch{}
  }
  if(!invite.hidden)invite.after(doors);
  invite.querySelector('.welcome-skip').onclick=()=>{
    hide();
    byId('next-step').focus({preventScroll:true});
  };
  invite.querySelector('.welcome-open').onclick=()=>open(0,true);
  invite.querySelector('.welcome-level').onclick=()=>open(1,true);
  // A deliberate choice on the home page also ends the invitation.
  byId('v-home').addEventListener('click',e=>{
    if(!invite.hidden && !invite.contains(e.target) &&
        e.target.closest('#next-step,#other-step,#topic-link,#doors button,.practice-list button,#more-paths button,#goal-open'))hide();
  },true);
  byId('welcome-settings').onclick=()=>open(2);
  function open(index=2,fromInvite=false){
    if(byId('welcome')?.open)return;
    hide();
    const dialog=element('dialog');
    dialog.id='welcome';
    dialog.setAttribute('aria-labelledby','welcome-title');
    dialog.innerHTML=`<div class="welcome-heading"><strong id="welcome-title">Découvrir Ruleta</strong>
      <button type="button" aria-label="Fermer le guide">×</button></div>
      <nav aria-label="Guide de Ruleta"></nav><div class="welcome-body"></div>`;
    const nav=dialog.querySelector('nav'),body=dialog.querySelector('.welcome-body');
    // Keep the guide behind a speaking exercise. Back peels off one
    // layer at a time without replacing the learner’s underlying route.
    const push=()=>history.pushState({...history.state,welcome:true},'');
    let activity,afterClose;
    function back(){
      if(activity?.open){
        activity.close();
        push();
      }else dialog.close();
    }
    const close=()=>dialog.close();
    dialog.querySelector('button').onclick=close;
    let level=-1,answers=[],reply=null;
    const launch=fn=>()=>{afterClose=fn;close()};
    const tap=id=>launch(()=>byId(id).click());
    const route=hash=>launch(()=>{location.hash=hash});
    const lesson=id=>()=>{activity=id==='meeting'?openMeeting():openStop(stops.findIndex(s=>s.id===id))};
    const row=(title,note,img,fn)=>{
      const b=button('',fn,'welcome-link');
      const art=element('img'),txt=element('span');
      art.alt='';art.src='assets/topics/'+img+'.webp';
      txt.append(element('b',title),element('small',note));
      b.append(art,txt,element('i','›'));
      return b;
    };
    const tabs=['Essai','Mon départ','Guide'].map((s,i)=>button(s,()=>show(i)));
    nav.append(...tabs);
    function show(i){
      for(const [j,b] of tabs.entries())b.setAttribute('aria-pressed',i===j);
      dialog.querySelector('.welcome-footer')?.remove();
      body.replaceChildren();
      [sample,placement,guide][i]();
      body.scrollTop=0;
      if(dialog.open)tabs[i].focus({preventScroll:true});
    }
    function sample(){
      const scene=element('div',null,'welcome-scene');
      scene.innerHTML=`<img src="assets/topics/coffee.webp" alt=""><div><small>CALI · AU CAFÉ</small><h2>Tu veux un café.</h2><span>Que dis-tu au serveur ?</span></div>`;
      const result=element('div',null,'welcome-result');
      result.setAttribute('role','status');
      const next=button('Pratiquer au café  ›',lesson('cafe'),'welcome-go');
      const choices=['Un café, por favor.','La cuenta, por favor.'].map((s,i)=>{
        const b=button(s,()=>{reply=i;paint()},'welcome-choice');
        b.lang='es';
        b.dataset.outcome=i?'retry':'correct';
        return b;
      });
      function paint(){
        for(const [i,b] of choices.entries())b.setAttribute('aria-pressed',i===reply);
        result.dataset.reply=reply===null?'start':reply===0?'right':'again';
        result.textContent=reply===null?'Essai libre · sans score':reply===0?
          '¡Bien! « Un café, s’il vous plaît. » Maintenant, propose de commander pour ton ami.':
          '« La cuenta » veut dire « l’addition ». Essaie de commander le café.';
        next.hidden=reply!==0;
      }
      body.append(scene,...choices,result,next,button('Choisir mon point de départ',()=>show(1),'welcome-alt'));
      paint();
    }
    function acquired(){
      const group=element('div',null,'welcome-acquired');
      group.append(element('small','Déjà des acquis à enregistrer ?'),
        button('Mots',tap('word-placement')),button('Verbes',launch(openVerbs)));
      return group;
    }
    function placement(){
      if(level===-1){
        body.append(element('h2','Où en es-tu ?'),element('p','Une suggestion pour commencer. Tes scores restent intacts.'));
        levels.forEach(([name,note],i)=>body.append(row(name,note,['pronouns','meet','friends'][i],()=>{
          level=i;answers=startingAnswers[i].slice();show(1);
        })));
        body.append(acquired());
        return;
      }
      const form=element('div',null,'welcome-checks');
      const next=button('',null,'welcome-go');
      const sync=()=>{
        const id=startingPoint(answers);
        next.textContent='Essayer · '+(stops.find(s=>s.id===id)?.title ?? 'Se revoir');
        next.onclick=lesson(id);
      };
      body.append(button('‹  '+levels[level][0],()=>{level=-1;show(1)},'welcome-alt'),
        element('p','Ajuste ces suggestions. On commence au premier doute, sans modifier tes acquis.'));
      skills.forEach(({text},i)=>{
        const group=element('fieldset');
        const options=['Non','Oui','Pas sûr'].map((label,j)=>{
          const b=button(label,()=>{
            answers[i]=j;
            options.forEach((o,k)=>o.setAttribute('aria-pressed',k===j));
            sync();
          });
          b.setAttribute('aria-pressed',answers[i]===j);
          return b;
        });
        group.append(element('legend',text),...options);form.append(group);
      });
      sync();
      body.append(form,acquired());
      const footer=element('div',null,'welcome-footer');
      footer.append(next);
      dialog.append(footer);
    }
    function guide(){
      const tips=element('details');
      tips.append(element('summary','Comment progresser ?'),
        element('p','Sur l’accueil, le bouton jaune suit ton parcours. Dans Parler, retrouve les phrases de Cali. Erreurs rassemble les points à revoir.'),
        element('p','Tu connais déjà un mot ? Touche plusieurs fois le cercle ○ pour choisir. '+labels.slice(1).join(' · ')+'. Une touche de plus retire la coche.'));
      body.append(tips,
        row('Essayer une phrase','Un café à Cali, sans score.','coffee',()=>show(0)),
        row('Choisir mon départ','Trouver une séance à mon niveau.','friends',()=>show(1)),
        row('Suivre la carte','Choisir une unité et viser le bronze.','colombia',route('#carte')),
        row('Lexique','Revoir mes mots et indiquer mes acquis.','writing',route('#lexique')),
        row('Mon objectif','Régler le rythme ou préparer un voyage.','clock',tap('goal-open')));

    }
    document.body.append(dialog);
    if(!history.state?.welcome)push();
    window.addEventListener('popstate',back);
    dialog.onclose=()=>{
      window.removeEventListener('popstate',back);
      dialog.remove();
      if(fromInvite && !afterClose && !document.querySelector('dialog[open]'))byId('next-step').focus({preventScroll:true});
      if(history.state?.welcome){
        if(afterClose)window.addEventListener('popstate',afterClose,{once:true});
        history.back();
      }else afterClose?.();
    };
    show(index);
    dialog.showModal();
    tabs[index].focus({preventScroll:true});
  }
  return open;
}
