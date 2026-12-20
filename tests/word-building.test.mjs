import assert from 'node:assert/strict';
import test from 'node:test';
import { wordGroups } from '../js/word-building.js';
import { makeQuiz } from '../js/quiz.js';

const base = item => item.fr.match(/« ([^»]+) »/u)[1];

test('French prompts include a Spanish base and a target, with distinct choices per group', () => {
  assert.equal(wordGroups.length, 3);
  for (const { title, intro, items } of wordGroups) {
    assert.ok(title && intro && items.length >= 8);
    for (const key of ['fr', 'es']) assert.equal(new Set(items.map(i => i[key])).size, items.length);
    for (const item of items) {
      assert.match(item.fr, /^À partir de « \p{L}+ », comment dire « .+ ».* \?$/u);
      assert.ok(item.tip.trim() && item.translation.trim());
      assert.ok(item.example.toLowerCase().includes(item.es.replace(/^(el|la) /, '')), item.example);
    }
    const quiz = makeQuiz(items);
    for (let i = 0; i < 5; i++) {
      const q = quiz.next();
      assert.equal(new Set(q.options).size, 4);
      assert.ok(q.answer(q.item.es));
    }
    assert.ok(quiz.done());
  }
});

test('verbs have multiple possible nominalizations and familiar exceptions', () => {
  const [actions, agents] = wordGroups;
  for (const item of [...actions.items, ...agents.items]) {
    assert.match(base(item), /[aei]r$/);
    assert.match(item.es, /^(la|el) /);
  }
  const lookup = (group, verb) => group.items.find(i => base(i) === verb).es;
  assert.equal(lookup(actions, 'grabar'), 'la grabación');
  assert.equal(lookup(agents, 'grabar'), 'la grabadora');
  assert.equal(lookup(actions, 'conocer'), 'el conocimiento');
  assert.equal(lookup(actions, 'reservar'), 'la reserva');
  assert.equal(lookup(agents, 'guiar'), 'el guía');
  for (const item of agents.items.filter(i => base(i) !== 'guiar')) {
    const ending = item.es.startsWith('la ') ? 'dora' : 'dor';
    assert.equal(item.es.slice(3), base(item).slice(0, -1) + ending);
  }
});

test('adverbs preserve the written accent and include the idiomatic exception bien', () => {
  const adverbs = wordGroups[2].items;
  for (const item of adverbs) {
    const adjective = base(item);
    assert.equal(item.es, adjective === 'bueno' ? 'bien' : adjective.replace(/o$/, 'a') + 'mente');
  }
});
