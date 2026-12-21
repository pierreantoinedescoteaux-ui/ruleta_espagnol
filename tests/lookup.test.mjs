import test from 'node:test';
import assert from 'node:assert/strict';
import { lookupWords } from '../js/lookup-index.js';
import { uniqueCards } from '../js/catalog.js';
import { lookup } from '../js/dictionary.js';

const search = (q,cards=[]) => lookupWords(q,cards.concat(uniqueCards),lookup(q));

test('Toucan searches the three available languages, including multiword phrases',()=>{
  for (const term of ['hummingbird','colibri','colibrí','le colibri','the hummingbird']) {
    const [row] = search(term);
    assert.equal(row.card.es,'el colibrí',term);
    assert.equal(row.source,'lexicon');
  }
  assert.equal(search('tapis de course')[0].card.es,'la caminadora');
  assert.equal(search('black coffee')[0].card.es,'un tinto');
  assert.equal(search('feet')[0].card.es,'el pie');
});

test('existing cards retain priority and homonyms keep their own meanings',()=>{
  const card = {id:'mine-123456',es:'carro',fr:'voiture',en:'car'};
  const other = {es:'carro',fr:'charrette'};
  const rows = lookupWords('carro',[card],[{es:'carro',fr:'voiture'},other]);
  assert.deepEqual(rows.map(r=>r.source),['personal','dictionary']);
  assert.equal(rows[1].card,other);
  assert.equal(search('car',[card])[0].card,card);
});

test('dictionary headwords beat partial card results and ñ stays distinct',()=>{
  assert.equal(search('mochila')[0].card.es,'la mochila');
  const [row] = lookupWords('mochila',[{es:'mi mochila roja',fr:'mon sac rouge'}],lookup('mochila'));
  assert.equal(row.source,'dictionary');
  assert.equal(row.card.es,'mochila');
  assert.deepEqual(lookupWords('ano',[{es:'año',fr:'année'}]),[]);
  assert.deepEqual(search(' ! '),[]);
  assert.ok(search('ca').length<=8);
});

test('English action cues include both senses of be and stay separate from personal cards',()=>{
  for (const [cue,word] of [['treadmill','la caminadora'],['to run','correr'],['running shoes','los tenis de correr'],['fear','el miedo'],['to hear','oír']]){
    assert.equal(search(cue)[0].card.es,word);
  }
  assert.deepEqual(new Set(search('to be').filter(r=>r.score===0).map(r=>r.card.es)),new Set(['estar','ser']));
  assert.deepEqual(lookupWords('take',[{id:'mine-abc',es:'tomar',fr:'prendre le pouvoir'}]),[]);
});
