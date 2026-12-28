import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

let version = 0;
async function fixture(t) {
  const hits = [], buses = [], timers = new Set();
  const browser = new EventTarget();
  const page = new EventTarget();
  const speech = {
    getVoices: () => [{lang:'es-CO', name: 'Colombia'}],
    cancel() { this.speaking = false; },
    speak(utterance) { this.last = utterance; this.speaking = true; },
  };
  browser.speechSynthesis = speech;
  browser.navigator = { userActivation: {hasBeenActive: true} };
  const gain = () => ({
    gain: {value: 1, setTargetAtTime(x) {this.value=x;}, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}},
    disconnect() { this.off = true; },
    connect(out) { if (out === ctx.destination) buses.push(this); return out; },
  });
  const node = () => ({
    playbackRate: {}, frequency: {}, connect(out) { return out; }, stop() {},
    start(time,offset) {
      this.time=time; this.offset=offset;
      ctx.lastSource=this;
      hits.push(this.buffer?.name || this.buffer || 'pluck');
    },
  });
  const ctx = {destination: {}, currentTime: 0, createGain: gain,
    createBufferSource: node, createOscillator: node, decodeAudioData: value => value.endsWith('.mp3')
      ? {name:value,duration:{'calma.mp3':42,'camino.mp3':36,'carrera.mp3':31}[value]} : value};
  browser.AudioContext = class { constructor() { return ctx; } };
  Object.assign(globalThis, {
    window: browser, document: page,
    SpeechSynthesisUtterance: class { constructor(text) { this.text = text; } },
  });
  t.mock.method(globalThis, 'fetch', async url => ({arrayBuffer: () => url.pathname.split('/').pop()}));
  t.mock.method(globalThis, 'setInterval', fn => { timers.add(fn); return fn; });
  t.mock.method(globalThis, 'clearInterval', fn => timers.delete(fn));
  t.after(() => {
    delete globalThis.window;
    delete globalThis.document;
    delete globalThis.SpeechSynthesisUtterance;
  });
  function run(seconds = 6) {
    for (let i = 0; i < seconds * 10; i++) {
      ctx.currentTime += 0.1;
      for (const fn of timers) fn();
    }
  }
  const audio = await import('../js/audio.js?test=' + (++version));
  return { audio, hits, buses, browser, page, speech, timers, run, ctx };
}

test('the world waits for interaction, disarms on navigation and stops on hide', async t => {
  const {audio, browser, page, timers, buses} = await fixture(t);
  browser.navigator.userActivation.hasBeenActive = false;
  assert.equal(audio.startPlazaMusic(), true);
  assert.equal(timers.size, 0);
  audio.stopPlazaMusic();
  browser.dispatchEvent(new Event('click'));
  assert.equal(timers.size, 0);
  audio.startPlazaMusic();
  browser.dispatchEvent(new Event('keydown'));
  assert.equal(timers.size, 1);
  audio.startPlazaMusic();
  assert.equal(timers.size, 1);
  audio.configureAudio({musicVolume: 25});
  assert.equal(buses[0].gain.value, 0.25);
  page.hidden = true;
  page.dispatchEvent(new Event('visibilitychange'));
  assert.equal(timers.size, 0);
  assert.ok(buses[0].off);
});

test('session music ducks for recognition and stops under speech or local recording', async t => {
  const {audio, buses, timers, run, speech, hits} = await fixture(t);
  assert.equal(audio.startSessionMusic(), false);
  audio.configureAudio({sessionMusic: true, musicVolume: 50});
  audio.startSessionMusic();
  await new Promise(resolve => setImmediate(resolve));
  audio.sfx.good();
  assert.equal(buses[0].gain.value, 0.2);
  audio.speak('¡Vamos!');
  assert.equal(speech.last.lang, 'es-CO');
  assert.equal(buses[0].gain.value, 0);
  assert.ok(buses[1].off);
  hits.length = 0;
  run();
  audio.sfx.good();
  assert.equal(hits.length, 0);
  audio.setMicActive(true);
  audio.speak('Silencio');
  assert.equal(speech.speaking, false);
  assert.equal(buses[0].gain.value,0.1);
  run();
  assert.ok(hits.includes('clave.wav'));
  hits.length=0;
  audio.setMicActive(true,{recording:true});
  run();
  assert.equal(buses[0].gain.value,0);
  assert.equal(hits.length, 0);
  audio.setMicActive(false);
  run();
  assert.equal(buses[0].gain.value,0.2);
  assert.ok(hits.length > 0);
  audio.configureAudio({sessionMusic:false});
  assert.equal(timers.size, 0);
});

