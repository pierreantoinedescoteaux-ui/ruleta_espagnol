import { creditUnit } from './trip-plan.js';
import { tourTicket } from './chiva.js';
import { playAnswer } from './playback.js';
import { observeSentence } from './sentence-memory.js';
import { today } from './store.js';
import { repairModel } from './repairs.js';
import { complete, sceneDone, selectScene, nextScene, queueReturn, returnTasks, finishReturn,
  journeys, newJourney, selectedJourney, sessionPlan, journeyFor, scoreScene } from './journey.js';
import { openFree, shell } from './free.js';
import { openSprint } from './sprint.js';
import { sprintAvailability } from './sprint-plan.js';
import { keyFor } from './stars.js';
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

// The picker, topic and vocabulary book all read the same saved route.
const launchers=new WeakMap();
function sceneRows(host,route,plan,open){
  for(const [i,scene] of route.stages.entries()){
    const done=plan && sceneDone(plan,i);
    const active=plan && !done && (plan.state.stage===i || plan.state.results[i]);
    const row=button(host,'','session-scene',()=>open(i));
    const mark=add(row,'span',done?'done':active?'active':'',done?'✓':i+1);
    mark.ariaHidden='true';
    add(row,'b','',scene.title);
    add(row,'small','',done?'Refaire':active?'Reprendre':'›');
  }
}
export function guidedLink(host,id,st){
  const route=journeys.find(j=>j.id===id);
  const start=launchers.get(st);
  if(!route || !start)return;
  const box=add(host,'details','guided-link');
  const summary=add(box,'summary','');
  picture(summary,route.art);
  add(summary,'b','',route.title);
  const counter=add(summary,'small','');
  const list=add(box,'div','');
  function draw(){
    const plan=journeyFor(st,id);
    const count=plan?route.stages.filter((_,i)=>sceneDone(plan,i)).length:0;
    counter.textContent=count+' / '+route.stages.length;
    counter.ariaLabel=count+' étapes terminées sur '+route.stages.length;
    list.replaceChildren();
    sceneRows(list,route,plan,i=>{
      const view=start(route,false,i);
      view.addEventListener('close',()=>{
        if(!box.isConnected)return;
        draw();
        list.children[i]?.focus({preventScroll:true});
      },{once:true});
    });
  }
  draw();
}

