import { cafe } from './cafe-data.js';
import { verbButton } from './verb-sheet.js';
import { VERBS } from './verbs.js';
import { saved, starButton } from './stars.js';
import { names, directions, translateQuiz } from './directions.js';
import { wordGroups } from './word-building.js';
import { topics, uniqueCards } from './catalog.js';
import { practiceWords } from './review.js';
import { openRecall } from './recall.js';
import { openQuiz } from './quiz.js';
import { hasVoice, speak } from './audio.js';
import { load } from './store.js';

const sections = new Map([[0,'Expressions et repères'],[6,'Temps et verbes'],[8,'Règles et astuces'],[11,'Pronoms et adjectifs'],[14,'Noms en situation']]);
let progress, saveProgress;

const clean = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
  .replace(/[^a-z0-9]+/g, ' ').trim();
const index = topics.map(group => group.items.map(item => clean([
  group.title, item.es, item.fr, item.en, item.englishExample, item.example, item.translation, item.tip,
].join(' '))));
const number = n => String(n + 1).padStart(2, '0');
const arrow = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>';

function entry(item, expanded, rule) {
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
  const verb = item.es==='entrenar' || VERBS.some(v=>v.inf===item.es);
  if (verb) {
    const summary=details.querySelector('summary');
    const table=verbButton(item.es);
    table.addEventListener('click',e=>e.preventDefault());
    summary.append(table);
    if (item.tip?.startsWith('Avec « yo » · présent')) details.querySelector('.lex-tip')?.remove();
  }
  if (listen) listen.onclick = () => speak(item.example, load().settings.rate);
  const box = details.querySelector('.lex-example');
  if (item.en) {
    const en = document.createElement('span');
    en.lang = 'en';
    en.textContent = item.en;
    details.querySelector('summary > span').append(en);
  }
  if (item.englishExample) {
    const en = document.createElement('p');
    en.lang = 'en';
    en.textContent = item.englishExample;
    box.children[1].after(en);
  }
  box.append(starButton(item));
  if (rule) {
    const mark = document.createElement('button');
    mark.type = 'button';
    const key = 'rule:' + item.es;
    function draw() {
      const known = progress.settings[key] === true;
      mark.setAttribute('aria-pressed', String(known));
      mark.textContent = known ? '✓ Acquis' : 'Marquer comme acquis';
    }
    draw();
    mark.onclick = () => {
      progress.settings[key] = !progress.settings[key];
      saveProgress();
      draw();
      details.querySelector('summary').classList.toggle('known', !!progress.settings[key]);
    };
    details.querySelector('summary').classList.toggle('known', !!progress.settings[key]);
    details.querySelector('.lex-example').append(mark);
  }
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

export function renderLexicon(st, persist) {
  if (st) { progress = st; saveProgress = persist; }
  const root = document.getElementById('v-lexicon');
  const state = history.state?.lexicon || {};
  const favorites = uniqueCards.filter(saved);
  const selected = state.group === 'saved'
    ? { title: 'Mes mots', intro: 'Retrouve ici tes favoris de tous les thèmes.', items: favorites }
    : topics[state.group];
  const count = uniqueCards.length;
  root.innerHTML = `
    <header>
      ${selected ? `<button class="lex-back">${arrow} Tous les thèmes</button>
        <h1>${selected.title}</h1><p>${selected.intro}</p>
        <button class="lex-launch">Quiz à choix ${arrow}</button>` :
        `<div class="lex-edition"><span>Espagnol · Français</span><span>${count} fiches</span></div>
        <h1>Lexique</h1>
        <button id="lex-review" hidden></button>
        <button class="lex-tool" id="lex-cafe">Au café · FR / ES / EN →</button>
        <button class="lex-tool" id="lex-saved">★ Mes mots · ${favorites.length}</button>`}
    </header>
    <div class="lex-search" role="search">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
      <input type="search" id="lex-query" aria-label="Rechercher en français, espagnol ou anglais"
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
    const launch = root.querySelector('.lex-launch');
    if (selected.items.length) {
      const recall = document.createElement('button');
      recall.className = 'recall-launch';
      recall.textContent = 'De mémoire · dire ou écrire';
      recall.onclick = () => openRecall(progress,saveProgress,practiceWords(progress,selected.items));
      launch.after(recall);
    }
    const choices = directions(selected.items);
    const reverse = wordGroups.slice(0, 2).includes(selected);
    if (reverse) {
      choices.length = 1;
      choices.push(['noun', 'verb']);
    }
    if (selected.items.length < 4 || !choices.length) {
      launch.remove();
      const note = document.createElement('p');
      note.textContent = 'Le quiz à choix demande au moins quatre fiches avec des réponses distinctes.';
      root.querySelector('header').append(note);
    } else {
      const menu = document.createElement('select');
      menu.id = 'lex-direction';
      menu.setAttribute('aria-label', 'Sens du quiz');
      choices.forEach(([from, to], i) => {
        const text = reverse ? ['Verbe → nom', 'Nom → verbe'][i] : names[from] + ' → ' + names[to];
        menu.add(new Option(text, i));
      });
      if (choices.length > 1) launch.before(menu);
      launch.onclick = () => {
        const [from, to] = choices[menu.selectedIndex];
        if (from === 'noun') {
          openQuiz({ title: 'Retrouve le verbe', items: selected.items.map(source => ({
            ...source, source, fr: source.es + ' · ' + source.target, es: source.base,
          })), from: 'es' });
        } else openQuiz(translateQuiz(selected, from, to));
      };
    }
  } else {
    root.querySelector('#lex-cafe').onclick = () => open(topics.indexOf(cafe));
    root.querySelector('#lex-saved').onclick = () => open('saved');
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
    const visible = state.group === 'saved' ? [selected] : topics;
    visible.forEach((group, i) => {
      if (browse && sections.has(i)) {
        const section = document.createElement('h3');
        section.textContent = sections.get(i);
        results.append(section);
      }
      if (browse) return results.append(topicLink(group, i, false, open));
      if (selected && group !== selected) return;
      const found = group.items.filter((_, j) => terms.every(term => (group.items === favorites ? clean(Object.values(group.items[j]).join(' ')) : index[i][j]).includes(term)));
      if (!found.length) return;
      hits += found.length;
      if (!selected) results.append(topicLink(group, i, true, open));
      // If the match is in the example or note, show it alongside the headword.
      for (const item of found) {
        const label = clean([group.title, item.es, item.fr].join(' '));
        results.append(entry(item, terms.some(term => !label.includes(term)), wordGroups.includes(group)));
      }
    });
    heading.textContent = browse ? `${topics.length} thèmes` : hits ? `${hits} fiche${hits > 1 ? 's' : ''}` : 'Aucun résultat';
    if (!browse && !hits) {
      const note = document.createElement('p');
      note.textContent = !favorites.length && state.group === 'saved' ? 'Ouvre une fiche et touche ☆ Ajouter à mes mots.' : selected ? 'Essaie un autre mot ou reviens à tous les thèmes.' : 'Essaie un mot plus court, en français, espagnol ou anglais.';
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
  document.dispatchEvent(new Event('reviewchange'));
  window.scrollTo(0, state.scroll || 0);
}

// Topic pages share the app's lexicon hash. Only same-view Back/Forward needs handling here.
window.addEventListener('popstate', () => {
  document.querySelector('dialog.lex-quiz[open]')?.close();
  if (location.hash === '#lexique' && document.querySelector('#v-lexicon:not([hidden])')) renderLexicon();
});

document.addEventListener('wordschange', () => {
  if (location.hash !== '#lexique') return;
  const count = document.getElementById('lex-saved');
  if (count) count.textContent = '★ Mes mots · ' + uniqueCards.filter(saved).length;
  if (history.state?.lexicon?.group === 'saved') {
    history.replaceState({ lexicon: {group:'saved', query:document.getElementById('lex-query').value, scroll:window.scrollY} }, '');
    renderLexicon();
  }
});
