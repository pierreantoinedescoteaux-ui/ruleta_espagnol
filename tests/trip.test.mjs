// Run: node tests/trip.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { exportData, importData, load, save } from '../js/store.js';
import { tripSession } from '../js/trip.js';
import { chapters } from '../js/chapters.js';

for (const chapter of chapters) {
  test(chapter.name + ' keeps story order and bilingual cues even after a miss', () => {
    for (const i of [0, 1]) {
      const session = tripSession(chapter, i);
      assert.equal(session.len, 4);
      for (const { inf, tense, s, before, after, fr, vocabulary } of chapter.lessons[i].cards) {
        const item = session.next();
        assert.equal(item.v.inf, inf);
        assert.equal(item.subject.s, s);
        assert.equal(item.tense, tense);
        assert.equal(item.key, [inf, tense, item.subject.f].join('|'));
        const { es, ...cue } = item.cue;
        assert.deepEqual(cue, { before, after, fr, vocabulary });
        assert.ok(es.startsWith(before) && es.endsWith(after));
        session.requeue(item.key, 0);
      }
      assert.equal(session.next(), null);
    }
  });
}

test('conjugations are capitalized only at the start of the sentence', () => {
  const session = tripSession(chapters[0], 0);
  assert.deepEqual(Array.from({ length: 4 }, () => session.next().cue.es), [
    '¿Tienes el mapa?', 'Estoy junto a la entrada.', '¿Me puede mostrar el camino?', 'Seguimos las señales amarillas.',
  ]);
});

test('challenge shuffles five distinct cards across both lessons without modifying the story', (t) => {
  const chapter = chapters[0];
  const original = structuredClone(chapter);
  t.mock.method(Math, 'random', () => 0);
  const session = tripSession(chapter, 2);
  assert.equal(session.len, 5);
  const verbs = Array.from({ length: session.len }, () => session.next().v.inf);
  assert.equal(new Set(verbs).size, 5);
  for (const lesson of chapter.lessons) assert.ok(lesson.cards.some(({ inf }) => verbs.includes(inf)));
  assert.notDeepEqual(verbs, chapter.lessons.flatMap(({ cards }) => cards.map(({ inf }) => inf)).slice(0, 5));
  assert.equal(session.next(), null);
  assert.deepEqual(chapter, original);
});

test('legacy saves retain XP and gain empty badges, new badges round-trip on device and in backups', (t) => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const storage = new Map();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: (k) => storage.get(k), setItem: (k, v) => storage.set(k, v) },
  });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else delete globalThis.localStorage;
  });
  const legacy = { items: {}, xp: 380 };
  storage.set('ruleta.v1', JSON.stringify(legacy));
  const st = load();
  assert.equal(st.xp, 380);
  assert.deepEqual(st.badges, []);
  assert.deepEqual(importData(exportData(legacy)), { ...legacy, badges: [] });
  st.badges.push('cali-1', 'cali-2');
  assert.equal(save(st), true);
  assert.deepEqual(load().badges, st.badges);
  assert.deepEqual(importData(exportData(st)).badges, st.badges);
  for (const badges of [null, 'cali', {}, ['ok', 4]]) {
    const invalid = { ...legacy, badges };
    assert.throws(() => importData(exportData(invalid)), /Fichier invalide/);
    storage.set('ruleta.v1', JSON.stringify(invalid));
    assert.deepEqual(load().badges, []);
    assert.equal(load().xp, 380);
  }
});
