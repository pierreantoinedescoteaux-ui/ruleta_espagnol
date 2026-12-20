import assert from 'node:assert/strict';
import test from 'node:test';
import { units, courseSession } from '../js/course.js';
import { VERBS, SUBJECTS } from '../js/verbs.js';
import { itemKey } from '../js/store.js';
import { conjugate, regular } from '../js/conjugate.js';
import { example } from '../js/sentences.js';

test('six progressive units cover every verb and have renderable model tables', () => {
  assert.deepEqual(units.map(u => u.tense), ['pres', 'pres', 'irA', 'pret', 'pret', 'fut']);
  const taught = new Set();
  units.forEach(({ title, tip, rounds, models, tense }, i) => {
    assert.ok(title && tip);
    assert.equal(rounds.length, 3);
    assert.ok(models.length >= 1 && models.length <= 3);
    const pool = rounds.flatMap(r => r.verbs);
    assert.equal(new Set(pool).size, pool.length);
    for (const inf of models) assert.ok(pool.includes(inf), inf);
    rounds.forEach((round, j) => {
      assert.ok(round.title && round.verbs.length >= 3);
      for (const inf of round.verbs) {
        const v = VERBS.find(verb => verb.inf === inf);
        assert.ok(v, inf);
        taught.add(inf);
        const forms = conjugate(v, tense);
        assert.equal(forms.length, 5);
        if (i === 0 || i === 3) {
          assert.ok(inf.endsWith(['ar', 'er', 'ir'][j]));
          assert.deepEqual(forms, regular(v, tense), inf);
        }
        if (i === 1 || i === 4) assert.notDeepEqual(forms, regular(v, tense), inf);
        if (i === 1 && j === 1) assert.notEqual(forms[0], regular(v, tense)[0], inf);
        if (i === 4 && j === 2) {
          for (const f of [2, 4]) assert.notEqual(forms[f], regular(v, tense)[f], inf);
        }
        for (const subject of SUBJECTS) {
          const form = forms[subject.f];
          assert.ok(form);
          const cue = example(v, tense, subject, form);
          assert.ok(cue.fr && cue.es.toLowerCase().includes(form), inf);
        }
      }
    });
  });
  assert.deepEqual(taught, new Set(VERBS.map(v => v.inf)));
});

test('every round yields five distinct cards, including each lesson in the boss', () => {
  units.forEach((unit, i) => {
    for (let j = 0; j <= 3; j++) {
      const session = courseSession(i, j);
      assert.equal(session.len, 5);
      const keys = new Set();
      const families = new Set();
      const people = new Set();
      for (let n = 0; n < session.len; n++) {
        const { v, subject, tense, key } = session.next();
        assert.ok(VERBS.includes(v) && SUBJECTS.includes(subject));
        assert.equal(tense, unit.tense);
        assert.equal(key, itemKey(v.inf, tense, subject.f));
        keys.add(key);
        const lesson = unit.rounds.findIndex(r => r.verbs.includes(v.inf));
        assert.notEqual(lesson, -1);
        families.add(lesson);
        people.add(subject.f);
        session.requeue(key, 0);
      }
      assert.equal(keys.size, 5);
      assert.deepEqual(families, new Set(j === 3 ? [0, 1, 2] : [j]));
      if (i === 1 && j === 1) assert.deepEqual(people, new Set([0]));
      else if (i === 4 && j === 2) assert.deepEqual(people, new Set([2, 4]));
      else assert.equal(people.size, 5);
      assert.equal(session.next(), null);
    }
  });
});

test('invalid unit and lesson numbers are rejected', () => {
  for (const [i, j] of [[-1, 0], [6, 1], [0, -1], [1, 4], [2, 0.5]]) {
    assert.throws(() => courseSession(i, j), RangeError);
  }
});

test('regular rounds lead with a family and each example illustrates that family', () => {
  for (const unit of [units[0], units[3]]) {
    assert.deepEqual(unit.rounds.map(r => r.family), ['-AR', '-ER', '-IR']);
    unit.rounds.forEach(({ title, family, verbs }, index) => {
      assert.ok(title.startsWith('Famille ' + family));
      assert.ok(verbs.includes(unit.models[index]));
      assert.ok(verbs.every(v => v.endsWith(family.slice(1).toLowerCase())));
    });
  }
});