test('sprint layers use real samples, without starting multiple clocks', async t => {
  const {audio, timers, hits, run} = await fixture(t);
  audio.unlock();
  await new Promise(resolve => setImmediate(resolve));
  audio.startSprintMusic(0, () => 30);
  run();
  assert.deepEqual([...new Set(hits)], ['clave.wav']);
  audio.startSprintMusic(4, () => 15);
  assert.equal(timers.size, 1);
  run();
  for (const name of ['clave', 'conga', 'maracas', 'muted', 'bongo']) {
    assert.ok(hits.includes(name + '.wav'));
    const wav = await readFile(new URL('../assets/sounds/' + name + '.wav', import.meta.url));
    assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
  }
  audio.stopSprintMusic();
  hits.length = 0;
  audio.sfx.gate();
  assert.ok(hits.includes('bongo.wav') && hits.includes('conga.wav'));
  assert.ok(hits.includes('nylon67.wav') && !hits.includes('pluck'));
  audio.setSound(false);
  hits.length = 0;
  audio.sfx.fanfare();
  audio.startSprintMusic(1, () => 15);
  assert.equal(hits.length, 0);
  assert.equal(timers.size, 0);
});

test('Sprint follows the music slider up to unity without replacing the band', async t=>{
  const {audio,buses,timers}=await fixture(t);
  audio.startSprintMusic(0);
  const [track]=buses;
  assert.equal(track.gain.value,.6);
  audio.configureAudio({musicVolume:100});
  audio.startSprintMusic(4);
  assert.equal(track.gain.value,1);
  audio.configureAudio({musicVolume:25});
  assert.equal(track.gain.value,.25);
  assert.equal(buses.length,1);
  assert.equal(timers.size,1);
  audio.stopSprintMusic();
});

test('Sprint keeps a quiet instrumental pulse while listening and reading aloud', async t=>{
  const {audio,hits,buses,speech,timers,run}=await fixture(t);
  audio.configureAudio({musicVolume:50});
  audio.startSprintMusic(4);
  await new Promise(resolve=>setImmediate(resolve));
  const [track]=buses;
  const full=track.gain.value;
  audio.sfx.good();
  audio.setMicActive(true);
  assert.ok(buses[1].off);
  assert.equal(track.gain.value,full/2);
  hits.length=0;
  audio.speak('No se debe oír');
  audio.sfx.good();
  assert.equal(speech.last,undefined);
  assert.deepEqual(hits,[]);
  run();
  assert.ok(hits.includes('clave.wav'));
  audio.configureAudio({musicVolume:0});
  assert.equal(track.gain.value,0);
  audio.configureAudio({musicVolume:50});
  assert.equal(track.gain.value,full/2);
  audio.setMicActive(false);
  assert.equal(track.gain.value,full);
  audio.speak('Tu turno');
  hits.length=0;
  for(let i=0;i<10;i++)run(.1);
  assert.equal(track.gain.value,full*.36);
  assert.ok(hits.length>0);
  assert.equal(timers.size,1);
  speech.cancel();
  run();
  assert.equal(track.gain.value,full);
  assert.equal(timers.size,1);
  audio.stopSprintMusic();
});

test('dance milestones answer with different samples and give speech and mute priority', async t=>{
  const {audio,hits,buses,page,speech}=await fixture(t);
  audio.unlock();
  await new Promise(resolve=>setImmediate(resolve));
  const phrases=['solo','duet','turn'].map(stage=>{
    hits.length=0;
    audio.sfx.dance(stage);
    return [...hits];
  });
  assert.ok(phrases.every(line=>line.includes('conga.wav') && line.includes('clave.wav')));
  assert.ok(phrases[1].includes('bongo.wav'));
  assert.ok(phrases[2].includes('nylon48.wav'));
  assert.equal(new Set(phrases.map(line=>line.join())).size,3);
  audio.speak('Bebo agua');
  assert.ok(buses.at(-1).off);
  hits.length=0;
  audio.sfx.dance('duet');
  assert.equal(speech.speaking,true);
  audio.setMicActive(true);
  audio.sfx.dance('turn');
  audio.setMicActive(false);
  page.hidden=true;
  audio.sfx.dance('solo');
  page.hidden=false;
  audio.setSound(false);
  audio.sfx.dance('duet');
  assert.deepEqual(hits,[]);
});

