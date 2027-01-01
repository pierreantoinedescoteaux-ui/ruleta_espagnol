import { tourLane, tourTicket } from './chiva.js';
import { tagFeedback } from './feedback.js';
import { stops, progressAt, pathState, pathTask, pathMatch, pathSolution, rememberPathAttempt, advancePath } from './path.js';
import { shell } from './free.js';
import { mountBlocks } from './blocks.js';
import { sentenceIssue, retryGap } from './coach.js';
import { showIssue } from './coach-ui.js';
import { topicArt } from './topic-art.js';
import { renderCorrection } from './correction.js';
import { answerControls, voiceInput, pauseVoice } from './voice-input.js';
import { observeSentence } from './sentence-memory.js';
import { playAnswer } from './playback.js';
import { speak, sfx } from './audio.js';

function add(parent,tag,text='',cls=''){
  const el=document.createElement(tag);
  el.className=cls;
  el.textContent=text;
  parent.append(el);
  return el;
}
function button(parent,text,fn,cls=''){
  const b=add(parent,'button',text,cls);
  b.type='button';
  b.onclick=fn;
  return b;
}
export function showPath(st,save){
  const {pos,turn,helped}=pathState(st);
  const route=document.getElementById('cali-route');
  const speaking=document.getElementById('speaking');
  const heading=document.getElementById('cali-heading');
  const resume=!!(turn || helped);
  heading.textContent=resume?'Reprendre à Cali':'Parcours en phrases';
  if(resume)route.parentElement.prepend(heading,route);
  else document.getElementById('meeting-start').before(heading,route);
  speaking.classList.toggle('in-progress',resume);
  speaking.ariaLabel=turn || helped?'Parler · Reprendre '+stops[pos].title:'Parler';
  renderPath(route,st,save);
}
export function renderPath(route,st,save){
  const {pos,steps,turn,helped}=pathState(st);
  const resume=!!(turn || helped);
  route.replaceChildren();
  const start=button(route,'',()=>openPath(st,save),'cali-start');
  const top=add(start,'span');
  add(top,'small',resume?'Phrase '+(turn+1)+' / 3':'Parcours · Cali · '+steps.filter(s=>s.done).length+' / '+stops.length);
  add(top,'b',stops[pos].title);
  const action=resume?'Reprendre':'Parler';
  add(start,'i',resume?'Suite ›':action+' ›');
  const list=add(route,'div','','cali-list');
  stops.forEach((s,i)=>{
    const b=button(list,'',()=>openPath(st,save,i));
    b.dataset.terms=[s.title,s.short,'Cali',...s.prompt].join(' ');
    const image=add(b,'img');
    image.alt='';
    image.src=topicArt(s.topic);
    add(b,'span',s.short);
    if(pos===i)b.setAttribute('aria-current','step');
    if(steps[i].done)add(b,'i',steps[i].solo?'★':'✓').ariaLabel=steps[i].solo?'Sans aide':'Terminé';
    b.title=s.title;
    b.ariaLabel=s.title+(steps[i].done?(steps[i].solo?' · Sans aide':' · Terminé'):'');
  });
  start.setAttribute('aria-label',action+' · '+stops[pos].title+' · Parcours de Cali');
}

