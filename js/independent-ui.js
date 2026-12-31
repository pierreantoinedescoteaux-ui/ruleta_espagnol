import { observeGrammar } from './grammar-memory.js';
import { grammarGap } from './grammar-evidence.js';
import { tripPace } from './trip-plan.js';
import { extension } from './trip-sections.js';
import { today } from './goal-calendar.js';
import { competencies } from './competencies.js';
import { applications } from './independent-cases.js';
import { uses } from './verb-uses.js';
import { taskCorrection, recordTask, results, passed, nextTask, objectivePlan, levelPace } from './independent.js';
import { hasVoice, speak } from './audio.js';
import { save } from './store.js';
import { tagFeedback } from './feedback.js';
import { verbButton } from './verb-sheet.js';
import { TENSES } from './verbs.js';
import { observeSentence } from './sentence-memory.js';

const skills={listen:'Écouter',read:'Lire',interact:'Échanger',speak:'Parler',write:'Écrire'};
const el=(tag,text,cls)=>{
  const n=document.createElement(tag);
  if(text)n.textContent=text;
  if(cls)n.className=cls;
  return n;
};
function button(text,fn,cls=''){
  const b=el('button',text,cls);
  b.type='button';
  b.onclick=fn;
  return b;
}
function spanish(text){
  const p=el('p',text,'source');
  p.lang='es';
  return p;
}
export function openObjectives(st,verbs=false,plan=null,trip=null){
  const marks=[];
  let dayWon=false;
  const dialog=el('dialog',null,'goals');
  dialog.id='objectives';
  dialog.setAttribute('aria-labelledby','goal-title');
  const head=el('header'), title=el('h2');
  title.id='goal-title';
  const back=button('‹',()=>{window.speechSynthesis?.cancel();goBack()});
  back.ariaLabel='Retour';
  head.append(back,title);
  const body=el('div',null,'goals-body');
  dialog.append(head,body);
  document.body.append(dialog);
  const byBand=b=>competencies.filter(t=>t.band===b);
  let goBack,band=['A1','A2','B1'].find(b=>!objectivePlan(st,byBand(b)).done)||'B1';
  const close=()=>dialog.close();
  dialog.onclose=()=>{window.speechSynthesis?.cancel();dialog.remove();trip?.back?.()};
  dialog.oncancel=e=>{e.preventDefault();back.click()};
  function page(name,prev,section){
    title.textContent=name;
    goBack=prev;
    tagFeedback(dialog,{section});
    body.replaceChildren();delete body.dataset.task;
    body.scrollTop=0;
    if(dialog.open)back.focus({preventScroll:true});
  }
  function audio(es){
    const b=button('Écouter',()=>speak(es,st.settings.rate),'sound');
    b.hidden=!hasVoice();
    return b;
  }
  function progress(rows){
    const count=rows[0].skill==='form' ? rows.filter(t=>passed(st,t.id)).length : objectivePlan(st,rows).covered;
    return count+' / '+rows.length;
  }
  function row(name,count,fn){
    const r=button('',fn,'goal-row');
    r.append(el('b',name),el('span',count),el('i','›'));
    return r;
  }
  function hub(){
    page('Objectifs',close,'goals-'+band);
    const tabs=el('div',null,'goal-tabs');
    for(const b of ['A1','A2','B1']){
      const tab=button(b,()=>{band=b;hub()});
      tab.setAttribute('aria-pressed',String(band===b));
      tabs.append(tab);
    }
    const tasks=byBand(band),{next,delayed,covered}=objectivePlan(st,tasks);
    body.append(tabs,el('small',(band==='B1'?'Aperçu · ':'')+'Sans aide · '+progress(tasks)),
      button(next.title+'  ›',()=>tryTask(tasks,next,hub),'start'));
    for(const [id,label] of Object.entries(skills)){
      const subset=tasks.filter(t=>t.skill===id);
      body.append(row(label,progress(subset),()=>list(label,subset,hub)));
    }
    if(band!=='B1' && covered)body.append(el('small','Deux situations sur deux jours · '+delayed+' / '+tasks.length));
    body.append(el('small','Les réponses libres sont autoévaluées. Ces exercices ne certifient pas ton niveau.'),
      button('Verbes en contexte  ›',verbList));
  }
  function verbList(){
    page('Verbes en contexte',verbs?close:hub,'uses');
    for(const [i,name] of ['Bronze','Argent','Or'].entries()){
      body.append(el('h3',name,'tier tier-'+i));
      for(const use of uses.filter(u=>u.level===i+1)){
        const r=row(use.title,progress(use.tasks),()=>lesson(use));
        r.dataset.use=use.id;
        body.append(r);
      }
    }
  }
  function lesson(use){
    page(use.title,verbList,'use-'+use.id);
    const review=()=>lesson(use);
    body.append(el('small',use.name),el('p',use.rule),spanish(use.es),el('p',use.fr),audio(use.es),
      button('Pratiquer · '+progress(use.tasks),()=>tryTask(use.tasks,nextTask(st,use.tasks),review),'start'));
    if(Object.hasOwn(TENSES,use.id)){
      body.append(verbButton(use.tasks[0].lemma,{tense:use.id,label:'Tableau'}));
    }
  }
  function list(name,tasks,prev,second=!!objectivePlan(st,tasks).next.goal){
    const here=()=>list(name,tasks,prev,second);
    page(name+' · '+band,prev,'skill-'+tasks[0].skill);
    if(band!=='B1'){
      const tabs=el('div',null,'goal-tabs');
      for(const test of [false,true]){
        const tab=button(test?'Situation 2':'Situation 1',()=>list(name,tasks,prev,test));
        tab.setAttribute('aria-pressed',String(test===second));
        tab.dataset.set=test?'2':'1';
        tabs.append(tab);
      }
      body.append(tabs);
    }
    const rows=second?tasks.map(t=>applications.find(c=>c.goal===t.id)):tasks;
    for(const t of rows){
      const score=results(st,t.id);
      const item=row(t.title,score.retry?'À revoir':score.solo?'✓':score.self?'Auto ✓':'',()=>tryTask(tasks,t,here));
      item.dataset.item=t.id;
      body.append(item);
    }
  }
  function tryTask(tasks,t,prev,repeat=false,scheduled=false){
    if(scheduled)band=t.band;
    const form=t.skill==='form', listen=t.skill==='listen',receptive=listen||t.skill==='read';
    const oral=['interact','speak'].includes(t.skill);
    const activity=uses.find(u=>u.tasks.includes(t));
    page(trip?(trip.exam?'Mini-bilan':'Mon plan')+' · '+(marks.length+1)+' / '+tasks.length:form?t.title:band+' · '+skills[t.skill],prev,t.id);
    body.dataset.task=t.id;
    const box=el('div',null,'question');
    body.append(box);
    box.append(el('h3',t.task));
    const previous=st.settings.objectives?.[t.id];
    let helped=repeat || (!form && (previous?.shownOn===today() || previous?.assistedOn===today()));
    // A revealed transcript, translation or example stays assisted even
    // when the learner exits before submitting the answer.
    function noteExposure(container){
      const history=st.settings.objectives ??= {};
      history[t.id]={...previous,shownOn:today()};
      if(!save(st))container.append(el('small','Sauvegarde impossible sur cet appareil.'));
    }
    let comparing=false;
    function useHelp(){
      if(form || comparing || helped)return;
      helped=true;
      noteExposure(box);
    }
    if(t.input){
      if(!listen){
        const prompt=spanish(t.input);
        prompt.addEventListener('click',useHelp);
        box.append(prompt);
      }
      if(form)box.append(el('small',t.lemma));
      else{
        const play=audio(t.input);
        box.append(play);
        if(listen && play.hidden)box.append(el('small','Voix indisponible. La transcription reste accessible.'));
        if(listen && !play.hidden)play.click();
        const help=button(listen?'Transcription':'Traduction',()=>{
          useHelp();
          help.replaceWith(listen?spanish(t.input):el('p',t.translation));
        });
        box.append(help);
      }
    }
    const input=el(oral||t.skill==='write'?'textarea':'input');
    input.placeholder=receptive?'Réponse en français':form?'Forme en espagnol':'Ta réponse en espagnol';
    input.ariaLabel=input.placeholder;
    input.lang=receptive?'fr':'es';
    input.spellcheck=false;
    input.autocomplete='off';
    const actions=el('div',null,'goal-actions');
    const submit=button('Vérifier',()=>compare(false),'start');
    submit.disabled=true;
    input.oninput=()=>submit.disabled=!/[\p{L}\p{N}]/u.test(input.value);
    input.onkeydown=e=>{if(e.key==='Enter'&&input.tagName==='INPUT'&&!e.isComposing)submit.click()};
    actions.append(submit);
    if(oral)actions.append(button('J’ai répondu à voix haute',()=>compare(true)));
    actions.append(button('Voir un exemple',()=>{helped=true;compare(false)}));
    body.append(input,actions);
    function compare(spoken){
      comparing=true;
      const answer=input.value.trim();
      const {match,model}=taskCorrection(t,answer);
      const known=!spoken && match!=='compare';
      if(!answer)input.remove();
      input.disabled=true;
      const result=el('div',null,'comparison');
      result.setAttribute('role','status');
      const missedForm=repeat&&form&&!known;
      const heading=missedForm?'À revoir':helped?'Avec aide':known?(match==='accent'?'Correct · accent':'Correct'):form?'À revoir':'Un exemple';
      result.append(el('b',heading),spanish(model),audio(model));
      if(!form){
        result.append(el('p',receptive?t.model:t.solution));
        if(listen)result.append(spanish(t.input));
        if(t.translation)result.append(el('p',t.translation));
        result.append(el('p',t.check,'criterion'));
      }
      actions.replaceChildren(result);
      // An open response exposes the example before self-assessment. Closing
      // the sheet must not turn an immediate copy into independent evidence.
      const pending=!form && !known && !helped;
      if(pending)noteExposure(result);
      let marked=false;
      function finish(outcome){
        if(marked)return;
        marked=true;
        if(pending)delete st.settings.objectives[t.id].shownOn;
        const earned=recordTask(st,t.id,outcome,Date.now(),spoken || !!answer);
        dayWon ||= !!earned;
        if(outcome==='solo'&&!receptive){
          if(form)grammarGap(st,model,t.input,answer);
          else observeGrammar(st,answer,answer); // submitted alternative already verified
          observeSentence(st,model,{kind:'context',matched:answer});
        }
        if(!save(st))result.append(el('small','Sauvegarde impossible sur cet appareil.'));
        // Réessayer follows the revealed model, including for open responses.
        const again=()=>tryTask(tasks,t,prev,true,scheduled);
        document.dispatchEvent(new Event('wordschange'));
        if(trip){
          const prompt=extension(t);
          if(prompt && !trip.exam){
            const practice=el('div',null,'trip-extension');
            practice.append(el('b','À toi de varier'),el('p',prompt));
            if(listen)practice.append(audio(t.input));
            result.append(practice);
          }
          marks.push({title:t.title,ok:outcome==='solo'||outcome==='self'});
          const next=!dayWon && tasks[marks.length];
          const finishTrip=()=>{
            page(trip.exam?'Mini-bilan':'Mon plan',close,'trip-results');
            const pace=tripPace(st,st.settings.learningGoal);
            const complete=pace.agenda?.info.complete;
            if(dayWon){
              const prize=el('div',null,'day-prize');
              prize.setAttribute('role','status');
              prize.append(el('b','★'),el('h3','Bravo, journée réussie !'),
                el('p',pace.finished?'Ton plan est terminé.':'Toutes tes séances du jour sont faites.'));
              body.append(prize);
            }
            const review=el('details',null,'day-review');
            const score=marks.filter(m=>m.ok).length+' / '+marks.length+' sans aide';
            review.append(el('summary',score));
            for(const mark of marks)review.append(el('p',(mark.ok?'✓ ':'À revoir · ')+mark.title));
            review.open=!dayWon && !complete;
            body.append(review);
            if(complete || dayWon || trip.ahead){
              const leave=fn=>{
                trip.back=null;
                close();
                fn?.();
              };
              const ahead=pace.agenda?.next;
              if(ahead)body.append(button((pace.agenda.catchup.includes(ahead)?'Rattraper':'Avancer')+' · '+ahead.title,()=>{
                marks.length=0;dayWon=false;
                trip.ahead=true;trip.exam=false;
                tryTask([ahead],ahead,close);
              },'start'));
              else body.append(button('Continuer mon parcours',()=>leave(()=>document.getElementById('next-step').click()),'start'));
              const options=el('div',null,'goal-tabs');
              for(const [id,name] of [['memory-play','Mots'],['choose','Verbes'],['speaking','Parler']]){
                options.append(button(name,()=>leave(()=>document.getElementById(id).click())));
              }
              options.hidden=true;
              const free=button('Pratique libre',()=>{
                options.hidden=!options.hidden;
                free.setAttribute('aria-expanded',String(!options.hidden));
                if(!options.hidden)options.scrollIntoView({block:'nearest'});
              });
              free.setAttribute('aria-expanded','false');
              body.append(free,options,button('Arrêter ici',()=>leave()));
            }
            const view=button('Voir mon plan',()=>{
              if(trip.viewPlan)trip.back=trip.viewPlan;
              close();
            },complete?'day-link':'start');
            if(complete)body.querySelector('.day-prize')?.append(view);
            if(!view.parentNode)body.append(view);
          };
          actions.replaceChildren(result,button(next?'Suivant  ›':'Résultats',next?
            ()=>tryTask(tasks,next,close):finishTrip,'start'));
          return;
        }
        const scheduledTasks=scheduled && levelPace(st,plan);
        const {next,done}=scheduled ? {
          next:nextTask(st,scheduledTasks.todo,t.id),
          done:!scheduledTasks.todo.length || scheduledTasks.done>=scheduledTasks.total
        } : form
          ? {next:nextTask(st,tasks,t.id),done:tasks.every(x=>passed(st,x.id))}
          : objectivePlan(st,tasks,t.id);
        const leave=done || !next || next.id===t.id;
        const advance=button(leave?'Terminer':'Suivant  ›',leave?prev:()=>tryTask(tasks,next,prev,false,scheduled),outcome==='again'?'':'start');
        actions.replaceChildren(result,el('small',scheduled
          ? 'Aujourd’hui · '+scheduledTasks.done+' / '+scheduledTasks.total
          : 'Sans aide · '+progress(tasks)));
        if(outcome==='again'||outcome==='help')actions.append(button('Réessayer',again,outcome==='again'?'start':''));
        if(!leave && (outcome==='solo' || outcome==='self')){
          advance.dataset.advance='normal';
          const row=el('div');
          row.append(advance);
          actions.append(row);
        }else actions.append(advance);
        if(form&&outcome!=='solo')actions.append(button('Revoir la règle',()=>lesson(activity)));
      }
      if(missedForm)finish('again');
      else if(helped)finish('help');
      else if(known)finish('solo');
      else if(form)finish('again');
      else actions.append(button('Objectif atteint',()=>finish('self'),'start'),button('À revoir',()=>finish('again')));
      result.scrollIntoView({block:'nearest'});
    }
  }
  const pace=plan && levelPace(st,plan);
  if(trip)tryTask(trip.tasks,trip.tasks[0],close);
  else if(pace?.todo.length)tryTask(pace.todo,nextTask(st,pace.todo),close,false,true);
  else if(verbs)verbList();else hub();
  dialog.showModal();
}