test('a second eight-bar response changes the classic Sprint without restarting its clock', async t=>{
  const {audio,hits,run,timers}=await fixture(t);
  audio.unlock();
  await new Promise(resolve=>setImmediate(resolve));
  audio.startSprintMusic(4);
  const measures=[];
  const duration=64*30/112;
  let elapsed=0;
  for(let i=1;i<=3;i++){
    // Stop just before the scheduler's 120 ms lookahead reaches the next bar.
    const tenths=Math.floor((i*duration-.1)*10);
    for (let j=elapsed;j<tenths;j++) run(.1);
    elapsed=tenths;
    measures.push(hits.splice(0));
  }
  assert.equal(timers.size,1);
  assert.deepEqual(measures[0],measures[2]);
  assert.notDeepEqual(measures[0],measures[1]);
  assert.ok(measures.every(m=>m.filter(f=>f==='clave.wav').length===20));
  audio.stopSprintMusic();
});

test('real praise clips preload on a gesture, fall back to percussion, and respect speech and mute',async t=>{
  const {audio,hits,buses,browser,page,speech}=await fixture(t);
  browser.dispatchEvent(new Event('click'));
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(audio.recordings.length,6);
  for(const [,,name] of audio.recordings){
    const base = new URL('../assets/sounds/cheers/'+name,import.meta.url);
    const wav = await readFile(new URL(base.href+'.wav'));
    const source = await readFile(new URL(base.href+'.ogg'));
    assert.equal(source.toString('ascii',0,4),'OggS');
    assert.ok(source.includes('GPL V3+'));
    assert.equal(wav.toString('ascii',0,4),'RIFF');
    assert.equal(wav.readUInt32LE(24),24000);
    assert.ok(wav.length>35000 && wav.length<68000);
    const offset=wav.indexOf('data',36)+8;
    assert.ok(offset>36);
    let energy=0;
    for(let i=offset;i+1<wav.length;i+=2)energy+=wav.readInt16LE(i)**2;
    assert.ok(Math.sqrt(2*energy/(wav.length-offset))>700,name+' has audible PCM samples');
    audio.sfx.praise(name);
    assert.equal(hits.at(-1),name+'.wav');
    audio.stopPraise();
    assert.ok(buses.at(-1).off);
  }
  hits.length=0;
  audio.sfx.praise('missing');
  assert.ok(hits.includes('bongo.wav'));
  audio.sfx.praise('perfect');
  audio.speak('Bebo agua');
  assert.ok(buses.at(-1).off);
  hits.length=0;
  audio.sfx.praise('great');
  speech.cancel();
  audio.setMicActive(true);
  audio.sfx.praise('super');
  audio.setMicActive(false);
  page.hidden=true;
  audio.sfx.praise('perfect');
  page.hidden=false;
  audio.setSound(false);
  audio.sfx.praise('good');
  assert.deepEqual(hits,[]);
});


test('mobile audio interruption gets one recovery attempt, then a tap or mic release retries without resetting Sprint', async t=>{
  const {audio,ctx,browser,buses,page,timers,run,hits}=await fixture(t);
  let attempts=0;
  ctx.state='running';
  ctx.resume=async()=>{attempts++;};
  audio.startSprintMusic(4);
  await new Promise(resolve=>setImmediate(resolve));
  const [music]=buses;
  const level=music.gain.value;
  audio.setMicActive(true);
  ctx.state='interrupted';
  run();
  assert.equal(attempts,1);
  assert.equal(music.gain.value,level/2);
  browser.dispatchEvent(new Event('click'));
  assert.equal(attempts,2);
  ctx.state='running';
  hits.length=0;
  run();
  assert.ok(hits.includes('bongo.wav'));
  ctx.state='suspended';
  run();
  assert.equal(attempts,3);
  audio.setMicActive(false);
  assert.equal(attempts,4);
  assert.equal(music.gain.value,level);
  assert.equal(timers.size,1);
  assert.equal(buses.length,1);
  page.hidden=true;
  page.dispatchEvent(new Event('visibilitychange'));
  browser.dispatchEvent(new Event('click'));
  run();
  assert.equal(attempts,4);
  assert.equal(timers.size,0);
  assert.ok(music.off);
});


