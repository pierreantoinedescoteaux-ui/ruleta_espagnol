let state, persist;
export function setupStars(st, save) {
  state = st;
  persist = save;
}
export const keyFor = item => item.id || JSON.stringify([item.es, item.fr]);
export const saved = item => state.saved.includes(keyFor(item));
export function starButton(item) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'save-word';
  const key = keyFor(item);
  button.dataset.star = key;
  button.setAttribute('aria-label', 'Mes mots · ' + item.es);
  function paint(node) {
    const active = saved(item);
    node.setAttribute('aria-pressed', String(active));
    node.textContent = active ? '★ Dans mes mots' : '☆ Ajouter à mes mots';
  }
  paint(button);
  button.onclick = () => {
    if (saved(item)) state.saved = state.saved.filter(id => id !== key);
    else state.saved.push(key);
    persist();
    for (const node of document.querySelectorAll('[data-star]')) {
      if (node.dataset.star === key) paint(node);
    }
    document.dispatchEvent(new Event('wordschange'));
  };
  return button;
}
