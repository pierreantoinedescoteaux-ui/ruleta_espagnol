import { tagFeedback } from './feedback.js';
import { formPattern } from './verb-progress.js';
import { TENSES, SUBJECTS } from './verbs.js';
import { conjugate, regular, family } from './conjugate.js';
import { example, verbExchanges } from './sentences.js';
import { hasVoice, speak } from './audio.js';
import { playAnswer } from './playback.js';
import { load } from './store.js';
import { pauseVoice } from './voice-input.js';
import { resolveVerb, formCue } from './verb-roster.js';

const tenses = Object.keys(TENSES);
const subjects = [0, 1, 2, 3, 4].map(f => SUBJECTS.filter(p => p.f === f).map(p => p.s).join(' / '));
export const regularModels={ar:'hablar',er:'comer',ir:'vivir'};
const descriptions = {
  ending: 'Terminaison régulière',
  variant: 'Forme particulière',
  auxiliary: 'Verbe ir conjugué',
};

export const regularRules={
  pres:'Remplace -ar, -er ou -ir par la terminaison du sujet. Au présent, -er et -ir diffèrent seulement avec « nosotros » (-emos ou -imos). Repère -mos à tous les temps.',
  pret:'Au passé terminé, -er et -ir ont les mêmes terminaisons. Avec « nosotros », -ar et -ir gardent la forme du présent. Pour -er, -emos devient -imos.',
  impf:'Pour décrire une habitude passée, remplace -ar par -aba ou -er et -ir par -ía, puis accorde avec le sujet. « Antes comía » signifie « Avant, je mangeais ».',
  irA:'Pour annoncer un projet, conjugue « ir » au présent, puis ajoute « a » et l’infinitif. Avec « nosotros », commence par « vamos a ».',
  fut:'Ajoute la terminaison à l’infinitif entier. Seul « nosotros » ne prend pas d’accent écrit (-emos).',
  cond:'Ajoute la terminaison à l’infinitif entier. Chaque terminaison porte un í, y compris « nosotros » (-íamos).'
};

function ruleFor(v, tense, forms, variants) {
  if (tense === 'impf') return variants ? 'Ser, ir, ver et ses dérivés changent de modèle à l’imparfait. Avec « yo », dis « '+forms[0]+' ».' : regularRules.impf;
  if (tense === 'irA') return regularRules.irA;
  if (tense === 'fut' || tense === 'cond') {
    if(!v.fut && !v.inf.endsWith('ír'))return regularRules[tense];
    const base = v.inf.endsWith('ír') ? 'Écris « '+v.inf.replace('í','i')+' » sans accent avant la terminaison.'
      : `Utilise le radical « ${v.fut}- » au futur comme au conditionnel.`;
    return base + (tense === 'cond' ? ' Chaque terminaison porte un í.' : ' Seul « nosotros » ne prend pas d’accent écrit.');
  }
  if (!variants) return regularRules[tense];
  if (v.imported) return 'Compare les formes en couleur. Avec « yo », dis « '+forms[0]+' ». Avec « nosotros », dis « '+forms[3]+' ».';
  if (tense === 'pres') {
    if (v.sc) return (v.yo ? 'Retiens « yo '+forms[0]+' ». ' : '')+
      `Compare « ${forms[1]} » et « ${forms[3]} ». Avec « nosotros », la voyelle du radical reste celle de l’infinitif.`;
    if (variants === 1) return `Seule la forme « yo ${forms[0]} » change. Les autres suivent le modèle en -${family(v)}.`;
    return `Mémorise d’abord « yo ${forms[0]} » et « tú ${forms[1]} ». « Usted » prend la même forme que « él ».`;
  }
  if (v.pretS) return `Le radical devient « ${v.pretS}- ». Les terminaisons de ce passé ne portent pas d’accent écrit.`;
  if (v.sc3) return `La voyelle change seulement à la troisième personne, au singulier « ${forms[2]} » et au pluriel « ${forms[4]} ».`;
  if (v.inf === 'ser' || v.inf === 'ir') return '« Ser » et « ir » ont les mêmes formes à ce temps. Le contexte distingue « être » et « aller ».';
  if (['leer', 'creer', 'oír'].includes(v.inf)) return `À la troisième personne, écris un y entre les voyelles, comme dans « ${forms[2]} » et « ${forms[4]} ».`;
  if (v.pret) return `Retiens « ${forms[0]} » et « ${forms[2]} ». Ces formes du passé ne portent pas d’accent écrit.`;
  return `Avec « yo », l’orthographe change devant -é pour garder le même son. Écris « ${forms[0]} ».`;
}

