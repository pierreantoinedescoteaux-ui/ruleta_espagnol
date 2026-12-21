import { supplemental } from './rule-words.js';
import { uniqueCards, topics } from './catalog.js';
import { collections, facets, metadata } from './taxonomy.js';
import { pauseVoice } from './voice-input.js';
import { speak, hasVoice } from './audio.js';
import { createCard } from './notebook.js';
import { wordHints } from './word-hints.js';
import { eyeButton } from './known.js';
import { lookupWords } from './lookup-index.js';

const toucan = '<img src="assets/topics/animals.webp" alt="" width="44" height="44">';
function link(text,url) {
  const a = document.createElement('a');
  a.textContent = text;
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  return a;
}

// A modal stacked above the active question holds the automatic advance clock.
// Returning to the question never submits a reply or silently restarts the mic.
export function setupLookup(st,persist,pauseMic) {
  const cards = () => st.notebook.cards.concat(uniqueCards,supplemental);
  const box = document.createElement('dialog');
  box.id = 'word-lookup';
  box.setAttribute('aria-labelledby','lookup-title');
  box.innerHTML = `<div class="lookup-head">${toucan}<h2 id="lookup-title">Dico</h2>
    <button aria-label="Fermer le dictionnaire">×</button></div>
    <div class="lookup-query">
      <input autofocus type="search" maxlength="140" aria-label="Mot en français, espagnol ou anglais"
        placeholder="Ex. eau, water, agua" autocomplete="off" aria-describedby="lookup-lang">
      <button aria-label="Ajouter une fiche" title="Ajouter une fiche">+</button>
    </div>
    <small id="lookup-lang">Français · espagnol · anglais partiel</small>
    <div class="lookup-list"><div role="status"></div><div class="lookup-hits"></div>
      <small class="lookup-credit"></small></div>`;
  const input = box.querySelector('input');
  const results = box.querySelector('.lookup-hits');
  const status = box.querySelector('[role=status]');
  const credit = box.querySelector('.lookup-credit');
  const add = box.querySelector('.lookup-query button');
  let dictionary, changed = false;
  box.querySelector('button').onclick = () => box.close();
  box.onclose = async () => {
    window.speechSynthesis?.cancel();
    box.remove();
    box.opener=null;
    if (!changed) return;
    document.dispatchEvent(new Event('inventorychange'));
    changed = false;
    // Refresh the notebook when adding from its own page. Keep any exercise
    // and its draft intact, including a quiz opened over the lexicon.
    if (location.hash === '#lexique' && !document.querySelector('dialog[open]')) {
      const {renderLexicon} = await import('./lexicon.js');
      const query = document.getElementById('lex-query')?.value;
      const y = window.scrollY;
      renderLexicon(st,persist);
      const field = document.getElementById('lex-query');
      if (query && field) { field.value = query; field.oninput(); }
      window.scrollTo(0,y);
    }
  };

  async function edit(initial={}) {
    const {editWord} = await import('./notebook-ui.js');
    if (!box.open || document.querySelector('.notebook-editor[open]')) return;
    const categories = new Set([...st.notebook.cards.map(c=>c.category),
      ...[...collections,...facets.filter(f=>f.field!=='type'),...topics].map(c=>c.title)]);
    editWord({initial,categories:[...categories],cards:cards(),save(draft) {
      // A result imported directly into the manual form retains attribution.
      if (!draft.source && initial.es) draft.source = initial.es;
      let card;
      try { card = createCard(draft,null,cards()); }
      catch (e) { return e.message; }
      const old = st.notebook;
      st.notebook = {...old,cards:[...old.cards,card]};
      if (persist()===false) {
        st.notebook = old;
        return 'Sauvegarde impossible. Vérifie l’espace disponible et réessaie.';
      }
      changed = true;
      document.dispatchEvent(new Event('reviewchange'));
      input.value = card.es;
      search();
      status.textContent = 'Ajouté à ton carnet.';
    }});
  }
  add.onclick = () => edit();

  function render({card,source}) {
    const row = document.createElement('article');
    row.innerHTML = `<div><b lang="es"></b><div class="lookup-meaning"></div>
      <small></small></div><div class="lookup-actions"></div>`;
    row.querySelector('b').textContent = card.es;
    const hint = wordHints(card);
    if (hint) row.querySelector('b').after(hint);
    row.querySelector('.lookup-meaning').textContent = card.fr;
    if (card.en) {
      const en = document.createElement('div');
      en.lang = 'en';
      en.textContent = card.en;
      row.querySelector('small').before(en);
    }
    const sourceLine = row.querySelector('small');
    const actions = row.querySelector('.lookup-actions');
    if (hasVoice()) {
      const listen = document.createElement('button');
      listen.setAttribute('aria-label','Écouter '+card.es);
      listen.innerHTML = '<svg width="21" height="21" aria-hidden="true"><use href="assets/symbols.svg#speaker-high"/></svg>';
      listen.onclick = () => speak(card.es,st.settings.rate);
      actions.append(listen);
    }
    if (source==='dictionary') {
      const plus = document.createElement('button');
      plus.textContent = '+';
      plus.setAttribute('aria-label','Importer '+card.es+' · '+card.fr);
      plus.onclick = () => edit(card);
      actions.append(plus);
    }else{
      // Reuse the existing sense and evidence, including a learner's private cards.
      actions.append(eyeButton(st,()=>{
        persist();
        changed=true;
        document.dispatchEvent(new Event('reviewchange'));
      },card,!!card.base));
    }
    const origin = source==='personal' ? 'Mon carnet' : source==='lexicon' ? 'Lexique' : 'Dico';
    sourceLine.textContent = origin+' · '+(card.pos || metadata(card).pos);
    const word = source==='dictionary' ? card.es : card.sourceWord;
    if (word && dictionary) {
      sourceLine.append(' · ',link('Source',dictionary.sourceURL(word)),' · ',link('Historique',dictionary.historyURL(word)));
    }
    results.append(row);
  }
  function search() {
    results.replaceChildren();
    box.querySelector('.lookup-list').scrollTop = 0;
    const term = input.value.trim();
    const rows = term ? lookupWords(term,cards(),dictionary?.lookup(term)) : [];
    status.textContent = !term || rows.length ? '' : dictionary ? 'Aucun résultat. Ajoute une fiche avec +.' : 'Recherche…';
    rows.forEach(render);
    credit.hidden = !rows.some(({card,source})=>card.sourceWord || source==='dictionary');
  }
  input.oninput = ()=>{
    if(input.value.trim())box.opener?.dispatchEvent(new Event('studyhelp'));
    search();
  };
  async function open(owner) {
    if (box.open) return;
    pauseVoice();
    pauseMic?.();
    window.speechSynthesis?.cancel();
    owner.querySelector('.sprint-bar:not([hidden]) button:last-child:not([hidden])')?.click();
    box.opener=owner;
    document.body.append(box);
    input.value = '';
    search();
    box.showModal();
    if (dictionary) return;
    dictionary = await import('./dictionary.js');
    const label = 'CC BY-SA 4.0';
    credit.replaceChildren(dictionary.credits.replace(label,''),link(label,dictionary.licenseURL));
    if (box.open) search();
  }

  function launcher(owner) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'lookup-open';
    button.title = 'Dictionnaire';
    button.setAttribute('aria-label','Dictionnaire');
    button.setAttribute('aria-haspopup','dialog');
    button.innerHTML = toucan;
    button.onclick = () => open(owner);
    return button;
  }
  document.getElementById('tabs').append(launcher(document.body));
  for (const id of ['v-play','v-done']) {
    const view = document.getElementById(id);
    view.querySelector('.quick-gear')?.before(launcher(view));
  }
  // Exercise headers can be replaced between questions. Attach by the
  // existing gear instead of floating over a possible answer or a timer.
  function attach(dialog) {
    if (!dialog.open || dialog.matches('#quick-settings,.notebook-editor')) return;
    const gear = dialog.querySelector('.quick-gear');
    if (gear && !gear.parentNode.querySelector('.lookup-open')) gear.before(launcher(dialog));
  }
  new MutationObserver(records=>{
    for (const {target} of records) if (target instanceof HTMLDialogElement) attach(target);
  }).observe(document.body,{subtree:true,childList:true,attributeFilter:['open']});
  document.querySelectorAll('dialog[open]').forEach(attach);
}
