import { sfx } from './audio.js';

// Short Colombian encouragements. Keep the gloss visible even with audio muted.
const lines = [
  ['¡Eso!', 'Voilà !'], ['¡Qué bien!', 'Très bien !'], ['¡Vamos!', 'Allez !'],
  ['¡De una!', 'Carrément !'], ['¡Qué nota!', 'Génial !'], ['¡Así se hace!', 'C’est comme ça !'],
  ['¡Bacano!', 'Super !'], ['¡Qué ritmo!', 'Quel rythme !']
];
// Counts live only as long as the practice dialog. Continue carries the
// dancers forward. Nested Sprint runs its own band, clock and mute button.
const progress = new WeakMap();
const active = () => [...document.querySelectorAll('dialog[open]')].at(-1) || document.body;
function movement(host) {
  if (!host.classList.contains('free-round')) return;
  const count = (progress.get(host) || 0) + 1;
  progress.set(host,count);
  if (count % 5) return;
  return count === 5 ? 'solo' : count % 10 === 0 ? 'duet' : 'turn';
}

let next = 0, previous;
export function cheer(streak = 1, multiplier = 1) {
  const host = active();
  previous?.remove();
  const node = document.createElement('div');
  node.className = 'cheer';
  node.setAttribute('role','status');
  const [es,fr]=lines[next++ % lines.length];
  node.dataset.color=next%3;
  node.innerHTML='<b lang="es"></b><small></small>';
  node.firstChild.textContent=es+(multiplier>1?' ×'+multiplier:'');
  node.lastChild.textContent=fr;
  if (streak>1) node.classList.add('streak');
  previous=node;
  const dance = movement(host);
  if (dance) {
    node.dataset.dance = dance;
    if (!host.querySelector('.level-won')) sfx.dance(dance);
  }
  host.append(node);
  setTimeout(()=>node.remove(),1250);
}
window.addEventListener('answer-feedback',e=>{
  if (!e.detail?.right || document.hidden) return;
  const host = active();
  requestAnimationFrame(()=>{
    if (!document.hidden && active() === host) cheer();
  });
});
