import assert from 'node:assert/strict';
import { matchesEditedLine, matchesSpeech, speechDelay } from '../js/spoken.js';
import { VERBS, SUBJECTS, TENSES } from '../js/verbs.js';
import { conjugate } from '../js/conjugate.js';
import { example } from '../js/sentences.js';

const item = {form:'vas a salir',subject:{s:'tú'},cue:{es:'¿Vas a salir esta noche?'}};
for (const answer of ['Vas a salir.', 'Tú vas a salir', '¿Vas a salir esta noche?']) assert.ok(matchesSpeech(answer,item,true));
for (const answer of ['van a salir','yo vas a salir','no vas a salir','vas a salir ayer','']) assert.ok(!matchesSpeech(answer,item,true));
assert.ok(!matchesSpeech('hablo',{form:'habló',subject:{s:'él'}},false));

const guided = (s,form,es) => ({form,subject:{s},cue:{es}});
const live = guided('él','vive','Él vive en Medellín.');
for (const answer of ['Vive en Medellín.', 'El vive en Medellín.', 'él vive', 'vive']) {
  assert.ok(matchesSpeech(answer,live,true),answer);
}
for (const answer of ['Ella vive en Medellín.', 'El no vive en Medellín.', 'Vive en Bogotá.', 'Vive 2']) {
  assert.ok(!matchesSpeech(answer,live,true),answer);
}
assert.ok(!matchesSpeech('Vive en Medellín.',live,false));
assert.ok(matchesSpeech('tu vas a salir esta noche',item,true));
assert.ok(matchesSpeech('nosotras hablamos',guided('nosotros','hablamos','Hablamos español.'),false));
assert.ok(matchesSpeech('se',guided('yo','sé','Sé la respuesta.'),false));
assert.ok(matchesSpeech('ella tubo hambre',guided('ella','tuvo','Ella tuvo hambre.'),true));
assert.ok(!matchesEditedLine('ella tubo hambre',guided('ella','tuvo','Ella tuvo hambre.')));
assert.ok(matchesEditedLine('ella tuvo hambre',guided('ella','tuvo','Ella tuvo hambre.')));
const formal = guided('usted','gasta','¿Gasta usted diez mil pesos?');
for (const answer of ['gasta diez mil pesos', 'usted gasta 10000 pesos', 'gasta usted 10.000 pesos']) {
  assert.ok(matchesSpeech(answer,formal,true),answer);
}
for (const answer of ['gasta 1000 pesos','usted gasta usted diez mil pesos','gasta pesos','gasta tú diez mil pesos']) {
  assert.ok(!matchesSpeech(answer,formal,true),answer);
}
assert.equal(speechDelay('tú vas',item,true),2200);
assert.equal(speechDelay('vas a salir',item,true),undefined);
assert.equal(speechDelay('vas a salir',item,false),0);
assert.equal(speechDelay('vas a salir esta noche',item,true),0);

for (const verb of VERBS) {
  for (const tense of Object.keys(TENSES)) {
    const forms=conjugate(verb,tense);
    for (const subject of SUBJECTS) {
      const form=forms[subject.f];
      for (const variant of [0,1]) {
        const cue=example(verb,tense,subject,form,variant);
        const turn={form,subject,cue};
        assert.ok(matchesSpeech(cue.es,turn,true),cue.es);
        assert.ok(matchesSpeech(form,turn,true),cue.es);
        assert.ok(!matchesSpeech('no '+form,turn,true),cue.es);
        for (const wrong of forms) {
          if (wrong!==form) assert.ok(!matchesSpeech(wrong,turn,true),cue.es+' ≠ '+wrong);
        }
      }
    }
  }
}
