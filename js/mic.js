// A URL, including a direct link into an exercise, is not a gesture.
// Older browsers without userActivation use trusted in-page actions.
let interacted = false;
if (typeof window !== 'undefined') {
  for (const event of ['click','keydown']) window.addEventListener(event, e => {
    if (e.isTrusted && !e.metaKey && !e.ctrlKey && !e.altKey) interacted = true;
  }, true);
}
export const canAutoListen = () => interacted || window.navigator?.userActivation?.hasBeenActive === true;
export const playingSpeech = () => window.speechSynthesis?.speaking || window.speechSynthesis?.pending;

export function transcripts(event) {
  const result = event.results?.[event.resultIndex ?? 0];
  if (!result?.[0]?.transcript?.trim() || result.isFinal === false) return [];
  // Ignore only non-lexical hesitation before an utterance. Never drop
  // negation, articles, subject words, accents or a meaningful final token.
  const texts = Array.from(result, item => item.transcript?.normalize('NFC').trim()
    .replace(/\s+/g,' ').replace(/^(?:(?:e+h+m*|euh+|umm+|mmm+)[, .…]+)+/iu,''));
  if (!texts[0]) return [];
  return [...new Set(texts.filter(Boolean))];
}

// The text is the accessible name. Decorative icons never enter recognition labels.
export function micButton(button, active, label) {
  button.textContent = active ? 'Arrêter le micro' : label;
  button.setAttribute('aria-pressed', String(active));
  button.insertAdjacentHTML?.('afterbegin', active
    ? '<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="5" y="5" width="14" height="14" rx="3" fill="currentColor"/></svg>'
    : '<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="8" y="1" width="8" height="14" rx="4" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4m-3 0h6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>');
}

// Each tap owns its recognition instance. Late events from an old turn are ignored.
export function setupMic(onResult, activeChanged = () => {}) {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const root = document.getElementById('mic');
  const status = document.createElement('div');
  status.setAttribute('role', 'status');
  status.setAttribute('aria-atomic', 'true');
  if (!Recognition) {
    status.textContent = 'Reconnaissance vocale indisponible. Dis ta réponse puis vérifie-la toi-même.';
    root.replaceChildren(status);
    return { reset() {}, ready() {} };
  }

  const button = document.createElement('button');
  button.type = 'button';
  button.disabled = true;
  const notice = document.createElement('div');
  notice.id = 'mic-notice';
  notice.textContent = 'Ton navigateur peut envoyer ta voix à un service de transcription. Le micro est facultatif.';
  button.setAttribute('aria-describedby', notice.id);
  root.replaceChildren(button, notice, status);

  let active = null, timer, watchdog, denied = false;
  const usable = () => !button.disabled && !document.hidden && !root.closest?.('[hidden]') && !document.querySelector?.('dialog[open]');
  window.addEventListener?.('pagehide', () => clear());
  // The first reel can land before the browser dispatches the opening
  // hashchange when reduced motion is enabled. Only cancel a departing turn.
  let turnURL;
  for (const event of ['popstate','hashchange']) window.addEventListener?.(event, () => {
    if (!turnURL || turnURL !== window.location?.href) clear();
  });
  window.addEventListener?.('mic-denied', () => { denied = true; });
  document.addEventListener?.('visibilitychange', () => { if (document.hidden) clear(); });
  function autoStart() {
    clearTimeout(timer);
    if (!canAutoListen()) return;
    const until = Date.now() + 12000;
    function listen() {
      if (denied || !usable() || active) return;
      if (playingSpeech()) {
        if (Date.now() < until) timer = setTimeout(listen, 180);
        return;
      }
      button.onclick();
    }
    timer = setTimeout(listen, 450);
  }
  function clear(message = '') {
    clearTimeout(timer);
    clearInterval(watchdog);
    const previous = active;
    if(previous) activeChanged(false);
    active = null;
    micButton(button, false, 'Répondre au micro');
    status.textContent = message;
    try { previous?.abort(); } catch { /* Already stopped by the browser. */ }
  }
  function reset() {
    button.disabled = true;
    clear();
  }
  function ready(enabled) {
    if (enabled) {
      turnURL = window.location?.href;
      button.disabled = false;
    }
    else reset();
  }

  const retry = 'Je n’ai pas compris. Réessaie ou vérifie ta réponse toi-même.';
  const errors = {
    'not-allowed': 'Accès au micro refusé. Autorise-le dans ton navigateur ou vérifie ta réponse toi-même.',
    'service-not-allowed': 'Transcription bloquée. Vérifie ta réponse toi-même.',
    'audio-capture': 'Micro indisponible. Vérifie ta réponse toi-même.',
    'language-not-supported': 'Espagnol indisponible. Vérifie ta réponse toi-même.',
    network: 'Connexion impossible. Réessaie ou vérifie ta réponse toi-même.',
  };
  button.onclick = () => {
    clearTimeout(timer);
    if (!usable()) return clear();
    if (playingSpeech()) return clear('Attends la fin de la phrase.');
    if (active) return clear('Écoute annulée.');
    try {
      const session = new Recognition();
      session.lang = 'es-CO';
      session.continuous = false;
      session.interimResults = false;
      session.maxAlternatives = 3;
      session.onresult = event => {
        if (active !== session) return;
        if (!usable() || playingSpeech()) return clear();
        const candidates = transcripts(event);
        const text = candidates[0];
        if (!text) return clear(retry);
        reset();
        onResult(text, candidates);
      };
      session.onerror = event => {
        if (active !== session) return;
        if (['not-allowed','service-not-allowed'].includes(event.error)) {
          denied = true;
          window.dispatchEvent?.(new Event('mic-denied'));
        }
        clear(errors[event.error] || retry);
      };
      session.onend = () => {
        if (active === session) {
          activeChanged(false);
          active = null;
          clear(retry);
        }
      };
      active = session;
      micButton(button, true);
      watchdog = setInterval(() => { if (!usable() || playingSpeech()) clear(); }, 150);
      status.textContent = 'Je t’écoute. Parle en espagnol.';
      activeChanged(true);
      session.start();
    } catch (error) {
      if (error.name === 'NotAllowedError') {
        denied = true;
        window.dispatchEvent?.(new Event('mic-denied'));
        clear(errors['not-allowed']);
      } else clear(errors['audio-capture']);
    }
  };
  clear();
  return { reset, ready, autoStart };
}
