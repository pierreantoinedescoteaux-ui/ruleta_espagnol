import { playAnswer } from './playback.js';
import { evidenceFor, observe } from './review.js';
import { keyFor } from './stars.js';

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
  if(!rule){
    button.classList.add('place-word');
    button.innerHTML='<span aria-hidden="true">✓</span>';
    button.title='Je connais · rappel dans 3 jours';
  }
  const pressed=()=>!!(rule ? st.settings[key] : evidenceFor(st,item).known);
  button.setAttribute('aria-pressed',String(pressed()));
  button.onclick=e=>{
    e.preventDefault();
    e.stopPropagation();
    if(rule)st.settings[key]=!pressed();
    else observe(st,item,'known');
    save();
    for(const peer of document.querySelectorAll('button.word-known')){
      if(peer.dataset.knownKey===key)peer.setAttribute('aria-pressed',String(pressed()));
    }
  };
  return button;
}

// All books use the same definition of exposure. Rendering a list does
// nothing. Opening a meaning counts once, and always replays the Spanish.
export function studyEntry(details,st,save,item,draw){
  details.addEventListener('toggle',()=>{
    if(!details.open)return;
    playAnswer(item.es);
    if(evidenceFor(st,item).shown)return;
    observe(st,item,'shown');
    save();
    draw?.();
  });
}
