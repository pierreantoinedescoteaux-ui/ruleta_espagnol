import test from 'node:test';
import assert from 'node:assert/strict';
import { setupMic } from '../js/mic.js';

function mount(t, browser) {
  const root = { replaceChildren(...children) { this.children = children; } };
  globalThis.window = browser;
  globalThis.document = {
    getElementById: () => root,
    createElement: () => ({ setAttribute(key, value) { this[key] = value; } }),
  };
  t.after(() => { delete globalThis.window; delete globalThis.document; });
  const results = [];
  const mic = setupMic(text => results.push(text));
  return { mic, results, parts: root.children };
}

class Recognition {
  start() { Recognition.last = this; }
  abort() { this.aborted = true; this.onend(); }
  speak(transcript) { this.onresult({ results: [[{ transcript }]] }); }
}

test('voice check requires a tap and handles exactly one Spanish result', t => {
  const { mic, results, parts: [button, notice, status] } = mount(t, { SpeechRecognition: Recognition });
  mic.ready(true);
  assert.equal(Recognition.last, undefined);
  assert.match(notice.textContent, /envoyer ta voix/);
  assert.equal(status.role, 'status');
  button.onclick();
  const session = Recognition.last;
  assert.equal(session.lang, 'es-CO');
  session.speak('  ¿Qué hiciste?  ');
  session.speak('duplicate');
  assert.deepEqual(results, ['¿Qué hiciste?']);
  assert.equal(button.disabled, true);
});

test('navigation, disabling and cancellation invalidate delayed recognition events', t => {
  const { mic, results, parts: [button, , status] } = mount(t, { webkitSpeechRecognition: Recognition });
  for (const stop of [mic.reset, () => mic.ready(false), () => button.onclick()]) {
    mic.ready(true);
    button.onclick();
    const old = Recognition.last;
    stop();
    assert.ok(old.aborted);
    mic.ready(true);
    button.onclick();
    old.speak('wrong round');
    old.onerror({ error: 'network' });
    old.onend();
    assert.match(status.textContent, /écoute/);
    mic.reset();
  }
  assert.deepEqual(results, []);
});

test('permissions, silence and failed starts preserve self-assessment', t => {
  const { mic, results, parts: [button, , status] } = mount(t, { SpeechRecognition: Recognition });
  mic.ready(true);
  button.onclick();
  Recognition.last.onerror({ error: 'not-allowed' });
  assert.match(status.textContent, /refusé/);
  button.onclick();
  Recognition.last.onend();
  assert.match(status.textContent, /Réessaie/);
  t.mock.method(Recognition.prototype, 'start', () => { throw Error('Unavailable'); });
  button.onclick();
  assert.match(status.textContent, /indisponible/);
  assert.deepEqual(results, []);
});

test('unsupported browsers offer self-assessment without a mic button', t => {
  const { mic, parts } = mount(t, {});
  mic.ready(true);
  mic.reset();
  assert.equal(parts.length, 1);
  assert.match(parts[0].textContent, /toi-même/);
});
