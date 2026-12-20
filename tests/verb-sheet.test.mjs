import test from 'node:test';
import assert from 'node:assert/strict';
import { VERBS, TENSES } from '../js/verbs.js';
import { conjugate, regular } from '../js/conjugate.js';
import { verbPage } from '../js/verb-sheet.js';

test('the sheet preserves all conjugated spellings for roulette and gym', () => {
  for (const v of [...VERBS, { inf: 'entrenar', fr: 's’entraîner' }]) {
    for (const tense of Object.keys(TENSES)) {
      const page = verbPage(v.inf, tense);
      assert.equal(page.fr, v.fr);
      assert.equal(page.rows.length, 5);
      assert.ok(page.rule && !page.rule.includes('undefined'));
      assert.equal(new Set(page.rows.map(row => row.subject)).size, 5);
      const forms = conjugate(v, tense);
      const baseline = regular(v, tense);
      page.rows.forEach(({ prefix, mark, suffix, kind }, i) => {
        assert.ok(mark, v.inf);
        assert.equal(prefix + mark + suffix, forms[i]);
        assert.equal(kind, tense === 'irA' ? 'auxiliary' : forms[i] === baseline[i] ? 'ending' : 'variant');
      });
    }
  }
});

test('only the conjugated part of a compound form is highlighted', () => {
  const page = verbPage('entrenar', 'irA');
  assert.deepEqual(page.rows.map(row => row.mark), ['voy', 'vas', 'va', 'vamos', 'van']);
  assert.ok(page.rows.every(row => row.suffix === ' a entrenar'));
});

test('changes are specific to person and tense', () => {
  assert.deepEqual(verbPage('hablar').rows.map(r => r.mark), ['o', 'as', 'a', 'amos', 'an']);
  assert.deepEqual(verbPage('tener').rows.map(r => r.mark), ['tengo', 'tienes', 'tiene', 'emos', 'tienen']);
  assert.deepEqual(verbPage('llegar', 'pret').rows.map(r => r.mark), ['llegué', 'aste', 'ó', 'amos', 'aron']);
  assert.equal(verbPage('poder', 'cond').rows[1].mark, 'podrías');
  assert.equal(verbPage('oír', 'fut').rows[0].prefix, 'oir');
  assert.throws(() => verbPage('inventado'), RangeError);
  assert.throws(() => verbPage('hablar', 'invalid'), RangeError);
});
