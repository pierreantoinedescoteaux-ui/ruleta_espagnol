import test from 'node:test';
import assert from 'node:assert/strict';
import { setupMic, transcripts } from '../js/mic.js';
import { speechDelay } from '../js/spoken.js';

function mount(t, browser, delay) {
  const root = { replaceChildren(...children) { this.children = children; } };
  globalThis.window = browser;
  globalThis.document = {
    getElementById: () => root,
    createElement: () => ({ setAttribute(key, value) { this[key] = value; } }),
  };
  t.after(() => { delete globalThis.window; delete globalThis.document; });
  const results = [];
  const mic = setupMic(text => results.push(text),undefined,delay);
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

test('automatic recognition waits for interaction and playback, then cancels on departure', t => {
  t.mock.timers.enable({apis:['setTimeout','setInterval']});
  const browser = Object.assign(new EventTarget(), {
    SpeechRecognition: Recognition, speechSynthesis:{pending:true},
    navigator:{userActivation:{hasBeenActive:false}}, location:{href:'https://example.test/#jouer'},
  });
  const {mic,parts:[button],results}=mount(t,browser);
  mic.ready(true);
  mic.autoStart();
  browser.navigator.userActivation.hasBeenActive=true;
  t.mock.timers.tick(800);
  assert.equal(button['aria-pressed'],'false');
  mic.autoStart();
  browser.dispatchEvent(new Event('hashchange'));
  t.mock.timers.tick(500);
  assert.equal(button['aria-pressed'],'false');
  browser.speechSynthesis.pending=false;
  t.mock.timers.tick(220);
  assert.equal(button['aria-pressed'],'true');
  assert.equal(Recognition.last.maxAlternatives,3);
  browser.location.href='https://example.test/#accueil';
  browser.dispatchEvent(new Event('hashchange'));
  assert.equal(button['aria-pressed'],'false');
  Recognition.last.speak('ignored');
  assert.deepEqual(results,[]);
});

test('manual playback and hidden screens cannot start or accept recognition', t => {
  const browser={SpeechRecognition:Recognition, speechSynthesis:{speaking:true}};
  const {mic,parts:[button],results}=mount(t,browser);
  mic.ready(true);
  button.onclick();
  assert.equal(button['aria-pressed'],'false');
  browser.speechSynthesis.speaking=false;
  button.onclick();
  document.hidden=true;
  Recognition.last.speak('hola');
  assert.equal(button['aria-pressed'],'false');
  assert.deepEqual(results,[]);
});

test('ignore speech hesitation without losing a negative, an accent or the leading hypothesis',()=>{
  const hear=(...texts)=>transcripts({results:[texts.map(transcript=>({transcript}))]});
  assert.deepEqual(hear('Euh… no quiero.', 'Eh, quiero.'),['no quiero.','quiero.']);
  assert.deepEqual(hear('¿Tú tomas café?'),['¿Tú tomas café?']);
  assert.deepEqual(hear('','Sí'),[]);
});

function segment(isFinal,...texts) {
  return Object.assign(texts.map(transcript=>({transcript})),{isFinal});
}

test('roulette combines final segments across pauses and never submits unfinished speech', t=>{
  t.mock.timers.enable({apis:['Date','setTimeout','setInterval']});
  const {mic,parts:[button],results}=mount(t,{SpeechRecognition:Recognition});
  mic.ready(true);
  button.onclick();
  const session=Recognition.last;
  assert.equal(session.continuous,true);
  assert.equal(session.interimResults,true);
  session.onstart();
  t.mock.timers.tick(5900);
  session.onspeechstart();
  const start=segment(true,'No quiero');
  session.onresult({results:[start]});
  t.mock.timers.tick(950);
  session.onresult({resultIndex:1,results:[start,segment(false,'un ca')]});
  t.mock.timers.tick(10000);
  session.onresult({resultIndex:1,results:[start,segment(false,'un café')]});
  t.mock.timers.tick(11000);
  assert.deepEqual(results,[]);
  session.onresult({resultIndex:1,results:[start,segment(true,'un café.') ]});
  t.mock.timers.tick(1300);
  assert.deepEqual(results,['No quiero un café.']);
  assert.equal(session.aborted,true);
  session.onend();
  t.mock.timers.tick(5000);
  assert.equal(Recognition.last,session);
});

test('silence retries only within the opening window and stays bounded on repeated early endings',t=>{
  t.mock.timers.enable({apis:['Date','setTimeout','setInterval']});
  const {mic,parts:[button],results}=mount(t,{SpeechRecognition:Recognition});
  mic.ready(true);
  button.onclick();
  const old=Recognition.last;
  old.onstart();
  t.mock.timers.tick(4400);
  old.onerror({error:'no-speech'});
  old.onend();
  t.mock.timers.tick(800);
  assert.notEqual(Recognition.last,old);
  old.speak('stale');
  Recognition.last.speak('Me gusta bailar.');
  assert.deepEqual(results,['Me gusta bailar.']);

  mic.ready(true);
  button.onclick();
  const normal=Recognition.last;
  normal.onstart();
  t.mock.timers.tick(6500);
  normal.onend();
  t.mock.timers.tick(1000);
  assert.equal(Recognition.last,normal);
  assert.equal(button['aria-pressed'],'false');

  button.onclick();
  const start=Date.now();
  for(const delay of [300,850,1700,2400]){
    Recognition.last.onend();
    t.mock.timers.tick(delay);
    assert.equal(button['aria-pressed'],'true');
  }
  assert.ok(Date.now()-start>=5000);
  Recognition.last.onend();
  assert.equal(button['aria-pressed'],'false');
});

test('stop, navigation, speech playback or denial cancel pending restarts and deferred results',t=>{
  t.mock.timers.enable({apis:['Date','setTimeout','setInterval']});
  const browser=Object.assign(new EventTarget(),{
    SpeechRecognition:Recognition,location:{href:'#jouer'},speechSynthesis:{}
  });
  const {mic,parts:[button],results}=mount(t,browser);
  for (const stop of [
    ()=>button.onclick(),
    ()=>browser.dispatchEvent(new Event('pagehide')),
    ()=>{browser.speechSynthesis.pending=true},
    ()=>browser.dispatchEvent(new Event('mic-denied')),
  ]) {
    mic.ready(true);
    button.onclick();
    const session=Recognition.last;
    session.onend();
    stop();
    t.mock.timers.tick(1000);
    assert.equal(button['aria-pressed'],'false');
    assert.equal(Recognition.last,session);
    browser.speechSynthesis.pending=false;
  }
  button.onclick();
  Recognition.last.onresult({results:[segment(true,'hola')]});
  mic.reset();
  t.mock.timers.tick(1500);
  assert.deepEqual(results,[]);
});

test('one early restart keeps the prefix when a browser ignores continuous mode',t=>{
  t.mock.timers.enable({apis:['Date','setTimeout','setInterval']});
  const {mic,parts:[button],results}=mount(t,{SpeechRecognition:Recognition});
  mic.ready(true);
  button.onclick();
  const first=Recognition.last;
  first.onresult({results:[segment(true,'¿Podemos')]});
  first.onend();
  t.mock.timers.tick(200);
  const second=Recognition.last;
  assert.notEqual(second,first);
  first.speak('stale');
  second.onstart();
  second.onspeechstart();
  t.mock.timers.tick(1500);
  assert.deepEqual(results,[]);
  second.onresult({results:[segment(true,'ir más despacio?')]});
  second.onend();
  t.mock.timers.tick(1400);
  assert.equal(Recognition.last,second);
  assert.deepEqual(results,['¿Podemos ir más despacio?']);
});

test('a quiet continuation keeps the original deadline and stop can still cancel it',t=>{
  t.mock.timers.enable({apis:['Date','setTimeout','setInterval']});
  const {mic,parts:[button],results}=mount(t,{SpeechRecognition:Recognition});
  mic.ready(true);
  button.onclick();
  Recognition.last.onresult({results:[segment(true,'Hablo español.')]});
  Recognition.last.onend();
  t.mock.timers.tick(200);
  Recognition.last.onerror({error:'no-speech'});
  t.mock.timers.tick(1090);
  assert.deepEqual(results,['Hablo español.']);
  mic.ready(true);
  button.onclick();
  const initial=Recognition.last;
  initial.onresult({results:[segment(true,'Bailo salsa.')]});
  initial.onend();
  button.onclick();
  t.mock.timers.tick(2500);
  assert.equal(Recognition.last,initial);
  assert.deepEqual(results,['Hablo español.']);
});

test('a busy engine keeps the final segment while revoked permission cancels it',t=>{
  t.mock.timers.enable({apis:['Date','setTimeout','setInterval']});
  const {mic,parts:[button],results}=mount(t,{SpeechRecognition:Recognition});
  mic.ready(true);
  button.onclick();
  const session=Recognition.last;
  session.onresult({results:[segment(true,'Tengo sed.')]});
  session.onend();
  const mock=t.mock.method(Recognition.prototype,'start',()=>{throw new DOMException('busy','InvalidStateError')});
  t.mock.timers.tick(1500);
  mock.mock.restore();
  assert.deepEqual(results,['Tengo sed.']);

  mic.ready(true);
  button.onclick();
  Recognition.last.onresult({results:[segment(true,'No quiero.')]});
  Recognition.last.onend();
  t.mock.timers.tick(200);
  Recognition.last.onerror({error:'not-allowed'});
  t.mock.timers.tick(1500);
  assert.deepEqual(results,['Tengo sed.']);
  assert.equal(button['aria-pressed'],'false');
});

test('roulette retains a partial answer over a longer pause and finishes the complete guided line immediately',t=>{
  t.mock.timers.enable({apis:['Date','setTimeout','setInterval']});
  const item={form:'vas a salir', subject:{s:'tú'}, cue:{es:'¿Vas a salir esta noche?'}};
  const {mic,parts:[button],results}=mount(t,{SpeechRecognition:Recognition},text=>speechDelay(text,item,true));
  mic.ready(true);
  button.onclick();
  const session=Recognition.last;
  const first=segment(true,'Tú vas');
  session.onresult({results:[first]});
  t.mock.timers.tick(1800);
  assert.deepEqual(results,[]);
  session.onresult({resultIndex:1,results:[first,segment(false,'a salir esta noche')]});
  assert.deepEqual(results,[]);
  session.onresult({resultIndex:1,results:[first,segment(true,'a salir esta noche')]});
  assert.deepEqual(results,['Tú vas a salir esta noche']);
  assert.ok(session.aborted);
});