// Highlight a regular ending, the whole exceptional form, or the auxiliary.
// Never present a hypothetical "regular" spelling as a form to memorize.
export function verbPage(inf, tense = 'pres') {
  const v = resolveVerb(inf);
  if (!v || !tenses.includes(tense)) throw new RangeError('Verbe ou temps inconnu');
  inf=v.inf;
  const forms = conjugate(v, tense);
  const basic = regular(v, tense);
  const stemSize = tense === 'fut' || tense === 'cond' ? inf.length : inf.length - 2;
  const rows = forms.map((form, i) => {
    const subject = subjects[i];
    if (tense === 'irA') {
      const split = form.indexOf(' ');
      return { subject, kind: 'auxiliary', prefix: '', mark: form.slice(0, split), suffix: form.slice(split) };
    }
    if (form !== basic[i]) return { subject, kind: 'variant', prefix: '', mark: form, suffix: '' };
    return { subject, kind: 'ending', prefix: form.slice(0, stemSize), mark: form.slice(stemSize), suffix: '' };
  });
  const variants = rows.filter(r => r.kind === 'variant').length;
  const pattern = tense === 'irA' ? 'Infinitif' : formPattern(v,tense).irregular ? 'Irrégulier' : 'Régulier';
  const group = '-' + family(v).toUpperCase();
  return { inf, fr: v.fr, rows, pattern, group, rule: ruleFor(v, tense, forms, variants) };
}

// A correction refers to the actual subject and form. Never generate a
// regular spelling as an example of an exceptional verb.
export function endingHint(inf,tense,person) {
  const {s,f}=subjectFor(person), page=verbPage(inf,tense);
  const {kind,prefix,mark,suffix}=page.rows[f];
  const example='« '+s+' '+prefix+mark+suffix+' »';
  if(kind==='variant')return example+'. '+page.rule;
  if(kind==='auxiliary')return example+'. Conjugue seulement « ir ». Garde « a » et l’infinitif.';
  const base=tense==='fut' || tense==='cond' ? 'Ajoute -'+mark+' à « '+prefix+' ».' :
    'Remplace '+page.group.toLowerCase()+' par -'+mark+'.';
  const shortcut=f===3 ? ' Avec « nosotros », repère -mos à tous les temps.' :
    tense==='pret' && page.group!=='-AR' ? ' Au passé terminé, -er et -ir ont les mêmes terminaisons.' : '';
  return example+'. '+base+shortcut;
}

// Merge only complete patterns. Present -ER and -IR agree for four people
// but differ at nosotros. A shared column never merges their skill IDs.
export function regularColumns(tense) {
  const patterns=new Map();
  for(const model of Object.values(regularModels)){
    const {inf,group,rows}=verbPage(model,tense);
    const signature=JSON.stringify(rows.map(({kind,prefix,mark})=>[kind,prefix===inf,mark]));
    if(!patterns.has(signature))patterns.set(signature,{groups:[],models:[],rows});
    const column=patterns.get(signature);
    column.groups.push(group);
    column.models.push(inf);
  }
  return [...patterns.values()];
}

// Share the same family chart between the lesson and the optional reference
// during practice. The lemma above the table stays the example for ir a.
export function familyTable(tense,inf,active){
  const table=document.createElement('table');
  table.lang='es';
  table.className='verb-comparison';
  table.setAttribute('aria-label','Verbos regulares · '+TENSES[tense].name);
  const header=table.createTHead().insertRow();
  header.append(document.createElement('th'));
  const columns=regularColumns(tense);
  for(const col of columns){
    const th=document.createElement('th'), models=document.createElement('span');
    th.scope='col';
    models.className='model-verbs';
    models.textContent=col.models.join(' · ');
    th.append(col.groups.join(' / '),models);
    header.append(th);
  }
  const body=table.createTBody();
  subjects.forEach((subject,i)=>{
    const row=body.insertRow(), th=document.createElement('th');
    th.scope='row';
    th.textContent=subject.split(' / ')[0];
    row.append(th);
    for (const col of columns) {
      const {kind,mark}=col.rows[i], td=row.insertCell(), b=document.createElement('b');
      if(col.models.some(model=>active.includes(model)))td.className='highlight';
      b.textContent=kind==='auxiliary' ? mark : '-'+mark;
      td.append(b);
      if(kind==='auxiliary')td.append(' a '+inf);
    }
  });
  return table;
}