test('cold human praise loads before playing and holds advancement until the sample ends',async t=>{
  const {audio,hits,ctx}=await fixture(t);
  const release=audio.reservePraise();
  assert.equal(audio.rewardBusy(),true);
  // A model answer can begin after the reward reservation.
  audio.speak('La máquina');
  assert.equal(audio.rewardBusy(),true);
  window.speechSynthesis.cancel();
  release();
  const playing=audio.sfx.praise('super');
  assert.equal(audio.rewardBusy(),true);
  assert.equal(await playing,true);
  assert.deepEqual(hits,['super.wav']);
  assert.equal(audio.rewardBusy(),true);
  ctx.lastSource.onended();
  assert.equal(audio.rewardBusy(),false);
  assert.equal(await audio.sfx.praise('missing'),false);
  assert.equal(audio.rewardBusy(),false);
});

test('cold reward cannot start after mic opens, speech starts, mute or manual dismissal',async t=>{
  const {audio,hits}=await fixture(t);
  const play=audio.sfx.praise('good');
  audio.setMicActive(true);
  audio.setMicActive(false);
  assert.equal(await play,false);
  assert.deepEqual(hits,[]);
  assert.equal(audio.rewardBusy(),false);
  const release=audio.reservePraise();
  audio.setSound(false);
  assert.equal(audio.rewardBusy(),false);
  assert.equal(await audio.sfx.praise('great'),false);
  release();
  audio.setSound(true);
  audio.speak('Un café');
  assert.equal(await audio.sfx.praise('great'),false);
  assert.deepEqual(hits,[]);
});

test('pause resumes the next beat, while closing makes a new Sprint start on the downbeat',async t=>{
  const {audio,hits,timers,run}=await fixture(t);
  audio.unlock();
  await new Promise(resolve=>setImmediate(resolve));
  audio.startSprintMusic(0);
  assert.ok(hits.includes('clave.wav'));
  audio.pauseSprintMusic();
  hits.length=0;
  assert.equal(timers.size,0);
  audio.startSprintMusic(0);
  assert.ok(!hits.includes('clave.wav'));
  audio.setMicActive(true,{recording:true});
  run();
  assert.equal(hits.length,0);
  audio.setMicActive(false);
  audio.stopSprintMusic();
  audio.startSprintMusic(0);
  assert.ok(hits.includes('clave.wav'));
  audio.stopSprintMusic();
});

const loaded = () => new Promise(resolve=>setImmediate(resolve));

test('calm background survives menus and practice without restarting or overriding input', async t=>{
  const {audio,hits,buses,run,timers,ctx} = await fixture(t);
  audio.configureAudio({worldMusic:true,musicVolume:50});
  for(const view of ['home','lexicon','lexicon','map','search','settings','play','done']){
    audio.startPlazaMusic(view);
    await loaded();
    run(1);
  }
  assert.deepEqual(hits,['calma.mp3']);
  assert.equal(buses.length,1);
  assert.equal(timers.size,1);
  audio.setMicActive(true);
  assert.equal(buses[0].gain.value,.25);
  audio.setMicActive(true,{recording:true});
  assert.equal(buses[0].gain.value,0);
  audio.setMicActive(false);
  assert.equal(buses[0].gain.value,.5);
  audio.configureAudio({worldMusic:true,worldTheme:'upbeat'});
  audio.startPlazaMusic('lexicon');
  await loaded();
  assert.ok(ctx.lastSource.offset>0);
  audio.startPlazaMusic('map');
  await loaded();
  assert.deepEqual(hits,['calma.mp3','camino.mp3']);
  audio.stopPlazaMusic();
  assert.equal(timers.size,0);
});

test('page-dependent music switches at the same musical position and resumes after a pause', async t=>{
  const {audio,hits,buses,run,timers,ctx} = await fixture(t);
  audio.configureAudio({worldTheme:'journey'});
  audio.startPlazaMusic('home');
  await loaded();
  assert.ok(ctx.lastSource.loop);
  run(9);
  audio.startPlazaMusic('map');
  await loaded();
  assert.deepEqual(hits,['camino.mp3','calma.mp3']);
  assert.ok(Math.abs(ctx.lastSource.offset-42/4)<.001);
  audio.startPlazaMusic('map');
  await loaded();
  assert.equal(hits.length,2);
  run(5);
  audio.stopPlazaMusic();
  assert.equal(timers.size,0);
  assert.ok(buses[0].off);
  ctx.currentTime+=9;
  audio.startPlazaMusic('map');
  await loaded();
  assert.ok(Math.abs(ctx.lastSource.offset-15.482)<.001);
  run(46);
  audio.startPlazaMusic('town');
  await loaded();
  assert.equal(timers.size,1);
  assert.equal(buses.length,2);
  assert.ok(Math.abs(ctx.lastSource.offset-(15.482+46-42)*36/42)<.001);
  assert.deepEqual(hits,['camino.mp3','calma.mp3','calma.mp3','camino.mp3']);
  audio.stopPlazaMusic();
});

