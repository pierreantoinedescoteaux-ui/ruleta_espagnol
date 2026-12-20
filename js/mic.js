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

  let active = null, timer, denied = false;
  window.addEventListener?.('mic-denied', () => { denied = true; });
  document.addEventListener?.('visibilitychange', () => { if (document.hidden) clear(); });
  function autoStart() {
    clearTimeout(timer);
    const until = Date.now() + 12000;
    function listen() {
      if (document.hidden || denied || button.disabled || active || root.closest('[hidden]') || document.querySelector('dialog[open]')) return;
      if (window.speechSynthesis?.speaking || window.speechSynthesis?.pending) {
        if (Date.now() < until) timer = setTimeout(listen, 180);
        return;
      }
      button.onclick();
    }
    timer = setTimeout(listen, 450);
  }
  function clear(message = '') {
    clearTimeout(timer);
    const previous = active;
    if(previous) activeChanged(false);
    active = null;
    button.textContent = 'Répondre au micro';
    status.textContent = message;
    previous?.abort();
  }
  function reset() {
    button.disabled = true;
    clear();
  }
  function ready(enabled) {
    if (enabled) button.disabled = false;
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
    if (button.disabled || document.hidden) return;
    if (active) return clear('Écoute annulée.');
    try {
      const session = new Recognition();
      session.lang = 'es-CO';
      session.continuous = false;
      session.interimResults = false;
      session.onresult = event => {
        if (active !== session) return;
        const text = event.results[0]?.[0]?.transcript?.trim();
        if (!text) return clear(retry);
        reset();
        onResult(text);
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
      button.textContent = 'Annuler l’écoute';
      status.textContent = 'Je t’écoute. Parle en espagnol.';
      activeChanged(true);
      session.start();
    } catch {
      clear(errors['audio-capture']);
    }
  };
  clear();
  return { reset, ready, autoStart };
}
