import { attachWordLinks } from './word-links.js';
import { tagFeedback } from './feedback.js';
import { wordCue } from './word-cue.js';
import { appendWord, filterIcon, showGrade } from './library-row.js';
import { supportingWords, awaitsPractice, groupMeanings } from './sense-library.js';
import { libraryItems, verbList } from './library.js';
import { toolsFor } from './choices.js';
import { soundLink } from './pronunciation.js';
import { wordHints } from './word-hints.js';
import { ruleButton } from './rules.js';
import { topicRule, wordRule } from './rule-links.js';
import { miniature, topicTitle } from './topic-art.js';
import { mountVerbFilters } from './verb-filters.js';
import { byFrequency, mountFrequency, showRank } from './frequency.js';
import { eyeButton, studyEntry } from './known.js';
import { createCard, personalGroups, updateNotebook } from './notebook.js';
import { collections, sections, facets, metadata, wordClass } from './taxonomy.js';
import { cafe } from './cafe-data.js';
import { verbButton } from './verb-sheet.js';
import { resolveVerb } from './verb-roster.js';
import { keyFor, saved, starButton } from './stars.js';
import { names, directions, translateQuiz } from './directions.js';
import { wordGroups } from './word-building.js';
import { topics, uniqueCards } from './catalog.js';
import { guidedLink } from './journey-ui.js';
import { addTopicRing, openTopic, hasTopic, mountRelated } from './topics.js';
import { sprintAvailability } from './sprint-plan.js';
import { openSprint } from './sprint.js';
import { estimatedFromParts, evidenceFor, memoryBand, sprintReady, practiceWords, retired, wordStrength } from './review.js';
import { openRecall } from './recall.js';
import { openQuiz } from './quiz.js';
import { hasVoice, speak } from './audio.js';
import { load } from './store.js';

let progress, saveProgress;

const clean = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
  .replace(/[^a-z0-9]+/g, ' ').trim();
const searchIndex = group => group.items.map(item => clean([
  group.title, item.es, item.fr, item.en, item.englishExample, item.example, item.translation, item.tip, item.tags, item.category,
].join(' ')));
const index = topics.map(searchIndex);
const arrow = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>';

function el(tag, text, cls) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (cls) node.className = cls;
  return node;
}

function saveChanges(changes) {
  const old = {notebook:progress.notebook, saved:progress.saved, wordReview:progress.wordReview, evidence:progress.evidence};
  Object.assign(progress,changes);
  if (saveProgress({staged:true}) === false) {
    Object.assign(progress,old);
    return 'Sauvegarde impossible. Vérifie l’espace disponible et réessaie.';
  }
  document.dispatchEvent(new Event('reviewchange'));
}

function showWord(card, previous) {
  const next = card.fr ? {collection:personalGroups([card])[0].id, cardId:card.id} : {draft:card.id};
  const method = previous?.id && history.state?.lexicon?.collection?.startsWith('mine:') ?
    'replaceState' : 'pushState';
  history[method]({...history.state,lexicon:next},'');
  renderLexicon();
}