export function setupJourney(st,save,custom){
  const main=document.getElementById('session-start');
  const switcher=document.getElementById('session-pick');
  const review=document.getElementById('session-review');
  function refresh(){
    const current=selectedJourney(st);
    const plan=journeyFor(st,current.id);
    const replay=complete(plan);
    const paused=plan && !complete(plan) && sceneDone(plan,plan.state.stage);
    const i=paused?nextScene(plan):plan?.state.stage || 0;
    const due=[current,...journeys.filter(j=>j!==current)]
      .map(j=>journeyFor(st,j.id)).filter(Boolean)
      .map(p=>({plan:p,tasks:returnTasks(p,today())})).find(r=>r.tasks.length);
    review.hidden=!due;
    if(due){
      review.textContent='Revoir · '+due.plan.route.title+' · '+due.tasks.length+' échange'+(due.tasks.length>1?'s':'');
      review.onclick=()=>revisit(due.plan,due.tasks);
    }
    main.parentElement.hidden=!plan || complete(plan);
    main.replaceChildren();
    picture(main,current.art);
    const label=add(main,'span','');
    add(label,'small','',replay?'Nouvelle variante':plan?(paused?'Suite':'Reprendre'):'Ma séance · ≈ 20 min');
    add(label,'b','',complete(plan)?current.title:plan?current.stages[i].title:current.title);
    if(plan && !complete(plan)){
      const progress=add(label,'progress','');
      progress.max=plan.stages[i].tasks.length;
      progress.value=plan.state.results[i]?.length || 0;
      progress.ariaLabel='Étape en cours';
    }
    add(main,'i','').ariaHidden='true';
    main.onclick=()=>start(current,replay,paused?i:undefined);
  }
  launchers.set(st,start);
  switcher.onclick=()=>{
    const {dialog,body}=shell('Choisir ma séance','session-picker');
    for(const route of journeys){
      const existing=journeyFor(st,route.id);
      const group=add(body,'div','session-group');
      const resume=existing && !complete(existing) && sceneDone(existing,existing.state.stage)
        ? nextScene(existing) : undefined;
      const option=button(group,'','session-option',()=>{dialog.close();start(route,complete(existing),resume)});
      picture(option,route.art);
      const copy=add(option,'span','');
      add(copy,'b','',route.title);
      if(complete(existing))add(copy,'small','','Nouvelle variante');
      else if(existing)add(copy,'small','',resume===undefined?'Reprendre':'Suite');
      add(option,'i','','›');
      sceneRows(group,route,existing,i=>{
        dialog.close();
        start(route,false,i);
      });
      if(existing && custom){
        const cards=[...new Map(existing.stages.flatMap(s=>s.cards).map(c=>[keyFor(c.source || c),c])).values()];
        button(group,'Séance sur mesure · '+cards.length+' mots  ›','session-custom',()=>{
          custom(cards,route.title,()=>switcher.click(),()=>dialog.close());
        });
      }
    }
    dialog.showModal();
  };
  function revisit(owner,tasks){
    // A short round runs beside the saved scene. Only its individual
    // retrieval outcomes persist. Closing it never advances the main route.
    const state={stage:0,cursor:0,results:[],aided:!!tasks[0].item.aided};
    const round={route:owner.route,pack:owner.pack,state,
      stages:[{tasks,cards:[],scene:{title:owner.route.title}}]};
    const options=guidedSession(round,st,save,{reviewing:true});
    const view=openFree(owner.route.id,st,save,'mix',null,{journey:options});
    view.addEventListener('close',refresh,{once:true});
  }
  function start(route,replay=false,stage){
    const previous=journeyFor(st,route.id);
    // Replaying one completed scene must not rewind the saved route, its
    // next stage, pending returns or a partly answered question elsewhere.
    if(previous && !replay && Number.isInteger(stage) && previous.stages[stage] && sceneDone(previous,stage)){
      const state={stage:0,cursor:0,results:[],aided:false};
      const copy={...previous,stages:[previous.stages[stage]],state};
      const options=guidedSession(copy,st,save,{repeating:true});
      const view=openFree(route.id,st,save,'mix',null,{journey:options});
      view.addEventListener('close',refresh,{once:true});
      return view;
    }
    const plan=previous && !replay?previous:sessionPlan(st,newJourney(st,route.id,previous?(previous.state.cycle+1)%100000:0));
    if(replay && previous){
      returnTasks(previous,today());
      plan.state.returns=previous.state.returns;
    }
    selectScene(plan,stage);
    st.settings.sessionId=route.id;
    const sessions=Object.fromEntries(journeys.map(j=>[j.id,st.settings.sessions?.[j.id]]));
    sessions[route.id]=plan.state;
    st.settings.sessions=sessions;
    save();
    const options=guidedSession(plan,st,save,{
      replay:()=>start(route,true),revisit:tasks=>revisit(plan,tasks),refresh
    });
    const view=openFree(route.id,st,save,'mix',null,{journey:options});
    view.addEventListener('close',refresh,{once:true});
    return view;
  }
  document.getElementById('music-sprint').onclick=()=>{
    const {items,fresh}=memorySnapshot(st);
    openSprint({title:items.length?'Mes mots':'Premiers mots',items:items.length>=4?items:[...items,...fresh.slice(0,10)],studyPool:fresh},st,save);
  };
  return {refresh,open(id,stage){
    const route=journeys.find(j=>j.id===id);
    if(!route)return;
    const plan=journeyFor(st,id);
    if(stage===undefined && plan && !complete(plan) && sceneDone(plan,plan.state.stage))stage=nextScene(plan);
    return start(route,stage===undefined && complete(plan),stage);
  }};
}

