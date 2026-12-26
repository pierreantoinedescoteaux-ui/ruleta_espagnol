import test from 'node:test';
import assert from 'node:assert/strict';
import {uniqueCards} from '../js/catalog.js';
import {wordLinks,pairIntroductions} from '../js/word-links.js';
import {unitPath} from '../js/unit-path.js';
import {load} from '../js/store.js';
import {selectBatch} from '../js/guided-pass.js';
import {variants} from '../js/phrase-variants.js';
import {observe} from '../js/review.js';

const get=es=>uniqueCards.find(c=>c.es===es);

test('Discovery shows sense-specific accepted equivalents, with no progress for browsing',()=>{
  const st=load(),before=structuredClone(st);
  for(const [es,alt] of [['comprender','entender'],['el morral','la mochila']]){
    const card=get(es),links=wordLinks(card,st);
    assert.ok(links.synonyms.some(c=>c.es===alt));
    assert.ok(variants(card.es,card.fr).includes(alt));
  }
  assert.ok(!variants('comprender','comprendre (inclure)').includes('entender'));
  assert.ok(!variants('ir','aller').includes('llegar'));
  assert.ok(wordLinks(get('llegar'),st).pairs.some(c=>c.es==='ir'));
  assert.deepEqual(st,before);
});

test('Contrasting introductions keep filters, learned cards and quotas intact',()=>{
  const st=load(),pool=['ir','cerrar','comprar','bajar','venir','subir','llegar','vender'].map(get);
  const paired=pairIntroductions(pool);
  assert.deepEqual(paired.slice(0,3).map(c=>c.es),['ir','venir','llegar']);
  assert.deepEqual(new Set(paired),new Set(pool));
  assert.deepEqual(pairIntroductions([{es:'ir',fr:'fonctionner'},pool[2],pool[4]]).map(c=>c.es),['ir','comprar','venir']);
  st.settings.reviewShare=0;
  observe(st,get('venir'),'known');
  const batch=selectBatch(st,{cards:pool});
  assert.equal(batch[0].es,'ir');
  assert.equal(batch[1].es,'llegar');
  assert.ok(!batch.includes(get('venir')));
});

test('From the first chapter, numbers come before telling the time',()=>{
  assert.deepEqual(unitPath(load()).slice(0,4).map(u=>u.id),['theme-11','theme-0','theme-27','theme-26']);
});
