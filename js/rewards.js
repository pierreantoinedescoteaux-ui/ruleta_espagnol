// Short Colombian encouragements. Keep the gloss visible even with audio muted.
const lines = [
  ['¡Eso!', 'Voilà !'], ['¡Qué bien!', 'Très bien !'], ['¡Vamos!', 'Allez !'],
  ['¡De una!', 'Carrément !'], ['¡Qué nota!', 'Génial !'], ['¡Así se hace!', 'C’est comme ça !'],
  ['¡Bacano!', 'Super !'], ['¡Qué ritmo!', 'Quel rythme !']
];
let next = 0, previous;
export function cheer(streak = 1, multiplier = 1) {
  const host = [...document.querySelectorAll('dialog[open]')].at(-1) || document.body;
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
  host.append(node);
  setTimeout(()=>node.remove(),1250);
}
window.addEventListener('answer-feedback',e=>{
  if(e.detail?.right) requestAnimationFrame(()=>cheer());
});
