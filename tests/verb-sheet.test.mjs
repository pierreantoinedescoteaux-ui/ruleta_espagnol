import test from 'node:test';
import assert from 'node:assert/strict';
import { VERBS, TENSES, SUBJECTS } from '../js/verbs.js';
import { conjugate, regular } from '../js/conjugate.js';
import { verbPage, tableExample } from '../js/verb-sheet.js';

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

test('every table example uses the selected Spanish form, with a French translation', () => {
  for (const v of [...VERBS, { inf: 'entrenar' }]) {
    for (const tense of Object.keys(TENSES)) {
      const forms = conjugate(v, tense);
      for (const person of SUBJECTS) {
        const { es, fr } = tableExample(v.inf, tense, person);
        assert.ok(es.toLowerCase().includes(forms[person.f]), es);
        assert.ok(fr.length > 4);
        assert.doesNotMatch(es + fr, /undefined|null/);
      }
    }
  }
  assert.throws(() => tableExample('inventado', 'pres'), RangeError);
  assert.throws(() => tableExample('hablar', 'invalid'), RangeError);
});

test('table examples distinguish shared forms and preserve pronouns and reflexives', () => {
  assert.deepEqual(tableExample('hablar', 'pret', 3), { es: 'Ayer hablamos español.', fr: 'Hier, nous avons parlé espagnol.' });
  assert.deepEqual(tableExample('entrenar', 'pres'), { es: 'Entreno en el parque.', fr: 'Je m’entraîne au parc.' });
  assert.equal(tableExample('entrenar', 'irA', 3).fr, 'Nous allons nous entraîner au parc.');
  assert.equal(tableExample('entrenar', 'pret', 'ellas').fr, 'Elles se sont entraînées au parc.');
  assert.equal(tableExample('entender', 'pres', 'ellas').es, 'Ellas entienden la pregunta.');
  assert.equal(tableExample('tomar', 'pres', 'ustedes').es, '¿Toman ustedes un tinto?');
  assert.equal(tableExample('salir', 'pret', 3).es, 'Salimos a bailar anoche.');
});

test('family follows the infinitive while the displayed pattern follows the whole tense', () => {
  for (const [inf, tense, pattern, group] of [
    ['hablar','pres','Régulier','-AR'],
    ['tener','pres','Irrégulier','-ER'],
    ['salir','pres','Irrégulier','-IR'],
    ['salir','pret','Régulier','-IR'],
    ['salir','cond','Irrégulier','-IR'],
    ['oír','pres','Irrégulier','-IR'],
    ['llegar','pret','Régulier','-AR'],
    ['entrenar','irA','Infinitif','-AR'],
  ]) {
    const page = verbPage(inf,tense);
    assert.equal(page.pattern,pattern,inf+' '+tense);
    assert.equal(page.group,group,inf);
  }
});
