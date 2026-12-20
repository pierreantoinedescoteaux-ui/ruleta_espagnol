import test from 'node:test';
import assert from 'node:assert/strict';
import { choiceIndex, voiceChoices, voiceInput, stopVoice } from '../js/voice-input.js';

test('whole answer matching preserves accents and rejects ambiguous alternatives', () => {
  assert.equal(choiceIndex('¡Café!', ['el café', 'café']), 1);
  assert.equal(choiceIndex('Si', ['Sí', 'si']), 1);
  assert.equal(choiceIndex('yo', ['¡Yo!', 'yo (énfasis)']), -1);
  assert.equal(choiceIndex('lequel', ['lequel / laquelle', 'quand']), 0);
  assert.equal(choiceIndex('Tengo', ['Tengo hambre', 'Tengo sed']), -1);
  assert.equal(choiceIndex('...', ['¿?', '…']), -1);
  assert.equal(choiceIndex('El de las dos', ['El de las dos.', 'El de las cuatro.']), 0);
  assert.equal(choiceIndex('l’addition', ["l'addition", 'la carte']), 0);
});

function fixture(t, autoMic) {
  const sessions = [];
  class Recognition {
    start() { sessions.push(this); }
    abort() { this.stopped = true; this.onend(); }
    say(transcript) { this.onresult({ results: [[{ transcript }]] }); }
  }
  globalThis.window = Object.assign(new EventTarget(), { SpeechRecognition: Recognition, speechSynthesis: {} });
  globalThis.document = Object.assign(new EventTarget(), {
    createElement: () => ({
      isConnected: true, children: [{}, {}], closest: () => null,
      remove() { this.isConnected = false; },
    }),
    querySelector: () => null,
  });
  globalThis.localStorage = { getItem: () => JSON.stringify({ settings: { autoMic } }) };
  const host = Object.assign(new EventTarget(), { append(el) { host.child = el; } });
  t.after(() => {
    stopVoice();
    delete globalThis.localStorage;
    delete globalThis.window;
    delete globalThis.document;
  });
  return { host, sessions };
}

test('manual mode handles exactly one clear choice, ignores stale results and preserves tap fallback', t => {
  const { host, sessions } = fixture(t, false);
  const selected = [];
  const options = ['Hola', 'Chao'].map(textContent => ({
    textContent, isConnected: true, click() { selected.push(textContent); },
  }));
  voiceChoices(host, options);
  assert.equal(sessions.length, 0);
  const [button] = host.child.children;
  button.onclick();
  assert.equal(sessions[0].lang, 'es-CO');
  sessions[0].say('unclear');
  assert.equal(host.child.isConnected, true);
  button.onclick();
  sessions[0].say('Hola');
  sessions[1].say('¡Chao!');
  sessions[1].say('Hola');
  assert.deepEqual(selected, ['Chao']);
  assert.equal(host.child.isConnected, false);
});

test('automatic mode waits for TTS, cancels on replacement, typing and navigation', t => {
  const { host, sessions } = fixture(t, true);
  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval'] });
  window.speechSynthesis.speaking = true;
  const old = voiceInput(host, () => assert.fail('Unexpected result'), 'fr');
  t.mock.timers.tick(450);
  assert.equal(sessions.length, 0);
  window.speechSynthesis.speaking = false;
  t.mock.timers.tick(250);
  assert.equal(sessions[0].lang, 'fr-CA');
  voiceInput(host, () => assert.fail('Unexpected result'), 'en');
  old();
  assert.ok(sessions[0].stopped);
  t.mock.timers.tick(500);
  assert.equal(sessions[1].lang, 'en-US');
  host.dispatchEvent(new Event('input'));
  assert.ok(sessions[1].stopped);
  host.child.children[0].onclick();
  window.dispatchEvent(new Event('hashchange'));
  assert.ok(sessions[2].stopped);
  sessions[2].say('ignored');
});

test('denial suppresses future automatic attempts', t => {
  const { host, sessions } = fixture(t, true);
  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval'] });
  voiceInput(host, () => {});
  t.mock.timers.tick(500);
  sessions[0].onerror({ error: 'not-allowed' });
  voiceInput(host, () => {});
  t.mock.timers.tick(500);
  assert.equal(sessions.length, 1);
});
