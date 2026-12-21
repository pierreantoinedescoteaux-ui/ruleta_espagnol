import { lessons } from './rule-data.js';
import { assessRule, mixedRound, registerRule, ruleRound, ruleStats, shuffled } from './rule-engine.js';
import { voiceChoices, voiceInput, pauseVoice } from './voice-input.js';
import { playAnswer } from './playback.js';
import { sfx, speak } from './audio.js';
import { today } from './store.js';

const colors=['#ffcd45','#8fe0d1','#f9aeaa','#c6b8f7'];
const art={idad:'bridge',mente:'speed',llevar:'time',estar:'people',para:'link'};
const stages=['Découvrir','En pratique','En autonomie','Ancrée'];
function add(host,tag,text,cls){
  const node=document.createElement(tag);
  if(text)node.textContent=text;
  if(cls)node.className=cls;
  host.append(node);
  return node;
}
function button(host,text,cls,action){
  const b=add(host,'button',text,cls);
  b.type='button';
  b.onclick=action;
  return b;
}
function icon(host,id){
  const ns='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(ns,'svg');
  const use=document.createElementNS(ns,'use');
  use.setAttribute('href','assets/symbols.svg#'+id);
  svg.setAttribute('width',22);
  svg.setAttribute('height',22);
  svg.setAttribute('aria-hidden','true');
  svg.append(use);
  host.prepend(svg);
}
function visual(host,l){
  const image=add(host,'img','','rule-art');
  image.src='assets/topics/'+(art[l.id] || 'writing')+'.webp';
  image.alt='';
  host.style.setProperty('--spot',colors[lessons.indexOf(l)%colors.length]);
}
export function ruleButton(st,save,id,label='Règles'){
  const b=document.createElement('button');
  b.className='rule-launch';
  b.type='button';
  b.textContent=label;
  b.setAttribute('aria-haspopup','dialog');
  icon(b,'lightbulb');
  b.onclick=()=>openRules(st,save,id);
  return b;
}
export function openRules(st,save,id){
  pauseVoice();
  window.speechSynthesis?.cancel();
  const modal=add(document.body,'dialog','','lex-quiz rule-room');
  modal.setAttribute('aria-label','Règles');
  const header=add(modal,'header');
  const heading=add(header,'strong','Règles');
  const close=button(header,'×','',()=>modal.close());
  close.setAttribute('aria-label','Fermer');
  const body=add(modal,'div','','quiz-body');
  body.tabIndex=-1;
  let stop,round,position,points,misses,single,markHelp,correct;
  modal.addEventListener('studyhelp',()=>markHelp?.());
  function clear(title){
    stop?.();
    window.speechSynthesis?.cancel();
    heading.textContent=title;
    body.replaceChildren();
    body.focus({preventScroll:true});
    modal.scrollTop=0;
  }
  modal.onclose=()=>{
    stop?.();
    window.speechSynthesis?.cancel();
    modal.remove();
    document.dispatchEvent(new Event('reviewchange'));
  };
  function model(host,item){
    const box=add(host,'section','','rule-model');
    const listen=button(box,'','rule-listen',()=>speak(item.es,st.settings.rate));
    listen.setAttribute('aria-label','Écouter la phrase');
    icon(listen,'speaker-high');
    add(box,'b',item.es).lang='es';
    add(box,'span',item.fr);
  }
  function hub(){
    clear('Règles');
    const ready=lessons.filter(l=>ruleStats(st,l).level>=2);
    const banner=add(body,'div','','rule-banner');
    add(banner,'h2','Règles et astuces');
    add(banner,'small',ready.length+' / '+lessons.length+' en autonomie');
    if(ready.length>=2)button(body,'Mélanger les règles · '+ready.length,'quiz-next rule-mix',()=>start());
    else add(body,'small','Mélange dès 2 règles en autonomie.','rule-caption');
    const groups=Map.groupBy ? Map.groupBy(lessons,l=>l.group) :
      new Map(lessons.map(l=>[l.group,lessons.filter(x=>x.group===l.group)]));
    for(const [group,list] of groups){
      add(body,'h3',group,'quiz-label');
      for(const l of list){
        const stats=ruleStats(st,l);
        const row=button(body,'','rule-row',()=>sheet(l));
        row.dataset.lesson=l.id;
        visual(row,l);
        const copy=add(row,'span');
        add(copy,'b',l.title);
        add(copy,'small',stats.weak?stats.weak+' à revoir':stages[stats.level]);
        const steps=add(row,'span','','rule-meter');
        for(let i=1;i<=3;i++)add(steps,'i','',stats.level>=i?'filled':'');
        add(row,'span','›','rule-arrow');
      }
    }
  }
  function formula(host,l){
    const rail=add(host,'div','','rule-equation');
    for(const word of l.formula || []){
      if(rail.childElementCount)add(rail,'span','→');
      add(rail,'b',word);
    }
    const steps=add(host,'ol','','rule-steps');
    for(const text of l.steps)add(steps,'li',text);
  }
  function sheet(l){
    clear('Règles');
    button(body,'‹ Toutes les règles','rule-return',hub);
    const top=add(body,'div','','rule-heading');
    visual(top,l);
    add(top,'div',l.group,'quiz-label');
    add(top,'h2',l.title);
    formula(body,l);
    model(body,l.model);
    add(body,'p',l.boundary,'rule-boundary');
    const stats=ruleStats(st,l);
    if(stats.practiced)add(body,'small',stats.active+' / '+l.items.length+' sans aide · '+stages[stats.level],'rule-caption');
    button(body,'Pratiquer · 5 défis','quiz-next rule-start',()=>start(l));
    playAnswer(l.model.es);
  }
  function start(lesson,repeat){
    single=lesson;
    round=repeat || (lesson ? ruleRound(st,lesson) : mixedRound(st,lessons));
    if(!round.length)return hub();
    position=points=correct=0;
    misses=[];
    prompt();
  }
  function prompt(){
    if(position===round.length)return finish();
    const task=round[position];
    const {lesson,item,guided}=task;
    clear((single?'Défi':'Mélange')+' · '+(position+1)+' / '+round.length);
    const meter=add(body,'progress','','rule-progress');
    meter.max=round.length;
    meter.value=position;
    meter.setAttribute('aria-label','Défis terminés');
    add(body,'div',guided?'Avec les choix':'De mémoire','quiz-label');
    add(body,'h2',item.prompt,'rule-question').lang=lesson.type==='bridge'?'fr':'es';
    // In recall, ask for the meaning without leaking the suffix.
    const cue=guided ? item.cue : item.cue.replace(' en -mente','');
    add(body,'p',cue,'rule-cue');
    const work=add(body,'div','','rule-work');
    let aided=guided,answered=false;
    markHelp=()=>{if(!answered)aided=true};
    const help=add(body,'details','','rule-hint');
    function reveal(input,spoken=false){
      if(answered)return;
      answered=true;
      stop?.();
      const grade=assessRule(item,input,spoken);
      const success=grade==='exact';
      aided ||= help.open;
      const xp=registerRule(st,task,grade,{aided,spoken,day:today()});
      st.xp+=xp;
      points+=xp;
      if(success)correct++;
      if(!success || (aided && !guided))misses.push(task);
      save();
      work.remove();
      const status=add(body,'div','','rule-result'+(success?'':' retry'));
      status.setAttribute('role','status');
      add(status,'strong',success?(aided?'Bien vu':'¡Muy bien!')+' · +'+xp+' XP':grade==='accent'?'Presque · accent':'À retenir');
      if(input && !success)add(status,'small','Ta réponse · '+input);
      const solution=add(status,'b','','rule-solution');
      solution.lang='es';
      const end=lesson.ending;
      if(item.kind==='regular' && end && item.answer.endsWith(end)){
        solution.append(item.answer.slice(0,-end.length));
        add(solution,'mark',end);
      }else solution.textContent=item.answer;
      add(status,'p',item.why);
      model(body,item);
      const next=button(body,position+1===round.length?'Voir le bilan':'Continuer','quiz-next',()=>{position++;prompt()});
      next.focus({preventScroll:true});
      if(success){
        sfx.ok();
        window.dispatchEvent(new CustomEvent('answer-feedback',{detail:{right:true}}));
      }else sfx.miss();
      playAnswer(item.es);
    }
    function choices(){
      stop?.();
      aided=true;
      const pass=work.querySelector('.rule-pass');
      work.replaceChildren();
      const list=add(work,'div','','quiz-choices');
      const options=shuffled(item.choices).map(label=>button(list,label,'',()=>reveal(label)));
      options.forEach(b=>b.lang='es');
      stop=voiceChoices(work,options);
      if(pass)work.append(pass);
    }
    if(guided)choices();
    else{
      const form=add(work,'form','','rule-form');
      const input=add(form,'input');
      input.lang='es';
      input.autocomplete='off';
      input.autocapitalize='off';
      input.spellcheck=false;
      input.placeholder=item.prompt.includes('___')?'Complète en espagnol':'Ta réponse en espagnol';
      input.setAttribute('aria-label',input.placeholder);
      const submit=button(form,'→','rule-check',null);
      submit.type='submit';
      submit.setAttribute('aria-label','Vérifier');
      form.onsubmit=e=>{e.preventDefault();if(input.value.trim())reveal(input.value.trim())};
      const voice=add(form,'div','','rule-voice');
      stop=voiceInput(voice,(text,candidates)=>{
        input.value=text;
        const match=(candidates||[text]).find(t=>assessRule(item,t,true)==='exact');
        if(!match)return false;
        reveal(match,true);
        return true;
      },'es',true,{targets:[item.answer,...(item.accept||[])]});
      button(work,'Voir les choix','quiz-back',choices);
    }
    add(help,'summary','Revoir la règle');
    help.ontoggle=()=>{if(help.open && !answered){aided=true;pauseVoice()}};
    formula(help,lesson);
    button(work,'Je ne sais pas','quiz-back rule-pass',()=>reveal(''));
  }
  function finish(){
    clear('Bilan');
    const retry=misses.map(t=>({...t,guided:false}));
    add(body,'div','★  +'+points+' XP','rule-xp');
    add(body,'h2',correct+' / '+round.length+' réussis');
    for(const lesson of new Set(round.map(t=>t.lesson))){
      const stats=ruleStats(st,lesson);
      add(body,'b',lesson.title);
      add(body,'p',stats.active+' exemples sans aide · '+stages[stats.level],'rule-caption');
      if(stats.level===2)add(body,'p',stats.boundary?'Reviens un autre jour pour ancrer la règle.':'Applique aussi la règle à un cas particulier.','rule-caption');
    }
    if(retry.length)button(body,'Reprendre sans aide · '+retry.length,'quiz-next rule-retry',()=>start(single,retry));
    else sfx.fanfare();
    button(body,'Nouvelle série','quiz-next rule-again',()=>start(single));
    button(body,'Toutes les règles','quiz-back',hub);
  }
  modal.showModal();
  const lesson=lessons.find(l=>l.id===id);
  if(lesson)sheet(lesson);else hub();
  return modal;
}
