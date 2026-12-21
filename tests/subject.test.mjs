import test from 'node:test';
import assert from 'node:assert/strict';
import { discover } from '../scripts/subject.mjs';
import { audit, draft } from '../scripts/draft-unit.mjs';
import { examples, variations } from '../js/free-engine.js';
import { packs } from '../js/free-data.js';
import { keyFor } from '../js/stars.js';
import { uniqueCards } from '../js/catalog.js';

const catalog = new Set(uniqueCards.map(keyFor));
const key = (es,fr) => keyFor({es,fr});

test('discovery includes named frames, alternatives and supporting senses without counting extra prompts', () => {
  for (const pack of packs) {
    const {counts, aims} = discover(pack.title);
    const simple = examples(pack.id), named = variations(pack.id);
    assert.equal(counts.simple, simple.length);
    assert.equal(counts.named, named.length);
    for (const frame of pack.frames) {
      const aim = aims[pack.id+' · '+frame.aim];
      assert.ok(aim.frameIds.includes(frame.id));
      assert.ok(aim.senseKeys.length && aim.senseKeys.every(id => catalog.has(id)));
      for (const row of named.filter(r=>r.frameId===frame.id)) {
        for (const support of row.support || []) assert.ok(aim.supportKeys.includes(keyFor(support.card)));
      }
    }
    const alternatives = rows => rows.reduce((count,r)=>count+(r.alternatives?.length || 0),0);
    const report = draft(pack.id).report;
    assert.equal(report.equivalents.length, alternatives(simple));
    assert.equal(report.summary.alternatives, alternatives(named));
    assert.equal(Object.values(aims).reduce((n,g)=>n+g.alternatives,0), alternatives([...simple,...named]));
  }
  assert.ok(discover('Qué tal si corremos').counts.named > 0);
  assert.ok(discover('Cómo te busco').counts.simple > 0);
});

test('an isolated venue alias seeds compatible categories and auditable bilingual replies', () => {
  const {unit,discovery,report} = draft('muscu',discover('workout'));
  const legs = discovery.categories.find(c=>c.category==='Jambes et pieds');
  assert.ok(legs.matched.includes(key('la pierna','la jambe')));
  assert.ok(legs.related.includes(key('la rodilla','le genou')));
  assert.ok(discovery.sentenceReview.reviewRequired);
  assert.ok(discovery.sentenceReview.uncovered.includes(key('el gimnasio','la salle de sport')));
  assert.ok(report.cards.every(c=>c.origin==='catalog' && catalog.has(c.key)));
  assert.ok(report.variants.every(v=>v.fr && v.es && v.reply && v.replyFr));
  assert.ok(report.variants.some(v=>v.es==='Me duele la rodilla desde ayer.' && v.fr==='J’ai mal au genou depuis hier.'));
  assert.ok(report.variants.some(v=>v.es==='Me duele el hombro desde ayer.' && v.fr==='J’ai mal à l’épaule depuis hier.'));
  assert.ok(report.variants.some(v=>v.es==='Yo también busco las pesas.' && v.fr==='Moi aussi, je cherche les poids.'));
  assert.ok(report.variants.every(v=>!v.es.includes('duele las pesas')));
  assert.deepEqual(audit(JSON.parse(JSON.stringify(unit))),report);
  assert.deepEqual(report.summary.errors,['Prévoir au moins cinq intentions']);
});

test('a new subject can reuse a complete pool without importing homonyms or dictionary entries', () => {
  const salsa = discover('Salsa');
  const rest = salsa.categories.find(c=>c.category==='Repos');
  assert.ok(rest.matched.includes(key('el descanso','la pause')));
  assert.ok(rest.related.includes(key('el descanso','le repos')));
  const {report,discovery} = draft('fiesta',salsa);
  assert.ok(discovery.sentenceReview.pools.some(p=>p.source==='coffee' && p.aim==='Parler de musique'));
  assert.ok(report.variants.some(v=>v.es==='¿Te gusta la cumbia?' && v.fr==='Tu aimes la cumbia ?'));
  assert.ok(!report.cards.some(c=>c.es==='el descanso'));
  const sparse = draft('parents',discover('Famille','padre'));
  const dictionary = sparse.discovery.dictionary;
  assert.ok(dictionary.reviewRequired && dictionary.credits && dictionary.licenseURL);
  assert.ok(dictionary.candidates.some(c=>c.es==='padre' && c.source && c.history));
  assert.deepEqual(sparse.report.variants,[]);
  assert.ok(sparse.report.cards.some(c=>c.es==='el padre'));
  assert.ok(sparse.report.cards.every(c=>c.origin==='catalog' && catalog.has(c.key)));
  assert.ok(!sparse.report.cards.some(c=>c.es==='padre'));
});

test('invalid or ambiguous simple alternatives fail the editor audit', () => {
  const {unit} = draft('run');
  const [first,second] = unit.groups[0].lines;
  first.alternatives = [first.es];
  second.alternatives = ['Sin marcador'];
  const errors = audit(unit).summary.errors.join('\n');
  assert.match(errors,/Réponse en double/);
  assert.match(errors,/Reformulation invalide/);
});
