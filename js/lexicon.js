import { collections, sections, facets, metadata, wordClass } from './taxonomy.js';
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

let progress, saveProgress;

const clean = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
  .replace(/[^a-z0-9]+/g, ' ').trim();
const searchIndex = group => group.items.map(item => clean([
  group.title, item.es, item.fr, item.en, item.englishExample, item.example, item.translation, item.tip,
].join(' ')));
const index = topics.map(searchIndex);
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

function sectionLink([start, [name, icon]], open) {
  const button = document.createElement('button');
  button.className = 'lex-section';
  button.dataset.section = start;
  button.innerHTML = `<svg width="54" height="54" viewBox="0 0 256 256" aria-hidden="true">
      <use href="assets/symbols.svg#${icon}"/></svg><b>${name}</b>`;
  button.onclick = () => open({ section: start });
  return button;
}

function explore(open) {
  const section = document.createElement('section');
  section.className = 'lex-explore';
  section.innerHTML = '<h3>À explorer</h3><div></div>';
  const choices = section.querySelector('div');
  const icons = { emotions: 'heart', 'plein-air': 'mountains', mouvement: 'footprints', course: 'person-simple-run' };
  for (const { id, title } of collections) {
    const button = document.createElement('button');
    button.dataset.collection = id;
    button.innerHTML = `<svg width="23" height="23" viewBox="0 0 256 256" aria-hidden="true">
      <use href="assets/symbols.svg#${icons[id] ?? 'compass'}"/></svg>`;
    button.append(title);
    button.onclick = () => open({ collection: id });
    choices.append(button);
  }
  return section;
}

function topicLink(group, i, open) {
  const button = document.createElement('button');
  button.className = 'lex-topic';
  button.dataset.group = i;
  if (group === cafe) button.id = 'lex-cafe';
  button.innerHTML = `<b>${group.title}</b>${arrow}`;
  button.onclick = () => open({ group: i });
  return button;
}

/**
 * Render #lexique from history.state.lexicon. Pass {section: 0|6|8|11|14|19} for a
 * theme list, {group: topicIndex|'saved'} for a theme or {collection: slug}
 * for a curated list. Any list can specify an optional zero-based item index.
 * An item opens its bilingual card. Direct links set history.state.fromSearch.
 * The app routes hash changes, this module handles same-hash history only.
 */
