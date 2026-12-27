import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {audit,render,validatePatches} from '../scripts/metadata.mjs';
import {lookup} from '../js/dictionary.js';
import {categoryHint,membership,enrichmentFor} from '../js/library.js';
import {createCard} from '../js/notebook.js';
import {load,exportData,importData} from '../js/store.js';
import {topics} from '../js/catalog.js';

const result=audit();
test('all bundled meanings reproduce the metadata artifact and exact lookup',()=>{
  assert.equal(render(result),readFileSync(new URL('../js/metadata-enrichment.js',import.meta.url),'utf8'));
  for(const row of result.dictionary){
    const found=enrichmentFor(row);
    assert.deepEqual(found?.path,row.path);
    assert.deepEqual(found?.slots||[],row.slots);
    assert.deepEqual(found?.contexts||[],row.contexts);
    assert.ok(row.fr && row.pos);
  }
  const t=result.totals;
  assert.equal(t.annotated+t.bySource.conflict+t.bySource.unmapped,t.dictionary);
  assert.ok(t.annotated>6000 && t.activeLinked>50 && t.firstLevelPositions>t.firstLevelDistinct);
  assert.equal(t.activeWithoutGlossOrPos+t.activeWithoutPath,0);
});

test('import uses the exact meaning and respects explicit personal categories after backup',()=>{
  const meanings=lookup('loro').filter(c=>c.es==='loro');
  const bird=meanings.find(c=>c.fr==='Perroquet');
  assert.deepEqual(enrichmentFor(bird).path,['Nature','Animaux','Oiseaux']);
  const birdSlots=enrichmentFor(bird).slots;
  assert.ok(birdSlots.includes('wildlife'));
  assert.equal(birdSlots.filter(k=>k.startsWith('theme-21-task-')).length,6);
  const leg=enrichmentFor(lookup('pierna').find(c=>c.fr==='Jambe'));
  assert.deepEqual(leg.contexts.sort(),['run','theme-18']);
  assert.deepEqual(leg.slots.filter(k=>!k.includes('-task-')).sort(),['run-pain:part','theme-18-pain:part']);
  assert.equal(leg.slots.filter(k=>k.startsWith('theme-19-task-')).length,6);
  for(const other of meanings.filter(c=>c!==bird))assert.notEqual(categoryHint(other),'Oiseaux');
  assert.equal(enrichmentFor({...bird,pos:'Verbe'}),undefined);
  const vulture=lookup('buitre')[0];
  assert.equal(categoryHint(vulture),'Oiseaux');
  assert.deepEqual(enrichmentFor(vulture).slots,[]);
  const st=load();
  st.notebook.cards.push(createCard({...vulture,category:categoryHint(vulture)},null,[]));
  const [saved]=importData(exportData(st)).notebook.cards;
  assert.ok(membership(saved).has(topics[21]));
  assert.ok(!membership({...saved,category:'Mon groupe'}).has(topics[21]));
  assert.ok(membership({...saved,category:'Poissons'}).has(topics[21]));
  assert.equal(categoryHint({es:'te',fr:'thé',pos:'Nom'}),'');
});

test('batch review validates complete tuples and existing paths with no slot injection',()=>{
  const patch={sense:['campana','Cloche','n'],path:['Musique et danse','Musique'],reason:'Review'};
  const validate=p=>validatePatches(JSON.stringify(p),result.active);
  assert.equal(validate(patch).size,1);
  for(const extra of [{sense:['campana','Cloches','n']},{path:['Fiction']},{reason:''},{slots:['wildlife']}]){
    assert.throws(()=>validate({...patch,...extra}),/Invalid/);
  }
  const text=JSON.stringify(patch);
  assert.throws(()=>validatePatches(text+'\n'+text,result.active),/duplicate/);
});

import { templateGraph } from '../scripts/metadata.mjs';

test('inspection export joins every recipe and nested slot to the same runtime meanings and links',()=>{
  const {categories,contexts,extra,templates,bindings}=templateGraph(result.active);
  const byId=new Map([...result.active,...extra].map(c=>[c.id,c]));
  const branches=new Map(categories.map(c=>[c.name,c]));
  const places=new Map(contexts.map(c=>[c.id,c]));
  for(const c of byId.values()){
    assert.ok(c.es && c.fr && c.pos && c.paths.length,c.id);
    for(const path of c.paths)for(const name of path)assert.ok(branches.has(name),name);
    for(const id of c.contexts)assert.ok(places.has(id),id);
  }
  for(const t of templates){
    assert.ok(places.has(t.context));
    for(const role of t.slots){
      const pool=bindings.filter(b=>b.template===t.id && b.role===role);
      assert.ok(new Set(pool.map(c=>c.index)).size>=2);
      for(const b of pool){
        assert.ok(b.es && b.fr && b.senses.length && b.senses.every(k=>byId.has(k)));
        if(b.source)assert.ok(b.senses.includes(b.source));
      }
    }
  }
  assert.ok(bindings.filter(b=>b.template==='run-plan' && b.role==='place' && b.variant).length>=20);
  assert.ok(places.get('run').contexts.includes('theme-18'));
  assert.ok(branches.get('Parties du corps').contexts.includes('theme-18'));
});
