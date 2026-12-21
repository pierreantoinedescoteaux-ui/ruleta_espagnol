import test from 'node:test';
import assert from 'node:assert/strict';
import { mistakes } from '../js/mistakes.js';
import { recordWord } from '../js/review.js';
import { grade, itemKey, load, importData, exportData } from '../js/store.js';
import { uniqueCards,places } from '../js/catalog.js';
import { phrases, venueReview } from '../js/situations.js';
import { dialogueTargets } from '../js/dialogue.js';
import { packs } from '../js/free-data.js';
import { examples } from '../js/free-engine.js';
import { assessTurn, applyTurn } from '../js/flow-feedback.js';
import { keyFor } from '../js/stars.js';

test('combined review separates misses from exposure, favorites and scheduled vocabulary',()=>{
  const st=load();
  const [a,b,c]=uniqueCards;
  st.saved.push(keyFor(b));
  recordWord(st,a,'seen');
  recordWord(st,c,'help',100);
  const form=itemKey('tener','pres',0);
  grade(st,form,0);
  st.repairs.push({cue:'¿Vamos al ___?',target:'parque'});
  const {words,forms,total}=mistakes(importData(exportData(st)));
  assert.deepEqual(words,[c]);
  assert.equal(forms[0].key,form);
  assert.equal(total,3);
  recordWord(st,c,'recalled',200);
  assert.equal(st.wordReview[keyFor(c)].due,600100);
  assert.equal(mistakes(st).total,2);
  grade(st,form,3);
  assert.equal(mistakes(st).total,1);
});

test('shared, venue, authored conversation and personal cards keep their original keys',()=>{
  const st=load();
  const card={es:'mi barrio',fr:'mon quartier',id:'mine-1'};
  st.notebook.cards.push(card);
  const cards=[...uniqueCards,card,...places.flatMap(p=>p.rounds.flatMap(r=>r.items)),...dialogueTargets];
  for (const item of cards) recordWord(st,item,'miss');
  assert.deepEqual(new Set(mistakes(st).words.map(keyFor)),new Set(cards.map(keyFor)));
  st.notebook.cards=[];
  assert.ok(!mistakes(st).words.includes(card));
});

test('choosing the wrong conjugation in a topic creates one reviewable verb',()=>{
  const st=load();
  const row=examples('run').find(row=>row.inf);
  const card=packs[0].items.find(c=>c.es===row.headword);
  const task={type:'gap',card,row};
  applyTurn(st,task,assessTurn(task,row.options.find(x=>x!==row.answer)));
  assert.deepEqual(mistakes(st).forms.map(x=>x.key),[itemKey(row.inf,row.tense,row.person)]);
  assert.equal(mistakes(st).total,1);
});

test('a gym form outside Roulette can be retrieved in its original context',()=>{
  const st=load(), row=phrases('gym','irA')[0];
  const item=venueReview(row,false);
  recordWord(st,item,'miss');
  assert.deepEqual(mistakes(st).words,[item]);
  assert.ok(item.fr.includes('___'));
  assert.equal(item.es,row.form);
  recordWord(st,item,'recalled');
  assert.equal(mistakes(st).total,0);
});
