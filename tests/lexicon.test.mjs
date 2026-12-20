import { wordGroups } from '../js/word-building.js';
import { vocabGroups } from '../js/vocab.js';
import assert from 'node:assert/strict';
import { groups } from '../js/lexicon-data.js';
import { grammarGroups } from '../js/grammar-groups.js';
import { VERBS } from '../js/verbs.js';

const topics = [...groups, ...grammarGroups, ...wordGroups, ...vocabGroups];
for (const group of topics) {
  assert.ok(group.title && group.intro && group.items.length >= 5, group.title);
  for (const field of ['es','fr']) {
    const labels = group.items.map(item => item[field].trim().toLowerCase());
    assert.equal(new Set(labels).size, labels.length, group.title + ' ' + field);
  }
  for (const entry of group.items) {
    for (const key of ['es','fr','example','translation','tip']) {
      assert.ok(entry[key]?.trim() && !entry[key].includes('undefined'), group.title + ' ' + key);
    }
  }
}
assert.deepEqual(new Set(grammarGroups[1].items.map(entry => entry.es)),new Set(VERBS.map(v => v.inf)));
console.log(topics.length, 'topics,', topics.reduce((n,g)=>n+g.items.length,0), 'entries');

// Missing files in the pre-cache manifest would break cold offline starts.
import { readFileSync } from 'node:fs';
const root = new URL('../',import.meta.url);
const worker = readFileSync(new URL('sw.js', root),'utf8');
for (const name of ['js/grammar-groups.js','js/lexicon-data.js','js/lexicon.js','js/quiz.js','css/quiz.css','css/lexicon.css']) {
  assert.ok(worker.includes(`'${name}'`),name);
  assert.ok(readFileSync(new URL(name,root)).length);
}