export function verbButton(inf, { tense = 'pres', person, onOpen, onClose, label, card, compare=false } = {}) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'verb-button';
  button.setAttribute('aria-haspopup', 'dialog');
  button.setAttribute('aria-label', label ? `${label} · Conjugaison de ${inf}` : `Conjugaison de ${inf}`);
  button.innerHTML = `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
    <rect x="2.5" y="3.5" width="19" height="17" rx="3"/><path d="M3 9h18M3 15h18M10 9v11"/></svg>`;
  if (label) button.append(label);
  const verb=resolveVerb(inf,card);
  button.disabled = !verb;
  if (verb) inf=verb.inf;
  button.onclick = event => {
    event.stopPropagation();
    const parent = button.closest('dialog');
    const dialog = document.createElement('dialog');
    dialog.className = 'verb-sheet';
    tagFeedback(dialog,{verb:inf});
    dialog.setAttribute('aria-label', `Conjugaison de ${inf}`);
    dialog.innerHTML = `<header><div><h2 lang="es"></h2><p></p></div>
        <button type="button" class="verb-close" aria-label="Fermer la conjugaison" autofocus>×</button></header>
      <section></section>`;
    dialog.querySelector('h2').textContent=inf;
    dialog.querySelector('header p').textContent=verb.fr;
    const close = () => dialog.close();
    dialog.querySelector('.verb-close').onclick = close;
    showTable(dialog.querySelector('section'), inf, tense, person, card, compare);
    dialog.onkeydown = event => {
      if (event.target.closest('section')) return;
      if (event.key==='ArrowRight' || event.key==='ArrowLeft') {
        event.preventDefault();
        dialog.querySelector(event.key==='ArrowRight'?'.verb-next':'.verb-prev').click();
      }
    };
    const route = location.href;
    window.addEventListener('hashchange', close);
    parent?.addEventListener('close', close);
    dialog.onclose = () => {
      window.speechSynthesis?.cancel();
      window.removeEventListener('hashchange', close);
      parent?.removeEventListener('close', close);
      dialog.remove();
      if (route !== location.href || !button.isConnected || button.closest('[hidden]') || (parent && !parent.open)) return;
      button.focus({ preventScroll: true });
      onClose?.();
    };

    pauseVoice();
    document.body.append(dialog);
    dialog.showModal();
    onOpen?.();
  };
  return button;
}

function subjectFor(person) {
  const pronoun = typeof person === 'string' ? person : person?.s;
  const index = typeof person === 'number' ? person : person?.f;
  return SUBJECTS.find(p => p.s === pronoun) || SUBJECTS.find(p => p.f === index) || SUBJECTS[0];
}

// Keep the context stable across tenses. Distinguish identical present and
// past forms such as hablamos without implying that the endings differ.
export function tableExample(inf, tense, person, card) {
  const verb = resolveVerb(inf,card);
  if (!verb || !tenses.includes(tense)) throw new RangeError('Verbe ou temps inconnu');
  const subject = subjectFor(person);
  const form = conjugate(verb, tense)[subject.f];
  const { es, fr, after } = (verb.imported ? formCue : example)(verb, tense, subject, form, 0);
  if (after && tense === 'pret' && subject.f === 3 && inf !== 'salir' && form === conjugate(verb,'pres')[3]) {
    return { es: 'Ayer ' + es[0].toLowerCase() + es.slice(1), fr: 'Hier, ' + fr[0].toLowerCase() + fr.slice(1) };
  }
  return { es, fr };
}

