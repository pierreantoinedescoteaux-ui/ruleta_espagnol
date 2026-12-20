import test from 'node:test';
import assert from 'node:assert/strict';
import { topics, uniqueCards } from '../js/catalog.js';
import { keyFor } from '../js/stars.js';
import { directions } from '../js/directions.js';
import { collections, metadata } from '../js/taxonomy.js';

const card = (es, fr) => uniqueCards.find(item => item.es === es && (!fr || item.fr === fr));

test('every catalog card and its saved aliases have a grammar type and a specific meaning', () => {
  const canonical = new Map(uniqueCards.map(item => [keyFor(item), item]));
  for (const { title, items } of topics) {
    for (const item of items) {
      const data = metadata(item);
      assert.deepEqual(data, metadata(canonical.get(keyFor(item))));
      const { pos, family, category, tags } = data;
      assert.ok(pos && family && category && category !== family, item.es);
      assert.notEqual(family, 'Vocabulaire', 'Add a semantic category for ' + item.es);
      assert.ok(tags.includes(title));
      assert.equal(tags.length, new Set(tags).size);
      assert.deepEqual(metadata({ ...item }), data);
    }
  }
});

test('grammar type and situations are independent', () => {
  for (const [es, pos, tag] of [
    ['la rodilla', 'Nom', 'Course à pied'],
    ['entrenar', 'Verbe', 'Gym'],
    ['¿Te animas?', 'Expression', 'Course à pied'],
    ['cansada', 'Adjectif', 'Émotions'],
    ['sin', 'Préposition', 'Café'],
    ['llegar', 'Verbe', 'Transports'],
    ['el colibrí', 'Nom', 'Plein air'],
    ['bailar', 'Verbe', 'Danse'],
  ]) {
    const data = metadata(card(es));
    assert.equal(data.pos, pos, es);
    assert.ok(data.tags.includes(tag), es);
  }
  assert.equal(metadata(card('la')).pos, 'Pronom');
  assert.equal(metadata(card('la pierna')).pos, 'Nom');
  assert.equal(metadata(card('viajaría')).pos, 'Verbe conjugué');
  assert.equal(metadata(card('el tucán')).category, 'Oiseaux');
  assert.equal(metadata(card('el jaguar')).category, 'Mammifères');
});

test('distinct meanings of descanso keep separate venue tags', () => {
  const pause = metadata(card('el descanso', 'la pause'));
  const repos = metadata(card('el descanso', 'le repos'));
  assert.ok(pause.tags.includes('Salsa') && !pause.tags.includes('Gym'));
  assert.ok(repos.tags.includes('Gym') && !repos.tags.includes('Salsa'));
  repos.tags.push('test');
  assert.ok(!metadata(card('el descanso', 'le repos')).tags.includes('test'));
});

test('collections reuse canonical cards across topics with unambiguous quizzes in both directions', () => {
  const ids = new Set();
  const titles = new Set(topics.map(g => g.title));
  for (const { id, title, intro, aliases, items } of collections) {
    assert.match(id, /^[a-z]+(?:-[a-z]+)*$/);
    assert.ok(!ids.has(id) && !titles.has(title));
    ids.add(id);
    titles.add(title);
    assert.ok(intro && aliases.length && aliases.every(a => a.trim()));
    assert.ok(items.length >= 4);
    assert.equal(new Set(items.map(keyFor)).size, items.length);
    assert.ok(items.every(item => uniqueCards.includes(item)));
    const available = directions(items);
    for (const [a, b] of [['es', 'fr'], ['fr', 'es']]) {
      assert.ok(available.some(([from, to]) => from === a && to === b), title);
    }
  }
  for (const id of ['emotions', 'plein-air', 'course', 'mouvement']) assert.ok(ids.has(id));
  const motion = collections.find(group => group.id === 'mouvement');
  assert.ok(motion.items.every(item => metadata(item).pos === 'Verbe'));
  const running = collections.find(group => group.id === 'course');
  assert.ok(new Set(running.items.map(item => metadata(item).pos)).size >= 3);
});