export function renderLexicon(st, persist) {
  if (st) { progress = st; saveProgress = persist; }
  const root = document.getElementById('v-lexicon');
  const state = history.state?.lexicon || {};
  const favorites = uniqueCards.filter(saved);
  const collection = collections.find(group => group.id === state.collection) || facets.find(group => group.id === state.collection);
  const original = state.group === 'saved'
    ? { title: 'Mes mots', intro: 'Retrouve ici tes favoris de tous les thèmes.', items: favorites }
    : collection || topics[state.group];
  const matches = original && state.pos && original.items.filter(item=>metadata(item).pos===state.pos);
  const selected = matches?.length ? {...original, items:matches} : original;
  const special = selected !== original || collection || state.group === 'saved';
  const specialIndex = special && searchIndex(selected);
  const section = !selected && sections.get(state.section);
  const end = section && ([...sections.keys()].find(i => i > state.section) ?? topics.length);
  const back = selected || section || history.state?.fromSearch;
  root.innerHTML = `
    ${back ? `<div class="lex-nav"><button class="lex-back">${arrow} Retour</button></div>` : ''}
    <header>
      ${selected ? `<h1>${selected.title}</h1><p>${selected.intro}</p>
        <div class="lex-practice"></div>` :
        section ? `<h1>${section[0]}</h1>` :
        `<div class="lex-title"><h1>Lexique</h1>
          <button id="lex-saved"><svg width="20" height="20" viewBox="0 0 24 24" fill="#ffca36" stroke="#182e73"
            stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="m12 2 3 6.5 7 1-5 5 1 7-6-3.4-6 3.4 1-7-5-5 7-1Z"/></svg>
            Mes mots <span>${favorites.length}</span></button></div>
        <button id="lex-review" hidden></button>`}
    </header>
    <div class="lex-search" role="search">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
      <input type="search" id="lex-query" aria-label="Rechercher en français, espagnol ou anglais"
        placeholder="${selected ? 'Dans ce thème…' : section ? 'Dans cette catégorie…' : 'Mot ou expression…'}" autocomplete="off" autocapitalize="off" spellcheck="false">
      <button type="button" hidden aria-label="Effacer la recherche">×</button>
    </div>
    <h2 aria-live="polite"></h2>
    <div class="lex-results"></div>`;
  const input = root.querySelector('input');
  const clear = root.querySelector('.lex-search button');
  const heading = root.querySelector('h2');
  const results = root.querySelector('.lex-results');
  if (back) root.querySelector('.lex-back').onclick = () => history.back();
  if (selected !== original) {
    const chip = document.createElement('button');
    chip.className = 'lex-filter';
    chip.textContent = state.pos + ' ×';
    chip.setAttribute('aria-label','Retirer le filtre '+state.pos);
    chip.onclick = () => {
      history.replaceState({...history.state,lexicon:{...state,pos:undefined,query:input.value,scroll:0}},'');
      renderLexicon();
      root.querySelector('#lex-query').focus({preventScroll:true});
    };
    root.querySelector('header h1').after(chip);
  }
  function practiceControls(group) {
    const controls = root.querySelector('.lex-practice');
    controls.innerHTML = `<button class="lex-launch">Quiz à choix ${arrow}</button>`;
    const launch = controls.firstElementChild;
    if (group.items.length) {
      const recall = document.createElement('button');
      recall.className = 'recall-launch';
      recall.textContent = 'De mémoire · dire ou écrire';
      recall.onclick = () => openRecall(progress,saveProgress,practiceWords(progress,group.items));
      launch.after(recall);
    }
    const choices = directions(group.items);
    const reverse = wordGroups.slice(0, 2).includes(group);
    if (reverse) {
      choices.length = 1;
      choices.push(['noun', 'verb']);
    }
    if (group.items.length < 4 || !choices.length) {
      launch.remove();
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
          openQuiz({ title: 'Retrouve le verbe', items: group.items.map(source => ({
            ...source, source, fr: source.es + ' · ' + source.target, es: source.base,
          })), from: 'es' });
        } else openQuiz(translateQuiz(group, from, to));
      };
    }
  }
  if (!selected && !section) {
    root.querySelector('#lex-saved').onclick = () => open({ group: 'saved' });
  }

  function open(next) {
    const current = { ...state, query: input.value, scroll: window.scrollY };
    history.replaceState({ ...history.state, lexicon: current }, '');
    history.pushState({ ...history.state, lexicon: next }, '');
    renderLexicon();
    root.querySelector('.lex-back').focus({ preventScroll: true });
  }

  let activeClass = null;
  function update() {
    const search = clean(input.value);
    const pos = selected && wordClass(search);
    if (selected && pos !== activeClass) {
      activeClass = pos;
      practiceControls(pos ? {...selected,items:selected.items.filter(item=>metadata(item).pos===pos)} : selected);
    }
    const terms = search.split(' ');
    const browse = !selected && !search;
    clear.hidden = !input.value;
    results.replaceChildren();
    heading.hidden = browse;
    results.classList.toggle('lex-categories', browse && !section);
    if (browse) {
      if (section) {
        for (let i = state.section; i < end; i++) results.append(topicLink(topics[i], i, open));
      } else {
        for (const category of sections) results.append(sectionLink(category, open));
        if (collections.length) results.append(explore(open));
      }
      return;
    }
    let hits = 0;
    const visible = special ? [selected] : topics;
    visible.forEach((group, i) => {
      if (selected && group !== selected) return;
      if (section && (i < state.section || i >= end)) return;
      let showTitle = !selected;
      group.items.forEach((item, j) => {
        const haystack = special ? specialIndex[j] : index[i][j];
        if (pos ? metadata(item).pos!==pos : !terms.every(term => haystack.includes(term))) return;
        if (showTitle) {
          results.append(topicLink(group, i, open));
          showTitle = false;
        }
        hits++;
        const label = clean([group.title, item.es, item.fr].join(' '));
        const direct = selected && state.item === j && !search;
        const card = entry(item, direct || (!pos && terms.some(term => !label.includes(term))), wordGroups.includes(group));
        card.dataset.item = j;
        results.append(card);
      });
    });
    heading.textContent = hits ? `${hits} fiche${hits > 1 ? 's' : ''}` : 'Aucun résultat';
    if (search && !pos) {
      const global = document.createElement('button');
      global.className='lex-global';
      global.textContent='Chercher un thème dans Ruleta →';
      global.onclick=()=>document.querySelector('#tabs a[data-v=search]').click();
      results.prepend(global);
    }
    if (!hits) {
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
  const target = selected && Number.isInteger(state.item) && results.querySelector(`[data-item="${state.item}"]`);
  if (target) target.scrollIntoView({ block: 'start' });
  else window.scrollTo(0, state.scroll || 0);
}

// Topic pages share the app's lexicon hash. Only same-view Back/Forward needs handling here.
window.addEventListener('popstate', () => {
  if (location.hash !== '#lexique' || !document.querySelector('#v-lexicon:not([hidden])')) return;
  document.querySelector('dialog.lex-quiz[open]')?.close();
  renderLexicon();
});

document.addEventListener('wordschange', () => {
  if (location.hash !== '#lexique') return;
  const count = document.querySelector('#lex-saved span');
  if (count) count.textContent = uniqueCards.filter(saved).length;
  if (history.state?.lexicon?.group === 'saved') {
    const lexicon = { ...history.state.lexicon, query: document.getElementById('lex-query').value, scroll: window.scrollY };
    // Removing a favorite shifts the remaining indices. Keep the list at the same height.
    delete lexicon.item;
    history.replaceState({ ...history.state, lexicon }, '');
    renderLexicon();
  }
});
