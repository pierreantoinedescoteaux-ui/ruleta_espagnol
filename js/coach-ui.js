import { verbButton } from './verb-sheet.js';
import { mountBlocks } from './blocks.js';
import { voiceInput, pauseVoice } from './voice-input.js';
import { checkWord } from './review.js';
import { playAnswer } from './playback.js';
import { renderCorrection } from './correction.js';

function add(parent,tag,cls,text){
  const node=document.createElement(tag);
  node.className=cls;
  node.textContent=text;
  if(tag==='button')node.type='button';
  parent.append(node);
  return node;
}

// This is a scaffold for a sentence the learner has already seen. It
// deliberately generates no new grades and leaves the original prompt intact.
function rebuild({es,fr}){
  pauseVoice();
  window.speechSynthesis?.cancel();
  const modal=add(document.body,'dialog','lex-quiz cali rebuild','');
  modal.setAttribute('aria-label','Ordre des mots');
  const header=add(modal,'header','','');
  add(header,'strong','','Ordre des mots');
  const close=add(header,'button','','×');
  close.ariaLabel='Fermer';
  close.onclick=()=>modal.close();
  const body=add(modal,'div','quiz-body','');
  let stop;
  modal.onclose=()=>{stop?.();modal.remove()};
  modal.showModal();
  function show(){
    body.replaceChildren();
    add(body,'div','quiz-label','Reconstitue le modèle');
    add(body,'h2','',fr);
    const work=add(body,'div','cali-work','');
    function check(text,spoken=false){
      const grade=checkWord(text,{es});
      const ok=grade==='exact' || (spoken && grade==='accent');
      if(spoken && !ok)return false;
      stop?.();
      work.replaceChildren();
      if(ok)add(work,'strong','coach-ok',es).lang='es';
      else renderCorrection(work,text,es);
      playAnswer(es);
      const next=add(work,'button','quiz-next',ok?'Retour':'Réessayer');
      next.onclick=ok?()=>modal.close():show;
      next.focus();
      return true;
    }
    mountBlocks(work,es.trim().split(/\s+/u),check);
    stop=voiceInput(work,text=>check(text,true),'es',true,{targets:[es]});
  }
  show();
}

export function showIssue(host,issue,onRoute=false){
  if(!issue)return;
  const block=add(host,'div','coach-issue','');
  if(issue.kind==='verb'){
    add(block,'span','',issue.reference?'Tableau':'Conjugaison');
    block.append(verbButton(issue.inf,{tense:issue.tense,person:issue.person,label:issue.label}));
  }else if(issue.kind==='word'){
    add(block,'span','','Vocabulaire');
    const pair=add(block,'div','','');
    add(pair,'b','',issue.card.es).lang='es';
    pair.append(' · '+issue.card.fr);
  }else if(issue.kind==='order' && !onRoute){
    add(block,'span','',issue.label);
    add(block,'button','coach-build','Recomposer').onclick=()=>rebuild(issue);
  }else add(block,'b','',issue.label);
}

export function suggest(button,plan,launch){
  button.hidden=!plan;
  button.replaceChildren();
  button.onclick=null;
  if(!plan)return;
  button.onclick=()=>launch(plan);
  const art=add(button,'img','','');
  art.src='assets/topics/'+({forms:'verbs',words:'writing',repairs:'link'})[plan.kind]+'.webp';
  art.alt='';
  const label=add(button,'span','','');
  add(label,'small','','Conseil · '+plan.reason);
  add(label,'b','',plan.title);
  add(button,'i','','›').ariaHidden='true';
}
