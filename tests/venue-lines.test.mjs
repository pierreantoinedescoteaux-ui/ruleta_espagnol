import { test } from 'node:test';
import assert from 'node:assert/strict';
import { baseTopics, topics } from '../js/catalog.js';
import { venueLines } from '../js/venue-lines.js';
import { sentenceTarget } from '../js/free-engine.js';
import { checkWord } from '../js/review.js';

for (const [slug,index] of [['gym',18],['salsa',16]]) {
  const rows = venueLines(slug);
  test(slug+' • two distinct conversations for each original card', ()=>{
    const items = baseTopics[index].items;
    items.forEach((card,i)=>assert.equal(topics[index].items[i],card));
    assert.deepEqual(new Set(rows.map(r=>r.headword)),new Set(items.map(c=>c.es)));
    for (const card of items) {
      const matches=rows.filter(r=>r.headword===card.es);
      for (const key of ['frame','reply','fr']) {
        assert.ok(new Set(matches.map(r=>r[key])).size>=2,card.es+' '+key);
      }
    }
    assert.equal(new Set(rows.map(r=>r.fr)).size,rows.length);
    assert.equal(new Set(rows.map(r=>r.es)).size,rows.length);
  });
  test(slug+' • gap and full including accepted alternatives', ()=>{
    for (const row of rows) {
      const {es,fr,answer,before,after,options,alternatives=[],reply,replyFr,aim}=row;
      assert.equal(es,before+answer+after);
      assert.equal(options.length,4);
      assert.equal(new Set(options).size,4);
      assert.deepEqual(options.filter(value=>checkWord(value,{es:answer})==='exact'),[answer]);
      for (const value of [es,...alternatives]) {
        assert.equal(sentenceTarget(row,value),value);
        assert.doesNotMatch(value,/@|\b(?:a|de) el\b| {2}/);
        assert.equal(value.split('¿').length,value.split('?').length);
      }
      for (const option of options) {
        assert.doesNotMatch(before+option+after,/\b(?:a|de) el\b| {2}/);
      }
      for (const text of [fr,reply,replyFr,aim]) {
        assert.ok(text);
        assert.doesNotMatch(text,/@|undefined|\b(?:de le|à le)\b| {2}/);
      }
    }
  });
}

test('Keep the two descanso senses separate and use contextual grammar', ()=>{
  const gym=venueLines('gym'), salsa=venueLines('salsa');
  assert.equal(gym.find(r=>r.headword==='el descanso').fr,'Combien de temps dure le repos ?');
  assert.equal(salsa.find(r=>r.headword==='el descanso').fr,'À quelle heure commence la pause ?');
  assert.ok(gym.some(r=>r.fr==='Tu viens t’entraîner demain ?' && r.es==='¿Vienes a entrenar mañana?'));
  const partner=salsa.find(r=>r.headword==='la pareja de baile');
  assert.equal(partner.es,'¿Cuándo cambiamos de pareja de baile?');
  assert.equal(sentenceTarget(partner,'cuando cambiamos de pareja de baile'),partner.es);
  assert.equal(sentenceTarget(partner,'¿Cuándo cambiamos de pareja?'),'¿Cuándo cambiamos de pareja?');
  assert.equal(sentenceTarget(partner,'¿Cuándo cambiamos de grupo?'),partner.es);
  assert.deepEqual(venueLines('unknown'),[]);
});
