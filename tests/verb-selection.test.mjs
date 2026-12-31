import test from 'node:test';
import assert from 'node:assert/strict';
import { regularColumns, regularPlan, regularShortcut, drillDeck, skillBoard } from '../js/drill.js';
import { verbPage } from '../js/verb-sheet.js';
import { TENSES } from '../js/verbs.js';
import { family } from '../js/conjugate.js';
import { load, grade } from '../js/store.js';

const tenses=Object.keys(TENSES);
const cards=deck=>Array.from({length:deck.len},()=>deck.next());

test('the wall mixes selected tenses and allows the same selection within one family',()=>{
  const st=load();
  const plan=regularPlan(['pret','pres','pret']);
  assert.deepEqual(plan.skills,['-ar|pres','-er|pres','-ir|pres','-ar|pret','-er|pret','-ir|pret']);
  assert.deepEqual(regularPlan(['pret']),regularPlan('pret'));
  const rows=cards(drillDeck(st,plan));
  assert.deepEqual(new Set(rows.map(c=>c.skill)),new Set(plan.skills));
  const narrow=regularPlan(['pres','pret','irA'],false,'ir');
  assert.deepEqual(narrow.skills,['-ir|pres','-ir|pret','-ir|irA']);
  const selected=cards(drillDeck(st,narrow));
  assert.ok(selected.every(c=>family(c.v)==='ir'));
  assert.deepEqual(new Set(selected.map(c=>c.tense)),new Set(['pres','pret','irA']));
});

test('a short mixed practice round spreads questions across tenses even with several weak families',()=>{
  const st=load();
  st.settings.spins=5;
  for(const inf of ['hablar','comer','vivir'])grade(st,inf+'|pres|1',0);
  const rows=cards(drillDeck(st,regularPlan(tenses)));
  assert.equal(new Set(rows.slice(0,5).map(c=>c.tense)).size,5);
  assert.equal(new Set(rows.slice(0,5).map(c=>family(c.v))).size,3);
});

test('each offered assessment covers exactly one tense and all 15 family-person pairs',()=>{
  assert.throws(()=>regularPlan(['pres','pret'],true),RangeError);
  assert.throws(()=>regularPlan('pret',true,'er'),RangeError);
  assert.throws(()=>regularPlan([]),RangeError);
  for(const tense of tenses){
    const rows=cards(drillDeck(load(),regularPlan(tense,true)));
    assert.ok(rows.every(c=>c.tense===tense));
    assert.equal(rows.length,15);
    assert.equal(new Set(rows.map(c=>family(c.v)+c.subject.f)).size,15);
  }
});

test('comparison columns combine complete paradigms and preserve separate progress',()=>{
  const groups=tense=>regularColumns(tense).map(c=>c.groups);
  assert.deepEqual(groups('pres'),[['-AR'],['-ER'],['-IR']]);
  assert.deepEqual(groups('pret'),[['-AR'],['-ER','-IR']]);
  for(const tense of ['irA','fut','cond'])assert.deepEqual(groups(tense),[['-AR','-ER','-IR']]);
  for(const tense of tenses){
    for(const column of regularColumns(tense)){
      for(const inf of column.models){
        const page=verbPage(inf,tense);
        assert.ok(column.groups.includes(page.group));
        assert.deepEqual(column.rows.map(r=>r.mark),page.rows.map(r=>r.mark));
      }
    }
  }
  const st=load();
  grade(st,'comer|pret|0',3);
  const board=skillBoard(st);
  assert.equal(board.get('-er|pret').score,12);
  assert.equal(board.get('-ir|pret').score,0);
});

test('only the same complete regular lesson may share the wall start',()=>{
  for(const tense of tenses){
    const plan=regularPlan(tense);
    assert.equal(regularShortcut(plan),tense);
    for(const change of [{assessment:true},{reviewAll:true},{resume:true},{round:{}},
      {focusInf:'comer'},{skills:plan.skills.slice(1)},{target:{inf:'comer',f:3}}]){
      assert.equal(regularShortcut({...plan,...change}),undefined);
    }
  }
  assert.equal(regularShortcut(regularPlan(['pret','impf'])),undefined);
});

test('every fresh wall skill deals the advertised persons and keeps contrasts separate',()=>{
  const st=load(),board=skillBoard(st);
  const before=JSON.stringify(st);
  for(const cell of board.values()){
    const rows=cards(drillDeck(st,{skills:[cell.id]}));
    const expected=new Set(cell.people.map(p=>p.f));
    assert.deepEqual(new Set(rows.filter(row=>!row.contrast).map(row=>row.subject.f)),expected,cell.id);
    for(const row of rows){
      assert.equal(row.tense,cell.tense,cell.id);
      assert.equal(row.key,[row.v.inf,cell.tense,row.subject.f].join('|'));
      assert.equal(family(row.v),cell.ending);
      if(cell.irregular)assert.equal(row.v.inf,cell.inf);
      if(row.contrast)assert.ok(!expected.has(row.subject.f));
      else assert.equal(row.skill,cell.id);
    }
  }
  assert.equal(JSON.stringify(st),before);
});
