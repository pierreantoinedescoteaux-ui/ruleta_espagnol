// Run: node tests/trip.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { advanceCourse, exportData, importData, load, save } from '../js/store.js';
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

test('passing the course in order advances one round at a time, up to 24 rounds', () => {
  const st = { course: 0 };
  for (let n = 0; n < 24; n++) {
    const i = Math.floor(n / 4), j = n % 4;
    assert.equal(advanceCourse(st, i, j, 3), false);
    assert.equal(advanceCourse(st, i, j, j % 2 ? 4 : 5), true);
    assert.equal(advanceCourse(st, i, j, 5), false);
    assert.equal(st.course, n + 1);
  }
  assert.equal(advanceCourse(st, 6, 0, 5), false);
  assert.equal(st.course, 24);
});

test('invalid indices and non-passing scores leave progress unchanged', () => {
  const st = { course: 4 };
  for (const [i, j] of [[0, 4], [2, -4], [0.5, 2], [6, 1], [1, 0.5], ['1', 0]]) {
    assert.equal(advanceCourse(st, i, j, 5), false);
  }
  for (const score of [-1, 0, 3, 4.5, 6, '4', null, NaN]) {
    assert.equal(advanceCourse(st, 1, 0, score), false);
  }
  assert.equal(st.course, 4);
});

test('legacy saves retain XP, new badges and course progress round-trip on device and in backups', (t) => {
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
  assert.equal(st.course, 0);
  // Import replaces the active profile. A pre-voyage backup must explicitly
  // clear a previous pin and stamps before reconciling the imported XP.
  assert.equal(st.album, null);
  const restoredLegacy=importData(exportData(legacy));
  assert.equal(Object.assign({album:{pin:'salento'}},restoredLegacy).album,null);
  // Prior XP remains available for paints, without inheriting a trip or a pin.
  const tour={origin:380,paint:'mango',pin:'',quiet:false,read:0};
  assert.deepEqual(st.tour,tour);
  assert.deepEqual(Object.assign({tour:{pin:'cali'}},restoredLegacy).tour,tour);
  assert.deepEqual(restoredLegacy, { ...legacy, tour, album: null, confusions: [], badges: [], course: 0, coursePassed: [], courseStep: null, saved: [], sprintRecent: [], exampleHistory: [], wordReview: {}, evidence: {}, repairs: [], flowSkills: {}, topicProgress: {}, ruleProgress: {}, cafeBest: null });
  st.course = 24;
  st.badges.push('cali-1', 'cali-2');
  assert.equal(save(st), true);
  assert.equal(load().course, 24);
  assert.equal(importData(exportData(st)).course, 24);
  for (const course of [null, -1, 25, 4.5, '1']) {
    const invalid = { ...legacy, course };
    assert.throws(() => importData(exportData(invalid)), /Fichier invalide/);
    storage.set('ruleta.v1', JSON.stringify(invalid));
    assert.equal(load().course, 0);
    assert.equal(load().xp, 380);
  }
  assert.equal(save(st), true);
  assert.deepEqual(load().badges, st.badges);
  assert.deepEqual(importData(exportData(st)).badges, st.badges);
  const jumped = {...legacy,course:3,coursePassed:[12,19],courseStep:20};
  save(jumped);
  for (const restored of [load(),importData(exportData(jumped))]) {
    assert.equal(restored.course,3);
    assert.deepEqual(restored.coursePassed,[12,19]);
    assert.equal(restored.courseStep,20);
    assert.equal(restored.xp,380);
  }
  for (const coursePassed of [null,{},[1],[3],[4,4],[24],['5'],[5.5]]) {
    assert.throws(() => importData(exportData({...jumped,coursePassed})), /Fichier invalide/);
  }
  for (const courseStep of [1,12,24,4.5,'5']) {
    assert.throws(() => importData(exportData({...jumped,courseStep})), /Fichier invalide/);
  }
  save({...jumped,coursePassed:[12,999,12,'5'],courseStep:12});
  assert.equal(load().course,3);
  assert.deepEqual(load().coursePassed,[12]);
  assert.equal(load().courseStep,null);
  for (const badges of [null, 'cali', {}, ['ok', 4]]) {
    const invalid = { ...legacy, badges };
    assert.throws(() => importData(exportData(invalid)), /Fichier invalide/);
    storage.set('ruleta.v1', JSON.stringify(invalid));
    assert.deepEqual(load().badges, []);
    assert.equal(load().xp, 380);
  }
});
