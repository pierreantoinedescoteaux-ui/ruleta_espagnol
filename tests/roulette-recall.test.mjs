import test from 'node:test';
import assert from 'node:assert/strict';
import { load, grade, itemKey, exportData, importData } from '../js/store.js';
import { catalogVerbs, roster } from '../js/verb-roster.js';
import { memorySnapshot } from '../js/memory.js';
import { evidenceFor, sprintReady, recordWord } from '../js/review.js';
import { keyFor } from '../js/stars.js';
import { createCard } from '../js/notebook.js';
import { roulettePrompt, showInfinitive, creditInfinitive } from '../js/roulette-recall.js';

function turn(st,inf='hablar',tense='pres',f=3) {
  return {v:roster(st).all.get(inf),tense,subject:{f},key:itemKey(inf,tense,f)};
}

function practice(st,inf,persons,tense='pres') {
  for(const f of persons) grade(st,itemKey(inf,tense,f),3);
}

test('landing and quitting enrolls even a new infinitive in Mes mots, without guessing or grading it',()=>{
  const st=load();
  const prompt=roulettePrompt(st,turn(st,'llevar'));
  assert.equal(prompt.card.fr,'emporter là-bas, avec soi');
  assert.equal(prompt.french,false);
  assert.equal(memorySnapshot(st).items.length,0);
  assert.equal(showInfinitive(st,prompt),true);
  assert.equal(showInfinitive(st,prompt),false);
  const saved=importData(exportData(st));
  assert.deepEqual(memorySnapshot(saved).items,[prompt.card]);
  assert.deepEqual(evidenceFor(saved,prompt.card),{shown:true});
  assert.deepEqual(saved.items,{});
  assert.deepEqual(saved.wordReview,{});
  assert.equal(saved.dayCount,0);
  for(const v of catalogVerbs) assert.equal(roulettePrompt(st,turn(st,v.inf)).card.es,v.inf);
});

test('family transfer alone, repeated easy forms and guided attempts do not unlock a French prompt',()=>{
  const st=load(), row=turn(st);
  practice(st,'bailar',[0,1,2,3,4]);
  practice(st,'tomar',[1,3]);
  const prompt=()=>roulettePrompt(st,row);
  assert.equal(prompt().french,false);
  showInfinitive(st,prompt());
  practice(st,'hablar',[1,1,1]);
  grade(st,'hablar|pres|0',2);
  assert.equal(prompt().french,false);
  practice(st,'hablar',[0]);
  assert.equal(prompt().french,true);
  assert.equal(roulettePrompt(st,turn(st,'hablar','pret')).french,false);
  for(const game of [{course:{}},{trip:{}},{review:true}])assert.equal(roulettePrompt(st,row,game).french,false);
  grade(st,row.key,0);
  assert.equal(prompt().french,false);
});

test('only successful unaided French production adds lexical recall alongside the form grade',()=>{
  const st=load(), row=turn(st,'tener','pres',0);
  const spanish=roulettePrompt(st,row);
  showInfinitive(st,spanish);
  practice(st,'tener',[0,1,2,4]);
  creditInfinitive(st,{prompt:spanish,correct:true});
  const prompt=roulettePrompt(st,row,{drill:{skills:['tener|pres']}});
  assert.equal(prompt.french,true);
  for(const result of [{correct:false},{},{correct:true,hinted:true},{correct:true,amber:true}]){
    creditInfinitive(st,{prompt,...result});
    assert.deepEqual(evidenceFor(st,prompt.card),{shown:true});
    assert.equal(sprintReady(st,prompt.card),false);
  }
  const before=st.dayCount;
  grade(st,row.key,3);
  creditInfinitive(st,{prompt,correct:true});
  assert.equal(st.dayCount,before+1);
  const saved=importData(exportData(st));
  assert.equal(saved.items[row.key].g,3);
  assert.equal(saved.wordReview[keyFor(prompt.card)].level,1);
  assert.ok(sprintReady(saved,prompt.card));
});

test('private verbs keep their own sense and legacy recall still needs some conjugation practice',()=>{
  const st=load();
  const card=createCard({es:'hervir',fr:'bouillir',pos:'Verbe'},null,[]);
  const other=createCard({es:'hervir',fr:'bouillonner',pos:'Verbe'},null,[card]);
  st.notebook.cards=[card,other];
  const row=turn(st,'hervir','fut',2);
  practice(st,'vivir',[0,1,2,3,4],'fut');
  practice(st,'abrir',[0,1],'fut');
  recordWord(st,card,'recalled');
  delete st.evidence[card.id];
  assert.equal(roulettePrompt(st,row).french,false);
  practice(st,'hervir',[0],'fut');
  const prompt=roulettePrompt(st,row);
  assert.equal(prompt.card,card);
  assert.equal(prompt.french,true);
  creditInfinitive(st,{prompt,correct:true});
  assert.equal(evidenceFor(st,card).recalled,true);
  assert.deepEqual(evidenceFor(st,other),{});
  assert.ok(!memorySnapshot(st).items.includes(other));
});

test('a written French cue that already spells the infinitive cannot prove recall',()=>{
  const st=load(), row=turn(st,'dormir','pres',1);
  showInfinitive(st,roulettePrompt(st,row));
  practice(st,'dormir',[0,1,2,4]);
  assert.equal(roulettePrompt(st,row).french,false);
});
