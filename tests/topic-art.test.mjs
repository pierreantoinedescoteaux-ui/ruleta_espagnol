import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { topics } from '../js/catalog.js';
import { collections } from '../js/taxonomy.js';
import { topicArt } from '../js/topic-art.js';

import {foundations} from '../js/foundation-batches.js';
test('original models remain distinct, new lessons reuse declared art in practice',()=>{
  const ids=topics.map((g,i)=>g.pack || 'theme-'+i).concat(collections.map(g=>'collection-'+g.id));
  const paths=ids.map(topicArt);
  const reused=new Map(foundations.filter(b=>b.art).map(b=>[b.unit,b.art]));
  const originals=paths.filter((path,i)=>!reused.has(ids[i]));
  assert.equal(new Set(originals).size,originals.length);
  for(const [unit,model] of reused){
    const path=topicArt(unit);
    assert.ok(originals.includes(path),unit);
    assert.ok(path.endsWith('/'+model+'.webp'),unit);
  }
  ids.forEach((id,i)=>{
    assert.ok(paths[i] && existsSync(new URL('../'+paths[i],import.meta.url)),id);
    if(i<topics.length) assert.equal(topicArt(i),paths[i],id);
  });
});
