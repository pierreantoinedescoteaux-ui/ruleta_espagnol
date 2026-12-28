import {test} from 'node:test';
import assert from 'node:assert/strict';
import {checkPack} from '../js/speech-packs.js';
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
