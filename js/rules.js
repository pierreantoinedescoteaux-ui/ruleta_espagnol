import { unitFrame, removeFrame } from './medallion.js';
import {practice,practiceTurn} from './transfer-ui.js';
import { grammarMenu } from './grammar-menu.js';
import { drillRound,drillTurn,variants,eligible } from './grammar-drills.js';
import { decisionFor,labels } from './grammar-context.js';
import { useRecords,useScore,noteUse,showAdverb } from './grammar-memory.js';
import { scoreDetails } from './bilan.js';
import { tourLane, tourTicket } from './chiva.js';
import { rememberPair } from './similar.js';
import { tagFeedback } from './feedback.js';
import { gapError, renderCorrection } from './correction.js';
import { queueSlot } from './repair-practice.js';
import { queueRepair } from './repairs.js';
import { repairButton } from './recall.js';
import { varyRule } from './example-rotation.js';
import { ruleWord } from './rule-words.js';
import { observe, recordWord } from './review.js';
import { progressiveHint } from './word-cue.js';
import { lessons } from './rule-data.js';
import { grammarPath, ruleMatches } from './grammar-order.js';
import { bookmark, pendingRules } from './rule-session.js';
import { otherReading } from './grammar-use.js';
import { conversationTask, adaptiveRule, finalExchange, grammarTurn, nextRule, ruleGroups, groupRound, otherBase, assessRule, mixedRound, registerRule, ruleRound, ruleStats, ruleExercise, ruleVocabulary, shuffled } from './rule-engine.js';
import { answerControls, voiceInput, pauseVoice } from './voice-input.js';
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
    ['La farmacia está aquí.','La pharmacie est ici.','Au pluriel · Las llaves están aquí. Les clés sont ici.']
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
export function openRules(st,save,id,resume,requested,embedded,fromMap=false){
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
  let stop,round,position,points,misses,repairs,single,markHelp,correct,group,independent,mode;
  const book=button(header,'','rule-book',()=>library());
  book.setAttribute('aria-label','Livre des règles');
  icon(book,'book-open');
  header.insertBefore(book,close);
  modal.addEventListener('studyhelp',()=>markHelp?.());
  function clear(title){
    removeFrame(modal);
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
    if(embedded){embedded.done();return}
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
  function continueTransfer(){
    practiceTurn(st,save,{clear,body,add,button,hub,listen:fn=>{stop=fn},help:fn=>{markHelp=fn}});
  }
  function hub(){
    library(null,'',true);
  }
  function recommendations(){
    const pending=pendingRules(st.settings);
    const chosen=pending?.round[pending.position].lesson || nextRule(st,grammarPath).lesson;
    const pick=ruleStats(st,chosen);
    const card=add(body,'div','','rule-pick');
    add(card,'small',pending?'En cours · '+pending.position+' / '+pending.round.length:pick.weak?'À revoir':pick.practiced?'Continuer':'À découvrir');
    add(card,'b',pending?.group?.title || chosen.title);
    const example=chosen.model || pending.round[pending.position].item;
    if(!pending?.group?.scope){
      add(card,'p',example.es).lang='es';
      add(card,'span',example.fr);
    }
    button(card,pending?'Reprendre':pick.weak?'Réviser':'Pratiquer','quiz-next rule-practice',()=>pending?restore(pending):start(chosen));
    if(!pending?.group?.scope)button(card,'Voir la règle','rule-preview',()=>sheet(chosen));
    const upcoming=practice.next(st);
    if(upcoming){
      const link=button(body,'','rule-family transfer-start',continueTransfer);
      const caption=add(link,'span');
      add(caption,'b','Continuer en contexte');
      add(caption,'small',upcoming.topic || upcoming.name);
      add(link,'span','›','rule-arrow');
    }
    const ready=lessons.filter(l=>ruleStats(st,l).level>=2);
    const more=add(body,'details','','rule-more');
    add(more,'summary','Autres exercices');
    for(const family of ruleGroups){
      const pool=lessons.filter(l=>family.id==='usage'?adaptiveRule(l):family.types.includes(l.type));
      if(!pool.length)continue;
      const row=button(family.id==='usage'?body:more,'','rule-family',()=>family.id==='usage'?library(family):start(null,null,family));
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
    body.append(more);
    if(ready.length>=2)button(more,'Mélanger · '+ready.length,'quiz-next rule-mix',()=>start());
    const attempted=lessons.flatMap(lesson=>lesson.items
      .filter(item=>st.ruleProgress?.[lesson.id]?.[item.id]?.tries)
      .map(item=>({lesson,item})));
    vocabButton(attempted,false,more);
  }
  function vocabButton(tasks,summary=false,host=body){
    const {cards,focus,priority}=ruleVocabulary(st,tasks);
    if(!cards.length)return false;
    const title=summary?'Mots de la série':'Mots des règles';
    const launch=button(host,title+' · '+cards.length,(summary && (misses.length || repairs.size)?'quiz-back':'quiz-next')+' rule-vocab',async()=>{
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
  function library(family,query='',landing=false){
    clear(landing?'Règles':family?.title || 'Livre des règles');
    if(!landing)button(body,'‹ Règles','rule-return',hub);
    const filter=add(body,'input','','rule-filter');
    filter.type='search';
    filter.placeholder='Règles et exercices';
    filter.setAttribute('aria-label','Chercher une règle');
    filter.value=query;
    if(landing)recommendations();
    const picks=[...body.children].slice(1);
    const groups=new Map();
    const other='Autres règles';
    let searchUses;
    if(family || landing){
      const pending=pendingRules(st.settings);
      searchUses=grammarMenu(st,body,g=>g===pending?.group?restore(pending):start(null,null,g),pending);
    }
    if(family){
      for(const [title,ids] of [
        ['Prépositions',['lieux','temps','para','regime']],
        ['Questions et réponses',['questions','negation','liens']],
        ['Pronoms',['objets','reflexifs','gustar','impersonnel']],
        ['Noms et accords',['articles','possessifs','accords','comparer']],
        ['Verbes et expressions',['futur','auxiliaires','expressions']]
      ])groups.set(title,ids.map(id=>lessons.find(l=>l.id===id)));
      const listed=new Set([...groups.values()].flat());
      groups.set(other,lessons.filter(l=>!listed.has(l)));
    }else for(const l of lessons){
      if(!groups.has(l.group))groups.set(l.group,[]);
      groups.get(l.group).push(l);
    }
    const rows=[];
    for(const [group,list] of groups){
      const heading=add(body,'h3',group,'quiz-label');
      for(const l of list){
        const stats=ruleStats(st,l);
        const row=button(body,'','rule-row',()=>sheet(l,family,filter.value));
        rows.push({row,l,group,heading});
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
    const empty=add(body,'p','Aucune règle trouvée. Essaie un exemple en espagnol.','rule-caption');
    const results=landing?[...body.children].slice(1+picks.length):[];
    filter.oninput=()=>{
      const browsing=landing && !filter.value.trim();
      if(landing){
        for(const item of picks)item.hidden=!browsing;
        if(browsing){for(const node of results)node.remove();return}
        if(!results[0].isConnected)body.append(...results);
      }
      const sections=new Set();
      for(const {row,l,group,heading} of rows){
        row.hidden=family && group===other && !filter.value.trim() || !ruleMatches(l,filter.value,group);
        if(!row.hidden)sections.add(heading);
      }
      for(const {heading} of rows)heading.hidden=!sections.has(heading);
      const matches=searchUses?.(filter.value,sections.size>0);
      empty.hidden=sections.size>0 || !!matches;
    };
    filter.oninput();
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
      // A beginner should see a model of this exact choice. A different
      // form from the same chapter can point to the wrong answer.
      const sample=l.type==='usage'?l.items.find(i=>i.answer===item.answer && i.es!==item.es):l.model;
      if(sample){
        const example=add(box,'small');
        add(example,'span',sample.es).lang='es';
        example.append(' · '+sample.fr);
      }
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
  function sheet(l,family,query){
    clear('Règles');
    tagFeedback(modal,{section:'lesson',rule:l.id});
    button(body,family?'‹ Grammaire en phrase':'‹ Toutes les règles','rule-return',()=>library(family,query));
    const top=add(body,'div','','rule-heading');
    if(!fromMap)visual(top,l);
    add(top,'div',adaptiveRule(l)?'Grammaire':l.group,'quiz-label');
    add(top,'h2',l.title);
    formula(body,l);
    model(body,l.model);
    if(l.id==='mente' && showAdverb(st,l.model.es))save();
    explain(add(body,'p','','rule-boundary'),l.boundary,l);
    const stats=ruleStats(st,l);
    if(fromMap)unitFrame(modal,stats.active?stats.level:0,'assets/topics/'+(l.art || 'writing')+'.webp','✦');
    if(stats.practiced)add(body,'small',stats.active+' / '+l.items.length+' sans aide · '+stages[stats.level],'rule-caption');
    const pending=pendingRules(st.settings);
    const same=pending?.single===l;
    button(body,same?'Reprendre · '+pending.position+' / '+pending.round.length:'Pratiquer · 5 défis','quiz-next rule-start',()=>same?restore(pending):start(l));
    const task=conversationTask(st,l,today());
    const more=add(body,'details','','rule-more');
    add(more,'summary',task?'Quiz, mémoire ou dialogue':'Quiz ou mémoire');
    for(const [id,label] of [['guided','Quiz guidé'],['recall','De mémoire']]){
      button(more,label,'quiz-back',()=>start(l,null,null,id)).dataset.mode=id;
    }
    if(task){
      const row=st.ruleProgress?.[l.id]?.[task.item.id];
      button(more,row?.weak?'Reprendre en situation':'En situation','quiz-back rule-exchange',()=>start(l,[task]));
    }
    playAnswer(l.model.es);
  }
  function keep(index){
    if(embedded){save();return}
    const goal={kind:'rules',lesson:single?.id,group:group?.id,mixed:!single && !group};
    st.settings.lastGoal=goal;
    if(index<round.length){
      st.settings.ruleSession={goal,repairKeys:[...repairs].map(r=>r.cue+'|'+r.target),...bookmark(round,index,points,correct,misses,independent,mode)};
    }else{
      delete st.settings.ruleSession;
      if(single && !misses.length && !repairs.size && independent.length)
        st.settings.lastGoal={kind:'rules',lesson:nextRule(st,grammarPath).lesson.id};
    }
    save();
  }
  function restore(saved){
    ({group,single,round,position,points,correct,misses,independent,mode}=saved);
    repairs=new Set((st.repairs || []).filter(r=>saved.repairKeys.includes(r.cue+'|'+r.target)));
    keep(position);
    prompt();
  }
  function start(lesson,repeat,family,style='auto'){
    group=family;
    mode=style;
    single=lesson;
    round=repeat || (group?.scope ? drillRound(st,group.scope) : group ? groupRound(st,lessons,group) : lesson ? ruleRound(st,lesson) : mixedRound(st,lessons));
    if(!round.length)return hub();
    if(mode==='recall')for(const task of round)task.guided=false;
    position=points=correct=0;
    misses=[];
    independent=[];
    repairs=new Set();
    keep(0);
    prompt();
  }
  function prompt(){
    if(position===round.length)return finish();
    const task=round[position];
    const {lesson}=task;
    const needsHelp=position>=2 && !round[position-1].guided &&
      round.slice(position-2,position).every(t=>misses.includes(t));
    const turn=task.drill && !task.item.partner?drillTurn(st,{...task,mode,needsHelp}):grammarTurn(st,{...task,mode});
    if(task.drill && turn.stage==='choice')task.guided=true;
    const sentence=turn.stage==='sentence';
    const guided=turn.stage==='choice' || (turn.stage==='normal' && task.guided);
    let item=ruleExercise(varyRule(turn.item,st.ruleProgress?.[lesson.id]?.[task.item.id]?.tries || 0));
    const exchange=turn.stage==='exchange';
    const narrow=item.es===task.item.es?task.item:varyRule(task.item,st.ruleProgress?.[lesson.id]?.[task.item.id]?.tries || 0);
    const card=ruleWord(lesson,item);
    const pattern=!!lesson.ending;
    clear(embedded?'Défi bonus':exchange?'Défi final':(single?'Défi':group?'Série':'Mélange')+' · '+(position+1)+' / '+round.length);
    tagFeedback(modal,{section:'practice',rule:lesson.id,exercise:task.item.id,turn:position+1});
    tourLane(body);
    const meter=add(body,'progress','','rule-progress');
    if(embedded)meter.hidden=true;
    meter.max=round.length;
    meter.value=position;
    meter.setAttribute('aria-label','Défis terminés');
    const intro=guided && !task.drill && guide(body,lesson,item);
    const label=add(body,'div',sentence?'De mémoire · Phrase entière':exchange?'En situation · Réponds en une phrase':turn.stage==='choice'?'Choisis la bonne forme':turn.stage==='phrase'?'De mémoire · '+item.answer.split(' ').length+' mots':guided?'À toi':'De mémoire','quiz-label');
    label.dataset.stage=turn.stage;
    if(pattern){
      label.append(lesson.type==='bridge'?' · Trouve le nom':' · Forme l’adverbe');
      const base=add(body,'div','','rule-base');
      add(base,'b',item.base).lang=lesson.type==='bridge'?'fr':'es';
      if(lesson.type==='derive' && card)base.append(' · '+card.fr);
    }
    const question=add(body,'h2',sentence?item.fr:item.partner || item.prompt,'rule-question');
    question.lang=sentence?'fr':'es';
    if(sentence)question.classList.add('sentence');
    if(exchange){
      question.classList.add('partner');
      const sound=button(question,'','rule-listen',()=>speak(item.partner,st.settings.rate));
      icon(sound,'speaker-high');
      sound.setAttribute('aria-label','Écouter la question');
      playAnswer(item.partner);
    }
    const cue=add(body,'p','','rule-cue');
    if(sentence)cue.hidden=true;
    else if(pattern)cue.textContent=item.fr;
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
      }else if(!aided && !success && !spoken && input.trim() && !exchange &&
          item.es===narrow.es && item.prompt===narrow.prompt && item.choices?.includes(input.trim().toLowerCase())){
        queueSlot(st,narrow.prompt,item.es,item.fr,repairs);
      }
      const options={aided:aided || spelling,spoken,day:today()};
      const clean=t=>t.toLowerCase().match(/[\p{L}\p{M}]+/gu)?.join(' ') || '';
      // A valid paraphrase can fulfil an intention while bypassing the
      // requested form. Keep the success in the session only.
      const bypass=success && !spelling && (sentence || exchange) && !aided &&
        !(' '+clean(input)+' ').includes(' '+clean(narrow.answer)+' ');
      let xp=0;
      if(!other && !bypass){
        if(embedded)noteUse(st,item.key,item.es,success,options);
        else xp=registerRule(st,task,spelling?'exact':grade,options);
      }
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
      else if(success || other){correct++;delete task.incorrect}
      else task.incorrect=true;
      if(success && !aided && !spelling && !bypass)independent.push(lesson);
      if(!embedded && position+1===round.length){
        const bonus=finalExchange(st,round,independent,today(),group?.scope);
        if(bonus && (!group?.scope || eligible(decisionFor(bonus.lesson,bonus.item),group.scope)))round.push(bonus);
      }
      if(!other && (!success || (aided && !guided)))misses.push(task);
      keep(position+1);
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
        add(status,'strong',spelling?'Accepté · attention à l’accent':success?(aided?'Bien vu · avec aide':'¡Muy bien!')+(xp?' · +'+xp+' XP':''):'À retenir');
        if(bypass)add(status,'small','Autre formulation acceptée · usage à confirmer.');
        if(input && !success)add(status,'small','Ta réponse · '+input);
        const solution=add(status,'b','','rule-solution');
        spanishTerm(solution,lesson,item.answer);
        if(exchange || sentence)solution.hidden=true;
        const end=lesson.ending;
        if(end && item.answer.endsWith(end)){
          solution.append(item.answer.slice(0,-end.length));
          add(solution,'mark',end);
        }else solution.textContent=item.answer;
        if(!task.drill || !success || aided)explain(add(status,'p'),item.why,lesson);
        if(!success)compareChoice(status,lesson,item,input);
        model(body,item);
      }
      const next=button(body,embedded?'Reprendre les mots':position+1===round.length?'Voir le bilan':round[position+1].item.partner?'Défi bonus · En situation':'Continuer','quiz-next',()=>{if(embedded)return modal.close();position++;prompt()});
      next.dataset.advance='study';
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
    input.placeholder=exchange || sentence?'Ta réponse en espagnol':'Mot ou phrase';
    input.setAttribute('aria-label',exchange || sentence?input.placeholder:'Complète en espagnol avec le mot ou la phrase');
    const submit=button(form,'Vérifier','rule-check',null);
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
    answerControls(input,submit,tools);
    const assist=button(tools,pattern?'Indice':'Voir les choix','quiz-back');
    function offerChoices(){
      aided=true;
      pauseVoice();
      assist.remove();
      work.querySelector('.rule-letters')?.remove();
      if(turn.stage==='phrase' || exchange || sentence){
        if(sentence){question.lang='es';cue.hidden=false;cue.textContent=item.fr}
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
    if(pattern && turn.stage!=='choice'){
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
    add(help,'summary',task.drill?'Pourquoi ce choix ?':'Revoir la règle');
    help.ontoggle=()=>{if(help.open && !answered){aided=true;pauseVoice()}};
    if(task.drill)explain(add(help,'p','','rule-boundary'),narrow.why,lesson);
    else{
      formula(help,lesson);
      explain(add(help,'p','','rule-boundary'),lesson.boundary,lesson);
    }
  }
  function finish(){
    clear('Bilan');
    const retry=misses.map(t=>({...t,guided:false,retry:true}));
    add(body,'div','★  +'+points+' XP','rule-xp');
    tourTicket(body);
    const main=round.filter(t=>!t.item.partner);
    const bonus=round.find(t=>t.item.partner);
    if(main.length)scoreDetails(add(body,'h2',correct+' / '+main.length+(correct===1?' réussi':' réussis')),
      main.filter(t=>t.incorrect && !t.passed).map(t=>t.item));
    if(bonus)add(body,'b','En situation · '+(bonus.passed?(bonus.withHelp?'Avec aide':'Réussi'):'À reprendre'),'rule-caption');
    if(group?.scope){
      const uses=useRecords(st);
      const recap=add(body,'details','','rule-more');
      add(recap,'summary',group.title+' · Mes acquis');
      for(const key of new Set(round.map(t=>decisionFor(t.lesson,t.item))))
        add(recap,'p',labels[key]+' · '+useScore(uses[key])+' %','rule-caption');
    }else for(const lesson of new Set(round.map(t=>t.lesson))){
      const stats=ruleStats(st,lesson);
      add(body,'h3',lesson.title,'quiz-label');
      add(body,'p',stats.active+(stats.active===1?' exemple':' exemples')+' sans aide · '+stages[stats.level],'rule-caption');
      if(stats.level===2)add(body,'p',adaptiveRule(lesson) && stats.weak?'Reprends les erreurs sans aide.':adaptiveRule(lesson) && stats.active<4?'Vise quatre exemples sans aide.':stats.boundary?'Reviens un autre jour pour ancrer la règle.':'Applique aussi la règle à un cas particulier.','rule-caption');
    }
    if(retry.length)button(body,'Reprendre sans aide · '+retry.length,'quiz-next rule-retry',()=>start(single,retry,group));
    else if(!repairs.size)sfx.fanfare();
    repairButton(body,st,save,repairs);
    const redirected=vocabButton(round,true);
    const next=single && !retry.length && !repairs.size && !redirected && nextRule(st,grammarPath).lesson;
    if(next && next!==single){
      const action=independent.length?'Suite · '+next.title:'Essayer de mémoire';
      button(body,action,'quiz-next rule-continue',()=>independent.length?start(next):start(single,null,null,'recall'));
    }
    button(body,'Nouvelle série',(redirected || retry.length || repairs.size || next && next!==single?'quiz-back':'quiz-next')+' rule-again',()=>start(single,null,group,mode));
    if(group?.scope)button(body,'Choisir une famille','quiz-back',()=>library(ruleGroups[0]));
    else button(body,'Toutes les règles','quiz-back',hub);
  }
  modal.showModal();
  if(embedded){
    start(variants,[{lesson:variants,item:embedded.item,drill:true}]);
    return modal;
  }
  const lesson=lessons.find(l=>l.id===id);
  const saved=pendingRules(st.settings);
  if(resume && saved && saved.single===resume.lesson && saved.group===resume.group)restore(saved);
  else if(resume)start(resume.lesson,null,resume.group);
  else if(requested==='transfer')continueTransfer();
  else if(requested==='library')library(ruleGroups.find(g=>g.id==='usage'));
  else if(lesson && requested==='exchange')start(lesson,[conversationTask(st,lesson,today())]);
  else if(lesson && requested)start(lesson,null,null,requested);
  else if(lesson)sheet(lesson);else hub();
  return modal;
}
