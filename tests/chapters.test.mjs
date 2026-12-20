import assert from 'node:assert/strict';
import { chapters } from '../js/chapters.js';
import { VERBS, TENSES, SUBJECTS } from '../js/verbs.js';
import { conjugate } from '../js/conjugate.js';

assert.deepEqual(chapters.map(({ name, xp }) => [name, xp]), [
  ['Valle de Cocora', 0], ['Salento', 150], ['Cali', 400],
  ['Medellín', 800], ['Cartagena', 1500],
]);

// Expected answers are in story order, independent of the conjugation engine.
const expected = [
  'tienes', 'estoy', 'puede', 'seguimos',
  'hiciste', 'caminé', 'viste', 'encontramos',
  'quieres', 'voy a pedir', 'prefiere', 'trae',
  'compraste', 'compré', 'pagaste', 'di',
  'vas a hacer', 'vamos a salir', 'van a venir', 'vamos a llegar',
  'estuvo', 'escuchamos', 'bailaste', 'volví',
  'van', 'buscamos', 'sabe', 'deben',
  'pasaron', 'visitamos', 'conociste', 'hablé',
  'van a salir', 'vamos a tomar', 'vas a llevar', 'voy a traer',
  'comieron', 'pedimos', 'volverás', 'viajaré',
];
const seen = new Set();
for (const { lessons } of chapters) {
  assert.equal(lessons.length, 2);
  for (const { title, tip, cards } of lessons) {
    assert.ok(title && tip);
    assert.equal(cards.length, 4);
    for (const { inf, tense, s, before, after, fr, vocabulary } of cards) {
      const verb = VERBS.find(v => v.inf === inf);
      const subject = SUBJECTS.find(p => p.s === s);
      assert.ok(verb && subject && TENSES[tense], title);
      const form = conjugate(verb, tense)[subject.f];
      assert.equal(form, expected[seen.size], title);
      seen.add([inf, tense, subject.f].join('|'));
      const es = before + (before === '' || before === '¿' ? form[0].toUpperCase() + form.slice(1) : form) + after;
      assert.match(es, /^¿?\p{Lu}.*[?.]$/u, es);
      assert.doesNotMatch(es, / {2}| [?.]$/);
      assert.equal(es.startsWith('¿'), es.endsWith('?'), es);
      assert.equal(es.endsWith('?'), fr.endsWith(' ?'), fr);
      assert.match(fr, /^\p{Lu}.*[?.]$/u);
      assert.match(vocabulary, /^.+ = .+$/);
      assert.ok(es.toLowerCase().includes(vocabulary.split(' = ')[0].toLowerCase()), es);
    }
  }
}
assert.equal(seen.size, 40);
console.log('All 40 chapter cards use distinct valid forms and bilingual cues.');
