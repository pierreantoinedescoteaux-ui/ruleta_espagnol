import assert from 'node:assert/strict';
import { VERBS, SUBJECTS, TENSES } from '../js/verbs.js';
import { conjugate } from '../js/conjugate.js';
import { example } from '../js/sentences.js';

let count = 0;
function cue(inf, tense, pronoun, variant = 0) {
  const verb = VERBS.find(v => v.inf === inf);
  const subject = SUBJECTS.find(p => p.s === pronoun);
  return example(verb, tense, subject, conjugate(verb, tense)[subject.f], variant);
}

for (const verb of VERBS) {
  for (const tense of Object.keys(TENSES)) {
    const forms = conjugate(verb, tense);
    for (const subject of SUBJECTS) {
      const form = forms[subject.f];
      for (const variant of [0, 1]) {
        const { before, after, es, fr, vocabulary } = example(verb, tense, subject, form, variant);
        assert.equal(es.toLowerCase(), (before + form + after).toLowerCase());
        assert.doesNotMatch(es + fr, /undefined|null| {2}|\s\./);
        const [esWords, frWords] = vocabulary.split(' = ');
        assert.ok(es.includes(esWords) && fr.includes(frWords));
        assert.equal(es.startsWith('¿'), fr.endsWith(' ?'));
        count++;
      }
    }
  }
}

const salir = cue('salir', 'irA', 'ustedes');
assert.equal(salir.es, '¿Van a salir ustedes a bailar esta noche?');
assert.equal(salir.fr, 'Vous allez sortir danser ce soir ?');
assert.equal(cue('salir', 'pret', 'tú').es, '¿Saliste a bailar anoche?');
assert.equal(cue('comprar', 'irA', 'nosotros').fr, 'Nous allons acheter des fruits.');
assert.equal(cue('comprar', 'pres', 'yo').fr, 'J’achète des fruits.');
assert.equal(cue('comer', 'pres', 'nosotros').fr, 'Nous mangeons des arepas.');
assert.equal(cue('ir', 'pret', 'usted', 1).fr, 'Vous êtes allé à la plage ?');
assert.equal(cue('ir', 'pret', 'ustedes', 1).fr, 'Vous êtes allés à la plage ?');
assert.equal(cue('volver', 'pret', 'ellas', 1).fr, 'Elles sont revenues en Colombie.');
assert.equal(cue('recordar', 'pret', 'ella').fr, 'Elle s’est rappelé le chemin.');
assert.equal(cue('descansar', 'pret', 'ellas').fr, 'Elles se sont reposées dans le hamac.');
assert.equal(cue('aprender', 'fut', 'tú').fr, 'Tu apprendras l’espagnol ?');

assert.equal(cue('conocer', 'pres', 'yo').fr, 'Je connais Carthagène.');
assert.equal(cue('conocer', 'pres', 'usted', 1).fr, 'Vous connaissez la ville ?');
assert.equal(cue('conocer', 'pret', 'yo').fr, 'J’ai découvert Carthagène.');
assert.equal(cue('saber', 'pres', 'tú').fr, 'Tu sais la réponse ?');
assert.equal(cue('saber', 'pret', 'yo').es, 'Supe la verdad.');
assert.equal(cue('saber', 'pret', 'yo').fr, 'J’ai appris la vérité.');
assert.equal(cue('saber', 'pret', 'tú', 1).es, '¿Supiste lo que pasó?');
assert.equal(cue('saber', 'pret', 'tú', 1).fr, 'Tu as appris ce qui s’est passé ?');
assert.equal(cue('saber', 'cond', 'usted', 1).fr, 'Vous sauriez où se trouve l’hôtel ?');
assert.equal(cue('saber', 'fut', 'yo').fr, 'Je saurai la réponse.');

console.log('Bilingual sentence checks passed for ' + count + ' combinations.');
