// Run: node tests/store.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { grade, load, makeSession, weakItems } from '../js/store.js';

function missed(...keys) {
  const st = load();
  for (const key of keys) grade(st, key, 0);
  return st;
}

test('a single missed form never sends review into random practice', () => {
  const key = 'salir|irA|4';
  const st = missed(key);
  const session = makeSession(st, { review: true });
  assert.equal(session.next().key, key);
  grade(st, key, 3);
  assert.equal(weakItems(st).length, 0);
  assert.equal(session.next().key, key);
});

test('review covers every missed form before redrawing, including forms of the same verb', () => {
  const keys = ['salir|irA|4', 'salir|pret|1', 'salir|pres|2', 'tener|fut|0'];
  const st = missed(...keys);
  const session = makeSession(st, { review: true });
  const seen = keys.map(() => {
    const { key } = session.next();
    grade(st, key, 0);
    session.requeue(key, 0);
    return key;
  });
  assert.deepEqual(seen.sort(), keys.sort());
});

test('empty review never generates a new item', () => {
  assert.equal(makeSession(load(), { review: true }).next(), null);
});

test('regular practice still picks new forms and retries a miss three spins later', () => {
  const st = load();
  st.settings.pool = 2;
  const session = makeSession(st);
  const key = 'salir|irA|4';
  session.next();
  session.requeue(key, 0);
  assert.notEqual(session.next().key, key);
  assert.notEqual(session.next().key, key);
  assert.equal(session.next().key, key);
});
