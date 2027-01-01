import { pref, placementDelay } from './learning-policy.js';
import { nextMark, paintMark } from './mark-cycle.js';
import { playAnswer } from './playback.js';
import { setDifficult, retired, placementMark, evidenceFor, observe, recordWord } from './review.js';
import { keyFor } from './stars.js';
import { metadata } from './taxonomy.js';

// Placement is provisional. Only an actual answer counts as recall.
export function eyeButton(st,save,item,rule=false,refresh) {
  const key=rule ? 'rule:'+item.es : keyFor(item.source || item);
  const button=document.createElement('button');
  button.type='button';
  button.className='word-known';
  button.dataset.knownKey=key;
  button.title=rule?'Règle acquise':'Je connais';
  button.setAttribute('aria-label',button.title+' · '+item.es);
  button.innerHTML='<svg aria-hidden="true" width="25" height="25" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M2 12Q12 -4 22 12Q12 28 2 12Z"/><circle cx="12" cy="12" r="3"/><path class="eye-check" d="m9 12 2 2 4-4"/></svg>';
  const current=()=>placementMark(evidenceFor(st,item));
  if(!rule)button.classList.add('place-word');
  button.onlearningchange=()=>{
    if(rule)return button.setAttribute('aria-pressed',String(!!st.settings[key]));
    const value=current();
    const delay=value && value!=='retired'?placementDelay(st.settings,value==='mastered'):'';
    paintMark(button,value,item.es+' · '+item.fr,{delay});
    refresh?.();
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
    for(const flag of document.querySelectorAll('.word-difficult'))flag.onlearningchange?.();
  };
  return button;
}

// A lookup affects that meaning once. A separate supporting verb should
// never turn an independently produced question word into a guided answer.
export function promptHelp(st,save,task,hit){
  const helped=task.helped??=new Set();
  const key=hit.card && keyFor(hit.card.source || hit.card);
  // A reviewed gloss may have no independent card (e.g. los tenis).
  if(!key && hit.es)helped.add('hint:'+hit.es);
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

// Search can render an expanded match with a native toggle still queued.
// Only a closed-to-open transition after rendering is a study action.
export function studyEntry(details,st,save,item,draw){
  details.addEventListener('toggle',()=>{
    if(!details.open)return;
    const button=details.querySelector('.word-difficult');
    if(button)button.onlearningchange();
    else details.append(difficultButton(st,save,item));
  });
  // A second tap on a verb always folds the card, even without a table.
  if(metadata(item).pos==='Verbe')details.dataset.verbEntry='';
  let wasOpen=details.open;
  details.addEventListener('toggle',()=>{
    const opened=details.open && !wasOpen;
    wasOpen=details.open;
    if(!opened)return;
    playAnswer(item.es);
    if(evidenceFor(st,item).shown)return;
    observe(st,item,'shown');
    save();
    draw?.();
  });
}

// A hold describes the flag without changing it. Keep the explanation in
// the top layer so it can be read at either edge of a scrolling book.
let activeTip;
function flagTip(button,text){
  activeTip?.remove();
  const tip=document.createElement('div');
  tip.className='flag-tip';
  tip.setAttribute('role','status');
  if(!button.isConnected)return;
  if(tip.showPopover)tip.popover='manual';
  (button.closest('dialog') || document.body).append(tip);
  activeTip=tip;
  tip.showPopover?.();
  tip.textContent=text;
  const rect=button.getBoundingClientRect();
  const {width,height}=tip.getBoundingClientRect();
  tip.style.left=Math.max(8,Math.min(innerWidth-width-8,rect.left+(rect.width-width)/2))+'px';
  tip.style.top=(rect.top>height+16?rect.top-height-8:rect.bottom+8)+'px';
  setTimeout(()=>{tip.remove();if(activeTip===tip)activeTip=null},3200);
}

export const flagIcon='<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M5 21V4"/><path d="M5 5c5-5 9 4 15-1v10c-6 5-10-4-15 1Z"/></svg>';
export function difficultButton(st,save,item){
  const b=document.createElement('button');
  b.type='button';
  b.className='word-difficult';
  b.innerHTML=flagIcon;
  let message,timer,held=false;
  function paint(){
    const e=evidenceFor(st,item);
    const flag=e.difficultSince!=null;
    const paused=retired(e) || e.mastered && st.settings.pauseMastered;
    const days=pref(st.settings,'difficultDays'),goal=pref(st.settings,'difficultWins');
    const delay=paused?'Rappels en pause':days===1?'Rappel chaque jour':'Rappel tous les '+days+' jours';
    const count=goal?(e.difficultWins || 0)+'/'+goal+' rappels réussis':'Retrait manuel';
    message=(flag?'Mot difficile':'Marquer comme difficile')+' · '+delay+(flag?' · '+count:'');
    b.setAttribute('aria-pressed',String(flag));
    b.setAttribute('aria-label',item.es+' · '+message);
  }
  b.onlearningchange=paint;
  const explain=()=>{paint();flagTip(b,message)};
  const cancel=()=>clearTimeout(timer);
  b.onpointerdown=event=>{
    cancel();
    held=false;
    if(event.button===0)timer=setTimeout(()=>{held=true;explain()},480);
  };
  b.onpointerup=b.onpointercancel=b.onpointerleave=cancel;
  b.oncontextmenu=event=>{event.preventDefault();cancel();held=true;explain()};
  b.onfocus=()=>{if(b.matches(':focus-visible'))explain()};
  b.onblur=()=>{cancel();activeTip?.remove()};
  b.onkeydown=event=>{if(event.key==='Escape')activeTip?.remove()};
  b.onclick=event=>{
    event.stopPropagation();
    cancel();
    if(held && event.detail){held=false;return}
    const enabled=evidenceFor(st,item).difficultSince==null;
    setDifficult(st,item,enabled);
    save();
    for(const flag of document.querySelectorAll('.word-difficult'))flag.onlearningchange?.();
    flagTip(b,enabled?message:'Drapeau retiré · Rythme habituel');
    b.dispatchEvent(new Event('difficultychange',{bubbles:true}));
  };
  paint();
  return b;
}