async function wordEditor(card, initial={}) {
  const {editWord} = await import('./notebook-ui.js');
  if (location.hash !== '#lexique' || document.querySelector('.notebook-editor[open]')) return;
  const book = progress.notebook;
  const categories = [...new Set([...book.cards.map(c=>c.category), ...collections.map(c=>c.title),
    ...facets.filter(f=>f.field!=='type').map(f=>f.title), ...topics.map(t=>t.title)])];
  const entries=book.cards.concat(book.drafts || []);
  const inventory=entries.concat(uniqueCards,supportingWords.items);
  editWord({card, categories, initial, cards:inventory, openExisting(item) {
    if (item.id?.startsWith('mine-')) return showWord(item);
    const supporting=supportingWords.items.indexOf(item);
    if(supporting>=0){
      history.pushState({...history.state,lexicon:{collection:supportingWords.id,item:supporting}},'');
      return renderLexicon();
    }
    const group = topics.findIndex(topic=>topic.items.includes(item));
    if (group<0) return;
    history.pushState({...history.state,lexicon:{group,item:topics[group].items.indexOf(item)}},'');
    renderLexicon();
  }, save(draft) {
    let next;
    try { next = createCard(draft,card,inventory,{allowDraft:!card?.fr,allowCatalog:true}); }
    catch (error) { return error.message; }
    const cards = card ? entries.map(c=>c.id===card.id ? next : c) : [...entries,next];
    const changes = {notebook:updateNotebook(book,cards)};
    if (card && (card.es!==next.es || card.fr!==next.fr)) {
      changes.wordReview={...progress.wordReview};
      changes.evidence={...progress.evidence};
      delete changes.wordReview[card.id];
      delete changes.evidence[card.id];
      changes.confusions=(progress.confusions || []).filter(pair=>!pair.includes(card.id));
    }
    const error = saveChanges(changes);
    if (error) return error;
    showWord(next,card);
  }});
}

function annotations(box, item) {
  const mine = item.id?.startsWith('mine-');
  const key = keyFor(item);
  const getNote = () => mine ? item.note : progress.notebook.notes[key] || '';
  const note = el('p',getNote(),'personal-note');
  note.hidden = !getNote();
  const edit = el('button',mine ? 'Modifier' : getNote() ? 'Modifier la note' : '＋ Note','note-edit');
  box.append(note,edit);
  edit.onclick = async () => {
    if (mine) return wordEditor(item);
    const {editNote} = await import('./notebook-ui.js');
    if (location.hash !== '#lexique' || document.querySelector('.notebook-editor[open]')) return;
    editNote({title:item.es,note:getNote(),save(value) {
      const book = progress.notebook;
      const notes = {...book.notes};
      const message = value.trim();
      if (message) notes[key]=message;
      else delete notes[key];
      const error = saveChanges({notebook:{...book,notes}});
      if (error) return error;
      note.textContent = message;
      note.hidden = !message;
      edit.textContent = message ? 'Modifier la note' : '＋ Note';
    }});
  };
  if (!mine) return;
  const remove = el('button','Supprimer la fiche','note-remove');
  remove.onclick = () => {
    const from=item.catalogKey?' de tes ajouts ?':' de tes ajouts et de tes révisions ?';
    if (!confirm('Supprimer « '+item.es+' »'+from)) return;
    const book = progress.notebook;
    // A shared catalogue sense keeps all its progress and favourites.
    const wordReview = {...progress.wordReview};
    delete wordReview[item.id];
    const evidence={...progress.evidence};
    delete evidence[item.id];
    const error = saveChanges({notebook:{...book,cards:book.cards.filter(c=>c.id!==item.id)},
      saved:progress.saved.filter(id=>id!==item.id),wordReview,evidence,
      confusions:(progress.confusions || []).filter(pair=>!pair.includes(item.id))});
    if (error) return alert(error);
    history.replaceState({...history.state,lexicon:{}},'');
    renderLexicon();
  };
  box.append(remove);
  if (item.sourceWord) {
    const link = el('a','Wiktionnaire · '+item.sourceWord+' · CC BY-SA 4.0','note-credit');
    link.href='https://fr.wiktionary.org/wiki/'+encodeURIComponent(item.sourceWord)+'#es';
    link.target='_blank';
    link.rel='noopener noreferrer';
    box.append(link);
  }
}

