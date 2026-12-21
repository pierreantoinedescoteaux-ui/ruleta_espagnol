import { resolveVerb } from './verb-roster.js';
import { categoryHint } from './library.js';
import { lookup, credits, licenseURL, sourceURL, historyURL } from './dictionary.js';

import { classes, wordMatches } from './notebook.js';
let sequence = 0;

function editor(title) {
  const dialog = document.createElement('dialog');
  dialog.className = 'notebook-editor';
  dialog.innerHTML = `
    <form novalidate>
      <header>
        <h2></h2>
        <button type="button" aria-label="Fermer" autofocus>×</button>
      </header>
      <div class="notebook-paper"></div>
      <footer>
        <p role="alert"></p>
        <button class="notebook-save" type="submit">Enregistrer</button>
      </footer>
    </form>`;
  const heading = dialog.querySelector('h2');
  heading.id = 'notebook-heading-' + ++sequence;
  heading.textContent = title;
  dialog.setAttribute('aria-labelledby', heading.id);
  const form = dialog.querySelector('form');
  const body = form.querySelector('.notebook-paper');
  const alert = form.querySelector('[role=alert]');
  form.querySelector('header button').onclick = () => dialog.close();
  dialog.onclose = () => dialog.remove();
  dialog.oninput = () => { alert.textContent = ''; };
  function submit(error) {
    if (error) alert.textContent = error;
    else dialog.close();
  }
  function show() {
    document.body.append(dialog);
    dialog.showModal();
  }
  return { form, body, alert, submit, show };
}

function field(parent, name, title, value, { limit = 400, required = false, lang, rows, placeholder } = {}) {
  const label = document.createElement('label');
  label.textContent = title;
  const input = document.createElement(rows ? 'textarea' : 'input');
  input.name = name;
  input.maxLength = limit;
  input.required = required;
  if (rows) input.rows = rows;
  if (lang) input.lang = lang;
  if (placeholder) input.placeholder = placeholder;
  input.value = value ?? '';
  label.append(input);
  parent.append(label);
  return input;
}

function noteField(parent, value, alert, rows) {
  const wrap = document.createElement('div');
  wrap.className = 'notebook-note';
  wrap.innerHTML = `
    <button type="button" class="notebook-bullet" aria-label="Ajouter ou retirer des puces">
      <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <circle cx="3" cy="5" r="2"/><circle cx="3" cy="15" r="2"/>
        <path stroke="currentColor" stroke-width="2" d="M8 5h11M8 15h11"/>
      </svg>Puces
    </button>`;
  const note = field(wrap, 'note', 'Note personnelle', value, { rows, limit: 2000, placeholder: 'Un souvenir, une astuce…' });
  parent.append(wrap);
  const bullet = wrap.querySelector('button');
  // Keep the keyboard and selection active while formatting the selected lines.
  bullet.onmousedown = e => e.preventDefault();
  bullet.onclick = () => {
    const text = note.value;
    const first = text.slice(0, note.selectionStart).lastIndexOf('\n') + 1;
    const lines = text.slice(first, note.selectionEnd).split('\n');
    const remove = lines.every(line => line.startsWith('• '));
    const changed = lines.map(line => remove ? line.slice(2) : '• ' + line).join('\n');
    if (text.length - (note.selectionEnd - first) + changed.length > note.maxLength) {
      alert.textContent = 'La note est limitée à 2 000 caractères.';
      return;
    }
    note.setRangeText(changed, first, note.selectionEnd, 'end');
    note.focus();
    alert.textContent = '';
  };
  return note;
}

export function editNote({ title, note, save }) {
  const { form, body, alert, submit, show } = editor('Ma note');
  const word = document.createElement('strong');
  word.lang = 'es';
  word.textContent = title;
  body.append(word);
  const text = noteField(body, note, alert, 7);
  form.onsubmit = event => {
    event.preventDefault();
    submit(save(text.value));
  };
  show();
}

