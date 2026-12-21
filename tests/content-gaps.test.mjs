import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectCard, inventory } from '../scripts/content-gaps.mjs';
import { uniqueCards } from '../js/catalog.js';
import { facets } from '../js/taxonomy.js';

test('optional enrichment stays distinct from missing exercise inputs',()=>{
  const card=Object.freeze({id:'a',es:'correr',fr:'courir',example:'Voy a correr.',translation:'Je vais courir.'});
  const meta={pos:'Verbe',category:'Mouvement',tags:['Course']};
  assert.deepEqual(inspectCard(card,meta).needs,['optional-English']);
  assert.deepEqual(inspectCard({...card,translation:' ',en:'run'},meta).needs,['example-pair']);
  assert.deepEqual(inspectCard({...card,en:'run'},{}).needs,['part-of-speech','classification']);
});

test('overlapping views do not multiply missing metadata or force a dialogue',()=>{
  const {summary,cards,views}=inventory();
  assert.equal(summary.senses,uniqueCards.length);
  assert.equal(new Set(cards.map(c=>c.id)).size,cards.length);
  assert.equal(summary.views,facets.length);
  assert.equal(summary.small,views.filter(v=>v.items<5).length);
  assert.ok(views.some(v=>!v.dialogue && !v.missing && v.items>0));
});
