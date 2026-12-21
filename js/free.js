import { priority } from './coach.js';
import { showIssue } from './coach-ui.js';
import { mistakes } from './mistakes.js';
import { pathNudge } from './path.js';
import { rememberTopic } from './next-step.js';
import { roundLength } from './rounds.js';
import { wordCue, showGap, progressiveHint } from './word-cue.js';
import { memoryGroups } from './memory.js';
import { withLibrary } from './library.js';
import { topics as catalogTopics } from './catalog.js';
import { allows, flowModes, feedbackExample } from './group-practice.js';
import { wordHints } from './word-hints.js';
import { socialExchange, socialRoles } from './social.js';
import { wordGroups } from './word-building.js';
import { eyeButton, studyEntry } from './known.js';
import { relatedCard } from './rule-links.js';
import { createFlow, activeFilters } from './flow.js';
import { sentenceTarget } from './free-engine.js';
import { progression, levelNames } from './levels.js';
import { flowControls } from './flow-controls.js';
import { createExchange } from './exchange.js';
import { mountExchange } from './exchange-ui.js';
import { assessTurn, applyTurn } from './flow-feedback.js';
import { targetLabel } from './target-kind.js';
import { contextNotice, compareAnswer, renderCorrection } from './correction.js';
import { playAnswer } from './playback.js';
import { grade, itemKey, today, countPractice } from './store.js';
import { packs } from './free-data.js';
import { verbButton, verbPage } from './verb-sheet.js';
import { guidance } from './lesson.js';
import { hint, explain } from './conjugate.js';
import { resolveVerb } from './verb-roster.js';
import { TENSES } from './verbs.js';
import { sprintAvailability } from './sprint-plan.js';
import { openSprint } from './sprint.js';
import { pauseVoice, choiceIndex, voiceInput, voiceChoices, quickWord } from './voice-input.js';
import { needsArticle, recordWord, sprintReady } from './review.js';
import { introduce } from './introduce.js';
import { sfx, speak, hasVoice } from './audio.js';
import { openRecall, repairButton } from './recall.js';
import { mountPlacement } from './placement.js';
import { metadata } from './taxonomy.js';
import { starButton, keyFor } from './stars.js';

const add = (parent,tag,text,cls) => {
  const node=document.createElement(tag);
  if (cls) node.className=cls;
  node.textContent=text;
  parent.append(node);
  return node;
};
function button(parent,text,fn,cls='') {
  const b=add(parent,'button',text,cls);
  b.type='button';
  b.onclick=fn;
  return b;
}
export function shell(title,cls) {
  pauseVoice();
  window.speechSynthesis?.cancel();
  const dialog=add(document.body,'dialog','','lex-quiz '+cls);
  dialog.setAttribute('aria-label',title);
  const header=add(dialog,'header','');
  add(header,'strong',title);
  button(header,'×',()=>dialog.close()).setAttribute('aria-label','Fermer');
  const body=add(dialog,'div','','quiz-body');
  dialog.onclose=()=>{window.speechSynthesis?.cancel();dialog.remove()};
  return {dialog,body};
}

