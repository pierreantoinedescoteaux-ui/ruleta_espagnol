import test from 'node:test';
import assert from 'node:assert/strict';
import { unitPath, orderUnits, routeView, skillMedal } from '../js/unit-path.js';
import { load, exportData, importData } from '../js/store.js';
import { skillBoard, verbPlan, regularPlan } from '../js/drill.js';
import { topicEntry, mapTopics } from '../js/topics.js';
import { progression } from '../js/levels.js';

test('every map stop opens a real topic or precisely one existing conjugation skill',()=>{
  const st=load();
  const before=exportData(st), board=skillBoard(st);
  const path=unitPath(st);
  assert.equal(new Set(path.map(r=>r.id)).size,path.length);
  assert.equal(path.length,board.size+mapTopics(st).length);
  assert.equal(path.filter(r=>r.title==='Course à pied').length,1);
  for(const r of path){
    if(r.kind==='skill'){
      const plan=r.irregular?verbPlan(st,r.inf,r.tense):regularPlan(r.tense,false,r.ending);
      assert.deepEqual(plan.skills,[r.id]);
      assert.ok(board.has(r.id));
    }else{
      const {topic}=topicEntry(r.id,st,()=>{throw Error('read only')});
      assert.equal(topic.title,r.title);
      assert.ok(topic.items.length);
    }
  }
  assert.deepEqual(JSON.parse(exportData(st)).data,JSON.parse(before).data);
});

test('a new stop follows its dependencies without renumbering earned progress',()=>{
  const st=load();
  const pack=topicEntry('run',st,()=>{}).topic;
  progression(pack,st).startConversation();
  st.topicProgress.run.earned=2;
  const rows=unitPath(importData(exportData(st)));
  assert.equal(rows.find(r=>r.id==='run').medal,2);
  const next=orderUnits([{id:'new',kind:'topic',after:['run'],count:2},...rows]);
  assert.ok(next.findIndex(r=>r.id==='new')>next.findIndex(r=>r.id==='run'));
  assert.equal(next.find(r=>r.id==='run').medal,2);
  assert.equal(routeView(next,'new').shown.some(r=>r.id==='run'),false);
  assert.ok(routeView(next,'unfinished').shown.some(r=>r.id==='run'));
  assert.throws(()=>orderUnits([{id:'loop',after:['loop']}]),/Circular/);
  assert.throws(()=>orderUnits([{id:'x'},{id:'x'}]),/Duplicate/);
});

test('a glance or a single correct answer cannot award a verb medal',()=>{
  const base={total:5,score:60,ready:true,recalled:4};
  assert.equal(skillMedal({...base,ready:false}),0);
  assert.equal(skillMedal(base),1);
  assert.equal(skillMedal({...base,recalled:5}),2);
  assert.equal(skillMedal({...base,score:100,recalled:5}),3);
  const st=load();
  for(const inf of ['hablar','trabajar'])for(let f=0;f<5;f++)
    st.items[inf+'|pres|'+f]={g:3,recallDays:['2026-01-03','2026-01-05']};
  const path=unitPath(st);
  assert.equal(path.find(r=>r.id==='-ar|pres').medal,3);
  assert.equal(path.find(r=>r.id==='-ar|pret').medal,0);
  assert.ok(!routeView(path,'unfinished').shown.some(r=>r.id==='-ar|pres'));
  assert.equal(routeView(path.map(r=>({...r,medal:3})),'unfinished').next,undefined);
});
