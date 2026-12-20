import assert from 'node:assert/strict';
import {phrases} from '../js/situations.js';
import {readFileSync} from 'node:fs';
for(let i=0;i<4;i++) {
  for (const tense of ['pres','pret','irA']) {
    const rows=phrases(i,tense);
    assert.equal(new Set(rows.map(row=>row.es)).size,12);
    for (const row of rows){
      assert.equal(row.cue.replace('___',row.form),row.es);
      assert.doesNotMatch(row.fr,/undefined|Je arrive/);
    }
  }
}
assert.equal(phrases(1,'pret')[0].form,'llegué');
assert.equal(phrases(3,'irA')[2].fr,'Nous allons nous entraîner à la salle de sport.');
const worker = readFileSync(new URL('../sw.js',import.meta.url),'utf8');
for(const [,path] of worker.matchAll(/'((?:js|css|vendor|assets)\/[^']+)'/g)){
  assert.ok(readFileSync(new URL('../'+path,import.meta.url)).length,path);
}