// The detour is local to the current turn. It cannot move a course gate or
// give credit for independently producing a form that was just revealed.
function miniLesson(row,st,save,consulted) {
  const {inf,tense,person}=row;
  const page=verbPage(inf,tense);
  const {body,dialog}=shell(inf+' · '+TENSES[tense].fr,'mini-lesson');
  const verb=resolveVerb(inf);
  const order=[(person+1)%5,(person+3)%5,person];
  let index=0,dispose;
  const panel=add(body,'section','');
  function ask(){
    window.speechSynthesis?.cancel();
    panel.replaceChildren();
    const form=page.rows[order[index]];
    const answer=form.prefix+form.mark+form.suffix;
    add(panel,'p',(index+1)+' / 3 · '+form.subject+' · '+inf,'quiz-label');
    const clue=hint(verb,tense,order[index]);
    add(panel,'p',clue.base);
    const input=add(panel,'input','');
    input.setAttribute('aria-label','Conjugue '+inf);
    input.lang='es';
    input.autocomplete='off';
    input.spellcheck=false;
    function check(value,spoken=false) {
      const ok=compareAnswer(value,answer).exact;
      if (!ok && spoken) { input.value=value; return false; }
      // Skip forms the learner just looked up, the target shown among the
      // choices, and blank reveals. Only independent retrieval informs hints.
      if(!consulted && index<2 && value.trim() && !row.options.includes(answer)){
        grade(st,itemKey(inf,tense,order[index]),ok?3:0,{count:false});
        save();
      }
      dispose?.();
      panel.replaceChildren();
      const feedback=add(panel,'div',ok?'¡Eso!':'À retenir','quiz-panel');
      playAnswer(answer);
      if(value && !ok) renderCorrection(feedback,value,answer);
      else add(feedback,'strong',form.subject+' · '+answer).lang='es';
      add(feedback,'p',explain(verb,tense,order[index]).rule);
      ++index;
      button(panel,index===3?'Revenir à la phrase':'Continuer',index===3?()=>dialog.close():ask,'quiz-next').focus();
    }
    button(panel,'Vérifier',()=>check(input.value),'quiz-next');
    input.onkeydown=e=>{if(e.key==='Enter')check(input.value)};
    dispose=voiceInput(panel,text=>check(text,true));
    if(!st.settings.autoMic)input.focus();
  }
  dialog.addEventListener('close',()=>dispose?.());
  dialog.showModal();
  ask();
}

export function book(pack,st,save,progress,practice,tools){
  const all=pack.items.concat(pack.extraWords || []);
  const title=pack.reviewOnly ? pack.title : pack.title+' · '+all.length+(all.length===1?' fiche':' fiches');
  const {dialog,body}=shell(title,'free-book');
  tools?.(dialog,body);
  if(pack.openParent)button(body,'‹ '+pack.parentTitle,()=>{
    dialog.close();
    practice.close();
    pack.openParent();
  },'quiz-back book-parent');
  const groups=pack.reviewOnly ? memoryGroups(st,all) : [1,2,3,0].map(level=>({
    title:levelNames[level], cards:all.filter(c=>progress.rankOf(c)===level)
  }));
  // Read supporting cards directly from compatible slots, including new
  // packs. They have their own review keys and never inflate the level goal.
  const extra=new Map();
  const seen=new Set(all.map(keyFor));
  for(const frame of pack.frames || [])for(const slot of Object.values(frame.slots)){
    for(const {card} of slot.support || []){
      if(seen.has(keyFor(card)))continue;
      seen.add(keyFor(card));
      const label=metadata(card).category;
      if(!extra.has(label))extra.set(label,[]);
      extra.get(label).push(card);
    }
  }
  for(const [label,cards] of extra)groups.push({title:'En plus · '+label,cards,extra:true});
  const weak=pack.reviewOnly ? [] : groups.flatMap(g=>g.cards.filter(progress.weak));
  if(weak.length){
    const filter=button(body,'À revoir · '+weak.length,()=>{
      const active=filter.getAttribute('aria-pressed')!=='true';
      filter.setAttribute('aria-pressed',String(active));
      for(const el of body.querySelectorAll('details,[data-book-group]'))el.hidden=active && !el.hasAttribute('data-weak');
    },'book-filter');
    filter.setAttribute('aria-pressed','false');
  }
  for(const group of groups){
    const {cards,title}=group;
    if(!cards.length)continue;
    const head=add(body,group.extra?'h4':'h3',title+' · '+cards.length);
    head.dataset.bookGroup='';
    if(pack.reviewOnly)head.dataset.band=group.band;
    else if(cards.some(progress.weak))head.dataset.weak='';
    if(group.extra) button(head,'De mémoire',()=>{
      pauseVoice();
      openRecall(st,save,cards);
    },'book-extra');
    for(const item of cards){
      bookEntry(body,item,st,save,{title,tense:pack.tableTense,weak:!pack.reviewOnly && progress.weak(item)});
    }
  }
  dialog.showModal();
}

