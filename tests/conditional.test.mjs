import assert from 'node:assert/strict';
import test from 'node:test';
import { VERBS, SUBJECTS, TENSES } from '../js/verbs.js';
import { conjugate, explain, hint } from '../js/conjugate.js';
import { example } from '../js/sentences.js';

// Independent expectations for all contracted stems in the roulette inventory.
const irregular = {
  decir: 'dir', hacer: 'har', poder: 'podr', poner: 'pondr', querer: 'querr',
  saber: 'sabr', salir: 'saldr', tener: 'tendr', venir: 'vendr',
};

test('conditional has five accented forms and shares the future stem', () => {
  assert.equal(TENSES.cond.fr, 'conditionnel');
  for (const v of VERBS) {
    const stem = irregular[v.inf] ?? (v.inf === 'oír' ? 'oir' : v.inf);
    const forms = conjugate(v, 'cond');
    assert.deepEqual(forms, ['ía', 'ías', 'ía', 'íamos', 'ían'].map(end => stem + end), v.inf);
    assert.equal(conjugate(v, 'fut')[0], stem + 'é');
    forms.forEach((form, f) => {
      const rule = explain(v, 'cond', f);
      assert.equal(rule.regular, !irregular[v.inf]);
      assert.match(rule.title, /Conditionnel/);
      assert.ok(rule.rule.endsWith('→ ' + form));
      assert.ok(rule.why);
      const help = hint(v, 'cond', f);
      assert.equal(help.fr, v.fr);
      assert.ok(help.base && help.extra && ![help.base, help.extra].join(' ').includes(form));
    });
  }
});

test('French conditionals match the subject in both examples of every verb', () => {
  const endings = {
    yo: 'ais', tú: 'ais', él: 'ait', ella: 'ait', usted: 'iez',
    nosotros: 'ions', ellos: 'aient', ellas: 'aient', ustedes: 'iez',
  };
  for (const verb of VERBS) {
    for (const subject of SUBJECTS) {
      const form = conjugate(verb, 'cond')[subject.f];
      for (const variant of [0, 1]) {
        const cue = example(verb, 'cond', subject, form, variant);
        const tail = cue.vocabulary.split(' = ')[1];
        assert.ok(cue.fr.endsWith(endings[subject.s] + ' ' + tail + (cue.es.startsWith('¿') ? ' ?' : '.')), cue.fr);
      }
    }
  }
});

test('representative French irregular, reflexive, elided and polite phrases', () => {
  for (const [inf, s, variant, es, fr] of [
    ['querer', 'yo', 0, 'Querría bailar.', 'Je voudrais danser.'],
    ['poder', 'usted', 0, '¿Podría usted venir?', 'Vous pourriez venir ?'],
    ['deber', 'tú', 1, '¿Deberías salir temprano?', 'Tu devrais partir tôt ?'],
    ['hacer', 'nosotros', 0, 'Haríamos ejercicio.', 'Nous ferions du sport.'],
    ['oír', 'yo', 1, 'Oiría las olas.', 'J’entendrais les vagues.'],
    ['recordar', 'ellas', 0, 'Ellas recordarían el camino.', 'Elles se rappelleraient le chemin.'],
    ['ir', 'ustedes', 1, '¿Irían ustedes a la playa?', 'Vous iriez à la plage ?'],
  ]) {
    const verb = VERBS.find(v => v.inf === inf);
    const subject = SUBJECTS.find(p => p.s === s);
    const cue = example(verb, 'cond', subject, conjugate(verb, 'cond')[subject.f], variant);
    assert.equal(cue.es, es);
    assert.equal(cue.fr, fr);
  }
});
