import { canAutoListen, micButton, playingSpeech, transcripts } from './mic.js';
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

export function voiceChoices(container, buttons, lang = 'es', auto = true) {
  const options = [...buttons];
  return voiceInput(container, (text, candidates) => {
    const index = choiceIndex(text, options.map(b => b.dataset?.answer ?? b.textContent), candidates);
    const target = options[index];
    if (!target?.isConnected || target.disabled) return false;
    target.click();
  }, lang, auto);
}

// Only one optional, single-utterance session can own a question. A returned
// cleanup function belongs to this turn and cannot cancel its successor.
export function voiceInput(container, onTranscript, lang = 'es', auto = true) {
  stopVoice();
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!locales[lang]) return noop;
  const root = document.createElement('div');
  root.className = 'voice-input';
  if (!Recognition) {
    root.classList.add('unavailable');
    root.textContent = 'Micro indisponible dans ce navigateur. Tu peux répondre sans le micro.';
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
  let active, timer, watchdog;

  function pause(message = '') {
    clearTimeout(timer);
    clearInterval(watchdog);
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
    const failed = error => {
      if (['not-allowed', 'service-not-allowed', 'NotAllowedError'].includes(error)) {
        denied = true;
        window.dispatchEvent(new Event('mic-denied'));
        pause('Accès refusé. Réponds sans le micro.');
      } else pause('Micro indisponible. ' + retry);
    };
    try {
      const session = new Recognition();
      active = session;
      session.lang = locales[lang];
      session.continuous = false;
      session.interimResults = false;
      session.maxAlternatives = 3;
      session.onresult = event => {
        if (session !== active) return;
        if (!usable() || playingSpeech()) return pause();
        const candidates = transcripts(event);
        const text = candidates[0];
        pause();
        if (!text || onTranscript(text, candidates) === false) {
          status.textContent = text ? 'Entendu « ' + text + ' ». ' + retry : retry;
        } else cleanup();
      };
      session.onend = () => { if (session === active) pause(retry); };
      session.onerror = e => { if (session === active) failed(e.error); };
      micButton(button, true);
      status.textContent = 'Je t’écoute en ' + languages[lang] + '.';
      setMicActive(true);
      watchdog = setInterval(() => {
        if (!usable() || playingSpeech()) pause();
      }, 150);
      session.start();
    } catch (e) { failed(e.name); }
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
