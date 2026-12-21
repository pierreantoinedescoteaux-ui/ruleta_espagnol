import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { topics } from '../js/catalog.js';
import { collections } from '../js/taxonomy.js';
import { topicArt } from '../js/topic-art.js';

test('each topic and collection has its own local render and the same art in practice',()=>{
  const ids=topics.map((g,i)=>g.pack || 'theme-'+i).concat(collections.map(g=>'collection-'+g.id));
  const paths=ids.map(topicArt);
  assert.equal(new Set(paths).size,ids.length);
  ids.forEach((id,i)=>{
    assert.ok(paths[i] && existsSync(new URL('../'+paths[i],import.meta.url)),id);
    if(i<topics.length) assert.equal(topicArt(i),paths[i],id);
  });
});
