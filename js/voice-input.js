import { spokenNumber } from './quantities.js';
import { canAutoListen, captureAnswer, micButton, micTips, localRetryTip, playingSpeech } from './mic.js';
import { recognitionEngine } from './speech-packs.js';
import { load } from './store.js';
import { setMicActive } from './audio.js';

const locales = { es: 'es-CO', fr: 'fr-CA', en: 'en-US' };
const languages = { es: 'espagnol', fr: 'français', en: 'anglais' };
const canonical = text => text.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const noop = () => {};
let dispose = noop;
let pauseCurrent = noop;
let denied = false, noticeId = 0;
if (typeof window !== 'undefined') window.addEventListener('mic-denied', () => { denied = true; });

// Keep one order for typed practice: answer, check, optional microphone,
// then task-specific help. Dialogue sends a reply and keeps its own verbs.
export function answerControls(field,submit,help,{dialogue=false}={}){
  field.enterKeyHint=dialogue?'send':'done';
  field.autocapitalize='off';
  field.setAttribute('autocorrect','off');
  field.form.classList.add('answer-form');
  if(!dialogue){
    submit.type='submit';
    submit.textContent='Vérifier';
    submit.classList.add('answer-check');
    field.after(submit);
  }
  if(help){
    help.classList.add('answer-help');
    help.setAttribute('role','group');
    help.setAttribute('aria-label','Aide pour cette réponse');
  }
}

// On Android the keyboard can cover a fixed dialog without changing dvh.
// Fit only an active answer sheet, leaving zoom and manual scroll alone.
export function fitAnswerSheets(){
  const view=window.visualViewport;
  if(!view)return;
  let sheet,frame;
  function clear(){
    if(!sheet)return;
    sheet.style.removeProperty('--answer-top');
    sheet.style.removeProperty('--answer-height');
    sheet.classList.remove('keyboard-open');
    sheet=undefined;
  }
  function fit(){
    frame=0;
    const field=document.activeElement;
    const dialog=field?.matches(':is(input,textarea):is([lang=es],[lang=fr])') &&
      field.closest('dialog:is(.lex-quiz,.cafe-lesson,.goals)[open]');
    if(view.scale!==1 || innerHeight-view.height<90)return clear();
    // Don't move a button between pointerdown (input blur) and click.
    if(!dialog)return;
    if(sheet!==dialog)clear();
    sheet=dialog;
    sheet.style.setProperty('--answer-top',view.offsetTop+'px');
    sheet.style.setProperty('--answer-height',view.height+'px');
    sheet.classList.add('keyboard-open');
    // Objectives scroll inside a fixed header, quizzes scroll the dialog itself.
    const pane=field.closest('.goals-body') || sheet;
    const bounds=pane.getBoundingClientRect();
    const header=sheet.querySelector(':scope > header');
    const top=Math.max(bounds.top,header?.getBoundingClientRect().bottom || 0)+8;
    const bottom=bounds.bottom-8;
    const input=field.getBoundingClientRect();
    const submit=(field.form?.querySelector('button[type=submit],button:not([type])') ||
      pane.querySelector('.goal-actions .start'))?.getBoundingClientRect();
    const end=submit && submit.bottom-input.top<=bottom-top?Math.max(submit.bottom,input.bottom):input.bottom;
    if(end>bottom)pane.scrollTop+=end-bottom;
    else if(input.top<top)pane.scrollTop-=top-input.top;
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(fit)}
  view.addEventListener('resize',schedule);
  view.addEventListener('scroll',schedule);
  document.addEventListener('focusin',schedule);
  document.addEventListener('close',e=>{if(e.target===sheet)clear()},true);
}

export function pauseVoice() { pauseCurrent(); }
export function stopVoice() { dispose(); }

// Accept a whole label or one explicit alternative. Preserve accents and
// reject ambiguous matches, e.g. two labels with the same spoken text.
export function choiceIndex(text, labels, candidates = [text]) {
  const said = canonical(text);
  if (!said) return -1;
  const alternatives = new Set(candidates.map(canonical).filter(Boolean));
  let primary = false;
  const hits = [];
  labels.forEach((label, i) => {
    const variants = label.replace(/\([^()]*\)/g, ' ').split(/\s*\/\s*/);
    const accepted = [label, ...variants].map(canonical);
    if (accepted.includes(said)) primary = true;
    if (accepted.some(v => alternatives.has(v) || v === said)) hits.push(i);
  });
  return primary && hits.length === 1 ? hits[0] : -1;
}

// A short vocabulary target can include an article or a modifier. Never
// finish on a stem, a guessed alternative, a question or a longer sentence.
export function quickWord(expected) {
  if(!expected || /[¿?¡!…]/u.test(expected))return;
  const target=canonical(expected);
  if(!target || target.split(' ').length>3)return;
  return candidates=>canonical(candidates[0])===target;
}

