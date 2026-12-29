import {test} from 'node:test';
import assert from 'node:assert/strict';
import {checkPack,installPack} from '../js/speech-packs.js';
import {captureAnswer} from '../js/mic.js';

test('prefer an installed same-language pack over another download, respecting dialect order',async()=>{
  const visited=[];
  const Rec={available:async ({langs,processLocally})=>{
    assert.equal(processLocally,true);
    visited.push(...langs);
    return langs[0]==='es-CO'?'downloadable':'available';
  }};
  assert.deepEqual(await checkPack(Rec,'es-CO'),{state:'available',lang:'es-MX'});
  assert.ok(visited.every(lang=>lang.startsWith('es')));
  for(const lang of ['es-CO','fr-CA','en-US']){
    assert.deepEqual(await checkPack({available:async()=>'available'},lang),{state:'available',lang});
  }
});

test('differentiate unsupported, masked, blocked, in progress and timed out checks',async t=>{
  assert.equal((await checkPack(null,'es-CO')).state,'absent');
  for(const rec of [{},{available:async()=>{throw Error('denied')}},{available:async()=>null}]){
    assert.equal((await checkPack(rec,'es-CO')).state,'unknown');
  }
  for(const state of ['downloadable','downloading','unavailable']){
    assert.equal((await checkPack({available:async()=>state},'es-CO')).state,state);
  }
  t.mock.timers.enable({apis:['setTimeout']});
  const check=checkPack({available:()=>new Promise(()=>{})},'es-CO');
  t.mock.timers.tick(3001);
  assert.equal((await check).state,'unknown');
});

test('offline lessons select local dictation, ignore late checks and preserve online defaults',async t=>{
  globalThis.window={navigator:{onLine:false}};
  t.after(()=>delete globalThis.window);
  let calls=[], errors=[];
  class Rec{
    processLocally=false;
    static async available({langs}){return langs[0]==='es-ES'?'available':'unavailable'}
    start(){calls.push(this)}
    abort(){}
  }
  const make=()=>captureAnswer({Recognition:Rec,lang:'es-CO',usable:()=>true,canRetry:()=>false,
    submit:()=>assert.fail(),fail:e=>errors.push(e)});
  const cancelled=make();
  cancelled.start();
  cancelled.abort();
  const active=make();
  active.start();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(calls.length,1);
  assert.equal(calls[0].processLocally,true);
  assert.equal(calls[0].lang,'es-ES');
  calls[0].onerror({error:'service-not-allowed'});
  active.abort();
  assert.deepEqual(errors,['local-unavailable']);
  window.navigator.onLine=true;
  const online=make();
  online.start();
  assert.equal(calls[1].processLocally,false);
  assert.equal(calls[1].lang,'es-CO');
  online.abort();
});

test('one unresponsive dialect does not mask a local pack and denied checks stay distinct',async t=>{
  const denied=()=>{throw new DOMException('blocked','NotAllowedError')};
  assert.equal((await checkPack({available:denied},'es-CO')).state,'blocked');
  t.mock.timers.enable({apis:['setTimeout']});
  const check=checkPack({available:({langs:[lang]})=>{
    if(lang==='es')return new Promise(()=>{});
    if(lang==='es-MX')return 'available';
    return 'downloadable';
  }},'es-CO');
  await Promise.resolve();
  t.mock.timers.tick(3001);
  assert.deepEqual(await check,{state:'available',lang:'es-MX'});
});

test('installation stays in the tap, handles permission, network, timeout and ambiguous results',async t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  let calls=[];
  const install=result=>installPack({install:options=>{calls.push(options);return result();}},'es-MX');
  const first=install(()=>{throw new DOMException('blocked','NotAllowedError')});
  assert.deepEqual(calls,[{langs:['es-MX'],processLocally:true}]);
  assert.equal(await first,'blocked');
  assert.equal(await install(()=>Promise.reject(new DOMException('offline','NetworkError'))),'interrupted');
  assert.equal(await install(()=>false),'declined');
  assert.equal(await install(()=>true),'requested');
  const waiting=install(()=>new Promise(()=>{}));
  t.mock.timers.tick(120001);
  assert.equal(await waiting,'timeout');
  assert.equal(calls.length,5);
});

function lesson(t,online,state='available'){
  globalThis.window={navigator:{onLine:online}};
  const sessions=[],errors=[],answers=[],retries=[];
  class Rec{
    processLocally=false;
    static available({langs:[lang]}){return lang==='es-MX'?state:'unavailable'}
    static install(){assert.fail('A lesson must never install a download')}
    start(){sessions.push(this)}
    abort(){}
  }
  const turn=captureAnswer({Recognition:Rec,lang:'es-CO',usable:()=>true,canRetry:()=>true,
    onLocalRetry:()=>retries.push(true),submit:([text])=>answers.push(text),fail:error=>errors.push(error)});
  t.after(()=>{turn.abort();delete globalThis.window;});
  turn.start();
  return {turn,sessions,errors,answers,retries};
}

const flush=()=>new Promise(resolve=>setImmediate(resolve));
test('a network outage can happen while online, retry once locally without leaking stale speech',async t=>{
  const {sessions,answers,retries,errors}=lesson(t,true);
  sessions[0].onerror({error:'network'});
  sessions[0].onend();
  await flush();
  assert.deepEqual(sessions.map(r=>[r.lang,r.processLocally]),[['es-CO',false],['es-MX',true]]);
  sessions[0].onresult({results:[[{transcript:'stale'}]]});
  sessions[1].onresult({results:[[{transcript:'hola'}]]});
  assert.deepEqual(answers,['hola']);
  assert.equal(retries.length,1);
  assert.deepEqual(errors,[]);
});

test('network errors during local recovery cannot loop or force a remote attempt',async t=>{
  const {sessions,answers,errors}=lesson(t,true);
  sessions[0].onerror({error:'network'});
  await flush();
  sessions[1].onerror({error:'network'});
  await flush();
  assert.equal(sessions.length,2);
  assert.deepEqual(errors,['local-unavailable']);
  assert.deepEqual(answers,[]);
});

test('leaving during the local check cancels recovery without a new microphone request',async t=>{
  const {turn,sessions,answers,retries}=lesson(t,true);
  sessions[0].onerror({error:'network'});
  turn.abort();
  await flush();
  assert.equal(sessions.length,1);
  assert.equal(retries.length,0);
  assert.deepEqual(answers,[]);
});

test('an interrupted utterance is never spliced into a new local attempt',async t=>{
  const {sessions,errors,answers}=lesson(t,true);
  sessions[0].onspeechstart();
  sessions[0].onerror({error:'network'});
  await flush();
  assert.equal(sessions.length,1);
  assert.deepEqual(errors,['network']);
  assert.deepEqual(answers,[]);
});

for(const [state,error] of [['downloadable','local-missing'],['downloading','local-downloading'],['unavailable','local-unavailable']]){
  test('offline practice avoids requesting the microphone when a pack is '+state,async t=>{
    const {sessions,errors,answers}=lesson(t,false,state);
    await flush();
    assert.equal(sessions.length,0);
    assert.deepEqual(errors,[error]);
    assert.deepEqual(answers,[]);
  });
}
