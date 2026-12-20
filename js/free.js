import { grade, itemKey } from './store.js';
import { packs } from './free-data.js';
import { makeRound } from './free-engine.js';
import { verbButton, verbPage } from './verb-sheet.js';
import { guidance } from './lesson.js';
import { hint, explain } from './conjugate.js';
import { VERBS, TENSES } from './verbs.js';
import { openQuiz } from './quiz.js';
import { openRecall } from './recall.js';
import { openSprint } from './sprint.js';
import { pauseVoice, voiceChoices, voiceInput } from './voice-input.js';
import { practiceWords, observe, reportChoice, sprintReady, evidenceFor } from './review.js';
import { introduce } from './introduce.js';
import { sfx, speak, hasVoice } from './audio.js';
import { starButton } from './stars.js';

const labels = Object.fromEntries(packs.map(p=>[p.id,p.title]));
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
function art(parent,id) {
  const img=add(parent,'img','');
  img.alt='';
  img.src='assets/topics/'+id+'.webp';
}
function shell(title,cls) {
  pauseVoice();
  window.speechSynthesis?.cancel();
  const dialog=add(document.body,'dialog','','lex-quiz '+cls);
  dialog.setAttribute('aria-label',title);
  const header=add(dialog,'header','');
  add(header,'strong',title);
  button(header,'×',()=>dialog.close()).setAttribute('aria-label','Fermer');
  const body=add(dialog,'div','','quiz-body');
  dialog.onclose=()=>dialog.remove();
  return {dialog,body};
}

export function freeTiles(parent,st,save) {
  parent.classList.add('free-tiles');
  for(const {id} of packs){
    const b=button(parent,'',()=>openFree(id,st,save));
    b.dataset.free=id;
    art(b,id);
    add(b,'b',labels[id]);
  }
}

// The detour is local to the current turn. It cannot move a course gate or
// give credit for independently producing a form that was just revealed.
function miniLesson(row,st,save,consulted) {
  const {inf,tense,person}=row;
  const page=verbPage(inf,tense);
  const {body,dialog}=shell(inf+' · '+TENSES[tense].fr,'mini-lesson');
  const verb=VERBS.find(v=>v.inf===inf);
  const order=[(person+1)%5,(person+3)%5,person];
  let index=0,dispose;
  const panel=add(body,'section','');
  function ask(){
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
      const ok=value.trim().normalize().toLowerCase()===answer.toLowerCase();
      if (!ok && spoken) { input.value=value; return false; }
      // Skip forms the learner just looked up, the target shown among the
      // choices, and blank reveals. Only independent retrieval informs hints.
      if(!consulted && index<2 && value.trim() && !row.options.includes(answer)){
        grade(st,itemKey(inf,tense,order[index]),ok?3:0);
        save();
      }
      dispose?.();
      panel.replaceChildren();
      const feedback=add(panel,'div',ok?'¡Eso!':'À retenir','quiz-panel');
      add(feedback,'strong',form.subject+' · '+answer).lang='es';
      add(feedback,'p',explain(verb,tense,order[index]).rule);
      ++index;
      button(panel,index===3?'Revenir à la phrase':'Continuer',index===3?()=>dialog.close():ask,'quiz-next').focus();
    }
    button(panel,'Vérifier',()=>check(input.value),'quiz-next');
    input.onkeydown=e=>{if(e.key==='Enter')check(input.value)};
    dispose=voiceInput(panel,text=>check(text,true),'es',false);
    input.focus();
  }
  dialog.addEventListener('close',()=>dispose?.());
  dialog.showModal();
  ask();
}

function book(pack,st,save){
  const {dialog,body}=shell(labels[pack.id]+' · '+pack.items.length+' fiches','free-book');
  for (const item of pack.items) {
    const entry=add(body,'details','');
    const summary=add(entry,'summary','');
    add(summary,'b',item.es).lang='es';
    add(summary,'span',item.fr);
    add(entry,'strong',item.example).lang='es';
    add(entry,'p',item.translation);
    entry.append(starButton(item));
    const table=verbButton(item.es);
    if(!table.disabled) entry.append(table);
    if(hasVoice()) button(entry,'Écouter',()=>speak(item.example,st.settings.rate));
    entry.ontoggle=()=>{if(entry.open){observe(st,item,'shown');save()}};
  }
  dialog.showModal();
}

