import { pref } from './learning-policy.js';
import { playAnswer } from './playback.js';
import { retired, evidenceFor, observe, recordWord } from './review.js';
import { keyFor } from './stars.js';
import { metadata } from './taxonomy.js';

// Placement is provisional. Only an actual answer counts as recall.
export function eyeButton(st,save,item,rule=false,high=false) {
  const key=rule ? 'rule:'+item.es : keyFor(item.source || item);
  const button=document.createElement('button');
  button.type='button';
  button.className='word-known';
  button.dataset.knownKey=key;
  button.title=rule?'Règle acquise':'Je connais';
  button.setAttribute('aria-label',button.title+' · '+item.es);
  button.innerHTML='<svg aria-hidden="true" width="25" height="25" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M2 12Q12 -4 22 12Q12 28 2 12Z"/><circle cx="12" cy="12" r="3"/><path class="eye-check" d="m9 12 2 2 4-4"/></svg>';
  if(!rule){
    button.classList.add('place-word');
    button.innerHTML='<span aria-hidden="true">✓</span>';
    if(high){
      button.classList.remove('place-word');
      button.classList.add('master-word');
      button.textContent='✓✓';
    }
    button.onlearningchange=()=>{
      const days=pref(st.settings,high?'masteredDays':'knownDays');
      const pause=high && (st.settings?.pauseMastered || retired(evidenceFor(st,item)));
      button.title=(high?'Je maîtrise':'Je connais assez bien')+' · '+
        (pause?'révisions en pause':'rappel dans '+days+(days===1?' jour':' jours'));
      button.setAttribute('aria-label',button.title+' · '+item.es);
    };
    button.onlearningchange();
  }
  const pressed=(master=high)=>{
    if(rule)return !!st.settings[key];
    const row=evidenceFor(st,item);
    return !!row.known && !!row.mastered===master;
  };
  button.setAttribute('aria-pressed',String(pressed()));
  button.onclick=e=>{
    e.preventDefault();
    e.stopPropagation();
    if(rule)st.settings[key]=!pressed();
    else observe(st,item,high?'mastered':'known');
    save();
    for(const peer of document.querySelectorAll('button.word-known')){
      if(peer.dataset.knownKey===key){
        peer.setAttribute('aria-pressed',String(pressed(peer.classList.contains('master-word'))));
        peer.onlearningchange?.();
      }
    }
  };
  return button;
}

export const masteryButton=(st,save,item)=>eyeButton(st,save,item,false,true);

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