export function showTable(panel, inf, tense, person, card, compare=false) {
  const dialog = panel.closest('dialog');
  const preferred = subjectFor(person);
  let selected = preferred;
  let index = Math.max(0, tenses.indexOf(tense));
  panel.innerHTML = `
      <div class="verb-nav">
        <button type="button" class="verb-prev" aria-label="Temps précédent">‹</button>
        <div aria-live="polite" aria-atomic="true"></div>
        <button type="button" class="verb-next" aria-label="Temps suivant">›</button>
      </div>
      <p class="verb-rule"></p>
      <table lang="es"><tbody>${subjects.map(subject =>
        `<tr><th scope="row"><button type="button" class="verb-person">${subject}</button></th><td></td></tr>`
      ).join('')}</tbody></table>
      <div class="verb-sample">
        <div aria-live="polite" aria-atomic="true"><b lang="es"></b><span lang="fr"></span></div>
        <button type="button" aria-label="Écouter la phrase" class="verb-listen">
          <svg width="24" height="24" aria-hidden="true"><use href="assets/symbols.svg#speaker-high"/></svg>
        </button>
      </div>
      <div class="verb-key"></div>
  `;
  const get = selector => panel.querySelector(selector);
  const lines = [...panel.querySelectorAll('tr')];
  const reference=compare && document.createElement('details');
  if(reference){
    reference.className='verb-reference';
    const title=document.createElement('summary');
    title.textContent='Comparer -AR, -ER et -IR';
    reference.append(title);
    reference.ontoggle=()=>{if(reference.open)reference.scrollIntoView({block:'nearest'})};
    get('table').after(reference);
  }
  const exchange=verbExchanges[inf];
  let switchTurn, note;
  if(exchange){
    const box=document.createElement('div');
    box.className='verb-exchange';
    const title=document.createElement('strong');
    title.lang='es';
    title.textContent=exchange.label;
    switchTurn=document.createElement('button');
    switchTurn.type='button';
    note=document.createElement('p');
    note.textContent=exchange.note;
    box.append(title,' · '+exchange.fr,switchTurn,note);
    get('.verb-sample').after(box);
  }
  const listen = get('.verb-listen');
  listen.hidden = !hasVoice();
  listen.onclick = () => {
    pauseVoice();
    speak(get('.verb-sample b').textContent, load().settings.rate);
  };

  function select(subject,read=true) {
    window.speechSynthesis?.cancel();
    selected = subject;
    for (const [i,row] of lines.entries()) {
      const active = selected.f === i;
      if (active) row.setAttribute('aria-current','true');
      else row.removeAttribute('aria-current');
      row.querySelector('button').setAttribute('aria-pressed', String(active));
    }
    const { es, fr } = tableExample(inf, tenses[index], selected, card);
    get('.verb-sample b').textContent = es;
    get('.verb-sample span').textContent = fr;
    if(exchange){
      const current=tenses[index]===exchange.tense ? exchange.lines.findIndex(row=>row.subject===selected.s) : -1;
      const next=exchange.lines[(current+1)%exchange.lines.length];
      note.hidden=current<0;
      switchTurn.textContent=current<0 ? exchange.region+' · '+TENSES[exchange.tense].name+' →'
        : next.action+' · '+next.subject+' →';
      switchTurn.onclick=()=>{
        selected=subjectFor(next.subject);
        draw(tenses.indexOf(exchange.tense)-index,true);
      };
    }
    if(read) playAnswer(es);
  }
  let swiped = false;
  for (const [i,line] of lines.entries()) {
    line.onclick = event => {
      if (swiped && event.detail) return;
      const options = SUBJECTS.filter(p => p.f === i);
      const next = selected.f === i ? options[(options.indexOf(selected)+1) % options.length]
        : i === preferred.f ? preferred : options[0];
      select(next);
    };
  }

  function draw(delta,read=delta!==0) {
    index = (index + delta + tenses.length) % tenses.length;
    const key = tenses[index];
    const { rows, rule, pattern, group } = verbPage(inf, key);
    const { name, fr } = TENSES[key];
    dialog.dataset.tense = key;
    get('.verb-nav div').innerHTML = `<b lang="es">${name}</b><span>${fr} · ${index + 1}/${tenses.length}</span>
      <strong class="verb-family" data-pattern="${pattern}">${pattern} · ${group}</strong>`;
    get('table').setAttribute('aria-label', inf + ' · ' + name);
    rows.forEach(({ kind, prefix, mark, suffix }, i) => {
      lines[i].cells[1].innerHTML = `${prefix}<span class="verb-${kind}">${mark}</span>${suffix}`;
    });
    get('.verb-key').innerHTML = [...new Set(rows.map(row => row.kind))].map(kind =>
      `<span class="verb-${kind}">${descriptions[kind]}</span>`).join('');
    get('.verb-rule').textContent = rule;
    if(reference){
      const note=document.createElement('p');
      note.textContent=rule!==regularRules[key] ? 'Modèles réguliers. '+regularRules[key] :
        key==='pres' ? 'Avec « nosotros », compare « hablamos », « comemos » et « vivimos ».' :
        key==='impf' ? 'Même terminaison pour -er et -ir. Compare « hablaba », « comía » et « vivía ».' :
        key==='pret' ? 'Remplace -ar, -er ou -ir par la terminaison du sujet.' :
        'Les trois familles suivent le même modèle.';
      reference.replaceChildren(reference.querySelector('summary'),note,
        familyTable(key,inf,[regularModels[group.slice(1).toLowerCase()]]));
    }
    select(selected,read);
  }
  get('.verb-prev').onclick = () => draw(-1);
  get('.verb-next').onclick = () => draw(1);
  panel.onkeydown = event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    event.stopPropagation();
    draw(event.key === 'ArrowLeft' ? -1 : 1);
  };
  let start;
  panel.onpointerdown = event => {
    if (!event.isPrimary) return;
    swiped = false;
    if (event.target.closest('button:not(.verb-person)')) return;
    start = event;
    event.target.setPointerCapture(event.pointerId);
  };
  panel.onpointercancel = () => { start = null; };
  panel.onpointerup = event => {
    if (start?.pointerId !== event.pointerId) return;
    const dx = event.clientX - start.clientX;
    const dy = event.clientY - start.clientY;
    start = null;
    swiped = Math.abs(dx) >= 45 && Math.abs(dx) > 1.5 * Math.abs(dy);
    if (swiped) draw(dx < 0 ? 1 : -1);
  };
  draw(0);
}