export function openFree(id,st,save) {
  const pack=packs.find(p=>p.id===id);
  const {dialog,body}=shell(labels[id],'free-round');
  const nav=add(body,'div','','free-modes');
  let dispose,questions,index,correct,bind;
  const cards=new Map(pack.items.map(c=>[c.es,c]));
  const restore=event=>{
    if(dialog.open && !document.querySelector('dialog[open]:not(.free-round)') && event.target!==dialog)bind?.(false);
  };
  document.addEventListener('close',restore,true);
  const interrupt=fn=>()=>{pauseVoice();window.speechSynthesis?.cancel();fn()};
  button(nav,'Mots', interrupt(()=>openQuiz(pack,st,save)));
  button(nav,'De mémoire', interrupt(()=>openRecall(st,save,practiceWords(st,pack.items))));
  button(nav,'Sprint', interrupt(()=>openSprint(pack,st,save)));
  const browse=button(nav,'',interrupt(()=>book(pack,st,save)));
  browse.setAttribute('aria-label','Voir le vocabulaire');
  browse.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1Zm0 0v14"/></svg>';
  const panel=add(body,'section','');
  function start(){
    const last=questions?.at(-1);
    const recent=new Set(questions?.map(row=>row.headword));
    questions=makeRound(id,Math.random,es=>{
      const card=cards.get(es);
      const evidence=evidenceFor(st,card);
      if(recent.has(es))return 1;
      if(evidence.missed)return 6;
      if(!evidence.shown)return 4;
      return sprintReady(st,card)?1:3;
    });
    if(last && questions[0].frame===last.frame) questions.push(questions.shift());
    index=correct=0;
    ask();
  }
  function ask(){
    panel.replaceChildren();
    dialog.scrollTop=0;
    const row=questions[index];
    if(!row){
      art(panel,id);
      add(panel,'h2',correct+' / '+questions.length+' au premier essai');
      const n=pack.items.filter(item=>sprintReady(st,item)).length;
      add(panel,'p',n+' / '+pack.items.length+' mots prêts pour le Sprint');
      button(panel,'Nouvelles phrases',start,'quiz-next').focus();
      button(panel,'Terminer',()=>dialog.close(),'quiz-back');
      return;
    }
    const target=cards.get(row.headword);
    const title=add(panel,'div',(index+1)+' / '+questions.length+' · '+row.aim,'quiz-label');
    title.tabIndex=-1;
    title.focus({preventScroll:true});
    const prompt=add(panel,'h2',row.fr);
    const sentence=add(panel,'p',row.before+'___'+row.after,'free-line');
    sentence.lang='es';
    const helped=target && introduce(panel,target,st,save,false);
    if(row.inf){
      const {inf,tense,person}=row;
      let consulted=false;
      const tools=add(panel,'div','','free-grammar');
      tools.append(verbButton(inf,{tense,person,label:inf,onOpen:()=>{consulted=true}}));
      if(guidance(st,inf,tense,person)!=='known'){
        button(tools,'Réviser · '+TENSES[tense].fr.split(' (')[0],()=>{
          miniLesson(row,st,save,consulted);
          consulted=true;
        });
      }
    }
    const list=add(panel,'div','','quiz-choices');
    const choices=row.options.map(option=>button(list,option,()=>{
      if(list.dataset.done)return;
      list.dataset.done='1';
      bind=null;
      dispose?.();
      const right=option===row.answer;
      if(right) correct++;
      if(target && !row.inf) reportChoice(target,right,1,helped);
      if(right){
        sfx.ok();
        window.dispatchEvent(new CustomEvent('answer-feedback',{detail:{right:true}}));
      } else sfx.miss();
      list.remove();
      panel.querySelector('.new-cue')?.remove();
      panel.querySelector('.free-grammar')?.remove();
      prompt.className='answered';
      sentence.textContent=row.es;
      sentence.classList.add(right?'correct':'corrected');
      const feedback=add(panel,'div','','quiz-panel');
      feedback.setAttribute('role','status');
      if(!right)add(feedback,'b','Réponse · '+row.answer);
      if(row.reply){
        add(feedback,'strong',row.reply).lang='es';
        add(feedback,'div',row.replyFr);
      }
      if(hasVoice()) button(feedback,'Écouter',()=>speak([row.es,row.reply].filter(Boolean),st.settings.rate));
      if(target)feedback.append(starButton(target));
      ++index;
      button(panel,index===questions.length?'Voir le bilan':'Continuer',ask,'quiz-next').focus();
    }));
    choices.forEach(c=>c.lang='es');
    bind=auto=>{dispose=voiceChoices(panel,choices,'es',auto)};
    bind(true);
  }
  dialog.addEventListener('close',()=>{document.removeEventListener('close',restore,true);dispose?.();window.speechSynthesis?.cancel()});
  dialog.showModal();
  start();
}
