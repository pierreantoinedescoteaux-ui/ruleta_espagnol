import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from '../js/store.js';
import { routeView } from '../js/unit-path.js';
import { nextRule } from '../js/rule-engine.js';
import { lessons } from '../js/rule-data.js';
import { conversationShelves, firstShelf } from '../js/word-home.js';
import { verbTransfer, transferInfinitive } from '../js/transfer.js';
import { uniqueCards } from '../js/catalog.js';

test('A fast learner gets the next foundation before advanced words, preserving path order',()=>{
  const shelves=[{tier:1,fresh:[]},{tier:3,fresh:[1]},{tier:1,fresh:[2]},{tier:1,fresh:[3]}];
  assert.equal(firstShelf(shelves),shelves[2]);
  assert.equal(firstShelf(shelves.slice(0,1)),undefined);
});
test('All actual speaking topics are reachable including less prominent contexts',()=>{
  const st=load(),before=structuredClone(st);
  const rows=conversationShelves(st);
  assert.equal(new Set(rows.map(c=>c.id)).size,rows.length);
  for(const id of ['run','coffee','feel'])assert.ok(rows.some(r=>r.id===id));
  assert.ok(rows.length>4 && rows.every(r=>r.art && r.count>0));
  assert.deepEqual(st,before);
  st.settings.recentTopics=['unknown','run'];
  assert.equal(conversationShelves(st)[0].id,'run');
});
test('Map filtering excludes specific states without altering places or medals',()=>{
  const rows=[{city:0,kind:'topic',medal:3},{city:1,kind:'topic',medal:1,progress:{}},{city:1,kind:'skill',medal:0}];
  const view=routeView(rows,['topic'],['gold']);
  assert.deepEqual(view.shown,[rows[1]]);
  assert.equal(view.next,rows[1]);
  assert.equal(routeView(rows,[],['started','new']).next,undefined);
  assert.equal(rows.length,3);
});
test('The rules page works on weak uses first, then untouched ones',()=>{
  const st=load(),first=lessons[0],last=lessons.at(-1);
  assert.equal(nextRule(st,lessons).lesson,first);
  st.ruleProgress={[first.id]:{[first.items[0].id]:{tries:1}},[last.id]:{[last.items[0].id]:{tries:1,weak:true}}};
  assert.equal(nextRule(st,lessons).lesson,last);
  delete st.ruleProgress[last.id];
  assert.equal(nextRule(st,lessons).lesson,lessons[1]);
});
test('A round recommends exactly the missing meanings and only the demonstrated combinations',()=>{
  const st=load(),before=structuredClone(st);
  const trials=[{key:'llegar|pres|0',wordOnly:true,grade:0,french:true},
    {key:'comer|pres|1',grade:3},{key:'comer|pres|2',grade:2},
    {key:'correr|pret|1',supplied:true,grade:2},
    {key:'abrir|pres|3',grade:3,support:'table'}];
  const {missed,items,rows}=verbTransfer(st,trials);
  assert.deepEqual(missed.map(c=>c.es),['llegar','correr']);
  assert.deepEqual(items.map(c=>c.es),['comer']);
  assert.ok(rows.length && rows.every(r=>r.tense==='pres' && r.person===1 && r.answer==='Comes' && r.options.every(c=>/^[A-Z]/.test(c)) && r.es===r.before+r.answer+r.after));
  assert.deepEqual(st,before);
  assert.equal(transferInfinitive(st,items),'comer');
  assert.equal(transferInfinitive(st,[{es:'comer',fr:'mauvais sens'}]),undefined);
  assert.equal(transferInfinitive(st,[uniqueCards.find(c=>c.es==='ir')]),'ir');
  trials.push({key:'llegar|pres|0',french:true,grade:3});
  assert.deepEqual(verbTransfer(st,trials).missed.map(c=>c.es),['correr']);
});