export function openPath(st,save,index,{guided=false}={}){
  const state=pathState(st);
  let pos=index??state.pos;
  let {turn,cycle}=progressAt(st,pos);
  const {dialog,body}=shell('Parler à Cali','cali');
  let stop,remember;
  dialog.addEventListener('studyhelp',()=>remember?.(true));
  dialog.addEventListener('close',()=>{
    stop?.();
    document.dispatchEvent(new Event('reviewchange'));
  },{once:true});
  dialog.showModal();
  function ask(){
    stop?.();
    body.replaceChildren();
    dialog.scrollTop=0;
    const task=pathTask(pos,turn,cycle);
    const {bits,es,fr,stop:scene}=task;
    tagFeedback(dialog,{topic:scene.topic,scenario:scene.id,turn:turn+1});
    dialog.querySelector('header strong').textContent=scene.title+' · '+(turn+1)+'/3';
    tourLane(body);
    const partner=add(body,'div','','partner');
    add(partner,'p',scene.prompt[0]).lang='es';
    add(partner,'small',scene.prompt[1]);
    observeSentence(st,scene.prompt[0]);
    save();
    playAnswer(scene.prompt[0]);
    const label=add(body,'div','','quiz-label');
    add(body,'h2',fr);
    const work=add(body,'div','','cali-work');
    const result=add(body,'div');
    result.setAttribute('role','status');
    let submitted=false,draft='';
    const track=add(body,'nav','','cali-steps');
    track.ariaLabel='Façon de répondre';
    const modes=['De mémoire','Blocs','Modèle'];
    const controls=modes.map(name=>button(track,name,()=>choose(name)));
    remember=(helped=false)=>{
      if(!submitted && rememberPathAttempt(st,pos,helped))save();
    };
    function choose(mode,gap){
      stop?.();
      const field=work.querySelector('input');
      if(field && !work.querySelector('.cali-gap'))draft=field.value;
      result.replaceChildren();
      work.replaceChildren();
      controls.forEach((b,i)=>{
        const current=!gap && mode===modes[i];
        b.setAttribute('aria-pressed',String(current));
        b.disabled=current;
      });
      if(mode!=='De mémoire')remember(true);
      if(mode==='Blocs')assemble();
      else produce(gap,mode==='Modèle');
    }
    function answer(input,spoken=false){
      if(submitted)return;
      stop?.();
      const solution=pathSolution(task,input,spoken);
      if(!solution){
        remember(true);
        draft='';
        controls.forEach(b=>{b.disabled=false;b.setAttribute('aria-pressed','false')});
        result.replaceChildren();
        renderCorrection(result,input,es);
        const issue=sentenceIssue(task,input);
        showIssue(result,issue,true);
        const gap=retryGap(es,issue);
        button(result,gap?'Compléter la phrase':'Réessayer',()=>choose('De mémoire',gap),'quiz-next').focus();
        work.replaceChildren();
        playAnswer(es);
        return;
      }
      submitted=true;
      track.remove();
      const {next,xp,solo,complete,count}=advancePath(st,pos,turn,cycle,true,solution);
      save();
      work.replaceChildren();
      result.className='quiz-panel';
      add(result,'b',(solo?'Sans aide':'Avec aide')+' · +'+xp+' XP');
      add(result,'strong',solution).lang='es';
      hear(result,solution);
      const last=turn===2;
      if(last && complete)add(result,'small','Cali · '+count+' / '+stops.length+' sans aide');
      const go=button(body,last?((complete?'Rejouer':'Suite')+' · '+stops[next].title):'Continuer',()=>{
        ({pos,turn,cycle}=pathState(st));
        ask();
      },'quiz-next');
      if(last){
        tourTicket(body);
        go.dataset.advance='off';
        if(!solo && next!==pos)button(body,'Autre phrase de mémoire',()=>{({turn,cycle}=progressAt(st,pos));ask()},'quiz-back');
        button(body,'Terminer',()=>dialog.close(),'quiz-back');
      }
      go.focus({preventScroll:true});
      sfx.ok();
      playAnswer(solution);
    }
    function hear(parent,line){
      button(parent,'Écouter',()=>{pauseVoice();speak(line,st.settings.rate)},'cali-hear');
    }
    function assemble(){
      label.textContent='Assemble la réponse';
      if(task.cards.length>1){
        const clue=add(work,'div','','cali-clue');
        for(const card of task.cards.slice(-2)){
          const pair=add(clue,'div');
          add(pair,'b',card.es).lang='es';
          add(pair,'small',card.fr);
        }
      }
      mountBlocks(work,bits,answer);
      listen(work);
    }
    function listen(container,field,gap){
      stop=voiceInput(container,(text,candidates)=>{
        const match=(candidates || [text]).find(t=>pathMatch(task,t,true) || (gap && pathMatch(gap,t,true)));
        if(!match){
          remember();
          if(field)field.value=text;
          return false;
        }
        answer(gap && pathMatch(gap,match,true)?es:match,true);
        return true;
      },'es',!guided,{targets:gap?[gap.es,es]:[es]});
    }
    function produce(gap,model){
      label.textContent='Réponds en espagnol';
      if(model){
        label.textContent='Répète ou écris la réponse';
        const example=add(work,'div','','cali-model');
        add(example,'b',es).lang='es';
        hear(example,es);
        playAnswer(es);
      }
      if(gap){
        label.textContent='Complète en espagnol';
        add(work,'b',gap.prompt,'cali-gap').lang='es';
      }
      const form=add(work,'form');
      const input=add(form,'input');
      input.setAttribute('aria-label','Ta phrase en espagnol');
      input.lang='es';
      input.placeholder=gap?'Partie manquante ou phrase':'Dis ou écris la phrase';
      input.autocomplete='off';
      input.spellcheck=false;
      if(!gap)input.value=draft;
      input.addEventListener('input',()=>remember(),{once:true});
      const check=add(form,'button','Vérifier');
      answerControls(input,check);
      form.onsubmit=e=>{
        e.preventDefault();
        const text=input.value.trim();
        if(!text)return;
        if(gap && !pathMatch(task,text)){
          if(pathMatch(gap,text))answer(es);
          else answer(gap.prompt.replace('___',()=>text));
        }else answer(text);
      };
      listen(form,input,gap);
    }
    choose(guided && turn===0?'Blocs':'De mémoire');
  }
  ask();
  return dialog;
}
