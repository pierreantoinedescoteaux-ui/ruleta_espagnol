import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load, exportData, importData } from '../js/store.js';
import { recordWord, observe } from '../js/review.js';
import { keyFor } from '../js/stars.js';
import { wordPool } from '../js/goal-words.js';
import { validAlbum, collect, pin, backdrop, stamp } from '../js/souvenirs.js';
import { campaign, places, updateAlbum, metrics, remaining, stops } from '../js/postcards.js';

const day='2026-07-25';
const state=()=>{const s=load();updateAlbum(s);return s};
function evidence(st){const {album,...all}=st;return structuredClone(all)}

test('rules and skins can change independently without spending XP or undoing a souvenir',()=>{
  const s=state(),b=s.album;
  assert.deepEqual(b.earned,['pueblo']);
  assert.equal(stamp(b,'salento',0,day),false);
  assert.equal(pin(b,'salento'),false);
  for(const [xp,additions] of [[4,[]],[5,['mariposa']],[199,[]],[200,['cartagena']],[201,[]]]){
    s.xp=xp;
    const before=evidence(s);
    assert.deepEqual(updateAlbum(s),additions);
    assert.deepEqual(evidence(s),before);
  }
  const skins=[{id:'pueblo'},{id:'cartagena',image:'another view'}];
  assert.equal(backdrop(b,skins).image,'another view');
  assert.equal(pin(b,'pueblo'),true);
  assert.equal(backdrop(b,skins).id,'pueblo');
  assert.equal(pin(b,''),true);
  const newRules=campaign.map(r=>r.metric==='xp'?{...r,target:9001}:r);
  assert.deepEqual(collect(b,newRules,metrics(s)),[]);
  assert.equal(backdrop(b,skins).id,'cartagena');
  assert.equal(backdrop(b,skins.slice(0,1)).id,'pueblo');
  assert.equal(s.xp,201);
});

test('two topical rewards use actual bilingual wins. No incidental, guided, self-placement, or duplicate credit',()=>{
  const s=state();
  assert.equal(remaining(s,'cafe').length,14);
  assert.equal(remaining(s,'sport').length,14);
  const [c,a,b]=remaining(s,'cafe');
  for(const flag of ['mention','shown','known','mastered'])observe(s,c,flag);
  for(const result of ['guided','miss','help','corrected'])recordWord(s,c,result);
  recordWord(s,[...wordPool(s,['coffee']).values()].find(c=>c.es==='la salsa'),'seen');
  recordWord(s,{es:c.es,fr:'une autre acception'},'recalled');
  assert.equal(metrics(s).cafe,0);
  for(const result of ['seen','seen','recalled'])recordWord(s,c,result);
  recordWord(s,{...c,catalogKey:keyFor(c),id:'mine-one'},'seen');
  assert.equal(metrics(s).cafe,1);
  recordWord(s,a,'recalled');
  assert.deepEqual(updateAlbum(s),[]);
  recordWord(s,b,'seen');
  assert.deepEqual(updateAlbum(s),['salento']);
  const sport=remaining(s,'sport');
  for(const card of sport.slice(0,4))recordWord(s,card,'seen');
  assert.equal(stops(s).find(r=>r.id==='medellin').open,false);
  recordWord(s,sport[4],'recalled');
  assert.deepEqual(updateAlbum(s),['medellin']);
  assert.equal(remaining(s,'sport').length,9);
  // A lapse can affect scheduling. The artwork is permanent.
  recordWord(s,sport[4],'miss');
  assert.deepEqual(updateAlbum(s),[]);
  assert.ok(s.album.earned.includes('medellin'));
  assert.ok(stops(s).find(r=>r.id==='medellin').open);
});

test('four unique postcards reveal the candle festival exactly once, optional hunts stay separate',()=>{
  const s=state();
  s.xp=200;
  for(const key of ['cafe','sport'])for(const c of remaining(s,key).slice(0,5))recordWord(s,c,'seen');
  updateAlbum(s);
  const before=evidence(s);
  for(const r of stops(s).slice(0,4)){
    assert.equal(stamp(s.album,r.id,1,day),false);
    assert.equal(stamp(s.album,r.id,0,'2026-02-30'),false);
    for(let k=0;k<places[r.id].clues.length;k++){
      assert.ok(stamp(s.album,r.id,k,day));
      assert.equal(stamp(s.album,r.id,k,day),false);
      assert.deepEqual(updateAlbum(s),r.id==='cartagena' && !k ? ['velitas'] : []);
    }
  }
  assert.ok(validAlbum(s.album));
  assert.deepEqual(evidence(s),before);
  assert.equal(backdrop(s.album,stops(s)).id,'velitas');
  for(const p of Object.values(places))for(const [es,fr,...boxes] of p.clues){
    assert.ok(es && fr && boxes.length);
    for(const [x,y,w,h] of boxes)assert.ok(x>0 && x<100 && y>0 && y<100 && w>0 && h>0);
  }
});

test('existing evidence is honoured quietly. Backup keeps pins, rejects invalid marks, clears prior album on legacy import',()=>{
  const old=load();delete old.album;old.xp=500;
  for(const c of remaining(old,'cafe').slice(0,3))recordWord(old,c,'recalled');
  const s=importData(exportData(old));
  assert.equal(s.album,null);
  assert.deepEqual(updateAlbum(s),['pueblo','mariposa','salento','cartagena']);
  assert.deepEqual(s.album.fresh,[]);
  assert.equal(backdrop(s.album,stops(s)).id,'pueblo');
  pin(s.album,'salento');stamp(s.album,'pueblo',0,day);
  const copy=importData(exportData(s));
  assert.deepEqual(copy.album,s.album);
  assert.deepEqual(updateAlbum(copy),[]);
  assert.equal(backdrop(copy.album,stops(copy)).id,'salento');
  for(const patch of [{pin:'medellin'},{marks:{medellin:[day]}},{marks:{pueblo:['x']}},
    {fresh:[{}]},{earned:['__proto__']},{latest:'unearned'},{earned:['pueblo','pueblo']}]){
    assert.throws(()=>importData(exportData({...s,album:{...s.album,...patch}})),/Album/);
  }
});
