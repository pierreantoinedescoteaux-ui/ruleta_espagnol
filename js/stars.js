import { cafe } from './cafe-data.js';

const pairKey = item => JSON.stringify([item.es, item.fr]);
const aliases = new Map(cafe.items
  .filter(item => ['cafe.tinto', 'cafe.cuenta', 'cafe.propina'].includes(item.id))
  .map(item => [pairKey(item), item.id]));
const canonical = key => aliases.get(key) ?? key;
// The notebook validates shared identities against the bilingual catalogue.
// Keep the private id for editing, use the same learning key everywhere.
export const keyFor = item => item.catalogKey && item.id?.startsWith('mine-')
  ? item.catalogKey : canonical(item.id || pairKey(item));
export const normalizeSaved = keys => [...new Set(keys.map(canonical))];

let state, persist;
export function setupStars(st, save) {
  state = st;
  state.saved = normalizeSaved(state.saved);
  persist = save;
}
export function saved(item) {
  const key = keyFor(item);
  return state.saved.some(value => canonical(value) === key);
}
export function starButton(item) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'save-word';
  const key = keyFor(item);
  button.dataset.star = key;
  button.setAttribute('aria-label', 'Favoris · ' + item.es);
  function paint(node) {
    const active = saved(item);
    node.setAttribute('aria-pressed', String(active));
    node.textContent = active ? '★' : '☆';
  }
  paint(button);
  button.onclick = () => {
    if (saved(item)) state.saved = state.saved.filter(id => canonical(id) !== key);
    else state.saved.push(key);
    persist();
    for (const node of document.querySelectorAll('[data-star]')) {
      if (node.dataset.star === key) paint(node);
    }
    document.dispatchEvent(new Event('wordschange'));
  };
  return button;
}
