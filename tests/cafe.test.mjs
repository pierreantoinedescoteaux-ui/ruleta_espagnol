import assert from 'node:assert/strict';
import { cafe } from '../js/cafe-data.js';
import { makeQuiz } from '../js/quiz.js';

assert.deepEqual(cafe.items.slice(0, 5).map(item => item.es),
  ['un tinto', 'la leche', 'la cuenta', 'con', 'sin']);
assert.equal(cafe.items.length, 16);
for (const field of ['id', 'es', 'fr', 'en']) {
  const labels = cafe.items.map(item => item[field].trim().toLowerCase());
  assert.equal(new Set(labels).size, labels.length, field);
}
for (const item of cafe.items) {
  for (const field of ['es', 'fr', 'en', 'example', 'translation', 'englishExample', 'tip']) {
    assert.ok(item[field]?.trim(), item.id + ' ' + field);
  }
  assert.match(item.id, /^cafe\.[a-z0-9-]+$/);
  assert.doesNotMatch(item.example, /\s[?!]/);
}
const quiz = makeQuiz(cafe.items);
while (!quiz.done()) {
  const card = quiz.next();
  assert.equal(card.answer(card.item.es), true);
}
assert.equal(quiz.summary().score, 5);

import { directions, translateQuiz } from '../js/directions.js';
import { exportData, importData, load } from '../js/store.js';
import { readFileSync } from 'node:fs';

const pairs = directions(cafe.items);
assert.equal(pairs.length, 6);
for (const [from, to] of pairs) {
  const round = makeQuiz(translateQuiz(cafe, from, to).items);
  while (!round.done()) {
    const question = round.next();
    assert.equal(question.item.fr, question.item.source[from]);
    assert.ok(question.answer(question.item.source[to]));
  }
}
assert.deepEqual(directions(cafe.items.map(({en, ...row}) => row)), [['fr','es'],['es','fr']]);
const profile = { ...load(), saved:['cafe.tinto'], cafeBest:4, xp:320, course:3 };
assert.deepEqual(importData(exportData(profile)), profile);
for (const bad of [{saved:[false]}, {cafeBest:6}, {cafeBest:-1}]) {
  assert.throws(() => importData(exportData({...profile,...bad})));
}
const worker = readFileSync(new URL('../sw.js',import.meta.url),'utf8');
for (const name of ['cafe','cafe-data','directions','stars','word-building','vocab']) {
  assert.ok(worker.includes("'js/" + name + ".js'"));
}
