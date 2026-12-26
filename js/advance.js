import { rewardBusy } from './audio.js';

// Feedback and explicit mode transitions only. Never infer from position.
const selector = 'button[data-advance], .lex-quiz button.quiz-next, .dialogue button.next, .cafe-lesson button.go, #v-contexts button.ctx-go';
const labels = new Set(['Continuer','Continuer →','Phrase suivante','Phrase suivante →','En situation →','Voir le bilan','Voir mon score']);
const stop = '.flow-options:not([hidden]), .pace-picker:not([hidden]), .sprint-study, .level-won, .sprint .quiz-panel .quiz-back, .flow-decide, .part-practice input:enabled';
const supported = new Set(['','normal','spoken','study','round']);

export function canAdvance(button) {
  if (button.disabled || button.form && button.type==='submit' ||
      button.closest('[hidden], [inert], dialog:not([open]), .grades, form')) return false;
  if (button.hasAttribute('data-advance') ? !supported.has(button.dataset.advance) :
      !labels.has(button.textContent.trim())) return false;
  const owner = button.closest('dialog, .view') || button.parentElement;
  return !owner.querySelector(stop) && (button.dataset.advance==='round' || !owner.querySelector('.round-result'));
}

// Time spent listening, reading a definition or in another view never counts.
// Restart the delay when its setting changes, including a switch to manual.
export function advanceClock() {
  let duration, remaining, last;
  return (now, seconds, held, immediate=false) => {
    const delay = Number.isFinite(seconds) && seconds >= 0 ? seconds * 1000 : 3000;
    if (duration !== delay) remaining = duration = delay;
    else if (last != null && !held) remaining = Math.max(0, remaining - (now-last));
    if(immediate && duration)remaining=0;
    last = held ? null : now;
    return {fraction: duration ? remaining/duration : 1, due: !!duration && !held && !remaining};
  };
}

export function feedbackSeconds(seconds,rate){
  return rate>1 && seconds>0 ? Math.min(seconds,Math.max(.5,seconds/rate)) : seconds;
}

// All lessons read the same preference. Reading a new word gets two
// extra seconds, then one per additional card on a four-card study page.
// A fast run may shorten correct feedback, never the study phase.
export function advanceDelay(seconds,{advance,studySize,expressRate}={}){
  if(seconds===0 || seconds==='0' || advance==='off')return 0;
  const base=Number.isFinite(seconds) && seconds>0 ? seconds : 3;
  if(advance==='study')return base+2+Math.min(3,Math.max(0,(Number(studySize)||1)-1));
  if(advance==='round')return Math.min(5,Math.max(3,base));
  return feedbackSeconds(base,Number(expressRate) || 1);
}
export function setupAdvance(state) {
  const read = typeof state === 'function' ? state : ()=>state.settings.advanceSeconds;
  const timers = new Map();
  const used = new Set();
  let interval, pressing = false;

  function clear(button) {
    timers.get(button)?.pause.remove();
    timers.get(button)?.time?.remove();
    timers.delete(button);
    button.classList.remove('advance-next');
    button.style.removeProperty('--remaining');
  }
  function attach(button) {
    const pause = document.createElement('button');
    pause.className = 'advance-pause';
    pause.type = 'button';
    const timer = {pause, tick:advanceClock(), paused:false, round:button.dataset.advance==='round'};
    if(timer.round || button.dataset.advance==='study'){
      timer.time=document.createTextNode('');
      button.append(timer.time);
    }
    function draw() {
      const title = (timer.paused ? 'Reprendre' : 'Suspendre')+' le passage automatique';
      pause.title = title;
      pause.setAttribute('aria-label', title);
      pause.setAttribute('aria-pressed',String(timer.paused));
    }
    timer.setPaused=value=>{timer.paused=value;draw()};
    pause.onclick = ()=>{timer.setPaused(!timer.paused);update()};
    draw();
    button.classList.add('advance-next');
    button.after(pause);
    timers.set(button,timer);
  }
  function update() {
    if (!timers.size) return;
    const seconds = read();
    const now = performance.now();
    const dialogs = document.querySelectorAll('dialog[open]');
    const top = dialogs[dialogs.length-1] || null;
    const voice = window.speechSynthesis;
    const blocked = pressing || rewardBusy() || document.hidden || voice?.speaking || voice?.pending || document.querySelector('.word-gloss');
    for (const [button,timer] of timers) {
      const owner = button.closest('dialog');
      const scope = owner || button.closest('.view') || button.parentElement;
      // Leaving the app or opening another sheet at a mode change requires
      // a deliberate resume. Never start a new microphone on return.
      if(timer.round && !timer.paused && (document.hidden || owner!==top))timer.setPaused(true);
      const hold = blocked || timer.paused || owner!==top || !scope ||
        scope.querySelector('.voice-input button[aria-pressed=true], [data-advance-hold]') ||
        [...scope.querySelectorAll('details[open]')].some(el=>el.getClientRects().length);
      const duration=advanceDelay(seconds,button.dataset);
      const {due,fraction} = timer.tick(now,duration,hold,button.dataset.advance==='spoken');
      if(timer.time){
        const label=timer.paused?'':' · '+Math.ceil(fraction*duration)+' s';
        if(timer.time.data!==label)timer.time.data=label;
      }
      button.style.setProperty('--remaining',fraction);
      if (due && button.isConnected && canAdvance(button) && button.getClientRects().length) {
        button.click();
        break;
      }
    }
  }
  function sync() {
    const candidates = new Set([...document.querySelectorAll(selector)].filter(canAdvance));
    for (const button of used) if (!candidates.has(button)) used.delete(button);
    const enabled=advanceDelay(read())!==0;
    for (const button of timers.keys()) if (!candidates.has(button) || !enabled) clear(button);
    if (enabled) {
      for (const button of candidates) if (!timers.has(button) && !used.has(button)) attach(button);
    }
    if (timers.size && !interval) interval = setInterval(update,60);
    if (!timers.size && interval) { clearInterval(interval); interval=null; }
    update();
  }
  function clicked(event) {
    const button = event.target.closest?.('button');
    if (!timers.has(button)) return;
    // Capture before the handler can replace feedback or start a transition.
    used.add(button);
    clear(button);
  }
  function pointer(event) {
    pressing = event.type==='pointerdown';
    update();
  }
  const observer = new MutationObserver(sync);
  observer.observe(document.body,{childList:true,subtree:true,attributeFilter:['hidden','open','inert','disabled','data-advance','data-advance-hold']});
  // Capture answer taps before their handlers replace the page. Read
  // settings on bubble, after the shared field has written its new value.
  const events = {click:clicked,visibilitychange:update,pointerdown:pointer,pointerup:pointer,pointercancel:pointer};
  document.addEventListener('change',sync);
  for (const [event,handler] of Object.entries(events)) document.addEventListener(event,handler,true);
  sync();
  return ()=>{
    clearInterval(interval);
    observer.disconnect();
    document.removeEventListener('change',sync);
    for (const [event,handler] of Object.entries(events)) document.removeEventListener(event,handler,true);
    for (const button of timers.keys()) clear(button);
    used.clear();
  };
}
