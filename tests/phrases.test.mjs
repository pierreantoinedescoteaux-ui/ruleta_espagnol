import assert from 'node:assert/strict';
import {phrases, formsFor, checkPhrase} from '../js/situations.js';
import {readFileSync} from 'node:fs';
for(let i=0;i<4;i++) {
  for (const tense of ['pres','pret','irA','fut','cond']) {
    const rows=phrases(i,tense);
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
assert.equal(phrases(1,'pret')[0].form,'llegué');
assert.equal(phrases(3,'irA')[2].fr,'Nous allons nous entraîner à la salle de sport.');
assert.deepEqual(formsFor('tomar','cond'),['tomaría','tomarías','tomaría','tomaríamos','tomarían']);
assert.equal(phrases(3,'cond')[2].fr,'Nous nous entraînerions à la salle de sport.');
assert.equal(checkPhrase('  Llegaria a la terminal!',phrases(1,'cond')[0],true),'accent');
assert.equal(checkPhrase('Llegaría al centro',phrases(1,'cond')[0],true),'miss');
assert.equal(phrases(0,'fut')[0].fr,'Je prendrai un café noir.');
assert.equal(phrases(0,'cond')[0].fr,'Je prendrais un café noir.');
assert.equal(phrases(1,'fut')[0].fr,'J’arriverai à la gare routière.');
assert.equal(phrases(1,'irA')[0].fr,'Je vais arriver à la gare routière.');
assert.equal(phrases(2,'fut')[7].es,'Tú bailarás al son de la orquesta.');
assert.equal(phrases(2,'fut')[7].fr,'Tu danseras au son de l’orchestre.');
assert.equal(phrases(3,'fut')[1].fr,'Tu t’entraîneras à la salle de sport.');
assert.equal(phrases(3,'pret')[2].fr,'Nous nous sommes entraînés à la salle de sport.');
const worker = readFileSync(new URL('../sw.js',import.meta.url),'utf8');
for(const [,path] of worker.matchAll(/'((?:js|css|vendor|assets)\/[^']+)'/g)){
  assert.ok(readFileSync(new URL('../'+path,import.meta.url)).length,path);
}
