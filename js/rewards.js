import { spokenCheers, recordings, sfx, reservePraise, stopPraise, voicing } from './audio.js';

export { recordings };
const lines = [
  ['¡Eso!', 'Voilà !'], ['¡Qué bien!', 'Très bien !'], ['¡Vamos!', 'Allez !'],
  ['¡De una!', 'Carrément !'], ['¡Qué nota!', 'Génial !'], ['¡Así se hace!', 'C’est comme ça !'],
  ['¡Bacano!', 'Super !'], ['¡Qué ritmo!', 'Quel rythme !']
];
// Continue carries the dancers forward. A nested Sprint has its own counter.
const progress = new WeakMap();
const active = () => [...document.querySelectorAll('dialog[open]')].at(-1) || document.body;
let next = 0, spoken = 0, previous, generation = 0, release;

function cancel(event) {
  if (event.type==='hashchange') progress.delete(document.body);
  generation++;
  release?.();
  stopPraise();
}
for (const event of ['click','keydown','hashchange']) window.addEventListener(event,cancel,true);
document.addEventListener('visibilitychange',cancel);

export function cheer(streak = 1, multiplier = 1) {
  const host = active();
  const id = ++generation;
  const count = (progress.get(host) || 0) + 1;
  progress.set(host,count);
  const dance = host.classList.contains('free-round') && count%5===0 &&
    (count === 5 ? 'solo' : count%10===0 ? 'duet' : 'turn');
  // Reserve synchronously, before an immediate spoken answer can advance.
  // Some exercises begin model speech *after* dispatching answer-feedback.
  const milestone=count===1 || count===3 || count%5===0;
  release?.();
  const done=release=spokenCheers()?reservePraise():undefined;
  function show(wait = 0) {
    if (document.hidden || active() !== host || generation !== id) {
      done?.();
      return;
    }
    const level = host.querySelector('.level-won');
    const voiced = spokenCheers() && (level || milestone);
    if (voicing() && (voiced || !host.querySelector('[data-advance="spoken"]')) && wait < 80) {
      setTimeout(()=>show(wait+1),75);
      return;
    }
    done?.();
    const [es,fr,clip] = voiced ? recordings[spoken++ % recordings.length] : lines[next++ % lines.length];
    previous?.remove();
    const node = document.createElement('div');
    node.className = 'cheer';
    node.setAttribute('role','status');
    node.dataset.color=count%3;
    node.innerHTML='<b lang="es"></b><small></small>';
    node.firstChild.textContent=es+(multiplier>1?' ×'+multiplier:'');
    node.lastChild.textContent=fr;
    if (streak>1) node.classList.add('streak');
    previous=node;
    if (dance) {
      node.dataset.dance=dance;
      if(host.style?.getPropertyValue?.('--performer'))node.classList.add('local-performer');
    }
    // A new level has its own fanfare. Skip the dance music, keep the voice.
    if (dance && !level) sfx.dance(dance);
    else if (!clip && (wait || host.classList.contains('sprint'))) sfx.ok();
    if (clip) {
      node.style.animationDuration='1.8s';
      sfx.praise(clip);
    }
    host.append(node);
    setTimeout(()=>node.remove(),clip ? 1800 : 1250);
  }
  requestAnimationFrame(()=>show());
}
window.addEventListener('answer-feedback',e=>{
  if (e.detail?.right && !document.hidden) cheer();
});
