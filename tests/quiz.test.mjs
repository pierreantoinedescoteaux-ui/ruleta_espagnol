import test from 'node:test';
import assert from 'node:assert/strict';
import { makeQuiz } from '../js/quiz.js';

const entries = Array.from({ length: 8 }, (_, i) => ({ es: 'es' + i, fr: 'fr' + i }));

test('five distinct questions with four unique choices, no source mutations', () => {
  const originals = structuredClone(entries);
  const quiz = makeQuiz(entries);
  const seen = new Set();
  for (let n = 1; n <= 5; n++) {
    const q = quiz.next();
    assert.equal(q.number, n);
    assert.equal(new Set(q.options).size, 4);
    assert.ok(q.options.includes(q.item.es));
    seen.add(q.item.fr);
    assert.equal(q.answer(q.item.es), true);
    assert.equal(q.answer(q.item.es), undefined);
  }
  assert.equal(seen.size, 5);
  assert.equal(quiz.next(), null);
  assert.equal(quiz.summary().score, 5);
  assert.deepEqual(entries, originals);
});

test('four entries exhaust the deck before the fifth prompt, without consecutive repeats', () => {
  const quiz = makeQuiz(entries.slice(0, 4));
  const prompts = Array.from({ length: 5 }, () => {
    const q = quiz.next();
    q.answer(q.item.es);
    return q.item.fr;
  });
  assert.equal(new Set(prompts.slice(0, 4)).size, 4);
  assert.notEqual(prompts[3], prompts[4]);
});

test('only misses return once and retries never inflate the first score', () => {
  const quiz = makeQuiz(entries);
  const missed = [];
  for (let n = 1; n <= 5; n++) {
    const q = quiz.next();
    if (n === 2 || n === 5) {
      missed.push(q.item);
      assert.equal(q.answer(q.options.find(es => es !== q.item.es)), false);
    } else q.answer(q.item.es);
  }
  const first = quiz.next();
  assert.equal(first.item, missed[0]);
  first.answer(first.item.es);
  const second = quiz.next();
  assert.equal(second.item, missed[1]);
  second.answer(second.options.find(es => es !== second.item.es));
  assert.equal(quiz.next(), null);
  assert.deepEqual(quiz.summary(), { score: 3, recovered: 1, practice: missed[0] });
});
