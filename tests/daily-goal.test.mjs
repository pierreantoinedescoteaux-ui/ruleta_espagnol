import test from 'node:test';
import assert from 'node:assert/strict';
import { countPractice, exportData, grade, importData, load, previewSeed, rollDay, save, today } from '../js/store.js';
import { advancePath, pathTask, rememberPathAttempt } from '../js/path.js';
import { applyTurn, assessTurn } from '../js/flow-feedback.js';
import { assessPhrase, phrases } from '../js/situations.js';
import { placementPlan } from '../js/placement-plan.js';
import { observe } from '../js/review.js';
import { colorGroup } from '../js/free-data.js';

test('words, a venue sentence and a guided reply share a goal across reload and backup', t => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const storage = new Map();
  Object.defineProperty(globalThis, 'localStorage', {configurable:true, value:{
    getItem:key => storage.get(key), setItem:(key,value) => storage.set(key,value)
  }});
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else delete globalThis.localStorage;
  });
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  storage.set('ruleta.v1', JSON.stringify({
    day:today(), dayCount:7, lastGoalDay:today(yesterday), streak:3,
    total:14, xp:110, items:{}, settings:{goal:10}
  }));
  let st = load();
  const card = {id:'mine-test', es:'el avión', fr:'l’avion'};
  const words = {type:'words',card}, recall = {type:'recall',card};
  applyTurn(st,words,assessTurn(words,card.es),{assisted:true});
  applyTurn(st,recall,assessTurn(recall,'el tren'));
  assert.deepEqual([st.dayCount,st.streak,st.total,st.xp],[9,3,14,110]);
  assert.ok(save(st));
  st = load();
  const {task,result} = assessPhrase('tomo un tinto',phrases('cafe','pres')[0],true);
  applyTurn(st,task,result);
  assert.equal(st.items['tomar|pres|0'].n,1);
  assert.deepEqual([st.dayCount,st.streak,st.total,st.xp],[10,4,15,110]);
  assert.equal(st.lastGoalDay,today());
  st = importData(exportData(st));
  assert.equal(pathTask(1,0).cards.length,3);
  advancePath(st,1,0,0,true);
  assert.deepEqual([st.dayCount,st.streak,st.total,st.xp],[11,4,15,115]);
});

test('study, a detour, a skip, uncertain speech and a stale submission give no extra answers', () => {
  const st = load();
  const items = colorGroup.items.slice(0,4);
  const plan = placementPlan({items},st,{},()=>.99);
  observe(st,items[0],'shown');
  rememberPathAttempt(st,1,true);
  grade(st,'tomar|pres|1',3,{count:false});
  const {task,result} = assessPhrase('',phrases('cafe','pres')[0],false);
  applyTurn(st,task,result);
  assert.equal(st.total,2);
  assert.equal(st.items['tomar|pres|0'].l,1);
  plan.skip();
  plan.answer(plan.current,'');
  const card = plan.current;
  assert.equal(plan.answer(card,'oops',{spoken:true}),undefined);
  assert.equal(st.dayCount,0);
  assert.equal(plan.answer(card,card.es,{choice:true}),'recognized');
  assert.equal(plan.answer(card,card.es),undefined);
  assert.equal(st.dayCount,1);
  grade(st,'tomar|pres|1',0);
  assert.equal(st.dayCount,2);
  assert.equal(st.total,3);
});

test('a session crosses local midnight, both clock changes and a missed day', t => {
  const previous = process.env.TZ;
  process.env.TZ = 'America/Toronto';
  t.after(() => { if (previous) process.env.TZ = previous; else delete process.env.TZ; });
  for (const [before,after] of [
    [new Date(2026,2,8,23,50),new Date(2026,2,9,0,5)],
    [new Date(2026,9,31,23,50),new Date(2026,10,1,23,55)]
  ]) {
    const st = load();
    st.settings.goal = 2;
    assert.equal(countPractice(st,before),false);
    assert.equal(countPractice(st,before),true);
    assert.equal(countPractice(st,after),false);
    assert.deepEqual([st.dayCount,st.streak],[1,1]);
    assert.equal(countPractice(st,after),true);
    assert.equal(countPractice(st,after),false);
    assert.deepEqual([st.dayCount,st.streak],[3,2]);
    const later = new Date(after);
    later.setDate(later.getDate()+2);
    rollDay(st,later);
    assert.deepEqual([st.dayCount,st.streak],[0,0]);
    countPractice(st,later);
    countPractice(st,later);
    assert.equal(st.streak,1);
  }
});

test('changing the target never adds a response or a second day to the streak', () => {
  const st = load();
  st.dayCount = 12;
  st.settings.goal = 10;
  rollDay(st);
  assert.deepEqual([st.dayCount,st.streak],[12,0]);
  assert.equal(countPractice(st),true);
  st.settings.goal = 20;
  for (let i=0; i<7; i++) assert.equal(countPractice(st),false);
  assert.deepEqual([st.dayCount,st.streak],[20,1]);
});

test('a saved practice answer counts as activity even without XP or a verb grade', () => {
  const st = load();
  const saves = new Map([['settings',JSON.stringify(st)],['older','{"xp":30}']]);
  countPractice(st);
  saves.set('dialogue',JSON.stringify(st));
  const prior = previewSeed(['settings','dialogue','older'],{getItem:key=>saves.get(key)});
  assert.equal(prior,saves.get('dialogue'));
});
