import test from 'node:test';
import assert from 'node:assert/strict';
import { topics, places, uniqueCards } from '../js/catalog.js';
import { setupStars, keyFor, saved, normalizeSaved } from '../js/stars.js';
import { groups } from '../js/lexicon-data.js';
import { grammarGroups } from '../js/grammar-groups.js';
import { wordGroups } from '../js/word-building.js';
import { vocabGroups } from '../js/vocab.js';
import { cafe } from '../js/cafe-data.js';

test('existing theme indices are stable and the gym is appended', () => {
  const original = [...groups, ...grammarGroups, ...wordGroups, ...vocabGroups, cafe];
  original.forEach((group, i) => assert.equal(topics[i], group));
  const gym = places[3].group;
  assert.equal(topics[original.length], gym);
  assert.ok(gym.intro);
  assert.ok(gym.items.every(item => item.tip));
});

test('every venue card is available under its original key exactly once', () => {
  const cards = new Map(uniqueCards.map(item => [keyFor(item), item]));
  assert.equal(cards.size, uniqueCards.length);
  for (const place of places) {
    for (const item of place.group.items) assert.equal(cards.get(keyFor(item)), item);
  }
});

test('old gym saves reappear once, preserving unknown storage entries', () => {
  const keys = [
    ['el gimnasio','la salle de sport'], ['entrenar','s’entraîner'],
    ['la máquina','la machine'], ['la serie','la série'], ['las pesas','les poids'],
    ['la caminadora','le tapis de course'], ['la mancuerna','l’haltère'],
    ['la repetición','la répétition'], ['el descanso','le repos'], ['la toalla','la serviette'],
  ].map(pair => JSON.stringify(pair));
  const state = { saved: [...keys, keys[1], 'unknown'] };
  setupStars(state, () => assert.fail('Reading favorites must not rewrite storage'));
  assert.deepEqual(uniqueCards.filter(saved).map(keyFor), keys);
  assert.deepEqual(state.saved, [...keys, 'unknown']);
});

test('café and vocabulary stars share canonical IDs before and after import', () => {
  for (const id of ['cafe.tinto', 'cafe.cuenta', 'cafe.propina']) {
    const card = cafe.items.find(item => item.id === id);
    const other = topics.flatMap(g => g.items).find(item => !item.id && item.es === card.es && item.fr === card.fr);
    const legacy = JSON.stringify([other.es, other.fr]);
    assert.equal(keyFor(other), id);
    assert.deepEqual(uniqueCards.filter(item => keyFor(item) === id), [card]);
    const state = { saved: [legacy, id, 'unrelated'] };
    setupStars(state, () => {});
    assert.deepEqual(state.saved, [id, 'unrelated']);
    assert.ok(saved(other) && saved(card));
    state.saved = [legacy];
    assert.ok(saved(other) && saved(card));
    assert.deepEqual(normalizeSaved(state.saved), [id]);
  }
});

test('venue mini-lessons cover each original group with minimal repetition', () => {
  assert.deepEqual(places.map(place => place.rounds.length), [4, 3, 2, 2]);
  for (const { group, verbFr, rounds } of places) {
    assert.ok(verbFr.trim());
    assert.equal(rounds.length, Math.ceil(group.items.length / 5));
    assert.equal(new Set(rounds.map(round => round.title)).size, rounds.length);
    for (const { title, items } of rounds) {
      assert.ok(title.trim());
      assert.equal(items.length, 5);
      assert.equal(new Set(items.map(keyFor)).size, 5);
      for (const item of items) assert.ok(group.items.includes(item));
    }
    const cards = rounds.flatMap(round => round.items);
    for (const item of group.items) {
      const count = cards.filter(card => card === item).length;
      assert.ok(count === 1 || count === 2, item.es);
    }
  }
});
