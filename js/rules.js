import { gapError, renderCorrection } from './correction.js';
import { queueRepair } from './repairs.js';
import { repairButton } from './recall.js';
import { varyRule } from './example-rotation.js';
import { vocabularyFor, ruleWord } from './rule-words.js';
import { recordWord } from './review.js';
import { lessons } from './rule-data.js';
import { ruleGroups, groupRound, otherBase, assessRule, mixedRound, registerRule, ruleRound, ruleStats, shuffled } from './rule-engine.js';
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
export function openRules(st,save,id,resume){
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
  let stop,round,position,points,misses,repairs,single,markHelp,correct,group;
  const book=button(header,'','rule-book',()=>library());
  book.setAttribute('aria-label','Livre des règles');
  icon(book,'book-open');
  header.insertBefore(book,close);
  modal.addEventListener('studyhelp',()=>markHelp?.());
  function clear(title){
    stop?.();
    window.speechSynthesis?.cancel();
    book.hidden=title!=='Règles';
    heading.textContent=title;
    markHelp=null;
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
    for(const family of ruleGroups){
      const pool=lessons.filter(l=>family.types.includes(l.type));
      if(!pool.length)continue;
      const row=button(body,'','rule-family',()=>start(null,null,family));
      row.dataset.group=family.id;
      visual(row,pool[0]);
      const copy=add(row,'span');
      add(copy,'b',family.title);
      add(copy,'small',pool.map(l=>l.short || l.title).join('  ·  '));
      add(row,'span','›','rule-arrow');
    }
    if(ready.length>=2)button(body,'Mélanger · '+ready.length,'quiz-next rule-mix',()=>start());
    const learned=lessons.filter(l=>l.ending && ruleStats(st,l).level>=2);
    if(learned.length)vocabButton(learned);
  }
  function vocabButton(source){
    const cards=[...new Set(source.flatMap(l=>vocabularyFor(l,st)))];
    if(!cards.length)return false;
    const title=source.every(l=>l.type==='derive')?'Adjectifs':'Vocabulaire';
    button(body,title+' · '+cards.length,'quiz-next rule-vocab',async()=>{
      const [{openFree},{memoryPack}]=await Promise.all([import('./free.js'),import('./memory.js')]);
      if(!modal.open)return;
      const pack=memoryPack(st,cards,title);
      openFree(pack.id,st,save,'mix',{...pack,selectedModes:['words','recall']});
    });
    return true;
  }
  function library(){
    clear('Livre des règles');
    button(body,'‹ Pratique','rule-return',hub);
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
        if(stats.weak)add(copy,'small',stats.weak+' à revoir');
        row.setAttribute('aria-description',stages[stats.level]);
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
      const part=add(rail,'b',word);
      if((l.type!=='bridge' || word===l.formula.at(-1)) && word!=='motif')part.lang='es';
      if(l.type==='construction'){
        part.dataset.glossBefore=l.formula.slice(0,l.formula.indexOf(word)).join(' ')+' ';
        part.dataset.glossAfter=' '+l.formula.slice(l.formula.indexOf(word)+1).join(' ');
      }
    }
    const steps=add(host,'ol','','rule-steps');
    for(const text of l.steps)explain(add(steps,'li'),text,l);
  }
  // Mark Spanish spans inside otherwise French guidance.
  function explain(host,text,l){
    const terms=[...new Set([...(l.gloss||[]),...l.items.flatMap(i=>[i.answer,l.type==='bridge'?null:i.base])].filter(Boolean))];
    const parts=text.split(/(\p{L}+)/gu);
    for(const part of parts){
      if(terms.includes(part.toLowerCase())){
        const span=add(host,'span',part);
        span.lang='es';
        if(l.id==='llevar' && /^llev/i.test(part))span.dataset.glossAfter=' dos horas';
      }else host.append(part);
    }
  }
  function sheet(l){
    clear('Règles');
    button(body,'‹ Toutes les règles','rule-return',library);
    const top=add(body,'div','','rule-heading');
    visual(top,l);
    add(top,'div',l.group,'quiz-label');
    add(top,'h2',l.title);
    formula(body,l);
    model(body,l.model);
    explain(add(body,'p','','rule-boundary'),l.boundary,l);
    const stats=ruleStats(st,l);
    if(stats.practiced)add(body,'small',stats.active+' / '+l.items.length+' sans aide · '+stages[stats.level],'rule-caption');
    button(body,'Pratiquer · 5 défis','quiz-next rule-start',()=>start(l));
    playAnswer(l.model.es);
  }
  function start(lesson,repeat,family){
    group=family;
    single=lesson;
    round=repeat || (group ? groupRound(st,lessons,group) : lesson ? ruleRound(st,lesson) : mixedRound(st,lessons));
    if(!round.length)return hub();
    position=points=correct=0;
    misses=[];
    repairs=new Set();
    prompt();
  }
  function prompt(){
    if(position===round.length)return finish();
    const task=round[position];
    const {lesson,guided}=task;
    const item=varyRule(task.item,st.ruleProgress?.[lesson.id]?.[task.item.id]?.tries || 0);
    clear((single?'Défi':group?'Série':'Mélange')+' · '+(position+1)+' / '+round.length);
    const meter=add(body,'progress','','rule-progress');
    meter.max=round.length;
    meter.value=position;
    meter.setAttribute('aria-label','Défis terminés');
    add(body,'div',guided?'Avec les choix':'De mémoire','quiz-label');
    add(body,'h2',item.prompt,'rule-question').lang=lesson.type==='bridge'?'fr':'es';
    // In recall, ask for the meaning without leaking the suffix.
    const cue=guided ? item.cue : item.cue.replace(' en -mente','');
    explain(add(body,'p','','rule-cue'),cue,lesson);
    if(group && guided)model(body,lesson.model);
    const work=add(body,'div','','rule-work');
    let aided=guided,answered=false;
    markHelp=()=>{if(!answered)aided=true};
    const help=add(body,'details','','rule-hint');
    function reveal(input,spoken=false){
      if(answered)return;
      const confused=!guided && !aided && otherBase(task,input,lesson.items);
      if(confused){
        const base=ruleWord(lesson,item),other=ruleWord(lesson,confused);
        if(base && other){
          recordWord(st,base,'miss');
          save();
          aided=true;
          const note=add(work,'div','','rule-model');
          add(note,'b','Bonne forme, autre verbe.');
          for(const card of [other,base]){
            const p=add(note,'div');
            add(p,'strong',card.es).lang='es';
            p.append(' · '+card.fr);
          }
          work.prepend(note);
          const input=work.querySelector('input');
          if(input){input.value='';input.focus()}
          return;
        }
      }
      answered=true;
      stop?.();
      const grade=assessRule(item,input,spoken);
      const success=grade==='exact';
      aided ||= help.open;
      st.settings.lastGoal={kind:'rules',lesson:single?.id,group:group?.id,mixed:!single && !group};
      // Only an identifiable error outside the requested form can bypass
      // scoring. The repair keeps this turn’s exact duration and meaning.
      const other=!success && !guided && !spoken && item.prompt.includes('___') &&
        gapError(input,{gap:item.prompt,full:item.es});
      if(other){
        queueRepair(st,item.es,other.comparison,item.fr,repairs);
      }
      const xp=other?0:registerRule(st,task,grade,{aided,spoken,day:today()});
      st.xp+=xp;
      points+=xp;
      if(success)correct++;
      if(!other && (!success || (aided && !guided)))misses.push(task);
      save();
      work.remove();
      const status=add(body,'div','','rule-result'+(success?'':' retry'));
      status.setAttribute('role','status');
      if(other){
        add(status,'strong','Règle juste · phrase à revoir');
        renderCorrection(status,input,item.es);
        add(status,'p',item.fr);
      }else{
        add(status,'strong',success?(aided?'Bien vu':'¡Muy bien!')+' · +'+xp+' XP':grade==='accent'?'Presque · accent':'À retenir');
        if(input && !success)add(status,'small','Ta réponse · '+input);
        const solution=add(status,'b','','rule-solution');
        solution.lang='es';
        const end=lesson.ending;
        if(item.kind==='regular' && end && item.answer.endsWith(end)){
          solution.append(item.answer.slice(0,-end.length));
          add(solution,'mark',end);
        }else solution.textContent=item.answer;
        explain(add(status,'p'),item.why,lesson);
        model(body,item);
      }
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
    if(retry.length)button(body,'Reprendre sans aide · '+retry.length,'quiz-next rule-retry',()=>start(single,retry,group));
    else if(!repairs.size)sfx.fanfare();
    repairButton(body,st,save,repairs);
    const practiced=[...new Set(round.map(t=>t.lesson))];
    const ready=practiced.filter(l=>l.ending && ruleStats(st,l).level>=2);
    const redirected=ready.length && vocabButton(ready);
    button(body,'Nouvelle série',(redirected?'quiz-back':'quiz-next')+' rule-again',()=>start(single,null,group));
    button(body,'Toutes les règles','quiz-back',hub);
  }
  modal.showModal();
  const lesson=lessons.find(l=>l.id===id);
  if(resume)start(resume.lesson,null,resume.group);
  else if(lesson)sheet(lesson);else hub();
  return modal;
}