function entry(item, expanded, rule, tense) {
  const details = document.createElement('details');
  details.innerHTML = `
    <summary><span><b lang="es"></b><span></span></span></summary>
    <div class="lex-example">
      <p lang="es"></p><p></p>
      ${hasVoice() ? `<button type="button">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 9h4l6-5v16l-6-5H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></svg>
        ${item.example ? 'Écouter l’exemple' : 'Écouter'}</button>` : ''}
    </div>`;
  details.querySelector('summary b').textContent = item.es;
  details.querySelector('summary span span').textContent = item.fr || wordCue(item).prompt;
  if(item.id?.startsWith('mine-'))details.querySelector('summary > span').append(el('small','Mon ajout','personal-tag'));
  const gender=wordHints(item,{compact:true});
  if(gender)details.querySelector('summary b').append(gender);
  const explanation=wordHints(item)?.querySelector('.word-origin');
  if(explanation)details.querySelector('.lex-example').prepend(explanation);
  const [example,translation] = details.querySelectorAll('p');
  example.textContent = item.example;
  example.hidden = !item.example;
  translation.textContent = item.translation;
  translation.hidden = !item.translation;
  if (item.tip) translation.after(el('p','À retenir · '+item.tip,'lex-tip'));
  if (item.pos) translation.after(el('p',[item.pos,item.tags].filter(Boolean).join(' · '),'note-meta'));
  details.open = expanded;
  const listen = details.querySelector('button');
  const verb = metadata(item).pos==='Verbe' && resolveVerb(item.es,item);
  if (verb) {
    const summary=details.querySelector('summary');
    const table=verbButton(item.es,{card:item,tense:tense || 'pres'});
    table.addEventListener('click',e=>e.preventDefault());
    summary.append(table);
    if (item.tip?.startsWith('Avec « yo » · présent')) details.querySelector('.lex-tip')?.remove();
  } else if (item.pos==='Verbe' && item.id?.startsWith('mine-')) {
    translation.after(el('small','Vocabulaire · conjugaison indisponible','note-meta'));
  }
  if (listen) listen.onclick = () => speak(item.example || item.es, load().settings.rate);
  const box = details.querySelector('.lex-example');
  const practiceSound=soundLink(item);
  if (practiceSound) box.append(practiceSound);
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
  annotations(box,item);
  attachWordLinks(details,box,item,progress,saveProgress);
  const linked=wordRule(item.es.replace(/^la /,''));
  if(linked)box.append(ruleButton(progress,saveProgress,linked,'Voir la règle'));
  const summary=details.querySelector('summary');
  if(rule)summary.append(eyeButton(progress,saveProgress,item,true));
  else {
    const status=el('small','','word-status');
    details.querySelector('summary > span').append(status);
    function draw(){
      const row=evidenceFor(progress,item);
      const reviewed=progress.wordReview[keyFor(item)];
      const band=!awaitsPractice(progress,item) && (row.shown || row.known || reviewed || row.context) ? memoryBand(progress,item) : '';
      status.dataset.band=band;
      const label=retired(row)?'∞ Sans rappel':band===0?'À revoir':band===3?'Ancré':
        row.known?'Assez bien':row.synonym?'Variante acceptée':row.context?'Rappelé en phrase':
          row.recognized?'Reconnu':band===2?'Rappelé':'Vu';
      const score=wordStrength(progress,item);
      if(band==='' && !score)return showGrade(status,'Non vu','Non vu');
      const estimate=band==='' || estimatedFromParts(progress,item,score);
      const full=estimate ? (score?score+' % estimé':'') : score+' % · '+label+(sprintReady(progress,item)?' · Sprint':'');
      showGrade(status,full,retired(row)?'Sans rappel':(estimate?'≈':'')+score+'%');
    }
    studyEntry(details,progress,saveProgress,item,draw);
    const mark=eyeButton(progress,saveProgress,item,false,draw);
    summary.append(mark);
    details.updateWord=mark.onlearningchange;
  }
  return details;
}

function sectionLink([start, [name]], open) {
  const button = document.createElement('button');
  button.className = 'lex-section';
  button.dataset.section = start;
  button.append(miniature(start),el('b',name));
  button.onclick = () => open({ section: start });
  return button;
}

