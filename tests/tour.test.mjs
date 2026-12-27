import {test} from 'node:test';
import assert from 'node:assert/strict';
import {load, importData, exportData} from '../js/store.js';
import {route, paints, restoreTour, travel, trip, distanceTo} from '../js/tour.js';
import {updateAlbum} from '../js/postcards.js';
import {readFileSync, existsSync} from 'node:fs';

test('legacy profile has a fresh route and all its earned paints, no retroactive discoveries',()=>{
  const s=load();
  s.xp=10400;
  delete s.tour;
  const old=importData(exportData(s));
  assert.equal(old.xp,10400);
  assert.equal(trip(old).remaining,15);
  assert.equal(trip(old).cargo,undefined);
  assert.equal(trip(old).discovery,false);
  assert.ok(paints.every(p=>p.xp<=old.xp));
  old.xp+=14;
  assert.equal(trip(importData(exportData(old))).remaining,1);
  old.xp++;
  assert.equal(trip(old).cargo.gift,'drum');
});

test('exact thresholds, multiple stops at once, night circuit and repeat reads',()=>{
  let s=load();
  assert.equal(trip(s).fraction,0);
  for(let i=0;i<24;i++){
    s.xp=distanceTo(i)-1;
    assert.equal(trip(s).remaining,1);
    assert.equal(trip(s).arrivals,i);
    s.xp++;
    const run=trip(s);
    assert.equal(run.arrivals,i+1);
    assert.equal(run.remaining,40);
    assert.equal(run.fraction,0);
    assert.equal(run.night,Math.floor((i+1)/6)%2===1);
    assert.equal(run.latest.id,route[i%route.length].id);
    assert.equal(run.discovery,true);
    s.tour.read=run.arrivals;
    s=importData(exportData(s));
    assert.equal(trip(s).discovery,false);
  }
  assert.equal(travel(800,700).arrivals,3);
});

test('paint, pin, hide and detach change only display, with no extra XP, stamps or evidence',()=>{
  const s=load();
  s.xp=257;
  updateAlbum(s);
  const {tour,...before}=structuredClone(s);
  Object.assign(s.tour,{paint:'pitaya',pin:'salento',quiet:true,read:7});
  const round=importData(exportData(s));
  assert.deepEqual(round.tour,s.tour);
  assert.equal(trip(round).cargo.gift,'coffee');
  assert.equal(trip(round).latest.gift,'drum');
  round.tour.pin='';
  assert.equal(trip(round).cargo.gift,'drum');
  assert.deepEqual(updateAlbum(round),[]);
  const {tour:unused,...after}=round;
  assert.deepEqual(after,before);
});

test('corrupt or locked cosmetic values do not unlock anything or spoil a backup',()=>{
  assert.deepEqual(restoreTour({origin:-1,paint:'laguna',pin:'bogota',quiet:'yes',read:200},49),
    {origin:49,paint:'mango',pin:'',quiet:false,read:0});
  assert.equal(restoreTour({origin:0,paint:'laguna'},50).paint,'laguna');
  assert.equal(restoreTour({origin:0,pin:'salento'},94).pin,'');
  assert.equal(restoreTour({origin:0,pin:'salento'},95).pin,'salento');
  assert.equal(restoreTour({origin:1e50,paint:'../x'},200).origin,200);
  assert.deepEqual(restoreTour(null),load().tour);
});

test('every city, souvenir and paint has a unique asset ready offline',()=>{
  const cache=readFileSync('sw.js','utf8');
  const files=[...route.flatMap(r=>['cities/'+r.id,'tour/'+r.gift]),...paints.map(p=>'tour/'+p.id)];
  assert.equal(new Set(files).size,15);
  for(const id of files){
    const f='assets/'+id+'.webp';
    assert.ok(existsSync(f)&&cache.includes(f),f);
  }
});
