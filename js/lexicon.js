import { groups } from './lexicon-data.js';
import { grammarGroups } from './grammar-groups.js';
import { openQuiz } from './quiz.js';
import { hasVoice, speak } from './audio.js';
import { load } from './store.js';

const topics = [...groups, ...grammarGroups];
const clean = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
  .replace(/[^a-z0-9]+/g, ' ').trim();
const index = topics.map(group => group.items.map(item => clean([
  group.title, item.es, item.fr, item.example, item.translation, item.tip,
].join(' '))));
const number = n => String(n + 1).padStart(2, '0');
const arrow = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>';

function entry(item, expanded) {
  const details = document.createElement('details');
  details.innerHTML = `
    <summary><span><b lang="es">${item.es}</b><span>${item.fr}</span></span></summary>
    <div class="lex-example">
      <p lang="es">${item.example}</p>
      <p>${item.translation}</p>
      ${item.tip ? `<p class="lex-tip"><b>À retenir</b> ${item.tip}</p>` : ''}
      ${hasVoice() ? `<button type="button">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 9h4l6-5v16l-6-5H3zM16 8q4 4 0 8m3-11q7 7 0 14"/></svg>
        Écouter l’exemple</button>` : ''}
    </div>`;
  details.open = expanded;
  const listen = details.querySelector('button');
  if (listen) listen.onclick = () => speak(item.example, load().settings.rate);
  return details;
}

function topicLink(group, i, matches, open) {
  const button = document.createElement('button');
  button.className = 'lex-topic';
  button.innerHTML = `
    <span class="lex-num">${number(i)}</span>
    <span><b>${group.title}</b>${matches ? '' : `<span lang="es">${group.items.slice(0, 3).map(item => item.es).join(' · ')}</span>`}</span>
    ${arrow}`;
  button.onclick = () => open(i);
  return button;
}

export function renderLexicon() {
  const root = document.getElementById('v-lexicon');
  const state = history.state?.lexicon || {};
  const selected = topics[state.group];
  const count = topics.reduce((sum, group) => sum + group.items.length, 0);
  root.innerHTML = `
    <header>
      ${selected ? `<button class="lex-back">${arrow} Tous les thèmes</button>
        <h1>${selected.title}</h1><p>${selected.intro}</p>
        <button class="lex-launch">Pratiquer ce thème ${arrow}</button>` :
        `<div class="lex-edition"><span>Espagnol · Français</span><span>${count} fiches</span></div>
        <h1>Lexique</h1>`}
    </header>
    <div class="lex-search" role="search">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
      <input type="search" id="lex-query" aria-label="Rechercher en français ou en espagnol"
        placeholder="${selected ? 'Dans ce thème…' : 'Mot ou expression…'}" autocomplete="off" autocapitalize="off" spellcheck="false">
      <button type="button" hidden aria-label="Effacer la recherche">×</button>
    </div>
    <h2 aria-live="polite"></h2>
    <div class="lex-results"></div>`;
  const input = root.querySelector('input');
  const clear = root.querySelector('.lex-search button');
  const heading = root.querySelector('h2');
  const results = root.querySelector('.lex-results');
  if (selected) {
    root.querySelector('.lex-back').onclick = () => history.back();
    root.querySelector('.lex-launch').onclick = () => openQuiz(selected);
  }

  function open(i) {
    history.replaceState({ ...history.state, lexicon: { query: input.value, scroll: window.scrollY } }, '');
    history.pushState({ lexicon: { group: i } }, '');
    renderLexicon();
    root.querySelector('.lex-back').focus({ preventScroll: true });
  }

  function update() {
    const search = clean(input.value);
    const terms = search.split(' ');
    const browse = !selected && !search;
    clear.hidden = !input.value;
    results.replaceChildren();
    let hits = 0;
    topics.forEach((group, i) => {
      if (browse) return results.append(topicLink(group, i, false, open));
      if (selected && group !== selected) return;
      const found = group.items.filter((_, j) => terms.every(term => index[i][j].includes(term)));
      if (!found.length) return;
      hits += found.length;
      if (!selected) results.append(topicLink(group, i, true, open));
      // If the match is in the example or note, show it alongside the headword.
      for (const item of found) {
        const label = clean([group.title, item.es, item.fr].join(' '));
        results.append(entry(item, terms.some(term => !label.includes(term))));
      }
    });
    heading.textContent = browse ? `${topics.length} thèmes` : hits ? `${hits} fiche${hits > 1 ? 's' : ''}` : 'Aucun résultat';
    if (!browse && !hits) {
      const note = document.createElement('p');
      note.textContent = selected ? 'Essaie un autre mot ou reviens à tous les thèmes.' : 'Essaie un mot plus court, en français ou en espagnol.';
      results.append(note);
    }
  }
  input.value = state.query || '';
  input.oninput = () => {
    update();
    // Keep the first match just below the search field when filtering a long list.
    window.scrollTo(0, Math.min(window.scrollY, root.querySelector('header').offsetHeight));
  };
  clear.onclick = () => {
    input.value = '';
    input.oninput();
    input.focus({ preventScroll: true });
  };
  update();
  window.scrollTo(0, state.scroll || 0);
}

// Topic pages share the app's lexicon hash. Only same-view Back/Forward needs handling here.
window.addEventListener('popstate', () => {
  document.querySelector('dialog.lex-quiz[open]')?.close();
  if (location.hash === '#lexique' && document.querySelector('#v-lexicon:not([hidden])')) renderLexicon();
});
