import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { pairs, soundFor, listeningRound } from '../js/pronunciation.js';
import { suggestions } from '../js/search-index.js';

test('contrast uses only an intervocalic r or rr',()=>{
  assert.equal(soundFor('El PERRO'),1);
  assert.equal(soundFor('pero'),0);
  assert.equal(soundFor('María'),0);
  for(const word of ['rojo','el río','verde','amor','enredo','carta']) assert.equal(soundFor(word),null,word);
  for (const pair of pairs) assert.deepEqual(pair.map(([key])=>soundFor(key)),[0,1]);
});

test('all six models exist offline and both transfer pairs include French and Spanish',async()=>{
  const sw=await readFile(new URL('../sw.js',import.meta.url),'utf8');
  for (const [i,pair] of pairs.entries()) for(const [key,fr,phrase,translation] of pair) {
    const path='assets/sounds/rr/'+key+'.wav';
    const data=await readFile(new URL('../'+path,import.meta.url));
    assert.ok(sw.includes("'"+path+"'"));
    assert.equal(data.toString('ascii',0,4),'RIFF');
    assert.equal(data.readUInt32LE(24),24000);
    assert.ok(data.length>16000 && data.length<54000);
    assert.ok(fr);
    if(i) assert.ok(phrase.toLowerCase().includes(key) && translation);
  }
});

test('four listening turns share one voice and balance both targets in different orders',()=>{
  const first=listeningRound(()=>0);
  const second=listeningRound(()=>.99);
  assert.notDeepEqual(first,second);
  for(const turns of [first,second]) assert.deepEqual(turns.sort(),[0,0,1,1]);
});

test('pronunciation can be found in search without losing the word destination',()=>{
  for(const query of ['prononciation','pronunciación','pronunciation','r roulé','rr','pero perro']) {
    assert.equal(suggestions(query)[0]?.kind,'sounds',query);
  }
  assert.equal(suggestions('pero')[0]?.kind,'topic');
});
