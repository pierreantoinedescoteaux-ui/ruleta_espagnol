import test from 'node:test';
import assert from 'node:assert/strict';
import { colorGroup, packs } from '../js/free-data.js';
import { examples, variations, sentenceTarget } from '../js/free-engine.js';
import { natureGroups } from '../js/nature.js';
import { audit, draft } from '../scripts/draft-unit.mjs';

const running = packs.find(p=>p.id==='run');
const base = examples('run');
const named = variations('run');

test('each previously isolated running target has a second purpose and sentence pattern', () => {
  const isolated = ['Distance','Équipement','Récupération','Faire une pause','Après la course','Garder le contact'];
  const originals = base.filter(r=>isolated.includes(r.aim) && !r.inf && r.headword!=='caminar');
  assert.equal(new Set(originals.map(r=>r.headword)).size,23);
  for (const old of originals) {
    const transfer = named.filter(r=>r.headword===old.headword && r.aim!==old.aim && r.frame!==old.frame);
    assert.ok(transfer.length>=2,old.headword);
    assert.ok(transfer.every(r=>r.reply!==old.reply && r.fr!==old.fr && r.answer===old.answer));
  }
  for (const card of running.items) {
    const prompts = new Set([...base,...named].filter(r=>r.headword===card.es).map(r=>r.es));
    assert.ok(prompts.size>=2,card.es);
  }
});

test('gear and color agree independently in French and Spanish, including the watch', () => {
  const rows = named.filter(r=>r.frameId==='run.borrow');
  assert.equal(rows.length,16);
  for (const row of rows) {
    const [word] = row.support;
    const card = word.card;
    assert.ok(colorGroup.items.includes(card));
    assert.equal(word.surface,row.slots.color.es);
    assert.equal(row.answer,row.headword);
    assert.equal(row.after,' '+word.surface+'?');
    assert.equal(word.contrasts.length,3);
    assert.ok(![...word.contrasts,...word.forms].includes(word.surface));
    assert.deepEqual(word.contrasts, rows.filter(r=>r.headword===row.headword && r!==row).map(r=>r.slots.color.es));
  }
  const shoes = rows.find(r=>r.es==='¿Me prestas los tenis de correr rojos?');
  assert.equal(shoes.fr,'Tu me prêtes les chaussures de course rouges ?');
  assert.equal(shoes.support[0].card.es,'rojo');
  assert.deepEqual(shoes.support[0].forms,['rojo','roja','rojas']);
  assert.ok(shoes.support[0].contrasts.includes('azules'));
  assert.equal(rows.find(r=>r.es==='¿Me prestas el reloj blanco?').fr,'Tu me prêtes la montre blanche ?');
  assert.equal(rows.find(r=>r.es==='¿Me prestas la gorra azul?').fr,'Tu me prêtes la casquette bleue ?');
});

test('pain reports link to existing body senses and keep the requested action as target', () => {
  const body = natureGroups.find(g=>g.title==='Le corps en mouvement');
  const rows = named.filter(r=>r.frameId==='run.adapt');
  assert.equal(rows.length,16);
  for (const row of rows) {
    const [word] = row.support;
    assert.ok(body.items.includes(word.card));
    assert.equal(word.card.es,word.surface);
    assert.equal(row.answer,row.slots.action.es);
    assert.equal(row.headword,row.answer);
  }
  assert.equal(rows.find(r=>r.es==='Me duele el tobillo. ¿Podemos parar?').fr,'J’ai mal à la cheville. On peut s’arrêter ?');
});

test('draft rejects missing agreement and ambiguous colors', () => {
  const {unit} = draft('run');
  const colors = unit.frames.find(f=>f.id==='run.borrow').slots.color.support;
  delete colors[0].byTarget['la gorra'];
  assert.match(audit(unit).summary.errors.join(' '),/appui invalide.*la gorra/);
  colors[0] = colors[1];
  assert.match(audit(unit).summary.errors.join(' '),/appui ambigu/);
});

test('neutral verbs can vary in full vocabulary prompts while the details remain fixed', () => {
  for (const [topic,model,accepted,changed] of [
    ['run','¿Cómo te encuentro en Strava?','¿Cómo te busco en Strava?','¿Cómo te busco en Instagram?'],
    ['coffee','¿Volvemos el sábado?','¿Regresamos el sábado?','¿Regresamos esta noche?'],
  ]) {
    const row = examples(topic).find(r=>r.es===model);
    assert.equal(sentenceTarget(row,accepted),accepted);
    assert.equal(sentenceTarget(row,changed),model);
  }
});
