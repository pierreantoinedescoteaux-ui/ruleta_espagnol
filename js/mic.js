import { checkPack, recognitionEngine } from './speech-packs.js';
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

// Web Speech can split a single reply into multiple final segments. Keep the
// leading hypothesis from each segment together. Secondary hypotheses can
// veto a choice but are never used in place of the primary transcription.
function utterance(parts) {
  const main = parts.map(part => part[0]);
  const phrases = new Set([main.join(' ')]);
  parts.forEach((part, i) => {
    for (const alternative of part.slice(1)) {
      const variant = main.slice();
      variant[i] = alternative;
      phrases.add(variant.join(' '));
    }
  });
  return [...phrases];
}

// One answer can span a short pause, but cannot continue into a different
// question. A few browsers end before the learner has even begun speaking.
export function captureAnswer({Recognition, lang, usable, canRetry, submit, fail, quick, settleMs, localLang, onLocalRetry}) {
  const parts = [];
  const backoff = [300, 850, 1700, 2400];
  let current, restart, settle, watchdog, idle, stopped = false;
  // Never switch a local session back to a network service.
  const offline=window.navigator?.onLine===false;
  let deviceLang=localLang;
  let started, retries = 0, speaking = false, resumed = false;
  function abort() {
    if (stopped) return;
    stopped = true;
    clearInterval(watchdog);
    clearTimeout(restart);
    clearTimeout(settle);
    clearTimeout(idle);
    try { current?.abort(); } catch { /* Already ended. */ }
  }
  function live() {
    if (stopped) return false;
    if (usable() && !playingSpeech()) return true;
    abort();
    fail('interrupted');
    return false;
  }
  function finish(candidates, immediate = false) {
    if (!live()) return;
    abort();
    submit(candidates, immediate);
  }
  function activity() {
    clearTimeout(settle);
    clearTimeout(idle);
    speaking = true;
    // Renew on speech, including interim results. Never turn an unfinished
    // transcript into a graded answer if the recognizer falls silent.
    idle = setTimeout(() => { if (live()) fail('no-speech'); }, 20000);
  }
  function failed(error) {
    // A mobile engine may refuse an immediate second start. The original
    // settled phrase is still usable unless access itself was denied.
    if (resumed && !speaking && !['not-allowed','service-not-allowed','NotAllowedError'].includes(error)) return;
    fail(error);
  }
  async function localStart(afterNetwork=false) {
    const pack = await checkPack(Recognition,lang);
    if (!live()) return;
    if (afterNetwork && !canRetry()) return fail('network');
    if (pack.state==='available') deviceLang=pack.lang;
    else if (pack.state==='downloadable' && typeof Recognition.install==='function') return fail('local-missing');
    else if (pack.state==='downloading') return fail('local-downloading');
    else if (afterNetwork || pack.state!=='unknown') return fail('local-unavailable');
    // Some older engines have no pack query. Keep their usual offline
    // attempt, requiring local processing whenever that switch exists.
    if (afterNetwork) {
      started=Date.now();
      retries=0;
      onLocalRetry?.();
    }
    start();
  }
  function start() {
    if (!live()) return;
    const first = !retries && !resumed;
    if (!first && !canRetry()) return fail('no-speech');
    started ??= Date.now();
    try {
      const session = current = new Recognition();
      if(deviceLang || (offline && 'processLocally' in session)){
        if(!('processLocally' in session))return fail('local-unavailable');
        session.processLocally=true;
        if(!session.processLocally)return fail('local-unavailable');
      }
      session.lang = deviceLang || lang;
      session.continuous = true;
      session.interimResults = true;
      session.maxAlternatives = 3;
      const own = () => !stopped && session === current;
      let finalized = 0;
      session.onstart = () => {
        if (!own()) return;
        if (first) started = Date.now();
        if (!resumed) idle = setTimeout(() => {
          if (own() && live()) fail('no-speech');
        }, Math.max(0, 9000-(Date.now()-started)));
      };
      session.onspeechstart = () => { if (own() && live()) activity(); };
      session.onresult = event => {
        if (!own() || !live()) return;
        if (event.results.length<=finalized) return;
        activity();
        // results is cumulative. Only newly finalized segments are durable.
        for (let i = finalized; i < event.results.length; i++) {
          if (event.results[i].isFinal === false) return;
          const options = transcripts({results:event.results, resultIndex:i});
          if (options.length) parts.push(options);
          finalized++;
        }
        if (!parts.length) return;
        speaking = false;
        const candidates = utterance(parts);
        // A caller may identify a complete short answer, never an interim
        // hypothesis. Otherwise keep listening for the next segment.
        if (quick?.(candidates)) return finish(candidates,true);
        if (event.results[event.resultIndex ?? 0]?.isFinal == null) return finish(candidates);
        const delay=settleMs?.(candidates) ?? 1250;
        settle = setTimeout(() => finish(candidates), delay);
      };
      function ended(error='no-speech') {
        if (!own() || !live()) return;
        current = null;
        clearTimeout(idle);
        // A phone can report online without reaching the speech service.
        // Retry once locally, never mixing parts of two different replies.
        if (error==='network' && !offline && !deviceLang && !speaking && !parts.length &&
            canRetry() && typeof Recognition.available==='function') return localStart(true);
        if (error !== 'no-speech') return failed(error);
        // Some mobile engines ignore continuous and close after a single
        // final segment. Try once to hear the rest within the same pause.
        // The original settle timer still commits the prefix if quiet.
        if (parts.length && !speaking) {
          if (!resumed && canRetry()) {
            resumed = true;
            restart = setTimeout(start, 150);
          }
          return;
        }
        const remaining = 6000-(Date.now()-started);
        if (speaking || !canRetry() || remaining<=0 || retries>=backoff.length) return fail(error);
        restart = setTimeout(start, Math.min(remaining,backoff[retries++]));
      }
      session.onend = () => ended();
      session.onerror = event => ended((session.processLocally || offline) &&
        ['service-not-allowed','language-not-supported','network'].includes(event.error)
          ? 'local-unavailable' : event.error);
      session.start();
    } catch (error) { failed(error.name); }
  }
  return {abort, start() {
    watchdog = setInterval(live, 150);
    if(offline && !deviceLang && typeof Recognition.available==='function') localStart();
    else start();
  }};
}

