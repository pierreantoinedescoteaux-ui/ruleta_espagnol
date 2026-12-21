import test from 'node:test';
import assert from 'node:assert/strict';
import {audit, readingEvidence} from '../scripts/audit-coverage.mjs';
import {uniqueCards} from '../js/catalog.js';

test('everyday checklist separates lookup, target, table and roulette evidence',()=>{
  const report=audit();
  assert.equal(report.senses.length,uniqueCards.length);
  assert.equal(report.senses.every(s=>s.cefr.readingBand===null),true);
  assert.equal(new Set(report.sample.map(r=>[r.word,r.pos].join('|'))).size,report.sample.length);
  const drink=report.sample.find(r=>r.word==='beber');
  assert.ok(drink.dictionary && drink.table && drink.roulette && drink.catalogIds.length);
  const water=report.sample.find(r=>r.word==='agua');
  assert.ok(water.catalogIds.length);
  assert.ok(!('table' in water));
  assert.throws(()=>audit({limit:-1}),/limit/);
});

test('reading bands need adequate, unambiguous evidence and never imply a CEFR grade',()=>{
  const row=first_band=>({first_band});
  assert.equal(readingEvidence([],false).status,'unknown');
  assert.equal(readingEvidence([row(null)],false).status,'sparse');
  assert.equal(readingEvidence([row('A1')],true).readingBand,null);
  assert.equal(readingEvidence([row('A2'),row('B1')],false).status,'review');
  assert.equal(readingEvidence([row('B2')],false).readingBand,'B2');
  assert.throws(()=>readingEvidence([row('C2')],false),/band/);
});

test('keyed external observations tolerate reordered rows but reject drift and duplicate IDs',()=>{
  const observed=audit().senses.map(({cefr,...card})=>({card,rows:[{first_band:'A1'}]})).reverse();
  const source={provenance:{sha256:'fixture'},observed,leads:[
    {word:'beber',pos:'Verbe',documents:50},
    {word:'zemplo',pos:'Nom',documents:9},
    {word:'zótro',pos:'Nom',documents:11}
  ]};
  const report=audit({source,limit:1});
  assert.deepEqual(report.gaps.map(g=>g.word),['zótro']);
  const meanings=report.senses.filter(s=>s.es==='el descanso');
  assert.equal(meanings.length,2);
  assert.ok(meanings.every(s=>s.cefr.status==='review'));
  assert.equal(report.senses.find(s=>s.es==='beber').cefr.readingBand,'A1');
  observed.push(observed[0]);
  assert.throws(()=>audit({source}),/Regenerate/);
  observed.pop();
  observed[0].card.fr='autre sens';
  assert.throws(()=>audit({source}),/Stale/);
});

test('preferences and everyday words are teachable, leaving only unchecked reflexive targets',()=>{
  const {sample}=audit();
  const pending=sample.filter(row=>!row.catalogIds.length).map(row=>row.word);
  assert.ok(pending.every(word=>['llamarse','levantarse','sentarse'].includes(word)));
  for(const word of ['gustar','quedar','doler','costar','probar','despertar']){
    const row=sample.find(item=>item.word===word);
    assert.ok(row.catalogIds.length && row.table && row.roulette,word);
  }
});
