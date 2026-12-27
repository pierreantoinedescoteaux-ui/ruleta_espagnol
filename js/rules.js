import { rememberPair } from './similar.js';
import { tagFeedback } from './feedback.js';
import { gapError, renderCorrection } from './correction.js';
import { queueRepair } from './repairs.js';
import { repairButton } from './recall.js';
import { varyRule } from './example-rotation.js';
import { ruleWord } from './rule-words.js';
import { observe, recordWord } from './review.js';
import { progressiveHint } from './word-cue.js';
import { lessons } from './rule-data.js';
import { exchangeFor, otherReading } from './grammar-use.js';
import { adaptiveRule, finalExchange, grammarTurn, nextRule, ruleGroups, groupRound, otherBase, assessRule, mixedRound, registerRule, ruleRound, ruleStats, ruleExercise, ruleVocabulary, shuffled } from './rule-engine.js';
import { voiceInput, pauseVoice } from './voice-input.js';
import { playAnswer } from './playback.js';
import { sfx, speak } from './audio.js';
import { countPractice, today } from './store.js';

const colors=['#ffcd45','#8fe0d1','#f9aeaa','#c6b8f7'];
const stages=['Découvrir','En pratique','En autonomie','Ancrée'];
const comparisons={
  llevar:[
    ['Llevo dos horas estudiando.','J’étudie depuis deux heures.','Verbes réguliers · -ar → -ando, -er et -ir → -iendo'],
    ['Llevo dos horas sin estudiar.','Ça fait deux heures que je n’étudie pas.','Sans activité · sin + infinitif']
  ],
  estar:[
    ['Es una farmacia.','C’est une pharmacie.'],
    ['Hay una farmacia.','Il y a une pharmacie.'],
    ['La farmacia está aquí.','La pharmacie est ici.']
  ],
  para:[
    ['Gracias por venir.','Merci d’être venu.'],
    ['Estudio para aprender.','J’étudie pour apprendre.'],
    ['Es para ti.','C’est pour toi.']
  ]
};
function add(host,tag,text,cls){
  const node=document.createElement(tag);
  if(text)node.textContent=text;
  if(cls)node.className=cls;
  host.append(node);
  return node;
}
function shortList(host,entries){
  const list=add(host,'small','','rule-list');
  for(const text of entries){
    if(list.childElementCount)list.append(' · ');
    add(list,'span',text);
  }
  return list;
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
  image.src='assets/topics/'+(l.art || 'writing')+'.webp';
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
  let stop,round,position,points,misses,repairs,single,markHelp,correct,group,independent;
  const book=button(header,'','rule-book',()=>library());
  book.setAttribute('aria-label','Livre des règles');
  icon(book,'book-open');
  header.insertBefore(book,close);
  modal.addEventListener('studyhelp',()=>markHelp?.());
  function clear(title){
    tagFeedback(modal,{});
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
  function compareChoice(host,lesson,item,input){
    const reading=otherReading(item,input);
    if(reading){
      const note=add(host,'div','','rule-alternative');
      add(note,'b',reading.es).lang='es';
      note.append(' '+reading.fr);
      return;
    }
    const word=input.toLowerCase();
    if(lesson.type!=='contrast' || !item.choices.includes(word))return;
    const sample=comparisons[lesson.id]?.find(([es])=>es.toLowerCase().match(/\p{L}+/gu).includes(word));
    if(!sample || item.why.toLowerCase().match(/\p{L}+/gu).includes(word))return;
    const note=add(host,'div','','rule-alternative');
    note.append('À comparer · ');
    add(note,'b',sample[0]).lang='es';
    note.append(' '+sample[1]);
  }
  function hub(){
    clear('Règles');
    const pick=nextRule(st,lessons);
    const chosen=pick.lesson;
    const card=add(body,'div','','rule-pick');
    add(card,'small',pick.weak?'À revoir':pick.practiced?'Continuer':'À découvrir');
    add(card,'b',chosen.title);
    add(card,'p',chosen.model.es).lang='es';
    add(card,'span',chosen.model.fr);
    button(card,pick.weak?'Réviser':'Pratiquer','quiz-next rule-practice',()=>start(chosen));
    button(card,'Voir la règle','rule-preview',()=>sheet(chosen));
    const ready=lessons.filter(l=>ruleStats(st,l).level>=2);
    for(const family of ruleGroups){
      const pool=lessons.filter(l=>family.id==='usage'?adaptiveRule(l):family.types.includes(l.type));
      if(!pool.length)continue;
      const row=button(body,'','rule-family',()=>family.id==='usage'?library(family):start(null,null,family));
      row.dataset.group=family.id;
      visual(row,pool[0]);
      const copy=add(row,'span');
      if(family.id==='usage'){
        add(copy,'b',family.title);
        add(copy,'small','Prépositions · pronoms · accords');
      }else{
        add(copy,'b',family.id==='tricks'?'Former des mots':'Choisir le bon mot');
        add(copy,'small',family.id==='tricks'?'activité → actividad · -ción · -mente':'ser ou estar · por ou para · durée');
      }
      add(row,'span','›','rule-arrow');
    }
    button(body,'Les '+lessons.length+' règles','quiz-back rule-browse',()=>library());
    if(ready.length>=2)button(body,'Mélanger · '+ready.length,'quiz-next rule-mix',()=>start());
    const attempted=lessons.flatMap(lesson=>lesson.items
      .filter(item=>st.ruleProgress?.[lesson.id]?.[item.id]?.tries)
      .map(item=>({lesson,item})));
    vocabButton(attempted);
  }
  function vocabButton(tasks,summary=false){
    const {cards,focus,priority}=ruleVocabulary(st,tasks);
    if(!cards.length)return false;
    const title=summary?'Mots de la série':'Mots des règles';
    const launch=button(body,title+' · '+cards.length,(summary && (misses.length || repairs.size)?'quiz-back':'quiz-next')+' rule-vocab',async()=>{
      const [{openFree},{memoryPack}]=await Promise.all([import('./free.js'),import('./memory.js')]);
      if(!modal.open)return;
      const pack=memoryPack(st,cards,title);
      openFree(pack.id,st,save,'mix',{...pack,priority,selectedModes:['words','recall']});
    });
    if(summary){
      const ordered=[...focus,...cards.filter(c=>!focus.has(c))];
      shortList(launch,ordered.map(c=>c.es)).lang='es';
    }
    return true;
  }
  function library(family){
    clear(family?.title || 'Livre des règles');
    button(body,'‹ Pratique','rule-return',hub);
    const groups=new Map();
    if(family){
      button(body,'Série variée · 8 défis','quiz-next grammar-mix',()=>start(null,null,family));
      for(const [title,ids] of [
        ['Prépositions',['lieux','temps','para','regime']],
        ['Pronoms et verbes',['objets','reflexifs','gustar','auxiliaires']],
        ['Autres repères',['possessifs','accords','liens','expressions']]
      ])groups.set(title,ids.map(id=>lessons.find(l=>l.id===id)));
    }else for(const l of lessons){
      if(!groups.has(l.group))groups.set(l.group,[]);
      groups.get(l.group).push(l);
    }
    for(const [group,list] of groups){
      add(body,'h3',group,'quiz-label');
      for(const l of list){
        const stats=ruleStats(st,l);
        const row=button(body,'','rule-row',()=>sheet(l,family));
        row.dataset.lesson=l.id;
        visual(row,l);
        const copy=add(row,'span');
        add(copy,'b',l.title);
        add(copy,'small',l.model.es).lang='es';
        if(stats.weak)add(copy,'small',stats.weak+' à revoir');
        row.setAttribute('aria-description',stages[stats.level]);
        const steps=add(row,'span','','rule-meter');
        for(let i=1;i<=3;i++)add(steps,'i','',stats.level>=i?'filled':'');
        add(row,'span','›','rule-arrow');
      }
    }
  }
  function equation(host,l,compact=false){
    const rail=add(host,'div','','rule-equation');
    const parts=compact && l.type==='bridge' ? [l.formula[0],l.formula.at(-1)] : l.formula;
    for(const word of parts || []){
      if(rail.childElementCount)add(rail,'span','→');
      const part=add(rail,'b');
      const ending=word===l.formula.at(-1) ? l.ending : word===l.formula[0] ? l.sourceEnding : '';
      if(ending && word.endsWith(ending)){
        part.append(word.slice(0,-ending.length));
        add(part,'mark',ending);
      }else part.textContent=word;
      if((l.type!=='bridge' || word===l.formula.at(-1)) && word!=='motif')part.lang='es';
      if(l.type==='construction'){
        part.dataset.glossBefore=l.formula.slice(0,l.formula.indexOf(word)).join(' ')+' ';
        part.dataset.glossAfter=' '+l.formula.slice(l.formula.indexOf(word)+1).join(' ');
      }
    }
  }
  function guide(host,l,item){
    const box=add(host,'section','','rule-guide');
    const copy=add(box,'b');
    explain(copy,l.type==='usage'?item.why:l.guide || l.summary,l);
    if(comparisons[l.id]){
      for(const [es,fr,tip] of comparisons[l.id]){
        const line=add(box,'div','','rule-compare');
        add(line,'strong',es).lang='es';
        add(line,'span',fr);
        if(tip)add(line,'small',tip);
      }
    }else{
      if(l.type!=='usage')equation(box,l,true);
      const example=add(box,'small');
      add(example,'span',l.model.es).lang='es';
      example.append(' · '+l.model.fr);
    }
    return box;
  }
  function formula(host,l){
    if(!['contrast','usage'].includes(l.type))equation(host,l);
    const steps=add(host,'ol','','rule-steps');
    for(const text of l.steps)explain(add(steps,'li'),text,l);
  }
  function spanishTerm(node,lesson,term){
    node.lang='es';
    // An isolated noun like pregunta also has a verb reading.
    if(lesson.type==='bridge' && lesson.items.some(i=>i.answer===term.toLowerCase()))node.dataset.glossBefore='la ';
  }
  // Mark Spanish spans inside otherwise French guidance.
  function explain(host,text,l){
    if(l.type==='usage'){host.textContent=text;return}
    const terms=[...new Set([...(l.gloss||[]),...l.items.flatMap(i=>[i.answer,l.type==='bridge'?null:i.base])].filter(Boolean))];
    const parts=text.split(/(\p{L}+)/gu);
    for(const part of parts){
      if(terms.includes(part.toLowerCase())){
        const span=add(host,'span',part);
        spanishTerm(span,l,part);
        if(l.id==='llevar' && /^llev/i.test(part))span.dataset.glossAfter=' dos horas';
      }else host.append(part);
    }
  }
  function sheet(l,family){
    clear('Règles');
    tagFeedback(modal,{section:'lesson',rule:l.id});
    button(body,family?'‹ Grammaire en phrase':'‹ Toutes les règles','rule-return',()=>library(family));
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
    if(stats.practiced && adaptiveRule(l)){
      const task=exchangeFor(l);
      const row=st.ruleProgress?.[l.id]?.[task.item.id];
      button(body,row?.weak?'Reprendre en situation':'En situation','quiz-back rule-exchange',()=>start(l,[task]));
    }
    playAnswer(l.model.es);
  }
  function start(lesson,repeat,family){
    group=family;
    single=lesson;
    round=repeat || (group ? groupRound(st,lessons,group) : lesson ? ruleRound(st,lesson) : mixedRound(st,lessons));
    if(!round.length)return hub();
    position=points=correct=0;
    misses=[];
    independent=[];
    repairs=new Set();
    prompt();
  }
  function prompt(){
    if(position===round.length)return finish();
    const task=round[position];
    const {lesson}=task;
    const turn=grammarTurn(st,task);
    const guided=task.guided || turn.stage==='choice';
    let item=ruleExercise(varyRule(turn.item,st.ruleProgress?.[lesson.id]?.[task.item.id]?.tries || 0));
    const exchange=turn.stage==='exchange';
    const narrow=item.es===task.item.es?task.item:varyRule(task.item,st.ruleProgress?.[lesson.id]?.[task.item.id]?.tries || 0);
    const card=ruleWord(lesson,item);
    const pattern=!!lesson.ending;
    clear(exchange?'Défi final':(single?'Défi':group?'Série':'Mélange')+' · '+(position+1)+' / '+round.length);
    tagFeedback(modal,{section:'practice',rule:lesson.id,exercise:task.item.id,turn:position+1});
    const meter=add(body,'progress','','rule-progress');
    meter.max=round.length;
    meter.value=position;
    meter.setAttribute('aria-label','Défis terminés');
    const intro=guided && guide(body,lesson,item);
    const label=add(body,'div',exchange?'En situation · Réponds en une phrase':turn.stage==='choice'?'Choisis la bonne forme':turn.stage==='phrase'?'De mémoire · '+item.answer.split(' ').length+' mots':guided?'À toi':'De mémoire','quiz-label');
    label.dataset.stage=turn.stage;
    if(pattern){
      label.append(lesson.type==='bridge'?' · Trouve le nom':' · Forme l’adverbe');
      const base=add(body,'div','','rule-base');
      add(base,'b',item.base).lang=lesson.type==='bridge'?'fr':'es';
      if(lesson.type==='derive' && card)base.append(' · '+card.fr);
    }
    const question=add(body,'h2',item.partner || item.prompt,'rule-question');
    question.lang='es';
    if(exchange){
      question.classList.add('partner');
      const sound=button(question,'','rule-listen',()=>speak(item.partner,st.settings.rate));
      icon(sound,'speaker-high');
      sound.setAttribute('aria-label','Écouter la question');
      playAnswer(item.partner);
    }
    const cue=add(body,'p','','rule-cue');
    if(pattern)cue.textContent=item.fr;
    else explain(cue,item.cue,lesson);
    const work=add(body,'div','','rule-work');
    let aided=guided,answered=false;
    markHelp=()=>{if(!answered)aided=true};
    const help=add(body,'details','','rule-hint');
    function reveal(input,spoken=false){
      if(answered)return;
      const confused=!aided && otherBase({lesson,item},input,lesson.items);
      if(confused){
        const base=ruleWord(lesson,item),other=ruleWord(lesson,confused);
        if(base && other){
          rememberPair(st,base,other);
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
      // Keep accepted accent differences visible even when dictation
      // supplied a plain transcription. They are not independent recall.
      const grade=assessRule(item,input);
      const spelling=grade==='accent';
      const success=grade==='exact' || spelling;
      aided ||= help.open;
      st.settings.lastGoal={kind:'rules',lesson:single?.id,group:group?.id,mixed:!single && !group};
      // Only an identifiable error outside the requested form can bypass
      // scoring. The repair keeps this turn’s exact duration and meaning.
      // Reinsert a short chunk into its own frame before checking which word
      // failed. Do not infer a right answer from a lone fragment.
      const attempted=turn.stage==='phrase' && !aided &&
        input.trim().split(/\s+/).length===item.answer.split(' ').length
        ? item.prompt.replace('___',()=>input) : input;
      const other=!success && !spoken && item.prompt.includes('___') &&
        gapError(attempted,{gap:narrow.prompt,full:item.es});
      if(other){
        queueRepair(st,item.es,other.comparison,item.fr,repairs);
      }
      const xp=other?0:registerRule(st,task,spelling?'exact':grade,{aided:aided||spelling,spoken,day:today()});
      if(input?.trim())countPractice(st);
      // The bilingual example introduces the word. Only a separate word
      // exercise can establish its recall or move a vocabulary due date.
      if(card)observe(st,card,'shown');
      st.xp+=xp;
      points+=xp;
      if(exchange){
        task.passed=success || !!other;
        task.withHelp=aided;
      }
      else if(success || other)correct++;
      if(success && !aided && !spelling)independent.push(lesson);
      if(position+1===round.length){
        const bonus=finalExchange(st,round,independent);
        if(bonus)round.push(bonus);
      }
      if(!other && (!success || (aided && !guided)))misses.push(task);
      save();
      work.remove();
      help.remove();
      if(intro)intro.remove();
      label.remove();
      question.remove();
      cue.remove();
      const status=add(body,'div','','rule-result'+(success?'':' retry'));
      status.setAttribute('role','status');
      if(other){
        add(status,'strong','Règle juste · phrase à revoir');
        renderCorrection(status,attempted,item.es);
        add(status,'p',item.fr);
      }else{
        if(spelling)status.classList.add('accent-pass');
        add(status,'strong',spelling?'Accepté · attention à l’accent':success?(aided?'Bien vu · avec aide':'¡Muy bien!')+' · +'+xp+' XP':'À retenir');
        if(input && !success)add(status,'small','Ta réponse · '+input);
        const solution=add(status,'b','','rule-solution');
        spanishTerm(solution,lesson,item.answer);
        if(exchange)solution.hidden=true;
        const end=lesson.ending;
        if(end && item.answer.endsWith(end)){
          solution.append(item.answer.slice(0,-end.length));
          add(solution,'mark',end);
        }else solution.textContent=item.answer;
        explain(add(status,'p'),item.why,lesson);
        if(!success)compareChoice(status,lesson,item,input);
        model(body,item);
      }
      const next=button(body,position+1===round.length?'Voir le bilan':round[position+1].item.partner?'Défi bonus · En situation':'Continuer','quiz-next',()=>{position++;prompt()});
      if(adaptiveRule(lesson))next.dataset.advance='study';
      next.focus({preventScroll:true});
      if(success){
        sfx.ok();
        window.dispatchEvent(new CustomEvent('answer-feedback',{detail:{right:true}}));
      }else sfx.miss();
      playAnswer(item.es);
    }
    const form=add(work,'form','','rule-form');
    const input=add(form,'input');
    input.lang='es';
    input.autocomplete='off';
    input.autocapitalize='off';
    input.spellcheck=false;
    input.placeholder=exchange?'Ta réponse en espagnol':'Mot ou phrase';
    input.setAttribute('aria-label',exchange?input.placeholder:'Complète en espagnol avec le mot ou la phrase');
    const submit=button(form,'→','rule-check',null);
    submit.type='submit';
    submit.setAttribute('aria-label','Vérifier');
    form.onsubmit=e=>{e.preventDefault();if(input.value.trim())reveal(input.value.trim())};
    const voice=add(form,'div','','rule-voice');
    if(guided && group && lesson.type!=='usage')playAnswer(comparisons[lesson.id]?.[0][0] || lesson.model.es);
    stop=turn.stage==='choice'?null:voiceInput(voice,(text,candidates)=>{
      input.value=text;
      const match=(candidates||[text]).find(t=>assessRule(item,t,true)==='exact');
      if(!match)return false;
      reveal(match,true);
      return true;
    },'es',true,{targets:[item.answer,...(item.accept||[]),item.es]});
    const tools=add(work,'div','','rule-tools');
    const assist=button(tools,pattern?'Indice':'Voir les choix','quiz-back');
    function offerChoices(){
      aided=true;
      pauseVoice();
      assist.remove();
      work.querySelector('.rule-letters')?.remove();
      if(turn.stage==='phrase' || exchange){
        item=narrow;
        question.classList.remove('partner');
        question.textContent=item.prompt;
        label.textContent='Choisis la bonne forme';
        form.remove();
        stop?.();
      }
      const list=add(work,'div','','quiz-choices');
      for(const option of shuffled(item.choices))button(list,option,'',()=>reveal(option)).lang='es';
      work.prepend(list);
      list.firstChild.focus();
    }
    if(pattern){
      const clue=add(work,'div','','rule-letters');
      clue.setAttribute('role','status');
      progressiveHint(assist,clue,item.answer,()=>{
        aided=true;
        pauseVoice();
      },offerChoices);
    }else if(turn.stage==='choice'){
      stop?.();
      form.remove();
      offerChoices();
    }else assist.onclick=offerChoices;
    button(tools,'Je ne sais pas','quiz-back rule-pass',()=>reveal(''));
    add(help,'summary','Revoir la règle');
    help.ontoggle=()=>{if(help.open && !answered){aided=true;pauseVoice()}};
    formula(help,lesson);
    explain(add(help,'p','','rule-boundary'),lesson.boundary,lesson);
  }
  function finish(){
    clear('Bilan');
    const retry=misses.map(t=>({...t,guided:false,retry:true}));
    add(body,'div','★  +'+points+' XP','rule-xp');
    const main=round.filter(t=>!t.item.partner);
    const bonus=round.find(t=>t.item.partner);
    if(main.length)add(body,'h2',correct+' / '+main.length+(correct===1?' réussi':' réussis'));
    if(bonus)add(body,'b','En situation · '+(bonus.passed?(bonus.withHelp?'Avec aide':'Réussi'):'À reprendre'),'rule-caption');
    for(const lesson of new Set(round.map(t=>t.lesson))){
      const stats=ruleStats(st,lesson);
      add(body,'h3',lesson.title,'quiz-label');
      add(body,'p',stats.active+(stats.active===1?' exemple':' exemples')+' sans aide · '+stages[stats.level],'rule-caption');
      if(stats.level===2)add(body,'p',adaptiveRule(lesson) && stats.weak?'Reprends les erreurs sans aide.':adaptiveRule(lesson) && stats.active<4?'Vise quatre exemples sans aide.':stats.boundary?'Reviens un autre jour pour ancrer la règle.':'Applique aussi la règle à un cas particulier.','rule-caption');
    }
    if(retry.length)button(body,'Reprendre sans aide · '+retry.length,'quiz-next rule-retry',()=>start(single,retry,group));
    else if(!repairs.size)sfx.fanfare();
    repairButton(body,st,save,repairs);
    const redirected=vocabButton(round,true);
    button(body,'Nouvelle série',(redirected || retry.length || repairs.size?'quiz-back':'quiz-next')+' rule-again',()=>start(single,null,group));
    button(body,'Toutes les règles','quiz-back',hub);
  }
  modal.showModal();
  const lesson=lessons.find(l=>l.id===id);
  if(resume)start(resume.lesson,null,resume.group);
  else if(lesson)sheet(lesson);else hub();
  return modal;
}
