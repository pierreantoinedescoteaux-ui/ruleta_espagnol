import test from 'node:test';
import assert from 'node:assert/strict';
import { lessons } from '../js/rule-data.js';
import { assessRule, ruleExercise } from '../js/rule-engine.js';

const byId = new Map(lessons.map(l => [l.id, l]));
const nonempty = value => typeof value === 'string' && !!value.trim();

test('original and contextual lessons cover five groups with distinct guided, transfer and boundary examples', () => {
  const ids = new Set();
  assert.equal(byId.size, lessons.length);
  for (const id of ['idad', 'cion', 'mente', 'llevar', 'estar', 'para']) assert.ok(byId.has(id), id);
  assert.equal(new Set(lessons.map(l => l.group)).size, 5);
  for (const l of lessons) {
    assert.ok([l.title, l.summary, l.group, l.guide, l.model.es, l.model.fr, l.boundary,
      ...l.steps, ...l.formula, ...l.aliases].every(nonempty), l.id);
    assert.ok(l.steps.length >= 2 && l.formula.length >= 2 && l.aliases.length, l.id);
    assert.ok(l.items.length >= 8, l.id);
    for (const [kind, min] of [['regular', 4], ['limit', 2]]) {
      const group = l.items.filter(i => i.kind === kind);
      assert.ok(new Set(group.map(i => i.base || i.prompt)).size >= min, l.id);
    }
    for (const i of l.items) {
      assert.match(i.id, /^[a-z0-9-]+$/);
      assert.ok(!ids.has(i.id), i.id);
      ids.add(i.id);
      assert.ok(['regular', 'limit'].includes(i.kind), i.id);
      assert.ok([i.cue, i.prompt, i.answer, i.es, i.fr, i.why, ...i.choices].every(nonempty), i.id);
      assert.notEqual(i.es, l.model.es, i.id);
      if (i.prompt.includes('___')) {
        assert.equal(i.prompt.split('___').length, 2, i.id);
        assert.equal(i.prompt.replace('___', i.answer).toLowerCase(), i.es.toLowerCase(), i.id);
        assert.doesNotMatch(i.es, /^[¿¡]?[a-záéíóúñ]/u, i.id);
      } else {
        assert.equal(i.prompt, i.base, i.id);
        assert.ok(i.es.toLowerCase().split(/[^\p{L}]+/u).includes(i.answer), i.id);
      }
    }
  }
});

test('every exercise has one correct choice and works as short spoken or typed recall', () => {
  for (const l of lessons) for (const i of l.items) {
    assert.ok([3, 4].includes(i.choices.length), i.id);
    assert.equal(new Set(i.choices).size, i.choices.length, i.id);
    for (const spoken of [true, false]) {
      const accepted = i.choices.filter(c => assessRule(i, c, spoken) !== 'miss');
      assert.deepEqual(accepted, [i.answer], i.id);
      for (const a of [i.answer, ...(i.accept || [])]) assert.equal(assessRule(i, a, spoken), 'exact', i.id);
      if (i.prompt.includes('___')) assert.equal(assessRule(i, i.es, spoken), 'exact', i.id);
    }
  }
});

test('French bridges accept the feminine article, and the two Spanish patterns preserve their bases', () => {
  for (const l of lessons.filter(l => l.type === 'bridge')) {
    assert.ok(l.formula[0].endsWith(l.sourceEnding) && l.formula.at(-1).endsWith(l.ending));
    for (const i of l.items) {
      assert.equal(assessRule(i, 'la ' + i.answer), 'exact', i.id);
      assert.equal(assessRule(i, 'el ' + i.answer), 'miss', i.id);
      if (i.kind === 'regular') {
        assert.ok(i.base.endsWith(l.sourceEnding), i.id);
        assert.equal(i.base.slice(0, -l.sourceEnding.length).replaceAll('é', 'e') + l.ending, i.answer, i.id);
      }
    }
  }
  for (const i of byId.get('mente').items) {
    const expected = i.base === 'bueno' ? 'bien' : i.base.replace(/o$/, 'a') + 'mente';
    assert.equal(i.answer, expected, i.id);
  }
  for (const i of byId.get('llevar').items) {
    assert.ok(i.cue.includes(i.base), i.id);
    const expected = i.kind === 'limit' ? 'sin ' + i.base : i.base.replace(/ar$/, 'ando').replace(/[ei]r$/, 'iendo');
    assert.equal(i.answer, expected, i.id);
  }
});

test('the -tion bridge checks a new stem, written accents and the meaning of a question or a bill', () => {
  const l = byId.get('cion');
  const exercise = base => ruleExercise(l.items.find(i => i.base === base));
  assert.equal(l.formula.at(-1), 'información');
  assert.ok(!l.items.some(i => i.answer === 'información'));
  assert.equal(l.items.filter(i => i.kind === 'regular').length, 6);
  const invitation = exercise('invitation');
  for (const answer of ['invitación', 'la invitación', invitation.es]) {
    const plain = answer.replace('ó', 'o');
    assert.equal(assessRule(invitation, plain), 'accent');
    assert.equal(assessRule(invitation, plain, true), 'exact');
  }
  for (const [base, target, wrong] of [
    ['station', 'estación', 'stación'],
    ['question', 'pregunta', 'cuestión'],
    ['addition', 'cuenta', 'adición'],
  ]) {
    const item = exercise(base);
    assert.equal(item.kind, 'limit');
    assert.equal(assessRule(item, target), 'exact');
    assert.equal(assessRule(item, wrong), 'miss');
    assert.equal(assessRule(item, item.prompt.replace('___', wrong), true), 'miss');
  }
  assert.equal(assessRule(exercise('question'), 'una pregunta'), 'exact');
});
