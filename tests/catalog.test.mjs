import { batches } from '../js/learning-batches.js';
import { application, readPlace } from '../js/lesson.js';
import { natureGroups } from '../js/nature.js';
import { metadata } from '../js/taxonomy.js';
import { directions } from '../js/directions.js';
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
  original.forEach((group,i)=>{
    const live=topics[i];
    const additions=batches.filter(b=>b.unit==='theme-'+i && b.kind!=='new');
    if(!additions.length)return assert.equal(live,group);
    assert.deepEqual({...live,items:group.items},group);
    group.items.forEach((card,j)=>assert.equal(live.items[j],card));
    const appended=additions.flatMap(b=>[...b.reuse,...b.cards.map(c=>[c.es,c.fr])]);
    assert.deepEqual(live.items.slice(group.items.length).map(c=>[c.es,c.fr]),appended);
  });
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
  assert.deepEqual(places.map(place => place.rounds.length), [4, 3, 2, 5]);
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

test('new gym visits open social practice, saved equipment and social rounds still resume', () => {
  assert.equal(readPlace({}, 'gym').round, 2);
  assert.equal(readPlace({'round.gym': 99}, 'gym').round, 2);
  for (const cursor of [0,1,2,3,4]) {
    assert.equal(readPlace({'round.gym': cursor}, 'gym').round, cursor);
  }
  assert.deepEqual(places[3].rounds.map(r => r.title), [
    'Repérer le matériel', 'Organiser sa séance', 'Parler de sport', 'Courir ensemble', 'Choisir ses exercices',
  ]);
  for (const index of [2,3,4]) {
    const targets = Array.from({length:5}, (_, n) => application(3, index, n).es);
    assert.deepEqual(new Set(targets), new Set(places[3].rounds[index].items.map(c => c.es)));
  }
});

test('new nature topics support all six quiz directions and bilingual examples', () => {
  const active=topics.slice(19,22);
  assert.deepEqual(active.map(g=>g.items.length),[41,20,54]);
  assert.equal(natureGroups.length, 3);
  for (const [i,group] of active.entries()) {
    const base=natureGroups[i];
    assert.equal(base.items.length,8);
    assert.deepEqual({...group,items:group.items.slice(0,8)},base);
    base.items.forEach((card,j)=>assert.equal(group.items[j],card));
    assert.equal(directions(group.items).length, 6);
    for (const item of group.items) {
      assert.ok(item.example && item.translation && item.tip);
      assert.doesNotMatch(item.example, /\s[?!]/);
      assert.ok(uniqueCards.includes(item));
    }
  }
});

test('earlier music placement preserves the four original dance meanings and categories',()=>{
  for(const es of ['la salsa','la cumbia','la bachata','el merengue']){
    const added=topics[16].items.find(c=>c.es===es);
    const source=topics.find(g=>g.pack==='coffee').items.find(c=>c.es===es);
    assert.ok(source,es);
    assert.equal(added,source);
    const {category,family,tags}=metadata(added);
    assert.equal(category,'Parler de musique');
    assert.equal(family,'Vie sociale');
    assert.ok(tags.includes(topics[16].title));
  }
});