test('a late decode cannot restart music after the learner has left',async t=>{
  const {audio,hits,ctx} = await fixture(t);
  audio.configureAudio({worldTheme:'journey'});
  audio.startPlazaMusic('map');
  audio.stopPlazaMusic();
  await loaded();
  assert.deepEqual(hits,[]);
  audio.startPlazaMusic('home');
  await loaded();
  audio.startPlazaMusic('map');
  audio.startPlazaMusic('home');
  await loaded();
  assert.equal(ctx.lastSource.buffer.name,'camino.mp3');
  assert.deepEqual(hits,['camino.mp3']);
  audio.stopPlazaMusic();
});

test('optional Carrera preserves the earned band, pause, voice ducking and replay', async t=>{
  const {audio,hits,buses,ctx,run,timers}=await fixture(t);
  audio.configureAudio({sprintGuitar:true});
  audio.startSprintMusic(0);
  await loaded();
  run(2);
  assert.deepEqual(hits,['carrera.mp3']);
  const song=ctx.lastSource;
  assert.equal(song.loop,true);
  for(const [layer,name] of ['conga.wav','nylon','maracas.wav','bongo.wav'].entries()){
    assert.ok(!hits.some(n=>n.startsWith(name)));
    audio.startSprintMusic(layer+1);
    run(2);
    assert.ok(hits.some(n=>n.startsWith(name)));
  }
  assert.equal(timers.size,1);
  assert.equal(hits.filter(n=>n.endsWith('.mp3')).length,1);
  audio.setMicActive(true);
  assert.equal(buses[0].gain.value,.3);
  audio.setMicActive(true,{recording:true});
  assert.equal(buses[0].gain.value,0);
  audio.setMicActive(false);
  audio.pauseSprintMusic();
  assert.equal(timers.size,0);
  ctx.currentTime+=8;
  audio.startSprintMusic(4);
  await loaded();
  assert.ok(Math.abs(ctx.lastSource.offset-9.982)<.001);
  audio.stopSprintMusic();
  audio.startSprintMusic(0);
  await loaded();
  assert.equal(ctx.lastSource.offset,0);
  audio.stopSprintMusic();
});

test('the classic Sprint is available if Carrera cannot decode', async t=>{
  const {audio,ctx,run,hits}=await fixture(t);
  const decode=ctx.decodeAudioData;
  ctx.decodeAudioData=name=>name.endsWith('.mp3') ? Promise.reject(Error('no decoder')) : decode(name);
  audio.configureAudio({sprintGuitar:true});
  audio.startSprintMusic(1);
  await loaded();
  run(3);
  assert.ok(hits.includes('clave.wav') && hits.includes('conga.wav'));
  audio.stopSprintMusic();
});

test('airplane mode switches a cloud voice to an installed Spanish voice and back',async t=>{
  const {audio,browser,speech}=await fixture(t);
  const remote={lang:'es-CO',name:'Colombia',localService:false};
  const local={lang:'es-MX',name:'México',localService:true};
  speech.getVoices=()=>[remote,local];
  browser.navigator.onLine=false;
  audio.speak('¿Cuánto tiempo?');
  assert.equal(speech.last.voice,local);
  browser.navigator.onLine=true;
  audio.speak('Un minuto.');
  assert.equal(speech.last.voice,remote);
});

test('the device voice test uses only local Spanish, even online or when the list changes',async t=>{
  const {audio,speech}=await fixture(t);
  const cloud={name:'Bogotá',lang:'es-CO',localService:false};
  const other={name:'French',lang:'fr-FR',localService:true};
  const local={name:'México',lang:'ES_mx',localService:true};
  speech.getVoices=()=>[other,cloud];
  let failed=0;
  const options={localOnly:true,onError:()=>failed++};
  audio.speak('Hola','normal',options);
  assert.equal(speech.last,undefined);
  assert.equal(failed,1);
  speech.getVoices=()=>[other,cloud,local];
  audio.speak('Hola','normal',options);
  assert.equal(speech.last.voice,local);
  speech.last.onerror({error:'network'});
  assert.equal(failed,2);
  audio.speak('Buenas');
  assert.equal(speech.last.voice,cloud);
  speech.getVoices=()=>{throw Error('blocked')};
  assert.equal(audio.spanishVoice(true),null);
});