export function editWord({ card, categories = [], initial = {}, cards = [], openExisting, save }) {
  const { form, body, alert, submit, show } = editor(card ? 'Modifier la fiche' : 'Nouvelle fiche');
  const values = card || initial;
  let source = card?.sourceWord || '';
  body.innerHTML = `
    <div class="notebook-modes" role="group" aria-label="Mode de saisie">
      <button type="button" aria-pressed="true">Saisir</button>
      <button type="button" aria-pressed="false" class="notebook-import">Importer</button>
    </div>
    <div class="notebook-fields"></div>
    <div class="notebook-dictionary" hidden>
      <label>Mot en espagnol ou en français
        <input type="search" maxlength="140" autocomplete="off" placeholder="Ex. mochila ou sac à dos">
      </label>
      <p role="status"></p>
      <div class="notebook-results"></div>
      <small></small>
    </div>`;
  const fields = body.querySelector('.notebook-fields');
  const es = field(fields, 'es', 'Espagnol', values.es, { required: true, limit: 140, lang: 'es', placeholder: 'la mochila' });
  const fr = field(fields, 'fr', 'Français', values.fr, { required: true, limit: 140, placeholder: 'le sac à dos' });
  const notice = document.createElement('div');
  notice.className = 'notebook-match';
  notice.setAttribute('role','status');
  fields.append(notice);
  const saveButton = form.querySelector('.notebook-save');
  const origin = item => item.id?.startsWith('mine-') ? 'Mon carnet' : 'Lexique';
  function checkWord() {
    const matches = wordMatches({es:es.value, fr:fr.value}, card, cards);
    const exact = matches[0]?.exact === true;
    saveButton.disabled = exact;
    notice.replaceChildren();
    notice.dataset.exact = String(exact);
    if (!matches.length) return;
    const heading = document.createElement('strong');
    heading.textContent = exact ? 'Cette fiche existe déjà.' :
      matches[0].same ? 'Autre sens ? Tu peux ajouter une traduction différente.' :
      'Fiche proche avec ou sans article.';
    notice.append(heading);
    for (const {item} of exact ? matches.slice(0,1) : matches) {
      const row = document.createElement('div');
      row.textContent = origin(item) + ' · ' + item.es + ' — ' + item.fr;
      notice.append(row);
      if (openExisting) {
        const open = document.createElement('button');
        open.type = 'button';
        open.textContent = 'Ouvrir la fiche';
        open.setAttribute('aria-label', 'Ouvrir la fiche · ' + item.es + ' — ' + item.fr);
        open.onclick = () => {
          submit();
          openExisting(item);
        };
        row.append(open);
      }
    }
  }
  es.oninput = fr.oninput = checkWord;
  checkWord();
  const pair = document.createElement('div');
  pair.className = 'notebook-pair';
  pair.innerHTML = '<label>Nature<select name="pos"></select></label>';
  const pos = pair.querySelector('select');
  classes.forEach(type => pos.add(new Option(type, type)));
  if (classes.includes(values.pos)) pos.value = values.pos;
  const category = field(pair, 'category', 'Catégorie', values.category, { limit: 48, placeholder: 'À classer' });
  const list = document.createElement('datalist');
  list.id = 'notebook-categories-' + sequence;
  categories.forEach(name => list.append(new Option(name, name)));
  category.setAttribute('list', list.id);
  fields.append(pair, list);
  // Suggest a category only for a reviewed bilingual sense. Never overwrite
  // a category chosen by the learner or inherited from the open page.
  let automatic=!category.value;
  const statusVerb=document.createElement('small');
  statusVerb.className='notebook-verb';
  statusVerb.setAttribute('role','status');
  fields.append(statusVerb);
  const suggest=()=>{
    statusVerb.hidden=pos.value!=='Verbe' || !es.value.trim();
    statusVerb.textContent=statusVerb.hidden?'':resolveVerb(es.value)
      ? 'Conjugaison · Roulette'
      : 'Vocabulaire · conjugaison indisponible';
    if (automatic) category.value=categoryHint({es:es.value,fr:fr.value,pos:pos.value});
  };
  category.addEventListener('input',()=>{automatic=false;});
  for(const field of [es,fr,pos])field.addEventListener('input',suggest);
  suggest();

  const extra = document.createElement('details');
  extra.innerHTML = '<summary>Exemple, détails et note</summary>';
  fields.append(extra);
  if (card?.note) extra.open=true;
  field(extra, 'example', 'Exemple en espagnol', values.example, { lang: 'es', rows: 2 });
  field(extra, 'translation', 'Traduction en français', values.translation, { rows: 2 });
  field(extra, 'en', 'Anglais', values.en, { lang: 'en' });
  field(extra, 'tags', 'Étiquettes séparées par des virgules', Array.isArray(values.tags) ? values.tags.join(', ') : values.tags);
  field(extra, 'tip', 'Astuce', values.tip, { rows: 2 });
  noteField(extra, values.note, alert, 4);

  const [manual, importer] = body.querySelectorAll('.notebook-modes button');
  const dictionary = body.querySelector('.notebook-dictionary');
  const query = dictionary.querySelector('input');
  const results = dictionary.querySelector('.notebook-results');
  const status = dictionary.querySelector('[role=status]');
  function reference(label, url) {
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = label;
    return link;
  }
  const license = 'CC BY-SA 4.0';
  dictionary.querySelector('small').append(credits.replace(license, ''), reference(license, licenseURL));

  function setMode(importing) {
    manual.setAttribute('aria-pressed', String(!importing));
    importer.setAttribute('aria-pressed', String(importing));
    fields.hidden = importing;
    form.querySelector('footer').hidden = importing;
    dictionary.hidden = !importing;
    alert.textContent = '';
    body.scrollTop = 0;
    if (importing) {
      if (!query.value) query.value = es.value;
      search();
      query.focus();
    } else { checkWord(); es.focus(); }
  }
  function search() {
    results.replaceChildren();
    const word = query.value.trim();
    const options = word ? lookup(word) : [];
    status.textContent = !word ? 'Cherche dans le dictionnaire hors ligne.' :
      options.length ? 'Choisis une traduction, puis adapte la fiche.' :
        'Aucun résultat. Essaie un autre mot ou passe à la saisie manuelle.';
    for (const match of options) {
      const choice = document.createElement('button');
      choice.type = 'button';
      const head = document.createElement('b');
      head.lang = 'es';
      head.textContent = match.es;
      const meaning = document.createElement('span');
      meaning.textContent = match.fr;
      const type = document.createElement('small');
      type.textContent = match.pos;
      choice.append(head, meaning, type);
      const found = wordMatches(match, card, cards)[0];
      if (found) {
        const badge = document.createElement('span');
        badge.className = 'notebook-badge';
        badge.dataset.exact = String(found.exact);
        badge.textContent = origin(found.item) + ' · ' + (found.exact ? 'Déjà enregistré' :
          (found.same ? 'Autre traduction' : 'Fiche proche') + ' · ' + found.item.fr);
        choice.append(badge);
      }
      choice.onclick = () => {
        source = match.es;
        es.value = match.es;
        fr.value = match.fr;
        pos.value = classes.includes(match.pos) ? match.pos : 'Expression';
        suggest();
        setMode(false);
      };
      const entry = document.createElement('div');
      entry.append(choice, reference('Source', sourceURL(match.es)), reference('Historique', historyURL(match.es)));
      results.append(entry);
    }
  }
  manual.onclick = () => setMode(false);
  importer.onclick = () => setMode(true);
  query.oninput = search;
  form.onsubmit = event => {
    event.preventDefault();
    if (!dictionary.hidden) {
      search();
      results.querySelector('button')?.focus();
      return;
    }
    for (const input of [es, fr]) {
      if (!input.value.trim()) {
        alert.textContent = input === es ? 'Saisis un mot ou une expression en espagnol.' : 'Ajoute la traduction en français.';
        input.focus();
        return;
      }
    }
    const draft = Object.fromEntries(new FormData(form));
    draft.es = es.value.trim();
    draft.fr = fr.value.trim();
    draft.source = source;
    submit(save(draft));
  };
  show();
}
