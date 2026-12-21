import assert from 'node:assert/strict';
import {phrases, formsFor, checkPhrase} from '../js/situations.js';
import {readFileSync} from 'node:fs';
import { places } from '../js/catalog.js';

for (const [i, { slug, verb }] of places.entries()) {
  for (const tense of ['pres','pret','irA','fut','cond']) {
    const rows = phrases(slug, tense);
    assert.deepEqual(phrases(i, tense), rows);
    assert.ok(rows.every(row => row.inf === verb));
    assert.equal(new Set(rows.map(row=>row.es)).size,12);
    for (const row of rows){
      assert.equal(row.cue.replace('___',row.form),row.es);
      assert.equal(checkPhrase(row.es,row,true),'exact');
      assert.equal(checkPhrase(row.es.split(' ').slice(1).join(' '),row,true),'exact');
      assert.equal(checkPhrase(row.form,row,false),'exact');
      assert.equal(checkPhrase(row.form,row,true),'miss');
      assert.doesNotMatch(row.fr,/undefined|Je arrive/);
    }
  }
}
for (const unknown of ['unknown', 'constructor', places.length]) {
  assert.throws(() => phrases(unknown, 'pres'), RangeError);
}
assert.equal(phrases('bus','pret')[0].form,'llegué');
assert.equal(phrases('gym','irA')[2].fr,'Nous allons nous entraîner à la salle de sport.');
assert.deepEqual(formsFor('tomar','cond'),['tomaría','tomarías','tomaría','tomaríamos','tomarían']);
assert.equal(phrases('gym','cond')[2].fr,'Nous nous entraînerions à la salle de sport.');
assert.equal(checkPhrase('  Llegaria a la terminal!',phrases('bus','cond')[0],true),'accent');
assert.equal(checkPhrase('Llegaría al centro',phrases('bus','cond')[0],true),'miss');
assert.equal(phrases('cafe','fut')[0].fr,'Je prendrai un café noir.');
assert.equal(phrases('cafe','cond')[0].fr,'Je prendrais un café noir.');
assert.equal(phrases('bus','fut')[0].fr,'J’arriverai à la gare routière.');
assert.equal(phrases('bus','irA')[0].fr,'Je vais arriver à la gare routière.');
assert.equal(phrases('salsa','fut')[7].es,'Tú bailarás al son de la orquesta.');
assert.equal(phrases('salsa','fut')[7].fr,'Tu danseras au son de l’orchestre.');
assert.equal(phrases('gym','fut')[1].fr,'Tu t’entraîneras à la salle de sport.');
assert.equal(phrases('gym','pret')[2].fr,'Nous nous sommes entraînés à la salle de sport.');
const worker = readFileSync(new URL('../sw.js',import.meta.url),'utf8');
for(const [,path] of worker.matchAll(/'((?:js|css|vendor|assets)\/[^']+)'/g)){
  assert.ok(readFileSync(new URL('../'+path,import.meta.url)).length,path);
}

// One form ledger for both the typed verb and the sentence. A skipped
// answer, an unrelated missing noun and an assisted success differ.
import { assessPhrase } from '../js/situations.js';
import { applyTurn } from '../js/flow-feedback.js';
import { load, itemKey } from '../js/store.js';
import { mistakes } from '../js/mistakes.js';
function attempt(text,full,assisted=false,row=phrases('cafe','pres')[0]){
  const st=load();
  const {task,result}=assessPhrase(text,row,full);
  applyTurn(st,task,result,{assisted});
  return st;
}
for(const {slug} of places){
  for(const tense of ['pres','pret','irA','fut','cond']){
    for(const row of phrases(slug,tense)){
      for(const [text,full] of [[row.form,false],[row.es,false],[row.es,true],[row.es.slice(row.es.indexOf(' ')+1),true]]){
        const st=attempt(text,full,false,row);
        assert.equal(st.total,1);
        assert.equal(st.items[itemKey(row.inf,tense,row.person)].g,3);
      }
    }
  }
}
assert.equal(attempt('tomo',false,true).total,0);
assert.equal(attempt('tomo un tinto',true,true).total,0);
assert.equal(attempt('tomo un café',true).total,0);
assert.equal(attempt('tomo un café',false).total,0);
assert.equal(attempt('tomo un café',true).repairs[0].target,'tinto');
assert.equal(attempt('tomé un tinto',true).items['tomar|pres|0'].g,0);
assert.equal(mistakes(attempt('tomas un tinto',true)).total,1);
assert.equal(mistakes(attempt('tomas',false)).forms.length,1);
assert.equal(mistakes(attempt('',false)).forms.length,1);
assert.equal(attempt('tome un tinto',true,false,phrases('cafe','pret')[0]).total,0);
