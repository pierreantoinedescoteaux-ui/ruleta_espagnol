import '../js/dictionary.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {auditWordBuilding,auditPatterns} from '../scripts/audit-word-building.mjs';
import {entries} from '../js/dictionary-data.js';
import {genders} from '../js/dictionary-gender.js';
import {genderFor,wordFamily,wordHints} from '../js/word-hints.js';

test('noun agreements follow the Spanish sense, including stressed feminine nouns',()=>{
  for (const [es,gender] of [
    ['la mano','f'],['el problema','m'],['las pesas','f'],['el agua','f'],
    ['un águila','f'],['el ave','f'],['el hambre','f'],['la caminadora','f'],
    ['el guía','m'],['la guía','f'],['paso',''],['la',''],['un poco más rápido',''],
  ]) assert.equal(genderFor({es}),gender,es);
  assert.equal(genderFor({es:'paso',pos:'Verbe',fr:'je passe'}),'');
  assert.equal(genderFor({es:'paso',fr:'Allure'}),'m');
  assert.equal(genderFor({es:'tinto',pos:'Adjectif',fr:'teint'}),'');
  assert.equal(genderFor({es:'agua',fr:'eau'}),'f');
  assert.equal(genderFor({es:'caminadora',fr:'le tapis de course'}),'f');
});

test('dictionary data stays aligned to senses and skips ambiguous or unknown cases',()=>{
  assert.equal(genders.length,entries.length);
  for (const [i,[es,,pos]] of entries.entries()) {
    if (i>0) assert.ok(es>=entries[i-1][0]);
    if (pos !== 'n') assert.equal(genders[i],'-');
  }
  for (const [es,fr,gender] of [
    ['capital','Capitale, ville principale d’un pays','f'],['capital','Capital','m'],
    ['capital','',''],['azúcar','Sucre, glucide',''],['casa','Maison','f'],
    ['cóndor','Condor','m'],['desconocidísimo','',''],
  ]) assert.equal(genderFor({es,fr,pos:'Nom'}),gender);
});

test('reviewed clues distinguish suffixes, compounds and prepositions',()=>{
  assert.deepEqual(wordFamily({es:'la caminadora'}),
    {base:'caminar',stem:'camina',focus:'dora',meaning:'marcher'});
  assert.equal(wordFamily({es:'el comedor'}).base,'comer');
  assert.equal(wordFamily({es:'rápidamente'}).stem,'rápida');
  assert.equal(wordFamily({es:'la botella de agua'}).focus,'de');
  assert.equal(wordFamily({es:'sacacorchos'}).focus,'corchos');
  assert.equal(wordFamily({es:'la cascada'}),null);
  assert.equal(wordHints({es:'correr'}),null);
  assert.equal(wordHints({es:'rápidamente'},{compact:true}),null);
});

test('candidate scan leaves false friends for review',()=>{
  const rows=auditWordBuilding();
  assert.equal(rows.find(r=>r.es==='la cascada').reviewed,false);
  assert.equal(rows.find(r=>r.es==='la caminadora').reviewed,true);
});

test('editorial pattern scan checks both forms, parts of speech, accents and duplicates',()=>{
  const pairs=auditPatterns([
    ['universidad','Université','n'],['universidad','université','n'],
    ['pregunta','Question','n'],['antidopaje','Antidopage','a'],
    ['rápido','Rapide','a'],['rápidamente','Rapidement','d'],
    ['suave','Doux','a'],['suavemente','Doucement','d'],
    ['libro','Livre','n'],['libramente','Libre','d'],['lentamente','Lentement','d']
  ]);
  assert.deepEqual(pairs.map(p=>[p.base,p.es]),[
    ['université','universidad'],['rápido','rápidamente'],['suave','suavemente']
  ]);
});