// Sprint accepts any clear choice immediately. In vocabulary rounds only
// the expected answer can shorten the feedback timer.
export function voiceChoices(container, buttons, lang = 'es', auto = true, expected = false, cue) {
  const options = [...buttons];
  const labels=options.map(b=>b.dataset?.answer ?? b.textContent);
  // A sentence is an alias for one visible option. Hearing the first
  // pronoun must not cut off the rest of the learner's sentence.
  const targets=labels.map(label=>cue?.full && label===cue.answer ? label+' / '+cue.full : label);
  const match=(text,candidates)=>choiceIndex(text,targets,candidates);
  const sprint=expected===true;
  const complete=cue?.full ? null : sprint ? ()=>true : quickWord(expected);
  const quick=complete && (candidates=>complete(candidates) && match(candidates[0],candidates)>=0);
  return voiceInput(container, (text, candidates, immediate) => {
    const index = match(text,candidates);
    const target = options[index];
    if (!target?.isConnected || target.disabled) return false;
    if(immediate && target.dataset && (!sprint || quickWord(target.textContent)?.(candidates)))
      target.dataset.spoken='true';
    target.click();
  }, lang, auto, {quick,targets});
}

// Only one optional, single-utterance session can own a question. A returned
// cleanup function belongs to this turn and cannot cancel its successor.
export function voiceInput(container, onTranscript, lang = 'es', auto = true, {quick,settleMs,targets} = {}) {
  stopVoice();
  const Recognition = recognitionEngine(window);
  if (!locales[lang]) return noop;
  const root = document.createElement('div');
  root.className = 'voice-input';
  if (!Recognition) {
    root.classList.add('unavailable');
    root.textContent = 'Micro indisponible dans ce navigateur. Essaie le clavier dans Réglages → Hors ligne.';
    container.append(root);
    const release = () => {
      if (dispose === release) dispose = noop;
      root.remove();
    };
    return dispose = release;
  }
  root.innerHTML = `<button type="button"></button><span role="status" aria-atomic="true"></span>
    <small>Ton navigateur peut envoyer ta voix à un service de transcription.</small>`;
  container.append(root);
  const [button, status, notice] = root.children;
  notice.id = 'voice-notice-' + ++noticeId;
  button.setAttribute('aria-describedby', notice.id);
  const dialog = root.closest('dialog');
  const controller = new AbortController();
  const { signal } = controller;
  const usable = () => root.isConnected && !document.hidden && !root.closest('[hidden]') &&
    (dialog ? dialog.open && [...document.querySelectorAll('dialog[open]')].at(-1) === dialog
      : !document.querySelector('dialog[open]'));
  const retry = 'Réessaie ou réponds sans le micro.';
  let active, timer;

  function pause(message = '') {
    clearTimeout(timer);
    const previous = active;
    active = null;
    if (previous) {
      setMicActive(false);
      try { previous.abort(); } catch { /* The browser already ended this session. */ }
    }
    micButton(button, false, 'Micro · ' + languages[lang]);
    status.textContent = message;
  }
  function cleanup() {
    if (dispose !== cleanup) return;
    dispose = pauseCurrent = noop;
    pause();
    controller.abort();
    root.remove();
  }
  dispose = cleanup;
  pauseCurrent = pause;
  pause();

  function start() {
    if (!usable() || active) return;
    if (playingSpeech()) return pause('Attends la fin de la phrase.');
    const normalize=answers=>lang==='es' && targets?.length
      ? answers.map(text=>spokenNumber(text,targets)) : answers;
    active = captureAnswer({
      Recognition, lang:locales[lang], usable, quick:quick && (answers=>quick(normalize(answers))), settleMs, canRetry:() => !denied,
      onLocalRetry:()=>{status.textContent=localRetryTip;},
      submit(raw,immediate) {
        const candidates=normalize(raw);
        const text = candidates[0];
        pause();
        if (onTranscript(text, candidates,immediate) === false) {
          status.textContent = 'Entendu « ' + text + ' ». ' + retry;
        } else cleanup();
      },
      fail(error) {
        if (error==='interrupted') return pause();
        if (error==='no-speech') return pause(retry);
        if (micTips[error]) return pause(micTips[error]);
        if (['not-allowed', 'service-not-allowed', 'NotAllowedError'].includes(error)) {
          denied = true;
          window.dispatchEvent(new Event('mic-denied'));
          pause('Accès refusé. Réponds sans le micro.');
        } else pause('Micro indisponible. ' + retry);
      },
    });
    micButton(button, true);
    status.textContent = 'Je t’écoute en ' + languages[lang] + '.';
    setMicActive(true);
    active.start();
  }

  button.onclick = () => {
    clearTimeout(timer);
    if (active) pause('Écoute annulée.');
    else start();
  };
  for (const event of ['hashchange', 'pagehide', 'popstate']) window.addEventListener(event, cleanup, { signal });
  dialog?.addEventListener('close', cleanup, { signal });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); }, { signal });
  (root.closest('form') || container).addEventListener('input', () => pause(), { signal });
  if (auto && canAutoListen() && load().settings.autoMic === true && !denied && !document.hidden) {
    let polls = 0;
    function whenQuiet() {
      if (denied || !usable()) return;
      if (!playingSpeech()) start();
      else if (++polls < 60) timer = setTimeout(whenQuiet, 200);
    }
    timer = setTimeout(whenQuiet, 400);
  }
  return cleanup;
}
