import { stops, progressAt, pathState, pathTask, pathMatch, advancePath } from './path.js';
import { shell } from './free.js';
import { shuffle } from './flow.js';
import { topicArt } from './topic-art.js';
import { renderCorrection } from './correction.js';
import { voiceInput, pauseVoice } from './voice-input.js';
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
  const {pos,steps,turn}=pathState(st);
  const route=document.getElementById('cali-route');
  route.replaceChildren();
  const start=button(route,'',()=>openPath(st,save),'cali-start');
  const top=add(start,'span');
  add(top,'small','Parcours · Cali · '+steps.filter(s=>s.done).length+' / '+stops.length);
  add(top,'b',stops[pos].title);
  add(start,'i',turn?'Suite ›':'Parler ›');
  const list=add(route,'div','','cali-list');
  stops.forEach((s,i)=>{
    const b=button(list,'',()=>openPath(st,save,i));
    const image=add(b,'img');
    image.alt='';
    image.src=topicArt(s.topic);
    add(b,'span',s.short);
    if(pos===i)b.setAttribute('aria-current','step');
    if(steps[i].done)add(b,'i',steps[i].solo?'★':'✓').ariaLabel=steps[i].solo?'Sans aide':'Terminé';
    b.title=s.title;
  });
  start.setAttribute('aria-label',(turn?'Suite':'Parler')+' · '+stops[pos].title+' · Parcours de Cali');
}

export function openPath(st,save,index){
  const state=pathState(st);
  let pos=index??state.pos;
  let {turn,cycle}=progressAt(st,pos);
  const {dialog,body}=shell('Parler à Cali','cali');
  let stop,helped;
  const revealed=new Set();
  dialog.addEventListener('studyhelp',()=>{helped=true});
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
    dialog.querySelector('header strong').textContent=scene.short+' · '+(turn+1)+'/3';
    const track=add(body,'nav','','cali-steps');
    track.ariaLabel='Étapes de la phrase';
    ['Modèle','Blocs','De mémoire'].forEach((name,i)=>{
      const b=button(track,name,()=>{turn=i;ask()});
      if(turn===i){
        b.setAttribute('aria-current','step');
        b.disabled=true;
      }
    });
    const partner=add(body,'div','','partner');
    add(partner,'p',scene.prompt[0]).lang='es';
    add(partner,'small',scene.prompt[1]);
    const label=add(body,'div',turn===2?'Réponds en espagnol':'','quiz-label');
    add(body,'h2',fr);
    const work=add(body,'div','','cali-work');
    const result=add(body,'div');
    result.setAttribute('role','status');
    let submitted=false;
    const key=pos+'-'+cycle;
    helped=turn<2 || revealed.has(key);
    function answer(input,spoken=false){
      if(submitted)return;
      stop?.();
      if(!pathMatch(task,input,spoken)){
        helped=true;
        if(turn===2)revealed.add(key);
        result.replaceChildren();
        renderCorrection(result,input,es);
        button(result,'Réessayer',()=>{result.replaceChildren();assemble()},'quiz-next').focus();
        work.replaceChildren();
        playAnswer(es);
        return;
      }
      submitted=true;
      track.remove();
      const {next,xp,complete,count}=advancePath(st,pos,turn,cycle,!helped);
      save();
      work.replaceChildren();
      result.className='quiz-panel';
      add(result,'b',(turn===2 && !helped?'Sans aide':'¡Bien!')+' · +'+xp+' XP');
      add(result,'strong',es).lang='es';
      hear(result);
      const last=turn===2;
      if(last && complete)add(result,'small','Cali · '+count+' / '+stops.length+' sans aide');
      const go=button(body,last?((complete?'Rejouer':'Suite')+' · '+stops[next].title):'Continuer',()=>{
        ({pos,turn,cycle}=pathState(st));
        ask();
      },'quiz-next');
      if(last){
        go.dataset.advance='off';
        if(helped && next!==pos)button(body,'Autre phrase de mémoire',()=>{cycle=progressAt(st,pos).cycle;ask()},'quiz-back');
        button(body,'Terminer',()=>dialog.close(),'quiz-back');
      }
      go.focus({preventScroll:true});
      sfx.ok();
      playAnswer(es);
    }
    function hear(parent){
      button(parent,'Écouter',()=>{pauseVoice();speak(es,st.settings.rate)},'cali-hear');
    }
    function assemble(){
      stop?.();
      helped=true;
      if(turn===2)revealed.add(key);
      work.replaceChildren();
      if(turn===0){
        const model=add(work,'div','','cali-model');
        add(model,'b',es).lang='es';
        hear(model);
        playAnswer(es);
      }
      label.textContent=turn===0?'Répète ou assemble la réponse':'Assemble la réponse';
      if(turn===1 && task.cards.length>1){
        const clue=add(work,'div','','cali-clue');
        for(const card of task.cards.slice(-2)){
          const pair=add(clue,'div');
          add(pair,'b',card.es).lang='es';
          add(pair,'small',card.fr);
        }
      }
      const picked=add(work,'div','','cali-pick');
      const tray=add(work,'div','','cali-tray');
      const order=shuffle(bits);
      if(order.join()===bits.join())order.reverse();
      for(const piece of order){
        const b=button(tray,piece,()=>{
          pauseVoice();
          if(!b.hidden){
            b.hidden=true;
            const undo=button(picked,piece,()=>{
              undo.remove();
              b.hidden=false;
              verify.disabled=true;
            });
            undo.lang='es';
          }
          verify.disabled=picked.childElementCount!==bits.length;
        });
        b.lang='es';
      }
      const verify=button(work,'Vérifier',()=>answer([...picked.children].map(n=>n.textContent).join(' ')),'quiz-next');
      verify.disabled=true;
      listen(work);
    }
    function listen(container,field){
      stop=voiceInput(container,(text,candidates)=>{
        const match=(candidates || [text]).find(t=>pathMatch(task,t,true));
        if(!match){
          if(field)field.value=text;
          return false;
        }
        answer(match,true);
        return true;
      },'es',true,{targets:[es]});
    }
    if(turn<2)assemble();
    else{
      const form=add(work,'form');
      const input=add(form,'input');
      input.setAttribute('aria-label','Ta phrase en espagnol');
      input.lang='es';
      input.placeholder='Dis ou écris la phrase';
      input.autocomplete='off';
      input.spellcheck=false;
      const check=add(form,'button','→');
      check.ariaLabel='Vérifier';
      form.onsubmit=e=>{e.preventDefault();if(input.value.trim())answer(input.value.trim())};
      listen(form,input);
      button(work,'Voir les blocs',assemble,'quiz-back');
    }
  }
  ask();
  return dialog;
}
