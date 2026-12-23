// Exercise the production importer in memory. No generated module or user state is written.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { inputs, inspectImport, compile, preserve, render } from './foundations.mjs';
import { topics, uniqueCards } from '../js/catalog.js';
import { catalogVerbs } from '../js/verb-roster.js';
import { keyFor } from '../js/stars.js';

const norm=s=>s.normalize('NFC').toLowerCase().trim().replace(/^(?:la|el|los|las|un|una|unos|unas) /,'');
const old=new Set([...uniqueCards.map(c=>norm(c.es)),...catalogVerbs.map(v=>norm(v.inf))]);
if(process.argv.includes('--exclude')){
  console.log(JSON.stringify([...old].sort()));
}else{
  const batch=JSON.parse(readFileSync(0,'utf8'));
  const ids=new Set(uniqueCards.map(keyFor));
  const before=inputs(), unit='theme-'+topics.length;
  const insert=items=>{
    const words=items.map(x=>norm(x.draft[0]));
    assert.equal(new Set(words).size,items.length,'Repeated input word');
    assert(!words.some(w=>old.has(w)),'Existing standalone word');
    const groups=before.concat({unit,title:'Contrôle de volume',intro:'Essai hors ligne',art:'map',
      aliases:'banc',path:items[0].path,rows:items.map(x=>x.draft),
      domains:Object.fromEntries(items.map(x=>[x.draft[0],x.path]))});
    const scan=inspectImport(groups);
    if(scan.errors.length) throw Error(scan.errors.slice(0,3).join(' / '));
    const result=compile(groups);
    preserve(result);
    const cards=result.at(-1).cards;
    assert.equal(cards.length,items.length);
    assert.equal(new Set([...ids,...cards.map(keyFor)]).size,ids.size+items.length);
    return createHash('sha256').update(render(result)).digest('hex');
  };
  const start=performance.now(), hash=insert(batch);
  const elapsed=performance.now()-start;
  assert.throws(()=>insert([...batch,batch[0]]), /Repeated input/);
  const broken=structuredClone(batch);
  broken.at(-1).draft[4]='';
  assert.throws(()=>insert(broken),/incomplete bilingual data/);
  assert.equal(insert(batch),hash,'Retry changed output');
  console.log(JSON.stringify({cards:batch.length,retainedIDs:ids.size,compilerMs:Math.round(elapsed),hash}));
}
