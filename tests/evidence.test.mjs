import test from 'node:test';
import assert from 'node:assert/strict';
import { load, exportData, importData } from '../js/store.js';
import { keyFor } from '../js/stars.js';
import { packs } from '../js/free-data.js';
import { uniqueCards } from '../js/catalog.js';
import { observe, needsIntro, recordWord, sprintReady, evidenceFor } from '../js/review.js';
import { makeRound } from '../js/free-engine.js';
const [card]=packs[0].items;
test('decouple introduction, support, recognition, recall and an early sprint',()=>{
  const st=load();
  assert.ok(needsIntro(st,card));
  observe(st,card,'known');
  assert.ok(!needsIntro(st,card) && !sprintReady(st,card));
  observe(st,card,'known');
  assert.ok(needsIntro(st,card));
  observe(st,card,'shown');
  recordWord(st,card,'guided');
  assert.deepEqual(evidenceFor(st,card),{known:false,shown:true,assisted:true});
  assert.ok(!sprintReady(st,card));
  recordWord(st,card,'seen');
  assert.ok(!sprintReady(st,card));
  assert.ok(evidenceFor(st,card).recognized);
  const due=st.wordReview[keyFor(card)].due;
  recordWord(st,card,'recalled');
  assert.ok(sprintReady(st,card));
  assert.equal(st.wordReview[keyFor(card)].due,due);
  assert.deepEqual(importData(exportData(st)),st);
  recordWord(st,card,'help');
  assert.ok(!sprintReady(st,card));
});
test('migrates earned recall and rejects malformed evidence',()=>{
  const st=load();
  st.wordReview[keyFor(card)]={level:1,missed:false,due:1};
  assert.ok(sprintReady(st,card));
  assert.throws(()=>importData(exportData({...st,evidence:{foo:{known:'yes'}}})));
});
test('ids retain meanings between practice and review, with no homonym collapse',()=>{
  const st=load();
  const other=uniqueCards.filter(c=>c.es==='el descanso');
  assert.ok(other.length>=2);
  recordWord(st,other[0],'recalled');
  assert.ok(!sprintReady(st,other[1]));
  for(const {items,id} of packs) {
    for(const item of items) assert.ok(uniqueCards.some(c=>keyFor(c)===keyFor(item)));
    const es=new Set(items.map(i=>i.es));
    for(let i=0;i<60;i++)makeRound(id,Math.random,word=>{assert.ok(es.has(word),word);return 1});
  }
});
