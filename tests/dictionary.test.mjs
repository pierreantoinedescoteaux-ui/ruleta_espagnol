import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lookup, sourceURL, historyURL, licenseURL, credits } from '../js/dictionary.js';
import { entries } from '../js/dictionary-data.js';

test('offline pack has short plain-text senses, including phrases and Colombian usage', () => {
  const keys = new Set();
  for (const [es, fr, code] of entries) {
    assert.match(code, /^[nvadprcx]$/);
    assert.ok(es && fr && !/[<>&\n]/.test(es + fr));
    keys.add([es,fr,code].join('|'));
  }
  assert.equal(keys.size, entries.length);
  assert.ok(entries.length > 20000);
  assert.ok(entries.filter(([word]) => word.includes(' ')).length > 1000);
  assert.ok(entries.filter(([,fr]) => fr.endsWith('(Colombie)')).length > 60);
});

test('accent-aware bilingual lookup ranks exact senses before partial matches', () => {
  const tinto = {es:'tinto', fr:'Café noir (Colombie)', pos:'Nom'};
  assert.deepEqual(lookup('un tinto')[0], tinto);
  assert.deepEqual(lookup('CAFE NOIR')[0], tinto);
  assert.equal(lookup('¿Cómo?')[0].es, 'cómo');
  assert.equal(lookup('como')[0].es, 'como');
  assert.ok(!lookup('año').some(row => row.es === 'ano'));
  assert.equal(lookup('coeur')[0].es, 'corazón');
  assert.equal(lookup('la casa')[0].fr, 'Maison');
  assert.equal(lookup('buenos dias')[0].pos, 'Expression');
  assert.equal(lookup('ser')[0].fr, 'Être');
  assert.ok(lookup('danser').some(row => row.es === 'bailar' && row.pos === 'Verbe'));
  assert.ok(lookup('tomar').filter(row => row.es === 'tomar').length >= 2);
});

test('results are editable copies, capped and linked to both source and authors', () => {
  const answer = lookup('perro')[0];
  answer.fr = 'Mon chien';
  assert.notEqual(lookup('perro')[0].fr, answer.fr);
  assert.equal(lookup('ca').length, 8);
  for (const q of ['', '  ', '¿?', 'zzzzzzzzz', null]) assert.deepEqual(lookup(q), []);
  assert.equal(sourceURL('buenos días'), 'https://fr.wiktionary.org/wiki/buenos_d%C3%ADas#es');
  assert.equal(new URL(historyURL('café')).searchParams.get('title'), 'café');
  assert.match(licenseURL, /by-sa\/4\.0/);
  assert.match(credits, /Wiktionnaire.*Kaikki.*CC BY-SA/);
});