export const localRetryTip='Connexion interrompue. Répète ta réponse, je t’écoute hors ligne.';
export const micTips={
  'local-unavailable':'Dictée hors ligne indisponible. Essaie le clavier dans Réglages → Hors ligne.',
  'local-missing':'Télécharge la dictée avec Internet dans Réglages → Hors ligne.',
  'local-downloading':'Dictée en cours de téléchargement. Réponds sans le micro pour le moment.',
  network:'Connexion au service vocal impossible. Vérifie la dictée dans Réglages → Hors ligne.',
};

// Each tap owns its recognition instance. Late events from an old turn are ignored.
export function setupMic(onResult, activeChanged = () => {}, replyDelay) {
  const Recognition = recognitionEngine(window);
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
    ...micTips,
    'not-allowed': 'Accès au micro refusé. Autorise-le dans ton navigateur ou vérifie ta réponse toi-même.',
    'service-not-allowed': 'Transcription bloquée. Vérifie ta réponse toi-même.',
    'audio-capture': 'Micro indisponible. Vérifie ta réponse toi-même.',
    'language-not-supported': 'Espagnol indisponible. Vérifie ta réponse toi-même.',
  };
  button.onclick = () => {
    clearTimeout(timer);
    if (!usable()) return clear();
    if (playingSpeech()) return clear('Attends la fin de la phrase.');
    if (active) return clear('Écoute annulée.');
    active = captureAnswer({
      Recognition, lang:'es-CO', usable, canRetry:() => !denied,
      onLocalRetry:()=>{status.textContent=localRetryTip;},
      quick: candidates => replyDelay?.(candidates[0]) === 0,
      settleMs: candidates => replyDelay?.(candidates[0]),
      submit(candidates) {
        reset();
        onResult(candidates[0], candidates);
      },
      fail(error) {
        if (error==='interrupted') return clear();
        if (error==='NotAllowedError') error='not-allowed';
        if (['not-allowed','service-not-allowed'].includes(error)) {
          denied = true;
          window.dispatchEvent?.(new Event('mic-denied'));
        }
        clear(errors[error] || (error==='no-speech' ? retry : errors['audio-capture']));
      },
    });
    micButton(button, true);
    status.textContent = 'Je t’écoute. Parle en espagnol.';
    activeChanged(true);
    active.start();
  };
  clear();
  return { reset, ready, autoStart };
}
