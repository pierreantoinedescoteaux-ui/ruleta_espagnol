import test from 'node:test';
import assert from 'node:assert/strict';
import { packs, inFrench } from '../js/free-data.js';
import { examples, variations, sentenceTarget } from '../js/free-engine.js';
import { flowChoices } from '../js/flow.js';
import { conjugate } from '../js/conjugate.js';
import { VERBS } from '../js/verbs.js';
import { audit, draft } from '../scripts/draft-unit.mjs';

const originals = {run:116, feel:72+10*3, coffee:76};
for (const pack of packs) {
  test(pack.title + ' · shared editor and runtime output cover both languages', () => {
    const base = examples(pack.id), rows = variations(pack.id);
    assert.equal(base.length, originals[pack.id]);
    assert.ok(rows.length > 0);
    const {unit} = draft(pack.id);
    const report = audit(JSON.parse(JSON.stringify(unit)));
    assert.deepEqual(report.summary.errors, []);
    assert.deepEqual(report.named, rows);
    assert.equal(report.dimensions.length, pack.frames.length);
    const all = [...rows, ...base];
    for (const card of pack.items) {
      const prompts = all.filter(row=>row.headword===card.es);
      assert.ok(new Set(prompts.map(row=>row.frame)).size >= 2, 'One pattern for '+card.es);
    }
    for (const {inf,tense} of flowChoices(pack.id)) {
      const forms = all.filter(row=>row.inf===inf && row.tense===tense);
      assert.ok(new Set(forms.map(row=>row.frame)).size >= 2, 'One pattern for '+inf+' '+tense);
    }
    for (const lang of ['es','fr']) assert.equal(new Set(all.map(row => row[lang])).size, all.length);
    assert.ok(rows.some(r=>r.inf) && rows.some(r=>!r.inf));
    for (const row of rows) {
      assert.equal(row.es, row.before + row.answer + row.after);
      assert.ok(pack.items.some(item=>item.es===row.headword), row.headword);
      assert.equal(row.options.length, 4);
      assert.equal(new Set(row.options).size, 4);
      assert.ok(row.options.includes(row.answer));
      assert.ok(Object.keys(row.slots).length >= 2);
      for (const text of [row.es, row.fr, row.reply, row.replyFr, ...(row.alternatives || [])]) {
        assert.ok(text);
        assert.doesNotMatch(text, /[{}@#]|undefined|  /);
      }
      for (const alt of row.alternatives || []) {
        assert.equal(sentenceTarget(row, alt.toLowerCase()), alt);
        assert.equal(sentenceTarget(row, alt+' más'), row.es);
      }
      if (row.inf) {
        assert.equal(row.alternatives, undefined);
        const forms = conjugate(VERBS.find(v => v.inf === row.inf), row.tense);
        assert.equal(row.answer, forms[row.person]);
        assert.ok(row.options.every(option => forms.includes(option)));
      }
    }
  });
}

test('time, location and pace vary independently without breaking bilingual alignment', () => {
  const inv = variations('run').filter(row => row.frameId === 'run.invite');
  const keys = inv.map(({slots:s})=>[s.time.es,s.location.es,s.pace.es].join('|'));
  assert.equal(new Set(keys).size, 3 * 4 * 4);
  const first = inv.find(row=>row.es === '¿Corremos mañana por el parque a un ritmo suave?');
  assert.equal(first.fr, 'On court demain dans le parc à une allure tranquille ?');
  const other = inv.filter(row=>row.slots.time.es==='mañana' && row.slots.pace.es==='a un ritmo suave');
  assert.equal(other.length, 4);
  assert.ok(other.every(row=>row.fr.startsWith('On court demain ') && row.answer === first.answer));
});

test('the route frame crosses person, verb and future form without flattening the target', () => {
  const future = variations('run').filter(row=>row.frameId === 'run.future');
  const combos = future.map(r => [r.inf,r.tense,r.person,r.slots.time.es,r.slots.location.es].join('|'));
  assert.equal(new Set(combos).size,2 * 2 * 2 * 2 * 4);
  assert.equal(future.find(r=>r.es==='Mañana vamos a caminar por el parque.').fr,
    'Demain, on va marcher dans le parc.');
  assert.equal(future.find(r=>r.es==='El sábado pasaré por el barrio.').fr,
    'Samedi, je passerai dans le quartier.');
});

test('equivalents preserve the requested intent and details, never replace the tested conjugation', () => {
  const rows = variations('run');
  const interest = rows.find(r=>r.es==='Quiero correr mañana.');
  assert.equal(sentenceTarget(interest, 'me gustaría correr mañana'), 'Me gustaría correr mañana.');
  for (const other of ['Me gustaría correr el domingo.', 'Me gustaría trotar mañana.', 'Me gustaria correr mañana.']) {
    assert.equal(sentenceTarget(interest, other), interest.es);
  }
  const conditional = rows.find(r=>r.es==='¿Mañana podrías correr en el parque?');
  const indicative = conditional.es.replace('podrías','puedes');
  assert.equal(sentenceTarget({...conditional,alternatives:[indicative]},indicative), conditional.es);
});

test('wrong names, unresolved targets and unsupported tense references fail draft validation', () => {
  const {unit} = draft('run');
  unit.frames[0].fr = 'On court {time} {pace} ?';
  unit.frames[1].slots.activity[0][1] = 'sin tarjeta';
  unit.frames.find(f=>f.slots.verb).slots.verb[0][1] = 'invalid';
  const errors = audit(unit).summary.errors.join('\n');
  assert.match(errors,/emplacements bilingues/);
  assert.match(errors,/absente du livre/);
  assert.match(errors,/conjugaison invalide/);
});

test('French needs elide de before a vowel across both kinds of slot', () => {
  const needs = variations('feel').filter(row=>row.frameId==='feel.need');
  assert.equal(needs.length,12);
  for (const row of needs) {
    assert.ok(row.fr.endsWith(inFrench('besoin de @.', row.slots.need.fr)));
  }
  assert.ok(needs.some(r=>r.fr.endsWith('besoin d’un câlin.')));
  assert.ok(needs.some(r=>r.fr.endsWith('besoin de tes conseils.')));
  assert.equal(inFrench('Je demande @.', 'un café'), 'Je demande un café.');
});
