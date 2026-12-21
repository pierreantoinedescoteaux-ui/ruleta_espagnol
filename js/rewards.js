import { sfx, stopPraise, voicing } from './audio.js';

// Keep the caption and the recorded phrase paired, even when muted.
const recordings = [
  ['¡Genial!', 'Génial !', 'great'], ['¡Bien!', 'Bien !', 'good'],
  ['¡Bravo!', 'Bravo !', 'super'], ['¡Perfecto!', 'Parfait !', 'perfect']
];
const lines = [
  ['¡Eso!', 'Voilà !'], ['¡Qué bien!', 'Très bien !'], ['¡Vamos!', 'Allez !'],
  ['¡De una!', 'Carrément !'], ['¡Qué nota!', 'Génial !'], ['¡Así se hace!', 'C’est comme ça !'],
  ['¡Bacano!', 'Super !'], ['¡Qué ritmo!', 'Quel rythme !']
];
// Continue carries the dancers forward. A nested Sprint has its own counter.
const progress = new WeakMap();
const active = () => [...document.querySelectorAll('dialog[open]')].at(-1) || document.body;
let next = 0, spoken = 0, previous, generation = 0;

function cancel() {
  generation++;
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
  // Some exercises start narration *after* dispatching the answer event.
  // Let it finish first. Never hold up fast spoken answers or a new turn.
  function show(wait = 0) {
    if (document.hidden || active() !== host || generation !== id) return;
    if (voicing() && !host.querySelector('[data-advance="spoken"]') && wait < 80) {
      setTimeout(()=>show(wait+1),75);
      return;
    }
    const level = host.querySelector('.level-won');
    const voiced = level || count===1 || count%5===0;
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
    if (dance) node.dataset.dance = dance;
    // A new level has its own fanfare. Skip the dance music, keep the voice.
    if (dance && !level) sfx.dance(dance);
    else if (!clip && (wait || host.classList.contains('sprint'))) sfx.ok();
    if (clip) sfx.praise(clip);
    host.append(node);
    setTimeout(()=>node.remove(),1250);
  }
  requestAnimationFrame(()=>show());
}
window.addEventListener('answer-feedback',e=>{
  if (e.detail?.right && !document.hidden) cheer();
});
