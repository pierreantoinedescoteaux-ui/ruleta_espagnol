import { journeys, newJourney, selectedJourney, sessionPlan, journeyFor, scoreScene } from './journey.js';
import { openFree, shell } from './free.js';
import { openSprint } from './sprint.js';
import { sprintAvailability } from './sprint-plan.js';
import { memorySnapshot } from './memory.js';
import { needsIntro, observe } from './review.js';
import { pauseVoice } from './voice-input.js';
import { openRecall, repairButton } from './recall.js';
import { sfx, speak } from './audio.js';

function add(parent,tag,cls,text=''){
  const el=document.createElement(tag);
  el.className=cls;
  el.textContent=text;
  parent.append(el);
  return el;
}
function button(parent,label,cls,action){
  const el=add(parent,'button',cls,label);
  el.type='button';
  el.dataset.advance='off';
  el.onclick=action;
  return el;
}
const picture=(host,art)=>{
  const img=add(host,'img','');
  img.src='assets/topics/'+art+'.webp';
  img.alt='';
};
const complete=plan=>plan && plan.state.stage===plan.stages.length-1 &&
  plan.state.cursor===plan.stages.at(-1).tasks.length;

export function setupJourney(st,save){
  const main=document.getElementById('session-start');
  const switcher=document.getElementById('session-pick');
  function refresh(){
    const current=selectedJourney(st);
    const plan=journeyFor(st,current.id);
    const replay=complete(plan) && plan.state.finished;
    const i=plan?.state.stage || 0;
    main.replaceChildren();
    picture(main,current.art);
    const label=add(main,'span','');
    add(label,'small','',replay?'Nouvelle variante':complete(plan)?'Bilan de la séance':plan?'Reprendre · '+(i+1)+'/3':'Ma séance · ≈ 20 min');
    add(label,'b','',complete(plan)?current.title:plan?current.stages[i].title:current.title);
    if(plan && !complete(plan)){
      const progress=add(label,'progress','');
      progress.max=plan.stages[i].tasks.length;
      progress.value=plan.state.cursor;
      progress.ariaLabel='Étape en cours';
    }
    add(main,'i','').ariaHidden='true';
    main.onclick=()=>start(current,replay);
  }
  switcher.onclick=()=>{
    const {dialog,body}=shell('Choisir ma séance','session-picker');
    for(const route of journeys){
      const existing=journeyFor(st,route.id);
      const option=button(body,'','session-option',()=>{dialog.close();start(route,complete(existing))});
      picture(option,route.art);
      const copy=add(option,'span','');
      add(copy,'b','',route.title);
      add(copy,'small','',complete(existing)?'Nouvelle variante':existing?'Reprendre · '+route.stages[existing.state.stage].title:route.stages[0].title);
      add(option,'i','','›');
    }
    dialog.showModal();
  };
  function start(route,replay=false){
    const previous=journeyFor(st,route.id);
    const plan=previous && !replay?previous:sessionPlan(st,newJourney(st,route.id,previous?(previous.state.cycle+1)%100000:0));
    st.settings.sessionId=route.id;
    const sessions=Object.fromEntries(journeys.map(j=>[j.id,st.settings.sessions?.[j.id]]));
    sessions[route.id]=plan.state;
    st.settings.sessions=sessions;
    save();
    const options=guidedSession(plan,st,save,()=>start(route,true));
    const view=openFree(route.id,st,save,'mix',null,{journey:options});
    view.addEventListener('close',refresh,{once:true});
  }
  document.getElementById('music-sprint').onclick=()=>{
    const {items,fresh}=memorySnapshot(st);
    openSprint({title:items.length?'Mes mots':'Premiers mots',items:items.length>=4?items:[...items,...fresh.slice(0,10)],studyPool:fresh},st,save);
  };
  return {refresh,open(id){
    const route=journeys.find(j=>j.id===id);
    if(route)start(route,complete(journeyFor(st,id)));
  }};
}

