import assert from 'node:assert/strict';
import { test } from 'node:test';
import { VERBS } from '../js/verbs.js';
import { conjugate } from '../js/conjugate.js';
import { extraVerb } from '../js/extra-verbs.js';
import { verbBatches } from '../js/extra-verb-data.js';

test('lookup retains accents and never infers regularity from an ending alone',()=>{
  assert.deepEqual(extraVerb(' SALTAR '),{inf:'saltar'});
  assert.equal(extraVerb('sonrei\u0301r').inf,'sonreír');
  for (const s of ['sonreir','hervir agua','caminarse','zzzzar','llover','licuar','salta',null,{},1])
    assert.equal(extraVerb(s),null,String(s));
  const v=extraVerb('sonreír');
  v.pres[0]='incorrect';
  assert.equal(extraVerb('sonreír').pres[0],'sonrío');
});

test('regular models, stem changes, strong preterites and modern spelling all share the engine',()=>{
  const row=(s,t)=>conjugate(extraVerb(s),t);
  assert.deepEqual(row('saltar','pret'),['salté','saltaste','saltó','saltamos','saltaron']);
  assert.deepEqual(row('correr','pres'),['corro','corres','corre','corremos','corren']);
  assert.deepEqual(row('asistir','cond'),['asistiría','asistirías','asistiría','asistiríamos','asistirían']);
  assert.deepEqual(row('hervir','pres'),['hiervo','hierves','hierve','hervimos','hierven']);
  assert.deepEqual(row('hervir','pret'),['herví','herviste','hirvió','hervimos','hirvieron']);
  assert.deepEqual(row('conducir','pret'),['conduje','condujiste','condujo','condujimos','condujeron']);
  assert.equal(row('conducir','pres')[0],'conduzco');
  assert.equal(row('sacar','pret')[0],'saqué');
  assert.equal(row('caer','pret')[2],'cayó');
  assert.equal(row('sonreír','pret')[2],'sonrió');
  assert.equal(row('sonreír','fut')[0],'sonreiré');
  assert.equal(row('sonreír','cond')[0],'sonreiría');
  assert.equal(row('sonreír','irA')[0],'voy a sonreír');
});

test('generated index has one complete paradigm per supported infinitive',()=>{
  const seen=new Set();
  for (const [words] of verbBatches) for (const inf of words.split(' ')) {
    assert.ok(!seen.has(inf),inf);
    seen.add(inf);
    const v=extraVerb(inf);
    assert.equal(v.inf,inf);
    for (const tense of ['pres','pret','fut','cond','irA']) {
      const forms=conjugate(v,tense);
      assert.equal(forms.length,5,inf);
      for (const form of forms)
        assert.match(form,tense==='irA'?/^(voy|vas|va|vamos|van) a [a-zñüí]+$/u:/^[a-zñüáéíóú]+$/u,inf);
    }
  }
  assert.equal(seen.size,9896);
});

test('shared conjugation results match all overlapping authored verbs',()=>{
  for (const v of VERBS) {
    const fromBank=extraVerb(v.inf);
    if (!fromBank) continue;
    for (const tense of ['pres','pret','fut','cond','irA'])
      assert.deepEqual(conjugate(fromBank,tense),conjugate(v,tense),v.inf+' / '+tense);
  }
});