export function bookEntry(body,item,st,save,{title,tense='pres',weak=false,draw}){
  const entry=add(body,'details','');
  const summary=add(entry,'summary','');
  const copy=add(summary,'span','','word-copy');
  summary.append(eyeButton(st,save,item,wordGroups.some(group=>group.items.includes(item))));
  const label=add(copy,'b',item.es);
  label.lang='es';
  const gender=wordHints(item,{compact:true});
  if(gender)label.append(gender);
  if(weak){
    entry.dataset.weak='';
    add(copy,'small','À revoir','book-weak');
  }
  add(copy,'span',wordCue(item).prompt);
  add(entry,'small',targetLabel(item)+' · '+((Array.isArray(item.tags) ? item.tags.slice(1).join(' · ') : item.tags) || title));
  add(entry,'strong',item.example).lang='es';
  add(entry,'p',item.translation);
  entry.append(starButton(item));
  const table=verbButton(item.es,{card:item,tense});
  if(!table.disabled) entry.append(table);
  if(hasVoice()) button(entry,'Écouter',()=>speak(item.example || item.es,st.settings.rate));
  studyEntry(entry,st,save,item,draw);
  return {entry,summary,copy};
}

const profileText=value=>typeof value==='string'?value.trim().slice(0,36):'';

export function openPlacement(pack,st,save,progress,onPractice,shown){
  return mountPlacement(shell('Tester mes acquis','recall placement'),pack,st,save,progress,onPractice,shown);
}

