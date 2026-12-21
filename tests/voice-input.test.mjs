import test from 'node:test';
import assert from 'node:assert/strict';
import { quickWord, choiceIndex, voiceChoices, voiceInput, stopVoice } from '../js/voice-input.js';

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
  globalThis.window = Object.assign(new EventTarget(), { SpeechRecognition: Recognition, speechSynthesis: {}, navigator:{userActivation:{hasBeenActive:true}} });
  globalThis.document = Object.assign(new EventTarget(), {
    createElement: () => ({
      isConnected: true, classList: { add() {} }, children: [{ setAttribute(k,v) { this[k] = v; } }, {}, {}], closest: () => null,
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

test('alternate candidates can veto a collision but cannot supply an answer', () => {
  assert.equal(choiceIndex('¡SI!', ['sí','si'], ['¡SI!', 'sí']),-1);
  assert.equal(choiceIndex('el', ['ella','él'], ['el','él']),-1);
  assert.equal(choiceIndex('aquí', ['aquí/acá','allí'], ['aquí','acá']),0);
  assert.equal(choiceIndex('dónde', ['¿Dónde?', 'Cómo'], ['dónde', 'dónde está']),0);
});

test('a fresh deep link cannot record, even if the user interacts later', t => {
  const {host,sessions} = fixture(t,true);
  t.mock.timers.enable({apis:['setTimeout','setInterval']});
  window.navigator.userActivation.hasBeenActive = false;
  voiceInput(host, () => assert.fail());
  window.navigator.userActivation.hasBeenActive = true;
  t.mock.timers.tick(1000);
  assert.equal(sessions.length,0);
  voiceInput(host, () => assert.fail());
  t.mock.timers.tick(500);
  assert.equal(sessions.length,1);
  assert.equal(host.child.children[0]['aria-pressed'],'true');
  host.child.children[0].onclick();
  assert.ok(sessions[0].stopped);
  assert.equal(host.child.children[0]['aria-pressed'],'false');
});

test('unsupported browser keeps a usable fallback without a live listener', t => {
  const {host,sessions} = fixture(t,true);
  delete window.SpeechRecognition;
  const stop=voiceInput(host, () => assert.fail());
  assert.match(host.child.textContent,/indisponible/);
  stop();
  assert.equal(sessions.length,0);
  assert.equal(host.child.isConnected,false);
});

function result(final,...values) {
  return Object.assign(values.map(transcript=>({transcript})),{isFinal:final});
}

test('typed edits and navigation cancel a partial answer and pending restart',t=>{
  const {host,sessions}=fixture(t,true);
  t.mock.timers.enable({apis:['Date','setTimeout','setInterval']});
  voiceInput(host,()=>assert.fail('unfinished answer'));
  t.mock.timers.tick(450);
  sessions[0].onresult({results:[result(true,'Mañana')]});
  host.dispatchEvent(new Event('input'));
  t.mock.timers.tick(1500);
  assert.ok(sessions[0].stopped);
  host.child.children[0].onclick();
  sessions[1].onend();
  window.dispatchEvent(new Event('hashchange'));
  t.mock.timers.tick(5000);
  assert.equal(sessions.length,2);
});

test('Sprint submits only a clear final choice immediately, leaving ambiguous ones unscored',t=>{
  const {host,sessions}=fixture(t,false);
  t.mock.timers.enable({apis:['Date','setTimeout','setInterval']});
  const selected=[];
  const choices=['Sí','Si','El café'].map(textContent=>({
    textContent,isConnected:true,click(){selected.push(textContent)}
  }));
  voiceChoices(host,choices,'es',false,true);
  const [button]=host.child.children;
  button.onclick();
  sessions[0].onresult({results:[result(false,'El café')]});
  t.mock.timers.tick(1300);
  assert.deepEqual(selected,[]);
  sessions[0].onresult({results:[result(true,'Sí','Si')]});
  t.mock.timers.tick(1300);
  assert.deepEqual(selected,[]);
  button.onclick();
  sessions[1].onresult({results:[result(true,'El café')]});
  assert.deepEqual(selected,['El café']);
  sessions[1].onend();
  t.mock.timers.tick(1000);
  assert.equal(sessions.length,2);
});

test('multiple speech segments preserve ambiguity between similar phrases',t=>{
  const {host,sessions}=fixture(t,false);
  t.mock.timers.enable({apis:['Date','setTimeout','setInterval']});
  const answers=[];
  voiceInput(host,(answer,candidates)=>answers.push([answer,candidates]));
  host.child.children[0].onclick();
  const first=result(true,'El','Él');
  sessions[0].onresult({results:[first]});
  t.mock.timers.tick(800);
  sessions[0].onresult({resultIndex:1,results:[first,result(true,'café','cafe')]});
  t.mock.timers.tick(1300);
  assert.deepEqual(answers,[['El café',['El café','Él café','El cafe']]]);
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

test('a final short target skips settling, including an article split across two results', t=>{
  const {host,sessions}=fixture(t,false);
  t.mock.timers.enable({apis:['Date','setTimeout','setInterval']});
  const answer=[];
  const buttons=['la máquina','la caminadora'].map(textContent=>({
    dataset:{},textContent,isConnected:true,click(){answer.push([textContent,this.dataset.spoken])}
  }));
  voiceChoices(host,buttons,'es',false,'la máquina');
  host.child.children[0].onclick();
  const first=result(true,'La');
  const mic=sessions[0];
  mic.onresult({results:[first]});
  t.mock.timers.tick(1000);
  mic.onresult({results:[first,result(false,'máquina')]});
  t.mock.timers.tick(1400);
  assert.deepEqual(answer,[]);
  mic.onresult({results:[first,result(true,'máquina.')]});
  assert.deepEqual(answer,[['la máquina','true']]);
  assert.ok(mic.stopped);
  mic.onend();
  t.mock.timers.tick(1800);
  assert.equal(answer.length,1);
});

test('no shortcut for an incorrect choice, an incomplete label or an ambiguous result',t=>{
  const {host,sessions}=fixture(t,false);
  t.mock.timers.enable({apis:['Date','setTimeout','setInterval']});
  const selected=[];
  const buttons=['la máquina','la caminadora'].map(textContent=>({
    dataset:{},textContent,isConnected:true,click(){selected.push([textContent,this.dataset.spoken])}
  }));
  voiceChoices(host,buttons,'es',false,'la máquina');
  const button=host.child.children[0];
  for(const values of [['la'],['la máquina','la caminadora'],['la caminadora']]){
    button.onclick();
    sessions.at(-1).onresult({results:[result(true,...values)]});
    t.mock.timers.tick(1249);
    assert.equal(selected.length,0);
    t.mock.timers.tick(1);
  }
  assert.deepEqual(selected,[['la caminadora',undefined]]);
  assert.equal(quickWord('la máquina')(['maquina','la máquina']),false);
  assert.equal(quickWord('la máquina')(['la maquina']),false);
  assert.equal(quickWord('¿Qué entrenas hoy?'),undefined);
  assert.equal(quickWord('a la salida del metro'),undefined);
});

test('free replies allow another clause during the shorter pause', t=>{
  const {host,sessions}=fixture(t,false);
  t.mock.timers.enable({apis:['Date','setTimeout','setInterval']});
  const answers=[];
  voiceInput(host,(text,_,fast)=>answers.push([text,fast]),'es',false,{settleMs:()=>800});
  host.child.children[0].onclick();
  const first=result(true,'Sí');
  sessions[0].onresult({results:[first]});
  t.mock.timers.tick(790);
  sessions[0].onspeechstart();
  t.mock.timers.tick(1000);
  sessions[0].onresult({results:[first,result(true,'por favor')]});
  t.mock.timers.tick(799);
  assert.deepEqual(answers,[]);
  t.mock.timers.tick(1);
  assert.deepEqual(answers,[['Sí por favor',false]]);
});

test('only the Spanish microphone maps number transcripts to displayed choices', t => {
  const {host,sessions}=fixture(t,false);
  const selected=[];
  const options=['dos','cinco mil'].map(textContent=>({
    textContent,isConnected:true,click(){selected.push(textContent);}
  }));
  for(const lang of ['fr','es']){
    voiceChoices(host,options,lang);
    host.child.children[0].onclick();
    sessions.at(-1).say('2');
  }
  assert.deepEqual(selected,['dos']);
});

test('contextual choices accept the complete sentence aloud', t=>{
  const {host,sessions}=fixture(t,false);
  const selected=[];
  const options=['te','me'].map(textContent=>({textContent,isConnected:true,click(){selected.push(textContent)}}));
  voiceChoices(host,options,'es',true,'te',{answer:'te',full:'Te encuentro en la entrada.'});
  host.child.children[0].onclick();
  sessions[0].say('te encuentro en la entrada');
  assert.deepEqual(selected,['te']);
});
