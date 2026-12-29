import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from '../js/store.js';
import { routeView } from '../js/unit-path.js';
import { nextRule } from '../js/rule-engine.js';
import { lessons } from '../js/rule-data.js';
import { conversationShelves, firstShelf } from '../js/word-home.js';
import { verbTransfer, transferInfinitive } from '../js/transfer.js';
import { uniqueCards } from '../js/catalog.js';
import { topicEntry } from '../js/topics.js';
import { progression } from '../js/levels.js';
import { dialogueList, sampleDialogue, manualContinuation, openScenario } from '../js/topic-study.js';
import { listWords, memorySnapshot } from '../js/memory.js';
import { setDifficult, reviewDate } from '../js/review.js';
import { keyFor } from '../js/stars.js';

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

test('Voluntary flag filters use exact bilingual identities, independently of automatic due dates',()=>{
  const st=load(), {inventory}=memorySnapshot(st);
  const forms=inventory.filter(r=>r.card.base);
  const names=['morado','anaranjado','verde','correr'];
  const [purple,orange,green,run]=names.map(es=>inventory.find(r=>r.card.es===es).card);
  for(const c of [purple,orange,run,...forms.map(r=>r.card)])setDifficult(st,c,true);
  const due=reviewDate(st,purple);
  const active=memorySnapshot(st).inventory;
  const flags=listWords(active,'difficult');
  assert.equal(flags.length,3+forms.length);
  assert.ok(forms.length>0);
  const shelf=new Set([purple,orange,green].map(keyFor));
  const es=rows=>rows.map(r=>r.card.es);
  assert.deepEqual(es(listWords(active,'difficult','','',{shelf})),['anaranjado','morado']);
  assert.deepEqual(es(listWords(active,[],'','',{shelf,exclude:{scope:['difficult']}})),['verde']);
  assert.equal(due,reviewDate(st,purple));
});

test('A partial conversation can resume on its second turn across all speaking topics without a new draw',()=>{
  const st=load();
  let verified=0;
  const topics=new Set();
  for(const {id} of conversationShelves(st)){
    const {topic}=topicEntry(id,st);
    for(const def of dialogueList(topic,progression(topic,st))){
      st.settings.manualScenes={};
      const scene=sampleDialogue(st,def);
      const index=scene.turn.target ?? 0;
      assert.ok(scene.choose(index),def.id);
      if(!scene.turn)continue;
      const draft={id:def.id,indices:scene.indices,level:def.level,path:[index]};
      st.settings.manualScenes[def.pack]=draft;
      assert.equal(manualContinuation(st,def)?.turn,2,def.id);
      const next=openScenario(st,def,1,true,()=>{},true);
      assert.deepEqual(next.turn,scene.turn,def.id);
      assert.equal(next.earlier.length,1,def.id);
      verified++;
      topics.add(id);
    }
  }
  assert.ok(verified>=300 && topics.size>=50);
});

test('A stale choice or missing fact never advertises a resume, while an old first wording still works',()=>{
  const st=load();
  const {topic}=topicEntry('theme-53',st);
  const def=dialogueList(topic,progression(topic,st)).find(d=>d.task==='meeting');
  const indices={...sampleDialogue(st,def).indices,wording:0};
  const base={id:def.id,level:def.level,path:[0,1,0],indices};
  st.settings.manualScenes={[def.pack]:base};
  const old=structuredClone(base);
  delete old.indices.wording;
  st.settings.manualScenes[def.pack]=old;
  const before=structuredClone(st);
  assert.equal(manualContinuation(st,def)?.turn,4);
  assert.deepEqual(st,before);
  for(const changes of [{indices:{}},{indices:{x:0}},{path:[42]},{level:1},{path:[]},{id:'removed'}]){
    st.settings.manualScenes[def.pack]={...base,...changes};
    assert.equal(manualContinuation(st,def),undefined);
    assert.equal(openScenario(st,def,0,true,()=>{},true).resume.index,0);
  }
});
