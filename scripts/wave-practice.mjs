// Isolated test of real choice / recall behavior without course examples.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {topics, uniqueCards} from '../js/catalog.js';
import {metadata} from '../js/taxonomy.js';
import {roles} from '../js/social-data.js';
import {goals} from '../js/scenario-data.js';
import {recordWord} from '../js/review.js';
import {reviewFormat} from '../js/adaptive-review.js';
import {updateNotebook, validNotebook} from '../js/notebook.js';
import {load, importData, exportData} from '../js/store.js';
import {keyFor} from '../js/stars.js';

if(process.argv.includes('--catalog')){
  const known=uniqueCards.map(c=>[c.es,c.fr,metadata(c).pos]);
  const lessons=topics.map(t=>[t.title,t.items.map(c=>[c.example,c.translation])]);
  const slots=goals.flatMap(g=>g.scenarios.flatMap(s=>Object.values(s.slots).flatMap(pool=>
    pool.flatMap(term=>[term.source || term,...(term.variants || [])].map(c=>[c.es,c.fr])))));
  slots.push(...Object.values(roles).flatMap(r=>r.terms.map(([es,fr])=>[es,fr])));
  console.log(JSON.stringify({known,lessons,slots}));
}else{
  const records=JSON.parse(readFileSync(0,'utf8'));
  const st=load();
  const sheets=records.map(([es,fr,pos,gender],i)=>({
    es,fr,pos,gender,id:'mine-wave-'+String(i).padStart(6,'0'),category:'À classer',
    en:'',tags:'',example:'',translation:'',tip:'',note:'',sourceWord:''
  }));
  st.notebook=updateNotebook(st.notebook,sheets);
  assert.ok(validNotebook(st.notebook));
  assert.equal(st.notebook.cards.length,records.length);
  assert.equal(new Set(sheets.map(c=>c.fr)).size,sheets.length);
  assert.equal(Object.keys(st.wordReview).length,0);
  for(const c of st.notebook.cards){
    assert.ok(!c.catalogKey && !c.example);
    assert.equal(reviewFormat(st,c),'words');
    recordWord(st,c,'seen',Date.UTC(2026,11,23,12));
    const id=keyFor(c);
    assert.equal(st.wordReview[id].level,0);
    assert.equal(reviewFormat(st,c),'recall');
    recordWord(st,c,'recalled',st.wordReview[id].due);
    assert.equal(st.wordReview[id].level,1);
  }
  const restored=importData(exportData(st));
  assert.deepEqual(restored.wordReview,st.wordReview);
  assert.deepEqual(restored.notebook,st.notebook);
  console.log(JSON.stringify({tested:sheets.length}));
}
