import { multiSelect } from './filter-menu.js';
import { feedbackTools } from './feedback.js';
import { supportingWords } from './sense-library.js';
import { supplemental } from './rule-words.js';
import { uniqueCards, topics } from './catalog.js';
import { collections, facets, metadata } from './taxonomy.js';
import { pauseVoice } from './voice-input.js';
import { speak, hasVoice } from './audio.js';
import { classes, createCard, updateNotebook } from './notebook.js';
import { wordHints } from './word-hints.js';
import { eyeButton } from './known.js';
import { lookupWords } from './lookup-index.js';
import { mountFrequency, showRank } from './frequency.js';

const searchIcon = '<svg width="23" height="23" aria-hidden="true"><use href="assets/symbols.svg#magnifying-glass"/></svg>';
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
export function setupLookup(st,persist,pauseMic,welcome) {
  const cards = () => st.notebook.cards.concat(uniqueCards,supplemental,supportingWords.items);
  const box = document.createElement('dialog');
  box.id = 'word-lookup';
  box.setAttribute('closedby','any');
  box.setAttribute('aria-labelledby','lookup-title');
  box.innerHTML = `<div class="lookup-head"><h2 id="lookup-title">Dico</h2>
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
  const hint=document.createElement('p');
  hint.className='lookup-hint';
  const guideLink=document.createElement('button');
  guideLink.className='welcome-help';
  guideLink.innerHTML='Découvrir Ruleta <span aria-hidden="true">›</span>';
  guideLink.setAttribute('aria-haspopup','dialog');
  guideLink.onclick=()=>{box.close();welcome()};
  box.querySelector('.lookup-list').prepend(hint);
  const results = box.querySelector('.lookup-hits');
  const status = box.querySelector('[role=status]');
  const credit = box.querySelector('.lookup-credit');
  const more = document.createElement('button');
  more.className='lookup-more';
  more.textContent='Voir plus';
  credit.after(more);
  const controls=document.createElement('div');
  controls.className='lookup-filters';
  box.querySelector('.lookup-list').before(controls);
  const type=document.createElement('select');
  type.name='lookup-pos';
  type.setAttribute('aria-label','Type de mot');
  type.add(new Option('Type',''));
  const types=[...classes,'Verbe conjugué'].sort((a,b)=>a.localeCompare(b,'fr'));
  for(const pos of types)type.add(new Option(pos,pos));
  controls.append(type);
  const applied=()=>{
    if(frequency.value || pos.active())box.opener?.dispatchEvent(new Event('studyhelp'));
    search();
  };
  const pos=multiSelect(type,[],applied,document,{direct:true,tri:true});
  const frequency=mountFrequency(controls,applied);
  box.querySelector('.lookup-list').prepend(frequency.parentNode.querySelector('small'));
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
    const inventory=cards().concat(st.notebook.drafts || []);
    editWord({initial,categories:[...categories],cards:inventory,save(draft) {
      let card;
      try { card = createCard(draft,null,inventory,{allowDraft:true,allowCatalog:true}); }
      catch (e) { return e.message; }
      const old = st.notebook;
      st.notebook = updateNotebook(old,[...old.cards,...(old.drafts || []),card]);
      if (persist({staged:true})===false) {
        st.notebook = old;
        return 'Sauvegarde impossible. Vérifie l’espace disponible et réessaie.';
      }
      changed = true;
      document.dispatchEvent(new Event('reviewchange'));
      input.value = card.es;
      search();
      status.textContent = card.fr?'Ajouté à tes mots.':'Enregistré dans Lexique · Brouillons.';
    }});
  }
  add.onclick = () => edit({es:input.value.trim()});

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
      plus.onclick = () => edit({...card,source:card.es});
      actions.append(plus);
    }else{
      // Reuse the existing sense and evidence, including a learner's private cards.
      const place=()=>{
        persist();
        changed=true;
        document.dispatchEvent(new Event('reviewchange'));
      };
      actions.append(eyeButton(st,place,card,!!card.base));
    }
    const origin = source==='personal' ? 'Mes ajouts' : source==='lexicon' ? 'Lexique' : 'Dico';
    sourceLine.textContent = origin+' · '+(card.pos || metadata(card).pos);
    if(frequency.value)showRank(row.firstElementChild,card);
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
    const all=!!frequency.value || pos.active();
    hint.hidden=!!term || all || !box.dataset.guide;
    guideLink.hidden=hint.hidden;
    const rows = term || all ? lookupWords(term,cards(),dictionary?.lookup(term,{all}),frequency.value,{pos:pos.values(),exclude:pos.exclusions()}) : [];
    status.textContent='';
    if (all && rows.length) status.textContent=rows.length.toLocaleString('fr-FR')+' résultat'+(rows.length>1?'s':'');
    if ((all || term) && !rows.length) status.textContent=!dictionary ? 'Recherche…' :
      all ? 'Aucun résultat avec ce filtre.' : 'Aucun résultat. Ajoute une fiche avec +.';
    let cursor=0;
    function append(){
      rows.slice(cursor,cursor+40).forEach(render);
      cursor+=40;
      more.hidden=cursor>=rows.length;
    }
    more.onclick=append;
    append();
    credit.hidden = !rows.some(({card,source})=>card.sourceWord || source==='dictionary');
  }
  input.oninput = ()=>{
    if(input.value.trim())box.opener?.dispatchEvent(new Event('studyhelp'));
    search();
  };
  async function open(owner,guide=false,query='') {
    if (box.open) return;
    box.querySelector('.feedback-tools')?.remove();
    guideLink.remove();
    if (guide) hint.after(feedbackTools(owner));
    if (guide && owner===document.body && welcome) hint.before(guideLink);
    pauseVoice();
    pauseMic?.();
    window.speechSynthesis?.cancel();
    owner.querySelector('.sprint-bar:not([hidden]) button:last-child:not([hidden])')?.click();
    box.opener=owner;
    box.dataset.guide=guide?'yes':'';
    input.autofocus=!guide;
    box.querySelector('#lookup-title').textContent=guide?'Aide et dico':'Dico';
    hint.textContent=owner.matches('.sprint')?'La course est en pause. Reprends-la quand tu veux.'
      :owner.matches('#drill,#v-play')?'Conjugue pour la personne indiquée. Les réglages permettent d’ajuster la longueur de la série.'
      :owner.matches('.free-round,.recall')?'Touche un mot espagnol pour l’écouter ou le traduire. En français, touche les mots soulignés pour un indice. Un mot en pointillés gris ouvre le dico.'
      :owner.matches('.subject-home.unit-frame')?'La médaille reste acquise. Les compteurs suivent le niveau sélectionné. Touche un compteur pour voir les fiches.'
      :owner.matches('.subject-home')?'Touche un compteur pour voir les mots, les verbes ou les dialogues du thème.'
      :'Cherche un mot ou ajoute ta propre fiche avec +.';
    if(guide && owner.dataset.tierHint)hint.textContent+=' '+owner.dataset.tierHint;
    document.body.append(box);
    input.value = query;
    pos.refresh([]);
    frequency.value='';
    frequency.onchange();
    box.showModal();
    if (dictionary) return;
    dictionary = await import('./dictionary.js');
    const label = 'CC BY-SA 4.0';
    credit.replaceChildren(dictionary.credits.replace(label,''),link(label,dictionary.licenseURL));
    if (box.open) search();
  }

  document.addEventListener('promptlookup',event=>{
    const owner=event.target.closest('dialog[open]');
    if(owner && typeof event.detail==='string')open(owner,false,event.detail);
  });
  function launcher(owner,guide=false) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = guide && owner!==document.body?'corner-help':'lookup-open';
    button.title = guide?'Aide et dictionnaire':'Dictionnaire';
    button.setAttribute('aria-label',button.title);
    button.setAttribute('aria-haspopup','dialog');
    button.innerHTML = guide?'?':searchIcon;
    button.onclick = () => open(owner,guide);
    return button;
  }
  document.getElementById('tabs').append(launcher(document.body,true));
  for (const id of ['v-play','v-done']) {
    const view = document.getElementById(id);
    view.querySelector('.quick-gear')?.before(launcher(view));
    // The full-page exercise scrolls underneath a fixed corner button.
    // Keep help with the other tools so answers and pause stay tappable.
    const tools=view.querySelector('.playbar') || view;
    tools.append(launcher(view,true));
  }
  // Exercise headers can be replaced between questions. Attach by the
  // existing gear instead of floating over a possible answer or a timer.
  function attach(dialog) {
    if (!dialog.open || dialog.matches('#quick-settings,.notebook-editor')) return;
    const gear = dialog.querySelector('.quick-gear');
    if (gear && !gear.parentNode.querySelector('.lookup-open')){
      if(dialog.matches('.my-words,.subject-home,.tier-book,.word-home')){
        const help=launcher(dialog,true);
        help.className='lookup-open library-help';
        gear.before(help);
        return;
      }
      gear.before(launcher(dialog));
      // The help shortcut belongs to the active dialog's top layer. Keeping
      // it in the header also prevents duplicate buttons on replaced turns.
      gear.after(launcher(dialog,true));
    }
  }
  new MutationObserver(records=>{
    for (const {target} of records) if (target instanceof HTMLDialogElement) attach(target);
  }).observe(document.body,{subtree:true,childList:true,attributeFilter:['open']});
  document.querySelectorAll('dialog[open]').forEach(attach);
}