export function openFree(id,st,save,initial='mix',customPack=null,resume=null) {
  const journey=resume?.journey;
  const pack=customPack || withLibrary(packs.find(p=>p.id===id),catalogTopics.find(t=>t.pack===id),st.notebook.cards);
  const {dialog,body}=shell(pack.title,'free-round');
  const progress=progression(pack,st);
  const filters=()=>pack.practiceItems ? {pace:progress.scope().pace} :
    {...(customPack ? {} : activeFilters(id,st.settings)),...progress.scope()};
  // A temporary filter narrows the session, never the saved level membership.
  const subset=pack.practiceItems && {...pack,items:pack.practiceItems,extraWords:[]};
  const flow=createFlow(id,st,{...filters(),resuming:!!resume,related:relatedCard,extraWords:pack.practiceItems?[]:pack.extraWords,extraRows:pack.practiceItems?[]:pack.extraRows},subset || customPack);
  const initialSelection=resume?.selected || pack.selectedModes;
  flow.selectModes(initialSelection);
  let unlocked=0;
  function announce(){
    if(!unlocked)return;
    const banner=add(panel,'div','¡Lo lograste! · Niveau '+unlocked+' validé','level-won');
    banner.setAttribute('role','status');
    panel.prepend(banner);
    if(st.settings.sound)sfx.fanfare();
    unlocked=0;
  }
  function update(type,targets,outcome,retry=false){
    if(progress.record({type,targets,outcome,retry,day:today()})){
      unlocked=progress.info().stages.filter(stage=>stage.earned).length;
      flow.configure(filters());
    }
    controls.setLevel(progress.info());
  }
  const social=pack.social || socialRoles(id,pack.items);
  const memory=Object.create(null);
  const recentWords=[];
  const counts=new Map();
  let mode=Object.hasOwn(flowModes,initial)?initial:'mix';
  let task,dispose,bind,marked=false,assisted=false,queue=[];
  dialog.addEventListener('studyhelp',()=>{if(!marked)assisted=true});
  const controls=journey ? journey.mount(dialog,body,ask) : flowControls({dialog,body,pack,st,save,topic:progress,vocabularyOnly:!!customPack,
    onMode:changeMode,getSupply:flow.supply,
    onPlacement:()=>{
      const shown=(marked || assisted || task.type==='words') ? task.card : null;
      const check=openPlacement(pack,st,save,progress,(next,selection)=>{
        if(selection){
          dialog.close();
          openFree(id,st,save,next,selection);
        } else {
          flow.configure(filters());
          changeMode(next);
        }
      },shown);
      check.addEventListener('close',()=>{
        if(dialog.open)controls.setLevel(progress.info());
      });
    },
    onBook:()=>{ if(!marked)assisted=true; book(subset || pack,st,save,progress,dialog) },
    onSprint:()=>{
      const cards=pack.practiceItems || progress.scope().cards;
      const level=progress.info().level;
      const round=openSprint({...pack,items:cards},st,save,(card,right)=>{
        if(level!==progress.info().level)return;
        update('sprint',[card],right?'right':'miss');
        save();
      },(type,card,outcome)=>{
        if(level===progress.info().level)update(type,[card],outcome);
      });
      round.addEventListener('close',announce);
    },
    onLevel:level=>{
      progress.choose(level);
      save();
      flow.configure(filters());
      if(customPack && mode==='mix'){
        const selection=controls.selection();
        const valid=selection.filter(m=>allows(pack,progress.scope().cards,m));
        if(valid.length!==selection.length)return changeMode(valid.length===1?valid[0]:'mix',[],valid.length>1?valid:[]);
      }
      recentWords.length=0;
      queue=[];
      ask();
    },
    onSettings:()=>flow.configure(filters())
  });
  const panel=add(body,'section','');
  const restore=event=>{
    if(event.target.id==='quick-settings' && dialog.open && !marked)showProgress();
    // A late close from the topic picker must not replace a fresh auto-listener.
    if(panel.querySelector(".voice-input"))return;
    if(dialog.open && event.target!==dialog && !document.querySelector('dialog[open]:not(.free-round)')) bind?.(false);
  };
  document.addEventListener('close',restore,true);
  dialog.addEventListener('close',()=>{
    document.removeEventListener('close',restore,true);
    dispose?.();
    window.speechSynthesis?.cancel();
    document.dispatchEvent(new Event('reviewchange'));
  });
  function changeMode(next,cards=[],selection=[]){
    flow.selectModes(selection);
    const sameLine=!marked && task.row && ['gap','full'].includes(mode) && ['gap','full'].includes(next);
    mode=next;
    queue=cards;
    controls.setMode(mode,selection);
    // Switching from visible choices to production is a scaffold.
    if(sameLine){ task.type=next; assisted=true; }
    ask(!!sameLine);
  }
  const seriesSize=()=>mode==='talk' ? flowModes.talk.every : roundLength(st.settings);
  function counter(){
    if(!counts.has(mode))counts.set(mode,{n:0,right:0,xp:0,focusKeys:new Set(),recognized:new Set(),repairs:new Set()});
    return counts.get(mode);
  }
  function showProgress(){
    const {n,right}=counter();
    controls.progress(n,Math.max(n+1,seriesSize()),right);
  }
  function record(outcome,solved=outcome==='right'){
    if(marked)return false;
    marked=true;
    flow.record(task,outcome);
    if(!journey)rememberTopic(st,pack,mode,controls.selection());
    if(task.type==='talk') {
      if(task.attempted)countPractice(st);
      const used=outcome==='miss'?task.misses:task.hits;
      const targets=pack.items.filter(c=>used?.includes(c.es));
      if(outcome==='right')for(const card of targets)recordWord(st,card,'recalled');
      update('talk',targets,outcome);
    } else if(!journey || !task.scheduled)update(task.type,[task.card],task.targetOutcome || outcome,task.retry);
    if(journey){
      if(solved)st.xp+=outcome==='right'?5:2;
      journey.answer(outcome);
      return null;
    }
    if(mode==='mix') controls.offerPace(flow.suggestPace());
    const count=counter();
    if(outcome==='miss' && task.targetOutcome!=='self'){
      if(task.row?.inf){
        const {inf,tense,person}=task.row;
        if(!task.skipForm)count.focusKeys.add(itemKey(inf,tense,person));
      }else if(task.card)count.focusKeys.add(keyFor(task.card.source || task.card));
    }
    if(task.type==='words' && solved)count.recognized.add(task.card);
    count.n++;
    if(solved) {
      count.right++;
      const gain=outcome==='right' ? 5 : 2;
      count.xp+=gain;
      st.xp+=gain;
    }
    save();
    controls.progress(count.n,Math.max(count.n,seriesSize()),count.right);
    // Switching modes while reading feedback starts a fresh series next time.
    if(count.n<seriesSize())return null;
    counts.delete(mode);
    return count;
  }
  function advance(gate) {
    if(!gate)return ask();
    // The final feedback still has its full listening time. Stop on the
    // checkpoint itself, without loading or exposing the next question.
    bind=null;
    dispose?.();
    dispose=null;
    const {n,right,xp}=gate;
    const stars=right===0?0:right/n>=.9?3:right/n>=.6?2:1;
    const {dialog:summary,body:inside}=shell(pack.title,'round-summary');
    const card=add(inside,'section','','round-result');
    const rating=add(card,'div','','round-stars');
    rating.setAttribute('aria-label',stars+' étoiles sur 3');
    for(let i=0;i<3;i++)add(rating,'span',i<stars?'★':'☆');
    add(card,'h2',right===n?'¡Perfecto!':stars>=2?'¡Muy bien!':'¡Ánimo!').lang='es';
    add(card,'p',mode==='talk'?'Dialogues terminés':'Série terminée');
    add(card,'strong',right+' / '+n+'   ·   +'+xp+' XP');
    if(unlocked){
      add(card,'p','Niveau '+unlocked+' validé');
      unlocked=0;
    }
    // Give recognition a direct route to production without marking a
    // correct choice as recall or asking for unrelated words in a filter.
    const toRecall=[...gate.recognized].filter(c=>!sprintReady(st,c));
    const musical=pack.reviewOnly && !toRecall.length &&
      (mode==='mix' || mode==='recall') && sprintAvailability(pack.items,st).timed;
    const focus=!gate.repairs.size && gate.focusKeys.size>=2 &&
      priority(st,mistakes(st),gate.focusKeys);
    const guided=!focus && !toRecall.length && pathNudge(st,pack,gate,mode);
    if(focus)add(card,'small',focus.reason,'coach-reason');
    const action=focus?'Revoir · '+focus.title:toRecall.length ? 'De mémoire · '+toRecall.length : musical ? '♫ Sprint' :
      guided ? 'Parler · '+guided.title : '';
    const next=button(inside,action || 'Continuer',()=>summary.close(action?'step':'more'),'quiz-next');
    repairButton(inside,st,save,gate.repairs);
    if(action)button(inside,'Continuer',()=>summary.close('more'),'quiz-back');
    next.dataset.advance='off';
    if(pack.openParent)button(inside,'‹ '+pack.parentTitle,()=>summary.close('parent'),'quiz-back');
    button(inside,'Terminer',()=>summary.close(),'quiz-back');
    summary.addEventListener('close',()=>{
      if(!dialog.open)return;
      if(summary.returnValue==='more')ask();
      else if(summary.returnValue==='step'){
        if(focus?.kind==='forms'){
          dialog.close();
          document.dispatchEvent(new CustomEvent('focusforms',{detail:focus.items.map(it=>it.key)}));
        }else if(focus || toRecall.length){
          // The same practice state resumes when the short focused check ends.
          const items=focus?focus.items:toRecall;
          const view=openRecall(st,save,items,false,(type,card,outcome)=>update(type,[card],outcome),items.length);
          view.addEventListener('close',()=>{if(dialog.open)ask()},{once:true});
        }else if(guided){
          dialog.addEventListener('close',async()=>{
            const {openPath}=await import('./path-ui.js');
            openPath(st,save,guided.index);
          },{once:true});
          dialog.close();
        }else{
          dialog.close();
          openSprint(pack,st,save);
        }
      } else {
        dialog.close();
        if(summary.returnValue==='parent')pack.openParent();
      }
    },{once:true});
    if(st.settings.sound && right)sfx.fanfare();
    summary.showModal();
    next.focus();
  }
  function ask(keep=false){
    bind=null;
    dispose?.();
    dispose=null;
    window.speechSynthesis?.cancel();
    panel.replaceChildren();
    dialog.scrollTop=0;
    if(customPack && !allows(pack,pack.practiceItems || progress.scope().cards,mode)){
      mode='mix';
      controls.setMode(mode);
      keep=false;
    }
    if(journey){
      const turn=journey.current(panel);
      if(!turn)return;
      task=flow.scheduled(turn);
      assisted=!!journey.state.aided;
    }else if(!keep){
      task=flow.next(mode,queue.shift());
      assisted=false;
    }
    marked=false;
    controls.setLevel(progress.info());
    showProgress();
    announce();
    panel.dataset.task=task.type;
    if(task.type==='talk'){
      const {flowName,flowCity}=st.settings;
      const sequence=progress.startConversation();
      save();
      const {cards,level}=progress.scope();
      const focus=mode==='mix'?task.focus:'';
      // Alternate a shared outing with existing authored stories when both
      // are available. Preserve the order of the existing story sequence.
      const shared=social.some(r=>r.pool.filter(c=>cards.includes(c)).length>=2);
      const useShared=shared && (customPack || (mode==='talk' && sequence%2===0));
      const chapter=shared && !customPack && mode==='talk' ? Math.floor(sequence/2) : sequence;
      const scene=useShared
        ? socialExchange(social,{level,sequence:chapter,focus,scope:cards,memory})
        : createExchange(id,{initiator:chapter%2===0,focus,level,sequence:chapter,
          profile:{name:profileText(flowName),city:profileText(flowCity)}});
      dispose=mountExchange(panel,scene,st,(outcome,hits,misses,attempted)=>{
        task.attempted=attempted;
        if(outcome==='right' || outcome==='help')scene.commit?.();
        task.misses=misses;
        task.hits=hits;
        const gate=record(outcome==='right' && assisted?'help':outcome,outcome==='right');
        advance(gate);
      },word=>{
        // Save a known miss immediately, even if the learner closes mid-scene.
        const card=pack.items.find(c=>c.es===word);
        if(card){recordWord(st,card,'miss');save()}
      },()=>ask());
      return;
    }
    const {type,card,row}=task;
    const whole=type==='full',production=whole || type==='recall' || (type==='gap' && row.options.length===1);
    const context=row?.aim || targetLabel(card);
    const eyebrow=journey ? task.section : task.scheduled ? 'Rappel · '+flowModes[type].label : row?.aim || (mode==='mix'?flowModes[type].label:context);
    const title=add(panel,'div',eyebrow,'quiz-label');
    title.tabIndex=-1;
    title.focus({preventScroll:true});
    if(task.fallback)add(panel,'small',task.fallback);
    const cue=wordCue(card);
    if(journey)journey.prompt(panel,task);
    const prompt=add(panel,'h2',task.intent || row?.fr || cue.prompt);
    let line;
    if(!row && cue.gap){
      showGap(panel,cue);
      line=panel.querySelector('.word-gap');
    }
    if(row){
      line=add(panel,'p',row.before+'___'+row.after,'free-line');
      line.lang='es';
      line.hidden=whole;
    }
    const taught=journey && row ? false : introduce(panel,card,st,save,false);
    if(taught)assisted=true;
    if(row?.inf){
      const {inf,tense,person}=row;
      const tools=add(panel,'div','','free-grammar');
      tools.append(verbButton(inf,{tense,person,label:inf,onOpen:()=>{assisted=true;journey?.markHelp()}}));
      if(!journey && guidance(st,inf,tense,person)!=='known'){
        button(tools,'Réviser · '+TENSES[tense].fr.split(' (')[0],()=>{
          miniLesson(row,st,save,assisted);
          assisted=true;
        });
      }
    }
    const work=add(panel,'div','');
    if(journey)journey.actions(panel,()=>{assisted=true});
    if(type==='recall' && taught){
      button(work,'De mémoire',()=>{
        window.speechSynthesis?.cancel();
        work.replaceChildren();
        panel.querySelector('.new-cue')?.remove();
        respond();
      },'quiz-next flow-ready');
    } else respond();

    function respond(){
      if(production){
        const form=add(work,'form','','free-say');
        if(type==='recall' && needsArticle(card))add(form,'p','Avec l’article','article-note');
        const field=add(form,'input','');
        field.lang='es';
        field.spellcheck=false;
        field.autocomplete='off';
        field.autocapitalize='off';
        field.setAttribute('autocorrect','off');
        field.placeholder=whole?'Ta phrase en espagnol':!row && cue.gap?'Mot ou phrase entière':'Ta réponse en espagnol';
        field.setAttribute('aria-label',field.placeholder);
        const check=(text,spoken=false,immediate=false)=>{
          if(!text.trim())return false;
          const result=assessTurn(task,text.trim());
          if(spoken && !result.right){field.value=text;return false}
          finish(result,immediate);
          return true;
        };
        form.onsubmit=e=>{e.preventDefault();check(field.value)};
        const mic=add(form,'div','');
        const submit=add(form,'button','Vérifier','quiz-next');
        submit.type='submit';
        const actions=add(form,'div','','flow-help');
        const hint=add(form,'div','','recall-hint');
        hint.setAttribute('role','status');
        field.before(hint);
        const more=button(actions,'Indice',null,'quiz-back');
        progressiveHint(more,hint,row?.es || card.es,()=>{assisted=true;journey?.markHelp()});
        button(actions,'Je ne sais pas',()=>finish(assessTurn(task,'')),'quiz-back');
        bind=auto=>{dispose=voiceInput(mic,(text,candidates,immediate)=>check(text,true,immediate),
          'es',auto,{quick:type==='recall' && !cue.gap ? quickWord(card.es) : undefined,targets:row?[whole ? row.es : row.answer]:cue.targets})};
      } else {
        const options=row?.options || task.options;
        const list=add(work,'div','','quiz-choices');
        const choices=options.map(option=>button(list,option,event=>
          finish(assessTurn(task,option),!!event.currentTarget.dataset.spoken)));
        choices.forEach(c=>c.lang='es');
        if(!row)bind=auto=>{dispose=voiceChoices(work,choices,'es',auto,card.es,cue)};
        else bind=auto=>{dispose=voiceInput(work,(text,candidates)=>{
          const answers=options.map(option=>{
            const variant={...row,alternatives:[],es:row.before+option+row.after};
            return option+' / '+sentenceTarget(variant,text);
          });
          const i=choiceIndex(text,answers,candidates);
          if(i<0)return false;
          choices[i].click();
        },'es',auto,{targets:options.flatMap(o=>[o,row.before+o+row.after])})};
      }
      bind(true);
    }

    function finish(result,immediate=false){
      if(marked || !work.isConnected)return;
      bind=null;
      dispose?.();
      dispose=null;
      work.remove();
      panel.querySelector('.new-cue')?.remove();
      panel.querySelector('.free-grammar')?.remove();
      if(journey)journey.feedback(panel);
      if(task.intent)prompt.textContent=row.fr;
      prompt.className='answered';
      const {right,text,expected}=result;
      const compare=whole && result.uncertain;
      const model=whole?expected:row?.es || cue.full || card.es;
      if(!row && cue.full){
        if(result.scope==='other')line.remove();
        else line.textContent=cue.full;
      }
      if(production && text && !right && !compare){
        if(type==='recall' && result.scope==='other')add(panel,'b',contextNotice);
        renderCorrection(panel,text,expected);
        if(result.supportError){
          const hint=result.supportError==='agreement'?'Accord à revoir':'Mot à revoir';
          add(panel,'small',hint+' · '+result.support.card.es+' · '+result.support.card.fr,'support-error');
        }
      } else {
        if(compare){
          add(panel,'p','Ta formulation','quiz-label');
          add(panel,'p',text,'free-attempt').lang='es';
          add(panel,'p','Une réponse possible','quiz-label');
          if(line)panel.append(line);
        }
        line??=add(panel,'p','','free-line');
        line.lang='es';
        line.hidden=false;
        line.textContent=model;
        line.classList.add(right?'correct':'corrected');
      }
      if(result.issue && result.issue.kind!=='spelling' && !result.supportError)showIssue(panel,result.issue);
      const feedback=add(panel,'div','','quiz-panel');
      feedback.setAttribute('role','status');
      if(!production && !right) {
        const note=add(feedback,'div','Ton choix · ','choice-miss');
        add(note,'s',text).lang='es';
      }
      const sample=!journey && !row && !cue.full && feedbackExample(st,card);
      const second=row?row.reply:sample.example;
      if(second && second!==model){
        add(feedback,'strong',second).lang='es';
        add(feedback,'div',row?row.replyFr:sample.translation);
      }
      const lines=row?[model,second].filter(Boolean):[model];
      playAnswer(lines);
      if(hasVoice()) {
        const replay=button(feedback,'',()=>speak(lines,st.settings.rate),'free-replay');
        replay.setAttribute('aria-label','Réécouter');
        replay.innerHTML='<svg width="23" height="23" aria-hidden="true"><use href="assets/symbols.svg#speaker-high"/></svg>';
      }
      feedback.append(starButton(card));
      if(!row && metadata(card).pos==='Verbe'){
        const table=verbButton(card.es,{card});
        if(!table.disabled)feedback.append(table);
      }
      function commit(self=false){
        if(marked)return;
        const outcome=applyTurn(st,task,result,{assisted,self,repairs:journey?.repairs || counter().repairs});
        // When the answer can't be aligned, only an explicit learner choice
        // can flag the focus card. Never infer a wrong verb from a rephrase.
        if(compare && !self && result.issue?.kind!=='order' && !result.comparison.expectedWord)recordWord(st,card,'miss');
        const gate=record(outcome,right);
        if(right){
          if(!unlocked)sfx.ok();
          window.dispatchEvent(new CustomEvent('answer-feedback',{detail:{right:true}}));
        } else if(!self && result.issue?.kind!=='order')sfx.miss();
        if(mode==='words'){
          const prior=recentWords.indexOf(card);
          if(prior!==-1)recentWords.splice(prior,1);
          recentWords.push(card);
          if(recentWords.length>5)recentWords.shift();
        }
        return gate;
      }
      function decide(self){
        const gate=commit(self);
        advance(gate);
      }
      if(compare){
        const decision=add(panel,'div','','flow-decide');
        button(decision,'Même sens',()=>decide(true),'quiz-next');
        button(decision,'Faute de frappe',()=>decide(true),'quiz-back');
        button(decision,result.issue?.kind==='order'?'Continuer':result.comparison.expectedWord?'À revoir':'Revoir · '+card.es,()=>decide(false),'quiz-back');
      } else {
        const gate=commit();
        if(!gate)announce();
        const go=button(panel,'Continuer',()=>advance(gate),'quiz-next');
        if(right && immediate)go.dataset.advance='spoken';
        go.focus({preventScroll:true});
        if(!journey && !gate && mode==='words' && recentWords.length===5)
          button(panel,'Ces mots de mémoire',()=>changeMode('recall',recentWords.slice()),'quiz-back flow-memory');
      }
      dialog.scrollTop=0;
    }
  }
  dialog.showModal();
  controls.setMode(mode,initialSelection);
  ask();
  return dialog;
}
