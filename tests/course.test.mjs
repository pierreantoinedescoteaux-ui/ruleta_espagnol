import assert from 'node:assert/strict';
import test from 'node:test';
import { units, courseProgress, courseSession } from '../js/course.js';
import { VERBS, SUBJECTS } from '../js/verbs.js';
import { advanceCourse, itemKey, passedRound } from '../js/store.js';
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
  for (const [i, j] of [[-1, 0], [6, 1], ['1', 2], [0, -1], [1, 4], [2, 0.5]]) {
    assert.throws(() => courseSession(i, j), RangeError);
  }
});

test('jumps count exact wins, preserve the prefix and skip already completed rounds on return', () => {
  const st = {course:2};
  assert.equal(courseProgress(st).current,2);
  assert.equal(advanceCourse(st,5,3,5),true);
  assert.deepEqual(courseProgress(st),{count:3,total:24,scores:[2,0,0,0,0,1],current:2,done:false});
  assert.equal(st.course,2);
  assert.deepEqual(st.coursePassed,[23]);
  assert.equal(advanceCourse(st,3,1,4),true);
  assert.equal(courseProgress(st).current,14);
  assert.equal(passedRound(st,13),true);
  assert.equal(passedRound(st,12),false);
  for (const [i,j,n] of [[3,1,5],[3,1,2],[3,2,3],[0,0,5]]) {
    assert.equal(advanceCourse(st,i,j,n),false);
    assert.equal(st.courseStep,14);
    assert.equal(courseProgress(st).count,4);
  }
  assert.equal(advanceCourse(st,3,0,5),true);
  assert.equal(st.courseStep,14);
  for (let step=2; step<12; step++) advanceCourse(st, Math.floor(step/4), step%4, 5);
  assert.equal(st.course,14);
  assert.deepEqual(st.coursePassed,[23]);
  assert.equal(courseProgress(st).current,14);
  assert.deepEqual(courseProgress(st).scores,[4,4,4,2,0,1]);
});

test('finishing in reverse order awards completion only once the last gap closes', () => {
  const st={course:0};
  for (let step=23;step>=0;step--) {
    assert.equal(advanceCourse(st,Math.floor(step/4),step%4,4),true);
    const p=courseProgress(st);
    assert.equal(p.count,24-step);
    assert.equal(p.done,step===0);
    assert.equal(st.course,step===0?24:0);
  }
  assert.deepEqual(st.coursePassed,[]);
  assert.equal(courseProgress(st).current,23);
  assert.equal(advanceCourse(st,5,3,5),false);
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
