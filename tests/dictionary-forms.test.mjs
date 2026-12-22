import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { formGroups } from '../js/dictionary-forms.js';
import { lookup, translatedForms } from '../js/dictionary.js';
import { dictionaryGloss } from '../js/gloss.js';

test('surface index and dictionary are built from the same ordering',()=>{
  const from=name=>readFileSync(new URL('../js/'+name,import.meta.url));
  const hash=createHash('sha256').update(from('dictionary-data.js')).digest('hex');
  assert.ok(from('dictionary-forms.js').toString().includes('Dictionary SHA-256 '+hash));
  assert.ok(formGroups.length>300);
});

test('search and translation find inflected forms with the source of their lemma',async()=>{
  for(const [word,lemma,french] of [['disfruta','disfrutar','profiter'],['llegó','llegar','arriver'],
    ['repetíamos','repetir','répéter'],['evitemos','evitar','éviter'],['jirafas','jirafa','girafe']]){
    const hit=await dictionaryGloss(word);
    assert.equal(lookup(word)[0].es,lemma);
    assert.equal(hit.hint.es,lemma);
    assert.ok(hit.lines[0].toLowerCase().includes(french));
    assert.ok(hit.source.includes(lemma+'#es'));
  }
  assert.deepEqual(translatedForms('evitemoss'),[]);
  assert.deepEqual(translatedForms('repetiamos'),[]);
  assert.equal(await dictionaryGloss('evitemoss'),null);
});
