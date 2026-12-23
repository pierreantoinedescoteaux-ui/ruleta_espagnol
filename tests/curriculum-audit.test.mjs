import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {inventory,rehearse,trial} from '../scripts/curriculum-audit.mjs';
import {audit} from '../scripts/metadata.mjs';
import {topics} from '../js/catalog.js';
import {keyFor} from '../js/stars.js';
import {sentenceTerms} from '../js/sentence-terms.js';

const {dictionary}=audit();
test('editor counts queue categories separately from narrow filters and unmapped categories',()=>{
  const {anchors,breakdown}=inventory();
  assert.ok(breakdown.category.lists>anchors.length);
  assert.equal(anchors.find(g=>g.queue==='C03').id,'theme-19');
  assert.equal(anchors.find(g=>g.queue==='C05').id,'theme-34');
  assert.equal(anchors.find(g=>g.queue==='C13').id,'theme-35');
  assert.equal(anchors.filter(g=>g.id && g.count>=20).length,13);
  for(const a of anchors.filter(a=>a.id))assert.equal(a.gap,Math.max(20-a.count,0));
});
test('24 active additions match the exact reviewed senses without changing the catalogue',()=>{
  const snapshot=topics.map(t=>t.items.map(keyFor));
  const results=rehearse(trial(),dictionary);
  assert.deepEqual(results.map(r=>[r.before,r.after,r.short]),[[8,41,0],[8,20,0]]);
  const terms=results.flatMap(g=>g.terms);
  assert.equal(new Set(terms.map(t=>t.id)).size,24);
  for(const t of terms){
    const [es,fr,code]=JSON.parse(t.sourceKey);
    const row=dictionary.find(r=>r.es===es && r.fr===fr && r.code===code);
    assert.equal(row.card,t.id);
    if(es!=='puente')assert.deepEqual(t.sourcePath,t.proposedPath);
    else assert.deepEqual(t.sourcePath,['Voyage','Repères en ville']);
  }
  const wrist=terms.find(t=>t.card.es==='la muñeca');
  assert.equal(wrist.card.fr,'le poignet');
  assert.deepEqual(JSON.parse(wrist.sourceKey),['muñeca','Poignet','n']);
  assert.ok(!terms.some(t=>t.card.fr==='la poupée'));
  for(const word of ['el puente','el camino']){
    const t=terms.find(t=>t.card.es===word);
    assert.ok(t.seenInSentence);
    assert.equal(t.id,keyFor(sentenceTerms.find(c=>c.es===word)));
  }
  assert.deepEqual(topics.map(t=>t.items.map(keyFor)),snapshot);
});
test('a stale dictionary meaning, duplicate, wrong unit or missing example stops a draft',()=>{
  for(const change of [
    d=>d[0].sections[0].rows[2][1]='Poupée',
    d=>d[0].sections[0].rows.push(d[0].sections[0].rows[0]),
    d=>d[1].unit='theme-21',
    d=>d[1].sections[0].rows[0][3]='',
  ]){
    const draft=trial();
    change(draft);
    assert.throws(()=>rehearse(draft,dictionary));
  }
});
test('the same reading frequency can be evidence for several senses without assigning a learner level',()=>{
  const dir=mkdtempSync(join(tmpdir(),'ruleta-bands-'));
  try{
    const file=join(dir,'sample.tsv');
    writeFileSync(file,'word\ttag\tnb_doc@a1\tnb_doc@a2\tnb_doc@b1\tnb_doc@b2\tnb_doc@c1\n' +
      'mango\tNC\t1\t3\t0\t0\t0\nmuñeca\tNC\t1\t1\t0\t0\t0\n');
    const result=JSON.parse(execFileSync('python3',['-B','scripts/enrich.py','--elelex',file,'--dictionary'],
      {cwd:new URL('../',import.meta.url),encoding:'utf8'}));
    assert.equal(result.cards,dictionary.length);
    assert.equal(result.labels_with_evidence,1);
    assert.equal(result.threshold_met,3);
    assert.equal(result.shared_label_with_evidence,3);
    assert.equal(result.sparse,2);
  }finally{rmSync(dir,{recursive:true,force:true})}
});
test('every supporting word has a lookup route in the active foundation examples',async()=>{
  const {readingGloss,dictionaryGloss}=await import('../js/gloss.js');
  const gaps=new Set();
  for(const {terms} of rehearse(trial(),dictionary))for(const {card,sourceKey} of terms){
    const [target]=JSON.parse(sourceKey);
    for(const m of card.example.matchAll(/\p{L}+/gu)){
      const word=m[0];
      // The staged noun has an exact source key and a gloss in its row.
      if(word.toLowerCase()===target)continue;
      const before=card.example.slice(0,m.index),after=card.example.slice(m.index+word.length);
      if(!readingGloss({word,before,after}).lines.length && !(await dictionaryGloss(word)))gaps.add(word);
    }
  }
  assert.deepEqual([...gaps],[]);
});