// One session uses the existing free-practice renderer, speaking controls,
// assessor, corrections and scheduling. It only supplies the next task.
function guidedSession(plan,st,save,{replay,reviewing=false,revisit,repeating=false,refresh}){
  const {state,route,stages}=plan;
  let dialog,ask,title,progress,active;
  const repairs=new Set();
  function findRepairs(missed){
    const phrases=missed.filter(t=>t.row);
    for(const r of st.repairs){
      const model=repairModel(r);
      if(phrases.some(({row})=>row.fr===r.fr && [row.es,...row.alternatives || []].includes(model)))repairs.add(r);
    }
  }
  const change=()=>{
    pauseVoice();
    window.speechSynthesis?.cancel();
    save();
    ask();
  };
  function markHelp(){
    if(!active || state.aided)return;
    state.aided=true;
    if(reviewing)stages[0].tasks[state.cursor].item.aided=true;
    save();
  }
  let receipt;
  function commit(outcome){
    const result={right:'r',help:'a',miss:'m',self:'u',skip:'s'}[outcome];
    state.results[state.stage]=(state.results[state.stage] || '')+result;
    if(reviewing)finishReturn(stages[0].tasks[state.cursor].item,outcome,today());
    state.cursor++;
    if(!reviewing && sceneDone(plan,state.stage)){
      if(!repeating)queueReturn(plan,state.stage,today());
      if(/[ram]/.test(state.results[state.stage])){
        const credit=creditUnit(st,route.id);
        if(credit){
          receipt={stage:state.stage,credit};
          document.dispatchEvent(new Event('reviewchange'));
        }
      }
    }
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
    const scores=stages.map((_,n)=>scoreScene(plan,n));
    const parts=final?scores:[scores[i]];
    const sum=k=>parts.reduce((n,p)=>n+p[k],0);
    const earned=sum('spoken')+sum('recalled');
    const card=add(panel,'div','round-result session-score');
    if(receipt?.stage===i)add(card,'p','plan-earned',receipt.credit.won?'★ Journée réussie':'Séance du plan terminée');
    const xp=5*earned+2*sum('helped');
    if(xp)add(card,'div','round-stars','★ +'+xp+' XP');
    tourTicket(card);
    const finished=stages.filter((_,n)=>sceneDone(plan,n)).length;
    const count=(n,noun)=>n+' '+noun+(n>1?'s':'');
    add(card,'strong','',repeating?'Étape refaite':reviewing?'En situation':final?'Bilan de la séance':count(finished,'étape')+' sur '+stages.length);
    const counts=[];
    if(sum('spoken'))counts.push(count(sum('spoken'),'phrase'));
    if(sum('recalled'))counts.push(count(sum('recalled'),'mot'));
    if(counts.length)add(card,'p','',counts.join(' · ')+' sans aide');
    const missed=parts.flatMap(p=>p.missed);
    const notes=[sum('helped') && sum('helped')+' avec aide',sum('skipped') && sum('skipped')+(sum('skipped')===1?' question passée':' questions passées'),
      sum('ungraded') && sum('ungraded')+' hors score',
      missed.length && count(missed.length,'erreur')];
    if(notes.some(Boolean))add(card,'small','',notes.filter(Boolean).join(' · '));
    findRepairs(missed);
    if(reviewing || repeating){
      repairButton(panel,st,save,repairs);
      button(panel,'Terminer','quiz-next',()=>dialog.close());
      if(xp && st.settings.sound)sfx.fanfare();
      return;
    }
    const cards=stages.filter((_,n)=>sceneDone(plan,n)).flatMap(s=>s.cards);
    const timed=sprintAvailability(cards,st).timed;
    const sprint=()=>openSprint({title:route.title,items:cards},st,save);
    const next=nextScene(plan);
    if(!final)button(panel,'Suite · '+stages[next].scene.title,'quiz-next session-next',()=>{
      selectScene(plan,next);
      change();
    });
    const variants=returnTasks(plan,today(),true);
    if(variants.length){
      const tryAgain=button(panel,'Autrement · '+count(variants.length,'échange'),(final?'quiz-next':'quiz-back')+' session-variant',()=>{
        dialog.close();
        revisit(variants);
      });
      tryAgain.title='Répondre avec d’autres détails';
    }
    const misses=missed.filter(t=>t.type==='recall').map(t=>t.card);
    if(final && timed)button(panel,'♫ Sprint','quiz-back session-sprint',sprint);
    repairButton(panel,st,save,repairs);
    if(misses.length)button(panel,'Retrouver · '+count(misses.length,'mot'),'quiz-back',()=>openRecall(st,save,misses));
    if(final)button(panel,'Nouvelle variante',timed || variants.length?'quiz-back':'quiz-next',()=>{dialog.close();replay()});
    button(panel,final?'Terminer':'Pause','quiz-back',()=>{
      if(final){
        state.finished=true;
        const start=journeys.indexOf(route)+1;
        const order=[...journeys.slice(start),...journeys.slice(0,start)];
        const next=order.find(j=>!complete(journeyFor(st,j.id))) || order[0];
        st.settings.sessionId=next.id;
        save();
        // Native close events are queued. Do not expose a completed session
        // as resumable while returning focus to Home.
        refresh();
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
      title.textContent=group.scene.title;
      progress.max=group.tasks.length;
      progress.value=state.cursor;
      panel.removeAttribute('data-task');
      active=false;
      while(group.tasks[state.cursor]?.missing)commit('skip');
      if(state.cursor===group.tasks.length)return summary(panel);
      if(!state.previewed && group.tasks[state.cursor].section==='Mots' && group.cards.some(c=>needsIntro(st,c))){
        return preview(panel,group);
      }
      if(reviewing)state.aided=!!group.tasks[state.cursor].item.aided;
      active=true;
      return group.tasks[state.cursor];
    },
    prompt(panel,turn){
      panel.querySelector('.quiz-label').append(' · '+(state.cursor+1)+' / '+progress.max);
      if(turn.row?.cue){
        const speech=add(panel,'div','session-partner');
        const [es,fr]=turn.row.cue;
        observeSentence(st,es,{kind:'shown'});
        playAnswer(es);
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
        if(turn.intent){
          hint.firstChild.textContent='Voir la phrase';
          add(hint,'p','',turn.row.fr);
        }else if(pattern){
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
