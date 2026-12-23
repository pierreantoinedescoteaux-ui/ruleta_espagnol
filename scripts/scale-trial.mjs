// Exercise notebook restoration and practice on a disposable state. No browser data.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { load, exportData, importData } from '../js/store.js';
import { updateNotebook, validNotebook, metadataGaps, personalGroups } from '../js/notebook.js';
import { uniqueCards } from '../js/catalog.js';
import { keyFor } from '../js/stars.js';
import { recordWord, validReviews } from '../js/review.js';
import { reviewFormat } from '../js/adaptive-review.js';
import { slot, wordCue } from '../js/word-cue.js';

const queue=JSON.parse(readFileSync(0, 'utf8'));
assert.equal(queue.length,5000);
assert.equal(new Set(queue.map(row=>row.word)).size,queue.length);
const st=load(), old=new Set(uniqueCards.map(keyFor));
const sheets=queue.map(({word,pos,candidate})=>{
  const [es,fr,en,example,translation,kind,,gender]=candidate?.draft ?? [word,'','','','',pos];
  assert.equal(es,word);
  assert.equal(pos,kind);
  const path=candidate?.path;
  const id='mine-'+createHash('sha256').update(JSON.stringify([word,pos])).digest('hex').slice(0,20);
  return {id,es,fr,en,example,translation,pos,gender:gender || '',tags:path?.join(' / ') || '',
    category:path?.at(-1) || 'À classer',tip:'',note:'',sourceWord:''};
});
st.notebook=updateNotebook(st.notebook,sheets);
assert.ok(validNotebook(st.notebook));
const {cards,drafts}=st.notebook;
assert.equal(cards.length+drafts.length,queue.length);
assert.equal(personalGroups(cards).flatMap(g=>g.items).length,cards.length);
assert.ok(drafts.every(c=>!c.fr));
assert.deepEqual(st.wordReview,{});
const time=Date.UTC(2026,11,23,12);
const original=uniqueCards[0];
recordWord(st,original,'recalled',time);
const prior=structuredClone(st.wordReview[keyFor(original)]);
const missingSlots=[], sharedPrompts=[];
const normalize=s=>s.trim().normalize().toLowerCase().replaceAll('’',"'").replace(/\s+/g,' ');
const existingPrompts=new Set(uniqueCards.map(c=>normalize(c.fr)));
for(const c of cards){
  assert.ok(!old.has(keyFor(c)));
  assert.deepEqual(metadataGaps(c),[]);
  assert.equal(wordCue(c).answer,c.es);
  if(!slot(c,0))missingSlots.push(c.es);
  if(existingPrompts.has(normalize(c.fr)))sharedPrompts.push(c.es);
  assert.equal(reviewFormat(st,c),'words');
  recordWord(st,c,'seen',time);
  assert.equal(st.wordReview[keyFor(c)].level,0);
  assert.equal(reviewFormat(st,c),'recall');
  recordWord(st,c,'recalled',st.wordReview[keyFor(c)].due);
  assert.ok(st.wordReview[keyFor(c)].level>0);
}
assert.ok(validReviews(st.wordReview));
assert.equal(Object.keys(st.wordReview).length,cards.length+1);
const saved=exportData(st),restored=importData(saved);
assert.deepEqual(restored.notebook,st.notebook);
assert.deepEqual(restored.wordReview,st.wordReview);
assert.deepEqual(restored.wordReview[keyFor(original)],prior);
const corrupt=JSON.parse(saved);
corrupt.data.notebook.drafts.at(-1).id=cards[0].id;
assert.throws(()=>importData(JSON.stringify(corrupt)),/Carnet invalide/);
assert.deepEqual(importData(saved).wordReview,st.wordReview);
console.log(JSON.stringify({loaded:sheets.length,practice:cards.length,held:drafts.length,missingSlots,sharedPrompts,bytes:Buffer.byteLength(saved)}));
