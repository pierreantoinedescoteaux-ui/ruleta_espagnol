import { choicePool, targetLabel } from '../js/target-kind.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { audit, classify, draft } from '../scripts/draft-unit.mjs';
import { packs } from '../js/free-data.js';
import { examples } from '../js/free-engine.js';
import { keyFor } from '../js/stars.js';

test('draft classification separates lexical shape from part of speech', () => {
  assert.equal(classify('la gorra', 'Nom'), 'word');
  assert.equal(classify('la botella de agua', 'Nom'), 'chunk');
  assert.equal(classify('a un ritmo suave', 'Expression'), 'chunk');
  assert.equal(classify('correr', 'Verbe'), 'word');
  assert.equal(classify('tengo sed', 'Expression'), 'sentence');
  assert.equal(classify('¿Te animas?', 'Expression'), 'sentence');
  assert.equal(classify('me duele la rodilla', 'Expression'), 'sentence');
});

test('editable copies preserve cards, replies and every engine variant', () => {
  for (const pack of packs) {
    const result = draft(pack.id);
    const review = audit(JSON.parse(JSON.stringify(result.unit)));
    assert.deepEqual(review.summary.errors, []);
    assert.deepEqual(new Set(review.cards.map(c => c.key)), new Set(pack.items.map(keyFor)));
    const select = ({aim, es, fr, answer, reply, replyFr}) => ({aim, es, fr, answer, reply, replyFr});
    assert.deepEqual(review.variants, examples(pack.id).map(select));
    assert.equal(Object.values(review.summary.forms).reduce((a,b)=>a+b), pack.items.length);
    assert.ok(review.cards.every(c => c.tags.includes(pack.title)));
  }
});

test('draft check catches incompatible slots, broken bilingual models and conjugation references', () => {
  const unit = structuredClone(packs.find(p => p.id === 'run'));
  const group = unit.groups[0];
  group.words[0] = group.words[1];
  group.lines[0].replyFr = '';
  group.lines[1].es = 'Sin hueco.';
  group.lines.find(l=>l.inf).person = 10;
  const errors = audit(unit).summary.errors.join('\n');
  assert.match(errors, /choix distincts/);
  assert.match(errors, /deux langues/);
  assert.match(errors, /Emplacements/);
  assert.match(errors, /Conjugaison/);
});

test('draft separates incidental mentions and conflicting dictionary leads from reusable targets', () => {
  const discovery = {subject:'Parents', terms:['padre','nadar'], dictionary:{candidates:[
    {es:'padre',fr:'Père'}, {es:'padre',fr:'Curé'},
  ]}, cards:[
    {id:'first', es:'nadar',fr:'nager',pos:'Verbe',tags:[]},
    {id:'second',es:'comer',fr:'manger',pos:'Verbe',tags:[]},
  ]};
  const {unit,report} = draft('test-subject',discovery);
  assert.deepEqual(unit.groups[0].words,[['nager','nadar']]);
  assert.deepEqual(discovery.seedReview[0].suggestions,[0,1]);
  assert.equal(report.summary.targets,1);
  assert.ok(report.summary.errors.length);
  assert.throws(() => draft('run',discovery), /déjà utilisé/);
});

test('the running pack puts full answers with other phrases, including reverse quizzes',()=>{
  const items=packs.find(p=>p.id==='run').items;
  const card=items.find(i=>i.es==='me duele el costado');
  assert.equal(targetLabel(card),'Phrase');
  assert.equal(targetLabel({source:card,es:card.fr}),'Phrase');
  const matching=choicePool(items)(card);
  assert.equal(matching.length,4);
  assert.ok(matching.every(i=>targetLabel(i)==='Phrase'));
  const small=[card,...items.slice(0,3)];
  assert.equal(choicePool(small)(card),small);
});
