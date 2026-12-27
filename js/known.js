import { placementDelay } from './learning-policy.js';
import { nextMark, paintMark } from './mark-cycle.js';
import { playAnswer } from './playback.js';
import { retired, evidenceFor, observe, recordWord } from './review.js';
import { keyFor } from './stars.js';
import { metadata } from './taxonomy.js';

// Placement is provisional. Only an actual answer counts as recall.
export function eyeButton(st,save,item,rule=false) {
  const key=rule ? 'rule:'+item.es : keyFor(item.source || item);
  const button=document.createElement('button');
  button.type='button';
  button.className='word-known';
  button.dataset.knownKey=key;
  button.title=rule?'Règle acquise':'Je connais';
  button.setAttribute('aria-label',button.title+' · '+item.es);
  button.innerHTML='<svg aria-hidden="true" width="25" height="25" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M2 12Q12 -4 22 12Q12 28 2 12Z"/><circle cx="12" cy="12" r="3"/><path class="eye-check" d="m9 12 2 2 4-4"/></svg>';
  const current=()=>{
    const row=evidenceFor(st,item);
    return !row.known?'':retired(row)?'retired':row.mastered?'mastered':'known';
  };
  if(!rule)button.classList.add('place-word');
  button.onlearningchange=()=>{
    if(rule)return button.setAttribute('aria-pressed',String(!!st.settings[key]));
    const value=current();
    const delay=value && value!=='retired'?placementDelay(st.settings,value==='mastered'):'';
    paintMark(button,value,item.es+' · '+item.fr,{delay});
  };
  button.onlearningchange();
  let release;
  button.onclick=e=>{
    e.preventDefault();
    e.stopPropagation();
    if(rule)st.settings[key]=!st.settings[key];
    else{
      // Toggling a mastered mark off also clears the explicit pause.
      observe(st,item,nextMark(current()) || 'mastered');
      if(button.closest('.pass-preview,.new-cue')){
        clearTimeout(release);
        button.dataset.advanceHold='';
        release=setTimeout(()=>delete button.dataset.advanceHold,1500);
      }
    }
    save();
    button.onlearningchange();
    for(const peer of document.querySelectorAll('button.word-known')){
      if(peer!==button && peer.dataset.knownKey===key)peer.onlearningchange?.();
    }
  };
  return button;
}

// A lookup affects that meaning once. A separate supporting verb should
// never turn an independently produced question word into a guided answer.
export function promptHelp(st,save,task,hit){
  const helped=task.helped??=new Set();
  const key=hit.card && keyFor(hit.card.source || hit.card);
  if(key && !helped.has(key)){
    helped.add(key);
    recordWord(st,hit.card,'help');
    save();
  }
  if(task.row?.inf)return hit.inf===task.row.inf;
  if(!task.card)return false;
  if(key && key===keyFor(task.card.source || task.card))return true;
  const target=task.row?.answer || task.card.es;
  const norm=text=>' '+text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()+' ';
  return norm(target).includes(norm(hit.es));
}

// All books use the same definition of exposure. Rendering a list does
// nothing. Opening a meaning counts once, and always replays the Spanish.
export function studyEntry(details,st,save,item,draw){
  // A second tap on a verb always folds the card, even without a table.
  if(metadata(item).pos==='Verbe')details.dataset.verbEntry='';
  details.addEventListener('toggle',()=>{
    if(!details.open)return;
    playAnswer(item.es);
    if(evidenceFor(st,item).shown)return;
    observe(st,item,'shown');
    save();
    draw?.();
  });
}
