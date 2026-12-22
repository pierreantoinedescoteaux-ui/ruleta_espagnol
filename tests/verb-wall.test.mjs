import test from 'node:test';
import assert from 'node:assert/strict';
import { load, grade, exportData, importData } from '../js/store.js';
import { verbReadiness } from '../js/verb-progress.js';
import { skillBoard, drillDeck, needsPrimer } from '../js/drill.js';
import { TENSES } from '../js/verbs.js';
import { wallGroups } from '../js/verb-wall.js';
import { showInfinitive, roulettePrompt } from '../js/roulette-recall.js';
import { verbSense, resolveVerb } from '../js/verb-roster.js';

test('every skill has exactly one wall entry, even when an exception is filed under a family',()=>{
  const board=skillBoard(load()), wall=wallGroups(board);
  assert.equal(wall.regular.length,3);
  for (const card of wall.regular) assert.deepEqual(card.cells.map(c=>c.tense),Object.keys(TENSES));
  const all=[...wall.regular,...wall.active,...wall.unseen].flatMap(c=>[...c.cells,...c.exceptions].map(s=>s.id));
  assert.equal(all.length,board.size);
  assert.deepEqual(new Set(all),new Set(board.keys()));
  assert.ok(wall.regular.find(c=>c.id==='er').exceptions.some(c=>c.id==='conocer|pres'));
  assert.ok(wall.unseen.find(c=>c.id==='tener').cells.length===4);
  assert.equal(wall.suggestions.length,3);
  assert.equal(wall.active.length,0);
  assert.equal(wallGroups(board,new Set(['tener'])).active[0].id,'tener');
  assert.equal(wallGroups(board,undefined,['tener|pret']).suggestions[0].id,'tener|pret');
});

test('the same pronoun is monitored across different regular verbs and after a lapse',()=>{
  const st=load(), plan={skills:['-ar|pret']};
  for (let f=0;f<5;f++) {
    st.items['hablar|pret|'+f]={g:3,s:1,recallDays:['2026-03-01']};
    st.items['tomar|pret|'+f]={g:3,s:2,recallDays:['2026-03-02']};
  }
  assert.equal(verbReadiness(st,'probar','pret',1).score,100);
  assert.equal(needsPrimer(st,plan),false);
  grade(st,'cantar|pret|1',0);
  const copy=importData(exportData(st));
  const cell=verbReadiness(copy,'probar','pret',1);
  assert.equal(cell.score,80);
  assert.equal(cell.ready,false);
  assert.equal(cell.people[1].state,'weak');
  assert.equal(verbReadiness(copy,'probar','pret',2).ready,true);
  assert.equal(needsPrimer(copy,plan),true);
  assert.ok(wallGroups(skillBoard(copy)).suggestions.some(c=>c.id===cell.id));
  assert.equal(drillDeck(copy,plan).next().key,'cantar|pret|1');
  grade(copy,'cantar|pret|1',3);
  assert.equal(verbReadiness(copy,'probar','pret',1).people[1].state,'recalled');
  assert.equal(verbReadiness(copy,'probar','pres',1).ready,false);
});

test('a large regular family reuses eligible vocabulary without waiting for every possible verb',()=>{
  const st=load();
  for (const inf of ['hablar','cantar'])showInfinitive(st,{card:verbSense(st,resolveVerb(inf))});
  for(const f of [0,1,3])grade(st,'hablar|pres|'+f,3);
  grade(st,'cantar|pres|2',3);
  const plan={skills:['-ar|pres']};
  for(let i=0;i<10;i++){
    const d=drillDeck(st,plan);
    const cards=Array.from({length:d.len},()=>d.next());
    assert.ok(cards.some(c=>roulettePrompt(st,c).french));
    assert.ok(cards.some(c=>!roulettePrompt(st,c).french));
    assert.ok(new Set(cards.map(c=>c.v.inf)).size>=4);
    assert.equal(new Set(cards.map(c=>c.subject.f)).size,5);
  }
});
