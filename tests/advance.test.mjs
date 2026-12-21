import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceClock, canAdvance } from '../js/advance.js';

test('a new result has the full configured time, including a default of three seconds',()=>{
  for (const seconds of [undefined,2,3,5,8,12]) {
    const tick = advanceClock();
    const deadline = 100+(seconds ?? 3)*1000;
    assert.deepEqual(tick(100,seconds,false),{fraction:1,due:false});
    assert.equal(tick(deadline-1,seconds,false).due,false);
    assert.deepEqual(tick(deadline,seconds,false),{fraction:0,due:true});
  }
});

test('manual mode never expires, preference changes grant a fresh delay',()=>{
  const tick = advanceClock();
  tick(0,3,false);
  assert.deepEqual(tick(2500,0,false),{fraction:1,due:false});
  assert.equal(tick(20000,0,false).due,false);
  assert.equal(tick(22000,2,false).fraction,1);
  assert.equal(tick(23000,2,false).fraction,.5);
  assert.equal(tick(23500,5,false).fraction,1);
  assert.equal(tick(28500,5,false).due,true);
});

test('speech, background and reading holds exclude elapsed time even without timer ticks',()=>{
  const tick = advanceClock();
  tick(0,3,true);
  assert.equal(tick(8500,3,false).fraction,1);
  assert.equal(tick(9500,3,false).fraction,2/3);
  assert.equal(tick(9550,3,true).due,false);
  assert.equal(tick(99999,3,true).due,false);
  assert.equal(tick(100000,3,false).fraction,2/3);
  assert.equal(tick(101999,3,false).due,false);
  assert.equal(tick(102000,3,false).due,true);
});

test('feedback can advance but choices, celebrations and other actions require a tap',()=>{
  function button(textContent, {advance,hidden=false,disabled=false,stop=false}={}) {
    return {
      textContent,dataset:{advance},disabled,hasAttribute:()=>advance!==undefined,
      closest:selector=>selector.includes('[hidden]')?hidden:{querySelector:()=>stop},
    };
  }
  for (const label of ['Continuer','Continuer →','Phrase suivante','Voir le bilan','Voir mon score'])
    assert.equal(canAdvance(button(label)),true,label);
  for (const label of ['Même sens','À revoir','Rejouer','Partir','Vérifier','Terminer','De mémoire','Continuer · +5'])
    assert.equal(canAdvance(button(label)),false,label);
  for (const attrs of [{advance:'off'},{stop:true},{disabled:true},{hidden:true}])
    assert.equal(canAdvance(button('Continuer',attrs)),false);
  assert.equal(canAdvance(button('Autre exercice',{advance:''})),true);
});

test('instant spoken feedback respects holds and manual advance',()=>{
  const tick=advanceClock();
  assert.equal(tick(0,3,true,true).due,false);
  assert.equal(tick(400,3,false,true).due,true);
  assert.equal(tick(500,0,false,true).due,false);
  assert.equal(tick(600,3,false,false).due,false);
});