// One session uses the existing free-practice renderer, speaking controls,
// assessor, corrections and scheduling. It only supplies the next task.
function guidedSession(plan,st,save,replay){
  const {state,route,stages}=plan;
  let dialog,ask,title,progress,active;
  const repairs=new Set();
  const change=()=>{
    pauseVoice();
    window.speechSynthesis?.cancel();
    save();
    ask();
  };
  function markHelp(){
    if(!active || state.aided)return;
    state.aided=true;
    save();
  }
  function commit(outcome){
    const result={right:'r',help:'a',miss:'m',self:'u',skip:'s'}[outcome];
    state.results[state.stage]=(state.results[state.stage] || '')+result;
    state.cursor++;
    state.aided=false;
    active=false;
    progress.value=state.cursor;
    save();
  }
  function skipRecall(tasks){
    let n=0;
    while(tasks[state.cursor+n]?.type==='recall')n++;
    state.results[state.stage]=(state.results[state.stage] || '')+'s'.repeat(n);
    state.cursor+=n;
    state.aided=false;
  }
  function summary(panel){
    const i=state.stage,final=complete(plan);
    const scores=stages.slice(0,i+1).map((_,n)=>scoreScene(plan,n));
    const parts=final?scores:[scores[i]];
    const sum=k=>parts.reduce((n,p)=>n+p[k],0);
    const earned=sum('spoken')+sum('recalled');
    const card=add(panel,'div','round-result session-score');
    const xp=5*earned+2*sum('helped');
    if(xp)add(card,'div','round-stars','★ +'+xp+' XP');
    add(card,'strong','',final?'Bilan de la séance':'Étape '+(i+1)+' / '+stages.length);
    const count=(n,noun)=>n+' '+noun+(n>1?'s':'');
    add(card,'p','',count(sum('spoken'),'phrase')+' · '+count(sum('recalled'),'mot')+' sans aide');
    const missed=parts.flatMap(p=>p.missed);
    const notes=[sum('helped') && sum('helped')+' avec aide',sum('skipped') && sum('skipped')+' passés',
      sum('ungraded') && sum('ungraded')+' hors score',
      missed.length && missed.length+' à revoir'];
    if(notes.some(Boolean))add(card,'small','',notes.filter(Boolean).join(' · '));
    const cards=stages.slice(0,i+1).flatMap(s=>s.cards);
    const timed=sprintAvailability(cards,st).timed;
    const sprint=()=>openSprint({title:route.title,items:cards},st,save);
    if(!final)button(panel,'Suite · '+stages[i+1].scene.title,'quiz-next session-next',()=>{
      state.stage++;
      state.cursor=0;
      state.previewed=false;
      change();
    });
    const misses=missed.filter(t=>t.type==='recall').map(t=>t.card);
    if(final && timed)button(panel,'♫ Sprint','quiz-next session-sprint',sprint);
    repairButton(panel,st,save,repairs);
    if(misses.length)button(panel,'Retrouver · '+count(misses.length,'mot'),'quiz-back',()=>openRecall(st,save,misses));
    if(final)button(panel,'Nouvelle variante',timed?'quiz-back':'quiz-next',()=>{dialog.close();replay()});
    button(panel,final?'Terminer':'Pause','quiz-back',()=>{
      if(final){
        state.finished=true;
        const start=journeys.indexOf(route)+1;
        const order=[...journeys.slice(start),...journeys.slice(0,start)];
        const next=order.find(j=>!complete(journeyFor(st,j.id))) || order[0];
        st.settings.sessionId=next.id;
        save();
      }
      dialog.close();
    });
    if(xp && st.settings.sound)sfx.fanfare();
  }
  function preview(panel,group){
    add(panel,'div','quiz-label','À utiliser dans tes phrases');
    const list=add(panel,'div','session-cards');
    for(const c of group.cards){
      const b=button(list,'','',()=>speak(c.es,st.settings.rate));
      add(b,'b','',c.es).lang='es';
      add(b,'span','',c.fr);
      add(b,'i','','♪').ariaHidden='true';
      observe(st,c,'shown');
    }
    // Save exposure here. The planned retrieval still has to be attempted.
    save();
    const begin=phrases=>{
      state.previewed=true;
      if(phrases)skipRecall(group.tasks);
      change();
    };
    button(panel,'De mémoire','quiz-next session-begin',()=>begin(false));
    button(panel,'Direct aux phrases','quiz-back fast-forward',()=>begin(true));
  }
  return {
    state,answer:commit,repairs,markHelp,
    mount(view,body,render){
      dialog=view;
      ask=render;
      dialog.classList.add('guided-session');
      dialog.addEventListener('studyhelp',markHelp);
      title=dialog.querySelector('header strong');
      progress=add(body,'progress','session-meter');
      progress.ariaLabel='Progression dans l’étape';
      return {setMode(){},setLevel(){},progress(){}};
    },
    current(panel){
      const group=stages[state.stage];
      title.textContent=(state.stage+1)+'/3 · '+group.scene.title;
      progress.max=group.tasks.length;
      progress.value=state.cursor;
      panel.removeAttribute('data-task');
      active=false;
      while(group.tasks[state.cursor]?.missing)commit('skip');
      if(state.cursor===group.tasks.length)return summary(panel);
      if(!state.previewed && group.tasks[state.cursor].section==='Mots' && group.cards.some(c=>needsIntro(st,c))){
        return preview(panel,group);
      }
      active=true;
      return group.tasks[state.cursor];
    },
    prompt(panel,turn){
      panel.querySelector('.quiz-label').append(' · '+(state.cursor+1)+' / '+progress.max);
      if(turn.row?.cue){
        const speech=add(panel,'div','session-partner');
        const [es,fr]=turn.row.cue;
        add(speech,'b','',es).lang='es';
        add(speech,'small','',fr);
        button(speech,'♪','',()=>{pauseVoice();speak(es,st.settings.rate)}).ariaLabel='Écouter la question';
      }
    },
    actions(panel,assist){
      const {tasks}=stages[state.stage];
      const turn=tasks[state.cursor];
      const tools=add(panel,'div','session-help');
      if(turn.row){
        const hint=add(tools,'details','');
        const {pattern,before,after}=turn.row;
        add(hint,'summary','',pattern?'Astuce':'Structure');
        if(pattern){
          add(hint,'b','',pattern[0]).lang='es';
          add(hint,'p','',pattern[1]);
        }else add(hint,'b','',before+'…'+after).lang='es';
        hint.ontoggle=()=>{if(hint.open && hint.isConnected){assist();markHelp()}};
      }else{
        button(tools,'Direct aux phrases','',()=>{
          skipRecall(tasks);
          change();
        });
      }
      button(tools,'Passer','',()=>{commit('skip');change()});
    },
    feedback(panel){panel.querySelector('.session-help')?.remove()}
  };
}
