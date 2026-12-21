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
const descriptions = {
  ending: 'Terminaison régulière',
  variant: 'Forme particulière',
  auxiliary: 'Verbe ir conjugué',
};

function ruleFor(v, tense, forms, variants) {
  if (tense === 'irA') return 'Pour annoncer un projet, conjugue « ir » au présent, puis ajoute « a » et l’infinitif.';
  if (tense === 'fut' || tense === 'cond') {
    const base = v.inf.endsWith('ír') ? 'Écris « '+v.inf.replace('í','i')+' » sans accent avant la terminaison.'
      : v.fut ? `Utilise le radical « ${v.fut}- » au futur comme au conditionnel.` : 'Garde l’infinitif entier.';
    return base + (tense === 'cond' ? ' Chaque terminaison porte un í.' : ' Seul « nosotros » ne prend pas d’accent écrit.');
  }
  if (!variants) {
    const endings = forms.map(form => '-' + form.slice(v.inf.length - 2));
    return `Remplace -${family(v)} par ${endings.join(', ')} selon le sujet.`;
  }
  if (v.imported) return 'Compare les formes en couleur. Avec « yo », dis « '+forms[0]+' ». Avec « nosotros », dis « '+forms[3]+' ».';
  if (tense === 'pres') {
    if (v.sc) return `Compare « ${forms[1]} » et « ${forms[3]} ». Avec « nosotros », la voyelle du radical reste celle de l’infinitif.`;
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
  // A spelling change that preserves the sound (llegué, busqué, empecé)
  // need not mark the entire past tense as irregular.
  const spelling = tense === 'pret' && variants === 1 && /[cgz]ar$/.test(inf);
  const pattern = tense === 'irA' ? 'Infinitif' : variants && !spelling ? 'Irrégulier' : 'Régulier';
  const group = '-' + family(v).toUpperCase();
  return { inf, fr: v.fr, rows, pattern, group, rule: ruleFor(v, tense, forms, variants) };
}

export function verbButton(inf, { tense = 'pres', person, onOpen, onClose, label, card } = {}) {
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
    dialog.setAttribute('aria-label', `Conjugaison de ${inf}`);
    dialog.innerHTML = `<header><div><h2 lang="es"></h2><p></p></div>
        <button type="button" class="verb-close" aria-label="Fermer la conjugaison" autofocus>×</button></header>
      <section></section>`;
    dialog.querySelector('h2').textContent=inf;
    dialog.querySelector('header p').textContent=verb.fr;
    const close = () => dialog.close();
    dialog.querySelector('.verb-close').onclick = close;
    showTable(dialog.querySelector('section'), inf, tense, person, card);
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
  if (verb.imported) {
    const {es,fr}=formCue(verb,tense,subject,form);
    return {es,fr};
  }
  const { es, fr } = example(verb, tense, subject, form, 0);
  if (tense === 'pret' && subject.f === 3 && inf !== 'salir' && form === conjugate(verb,'pres')[3]) {
    return { es: 'Ayer ' + es[0].toLowerCase() + es.slice(1), fr: 'Hier, ' + fr[0].toLowerCase() + fr.slice(1) };
  }
  return { es, fr };
}

export function showTable(panel, inf, tense, person, card) {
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
      <p class="verb-rule"></p>
  `;
  const get = selector => panel.querySelector(selector);
  const lines = [...panel.querySelectorAll('tr')];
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
