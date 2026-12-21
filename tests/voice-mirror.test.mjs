import test from 'node:test';
import assert from 'node:assert/strict';
import { createMirror } from '../js/voice-mirror.js';

function setup(t) {
  t.mock.timers.enable({apis:['setTimeout']});
  const states = [], recorders = [], tracks = [], players = [], urls = new Map();
  t.mock.method(URL, 'createObjectURL', blob => {
    const url = 'blob:test-' + players.length;
    urls.set(url,blob);
    return url;
  });
  t.mock.method(URL, 'revokeObjectURL', url=>urls.delete(url));
  const devices = {
    getUserMedia(options) {
      assert.deepEqual(options, {audio:true});
      const track = {stop() { this.stopped=true; }};
      tracks.push(track);
      return {getTracks:()=>[track]};
    }
  };
  class MediaRecorder {
    constructor() { recorders.push(this); }
    start() { this.state='recording'; }
    stop() { this.state='inactive'; }
    data(text) { this.ondataavailable({data:new Blob([text],{type:'audio/test'})}); }
  }
  class Audio {
    constructor(url) { this.blob=urls.get(url); players.push(this); }
    play() { return Promise.resolve(); }
    pause() { this.paused=true; }
    removeAttribute(key) { assert.equal(key,'src'); }
    load() {}
  }
  globalThis.window={navigator:{mediaDevices:devices}, MediaRecorder, Audio};
  const mirror = createMirror(change=>states.push(change));
  t.after(()=>{ mirror.dispose(); delete globalThis.window; });
  return {mirror,states,recorders,tracks,players,urls,devices,last:()=>states.at(-1)};
}

test('the microphone is only opened by a request and released before the final chunk',async t=>{
  const {mirror,states,recorders,tracks,players,urls,last}=setup(t);
  assert.equal(tracks.length,0);
  await mirror.start();
  await mirror.start();
  assert.deepEqual(states.map(s=>s.state),['idle','requesting','recording']);
  const [rec]=recorders;
  rec.data('pe');
  mirror.stop();
  assert.equal(tracks[0].stopped,true);
  assert.equal(last().hasTake,false);
  rec.data('rro');
  rec.onstop();
  assert.deepEqual(last(),{state:'idle',hasTake:true,error:''});
  mirror.play();
  assert.equal(last().state,'playing');
  assert.equal(await players[0].blob.text(),'perro');
  assert.equal(players[0].blob.type,'audio/test');
  players[0].onended();
  assert.equal(last().state,'idle');
  assert.equal(urls.size,0);
  mirror.play();
  mirror.dispose();
  assert.ok(players[1].paused);
  assert.equal(urls.size,0);
  mirror.play();
  await mirror.start();
  assert.equal(tracks.length,1);
  assert.equal(players.length,2);
});

test('eight-second cap, empty or interrupted takes and cancellation preserve the last good recording',async t=>{
  const {mirror,recorders,tracks,players,last}=setup(t);
  await mirror.start();
  t.mock.timers.tick(7999);
  assert.ok(!tracks[0].stopped);
  t.mock.timers.tick(1);
  assert.ok(tracks[0].stopped);
  recorders[0].data('pero');
  recorders[0].onstop();
  assert.equal(last().hasTake,true);
  await mirror.start();
  const stale=recorders[1].onstop;
  recorders[1].data('ignore');
  mirror.cancel();
  assert.ok(tracks[1].stopped);
  await mirror.start();
  stale();
  assert.equal(last().state,'recording');
  mirror.stop();
  recorders[2].onstop();
  assert.match(last().error,/vide/);
  await mirror.start();
  recorders[3].onerror();
  assert.ok(tracks[3].stopped);
  await mirror.start();
  mirror.stop();
  t.mock.timers.tick(2000);
  assert.equal(last().state,'idle');
  assert.ok(last().error);
  mirror.play();
  assert.equal(await players[0].blob.text(),'pero');
  mirror.cancel();
  assert.ok(players[0].paused);
});

test('cancellation or disposal while permission is pending releases late streams silently',async t=>{
  const {mirror,devices,states,tracks,recorders,last}=setup(t);
  const original=devices.getUserMedia;
  let first, second;
  devices.getUserMedia=()=>new Promise(resolve=>{first=resolve;});
  const stale=mirror.start();
  mirror.cancel();
  devices.getUserMedia=()=>new Promise(resolve=>{second=resolve;});
  const current=mirror.start();
  first(original({audio:true}));
  await stale;
  assert.equal(last().state,'requesting');
  const count=states.length;
  mirror.dispose();
  second(original({audio:true}));
  await current;
  assert.equal(states.length,count);
  assert.equal(tracks.length,2);
  assert.ok(tracks.every(track=>track.stopped));
  assert.equal(recorders.length,0);
});

test('unsupported, permission denied, capture and playback failures recover locally',async t=>{
  const {devices,mirror,last,tracks,recorders,players,urls}=setup(t);
  const original=devices.getUserMedia;
  devices.getUserMedia=undefined;
  await mirror.start();
  assert.match(last().error,/indisponible/);
  devices.getUserMedia=()=>Promise.reject(new DOMException('private detail','NotAllowedError'));
  await mirror.start();
  assert.match(last().error,/bloqué/);
  devices.getUserMedia=original;
  const Recorder=window.MediaRecorder;
  window.MediaRecorder=class {constructor(){throw Error();}};
  await mirror.start();
  assert.ok(tracks[0].stopped);
  assert.match(last().error,/impossible/);
  window.MediaRecorder=Recorder;
  await mirror.start();
  mirror.stop();
  recorders[0].data('carro');
  recorders[0].onstop();
  window.Audio.prototype.play=()=>Promise.reject(Error());
  mirror.play();
  await Promise.resolve();
  assert.match(last().error,/Lecture/);
  assert.ok(last().hasTake && players[0].paused);
  assert.equal(urls.size,0);
});