function explore(open) {
  const section = document.createElement('section');
  section.className = 'lex-explore';
  section.innerHTML = '<h3>Thèmes croisés</h3><div></div>';
  const choices = section.querySelector('div');
  for (const { id, title } of collections) {
    const button = document.createElement('button');
    button.dataset.collection = id;
    button.append(miniature('collection-'+id),title);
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
  button.innerHTML = `<b></b>${arrow}`;
  button.firstElementChild.textContent=group.title;
  if(topics[i]===group){
    button.prepend(miniature(i));
    addTopicRing(button,group,progress);
  }
  button.onclick = () => open(group===supportingWords || group.id?.startsWith('mine:') ? {collection:group.id} : { group: i });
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
  tagFeedback(root,{section:state.section,topic:state.group,category:state.collection});
  const personal = progress.notebook.cards;
  const groups = personalGroups(personal);
  const overlays = new Map(personal.filter(c=>c.catalogKey).map(c=>[c.catalogKey,c]));
  const favorites = [...new Map(uniqueCards.concat(supportingWords.items,personal).filter(saved).map(c=>[keyFor(c),c])).values()];
  const mine = groups.find(group=>group.id===state.collection);
  const collection = mine || (state.collection===supportingWords.id && supportingWords) || collections.find(group => group.id === state.collection) || facets.find(group => group.id === state.collection);
  const base = state.group === 'saved'
    ? { title: 'Favoris', items: favorites }
    : collection || topics[state.group];
  const items=base && libraryItems(base,personal);
  const original=base && items!==base.items ? {...base,items} : base;
  const matches = original && state.pos && original.items.filter(item=>metadata(item).pos===state.pos);
  const selected = matches?.length ? {...original, items:matches} : original;
  const special = original!==base || selected !== original || collection || state.group === 'saved';
  const specialIndex = special && searchIndex(selected);
  const section = !selected && sections.get(state.section);
  const end = section && ([...sections.keys()].find(i => i > state.section) ?? topics.length);
  const back = selected || section || history.state?.fromSearch;
  root.innerHTML = `
    ${back ? `<div class="lex-nav"><button class="lex-back">${arrow} Retour</button></div>` : ''}
    <header>
      ${selected ? `<h1></h1>
        <div class="lex-practice"></div>` :
        section ? `<h1>${section[0]}</h1>` :
        `<div class="lex-title"><h1>Lexique</h1>
          <button id="lex-saved" aria-label="Favoris · ${favorites.length}" title="Favoris"><svg width="20" height="20" viewBox="0 0 24 24" fill="#ffca36" stroke="var(--plum)"
            stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="m12 2 3 6.5 7 1-5 5 1 7-6-3.4-6 3.4 1-7-5-5 7-1Z"/></svg>
            <span>${favorites.length}</span></button></div>
        <button class="lex-learn">Apprendre</button>
        <button id="lex-review" hidden></button>`}
    </header>
    <div class="lex-search" id="lex-search" role="search" hidden>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
      <input type="search" id="lex-query" aria-label="Rechercher en français, espagnol ou anglais"
        placeholder="${selected ? 'Dans ce thème…' : section ? 'Dans cette catégorie…' : 'Mot ou expression…'}" autocomplete="off" autocapitalize="off" spellcheck="false">
      <button type="button" hidden aria-label="Effacer la recherche">×</button>
      <button type="button" class="lex-global" aria-label="Chercher dans toute l’application">Partout</button>
    </div>
    <h2 aria-live="polite"></h2>
    <div class="lex-results"></div>`;
  if(!selected && !section){
    root.querySelector('.lex-learn').onclick=()=>document.dispatchEvent(new Event('learnwords'));
    const words=el('button','Mes mots','lex-owned');
    words.onclick=()=>document.dispatchEvent(new Event('wordbook'));
    const placement=el('button','Marquer en groupe  ›','word-placement');
    placement.onclick=()=>document.dispatchEvent(new Event('placewords'));
    root.querySelector('header').append(words,placement);
    const extra=toolsFor('Règles et prononciation','lex-extras');
    extra.append(ruleButton(progress,saveProgress,null,'Règles'),soundLink());
    root.querySelector('header').append(extra);
  }
  const titleRule=topicRule(base?.title);
  if(titleRule || (!selected && state.section===8)){
    root.querySelector('header').append(ruleButton(progress,saveProgress,titleRule,titleRule?'Pratiquer la règle':'Règles'));
  }
  const input = root.querySelector('input');
  if (selected) {
    root.querySelector('header h1').textContent=selected.title;
  }
  const addWord = el('button','＋','add-word');
  addWord.setAttribute('aria-label','Ajouter un mot');
  addWord.title='Ajouter un mot';
  addWord.onclick = () => wordEditor(null,{
    pos:state.pos || (base===verbList?'Verbe':base?.field==='type'?base.title:undefined),
    category:selected && state.group!=='saved' && base.field!=='type' && state.collection!=='mine:a classer' ? selected.title : '',
    es:wordClass(clean(input.value)) ? '' : input.value.trim()
  });
  const bar = root.querySelector('.lex-search');
  const toggle = el('button','','lex-toggle');
  toggle.append(document.querySelector('#app-search svg').cloneNode(true));
  toggle.setAttribute('aria-controls','lex-search');
  const tools = back ? root.querySelector('.lex-nav') : root.querySelector('.lex-title');
  tools.append(addWord,toggle);
  function setSearch(open) {
    bar.hidden=!open;
    toggle.setAttribute('aria-expanded',String(open));
    toggle.title=open ? 'Fermer la recherche' : 'Chercher dans le lexique';
    toggle.setAttribute('aria-label',toggle.title);
  }
  function hideSearch() {
    input.value='';
    setSearch(false);
    update();
    toggle.focus({preventScroll:true});
  }
  toggle.onclick=()=>{
    if (!bar.hidden) return hideSearch();
    setSearch(true);
    input.focus();
  };
  input.onkeydown=e=>{
    if (e.key==='Escape') {
      e.preventDefault();
      hideSearch();
    }
  };
  setSearch(!!state.query);
  root.querySelector('.lex-global').onclick=()=>document.getElementById('app-search').click();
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
      root.querySelector('.lex-toggle').focus({preventScroll:true});
    };
    root.querySelector('header h1').after(chip);
  }
  const pinned=el('div','','lex-pinned');
  bar.before(pinned);
  pinned.append(bar);
  if(!back)root.prepend(tools);
  const hasVerbs=selected && (selected.items.length<=3 || selected.items.filter(c=>metadata(c).pos==='Verbe').length>=3);
  const facetsPanel=el('div','','library-filters');
  const filterButton=el('button','','library-filter');
  if(selected){
    filterButton.innerHTML=filterIcon;
    filterButton.setAttribute('aria-label','Filtres et sous-thèmes');
    filterButton.setAttribute('aria-expanded','false');
    tools.insertBefore(filterButton,toggle);
    facetsPanel.hidden=true;
    pinned.after(facetsPanel);
    filterButton.onclick=()=>{
      facetsPanel.hidden=!facetsPanel.hidden;
      filterButton.setAttribute('aria-expanded',String(!facetsPanel.hidden));
      if(!facetsPanel.hidden)facetsPanel.scrollIntoView({block:'nearest'});
    };
  }
  const filters=selected && mountVerbFilters(hasVerbs?facetsPanel:null,selected.items,next=>{
    state.verbFilters=next;
    history.replaceState({...history.state,lexicon:{...state,query:input.value}},'');
    input.oninput();
  },hasVerbs?state.verbFilters:null);
  const frequency=selected && mountFrequency(facetsPanel,value=>{
    state.frequency=value;
    history.replaceState({...history.state,lexicon:{...state,query:input.value}},'');
    input.oninput();
  },state.frequency);
  if(selected){
    facetsPanel.after(frequency.parentNode.querySelector('small'));
    const header=root.querySelector('header');
    mountRelated(facetsPanel,base,group=>open(facets.includes(group)?{collection:group.id}:{group:topics.indexOf(group)}));
    header.append(root.querySelector('.lex-practice'));
    if(base.pack)guidedLink(header,base.pack,progress);
  }
  function practiceControls(group) {
    const controls = root.querySelector('.lex-practice');
    facetsPanel.querySelector('.word-placement')?.remove();
    filterButton.dataset.active=String(!!frequency.value || filters.active());
    if(!group.items.length) return controls.replaceChildren();
    const expanded=!!controls.querySelector('.lex-drills[open]');
    controls.innerHTML = `<button class="lex-launch lex-quiz-start">Quiz</button>`;
    const launch = controls.firstElementChild;
    if (group.items.length) {
      const recall = document.createElement('button');
      recall.className = 'recall-launch';
      recall.textContent = 'De mémoire';
      recall.onclick = () => openRecall(progress,saveProgress,practiceWords(progress,group.items));
      launch.after(recall);
    }
    if(hasTopic(base) && !state.pos && !clean(input.value) && !filters.active() && !frequency.value) {
      const phrases=el('button','Leçon','lex-launch free-launch');
      phrases.onclick=()=>openTopic(base,progress,saveProgress);
      launch.after(phrases);
    }
    const choices = directions(group.items);
    if (sprintAvailability(group.items,progress).available) {
      const sprint=el('button','Sprint','recall-launch lex-sprint');
      sprint.onclick=()=>openSprint(group,progress,saveProgress);
      controls.append(sprint);
    }
    const reverse = wordGroups.slice(0, 2).includes(base);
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
          })), from: 'es' },progress,saveProgress);
        } else openQuiz(translateQuiz(group, from, to),progress,saveProgress);
      };
    }
    // A filtered drill must never silently switch to the full lesson.
    const topic=controls.querySelector('.free-launch');
    const sprint=controls.querySelector('.lex-sprint');
    const direction=controls.querySelector('#lex-direction');
    const quiz=controls.querySelector('.lex-quiz-start');
    const recall=controls.querySelector('.recall-launch:not(.lex-sprint)');
    if(topic || quiz || sprint){
      const extra=toolsFor('Pratiquer','lex-drills');
      extra.open=expanded;
      const actions=el('div','','drill-actions');
      actions.append(recall);
      if(quiz)actions.append(quiz);
      if(sprint)actions.append(sprint);
      if(direction)actions.append(direction);
      if(!state.pos && !filters.active() && !frequency.value && !input.value.trim() && (topics.includes(base) || collections.includes(base)) && group.items.some(c=>!c.base)){
        const place=el('button','Mes acquis dans cette unité','word-placement');
        place.onclick=()=>document.dispatchEvent(new CustomEvent('placewords',{detail:{
          title:topicTitle('theme-'+topics.indexOf(base),selected.title),items:group.items,back:changed=>{if(changed)update()}
        }}));
        facetsPanel.append(place);
      }
      extra.append(actions);
      controls.append(extra);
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

  function update() {
    const search = clean(input.value);
    const pos = selected && wordClass(search);
    const allowed=filters && filters.active()?new Set(filters.filter()):null;
    const matches=[];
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
        const drafts=progress.notebook.drafts || [];
        if (drafts.length) {
          const shelf = el('section','','personal-shelf');
          shelf.append(el('h3','Brouillons'));
          for(const draft of drafts){
            const row=el('article','','personal-draft');
            const edit=el('button',draft.es+' · À traduire');
            edit.onclick=()=>wordEditor(draft);
            const remove=el('button','×');
            remove.setAttribute('aria-label','Supprimer le brouillon · '+draft.es);
            remove.onclick=()=>{
              if(!confirm('Supprimer le brouillon « '+draft.es+' » ?'))return;
              const book=progress.notebook;
              const error=saveChanges({notebook:{...book,drafts:drafts.filter(c=>c.id!==draft.id)}});
              if(error)return alert(error);
              renderLexicon();
            };
            row.append(edit,remove);
            if(draft.id===state.draft)row.classList.add('lex-target');
            shelf.append(row);
          }
          results.append(shelf);
        }
        for (const category of sections) results.append(sectionLink(category, open));
        if (collections.length) results.append(explore(open));
      }
      return;
    }
    const visible = special ? [selected] : topics.concat(groups,supportingWords);
    const targetItem=selected && !state.cardId && !state.pos ? base.items[state.item] : null;
    visible.forEach((group, i) => {
      if (selected && group !== selected) return;
      if (section && (i < state.section || i >= end)) return;
      const list = section ? libraryItems(group,personal) : group.items;
      const entries = special ? specialIndex : list===group.items && index[i] || searchIndex({...group,items:list});
      const order=list.map((_,j)=>j);
      if(base===verbList || group===verbList)order.sort((a,b)=>list[a].es.localeCompare(list[b].es,'es'));
      byFrequency(order,frequency?.value,j=>list[j]).forEach(j => {
        const item=list[j];
        if(allowed && !allowed.has(item))return;
        const note = item.note || progress.notebook.notes[keyFor(item)];
        const haystack = note && search ? entries[j] + ' ' + clean(note) : entries[j];
        if (pos ? metadata(item).pos!==pos : !terms.every(term => haystack.includes(term))) return;
        // Search both the original and user labels, with one editable result
        // even when a private copy also belongs to several course shelves.
        const display=overlays.get(keyFor(item)) || item;
        const label = clean([group.title, item.es, item.fr].join(' '));
        const direct = selected && (state.cardId ? state.cardId===item.id : targetItem===item || state.item===j) && !search;
        matches.push({card:display,item,group,i,j,direct,expanded:direct || (!pos && terms.some(term=>!label.includes(term)))});
      });
    });
    const words=groupMeanings(matches);
    function draw(parent,{card:display,item,group,i,j,direct,expanded}){
      const card=entry(display,expanded,wordGroups.includes(base || group),filters && filters.tenseFor(item));
      if(frequency?.value)showRank(card.querySelector('summary > span'),item);
      card.dataset.item=j;
      if(direct)card.classList.add('lex-target');
      // A word can span several themes. Keep the original topic reachable
      // from each meaning without suggesting they all belong to one unit.
      if(!selected && parent!==results)card.querySelector('.lex-example').append(topicLink(group,i,open));
      parent.append(card);
    }
    const shownGroups=new Set();
    for(const word of words){
      if(!selected && word.entries.length>1)continue;
      const [{group,i}]=word.entries;
      if(!selected && !shownGroups.has(group)){
        shownGroups.add(group);
        results.append(topicLink(group,i,open));
      }
      appendWord(results,word,draw,word.entries.some(r=>r.direct));
    }
    if(!selected){
      const multiple=document.createDocumentFragment();
      for(const word of words)if(word.entries.length>1)appendWord(multiple,word,draw);
      results.prepend(multiple);
    }
    // A grouped row never becomes a learning target. Drills still receive
    // the individual meanings surviving all current filters.
    const found=words.flatMap(word=>word.entries.map(r=>r.item));
    if(selected)practiceControls({...selected,items:found});
    const hits=found.length;
    heading.textContent = hits ? `${hits} fiche${hits > 1 ? 's' : ''}` : 'Aucun résultat';
    if(hits && selected && root.querySelector('.free-launch'))heading.textContent+=' · Tous niveaux';
    if (!hits && state.group === 'saved' && !search && !frequency.value) heading.textContent='Aucun favori';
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
  const target = results.querySelector('.lex-target');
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
  if (count) count.textContent = new Set(uniqueCards.concat(supportingWords.items,progress.notebook.cards).filter(saved).map(keyFor)).size;
  if (history.state?.lexicon?.group === 'saved') {
    const lexicon = { ...history.state.lexicon, query: document.getElementById('lex-query').value, scroll: window.scrollY };
    // Removing a favorite shifts the remaining indices. Keep the list at the same height.
    delete lexicon.item;
    history.replaceState({ ...history.state, lexicon }, '');
    renderLexicon();
  }
});
document.addEventListener('close',event=>{
  if(event.target.matches?.('dialog.lex-quiz')) {
    document.querySelectorAll('#v-lexicon details').forEach(d=>d.updateWord?.());
  }
},true);
