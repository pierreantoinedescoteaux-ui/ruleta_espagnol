import test from 'node:test';
import assert from 'node:assert/strict';
import { unitPath, orderUnits, routeView, returnStop, skillMedal } from '../js/unit-path.js';
import { load, exportData, importData } from '../js/store.js';
import { skillBoard, verbPlan, regularPlan } from '../js/drill.js';
import { topicEntry, mapTopics } from '../js/topics.js';
import { progression } from '../js/levels.js';
import { grammarPath } from '../js/grammar-order.js';
import { lessons } from '../js/rule-data.js';
import { registerRule, ruleStats } from '../js/rule-engine.js';
import { exchangeFor } from '../js/grammar-use.js';

test('every map stop points to a real topic, grammar lesson or single conjugation skill',()=>{
  const st=load();
  const before=exportData(st), board=skillBoard(st);
  const path=unitPath(st);
  assert.equal(new Set(path.map(r=>r.id)).size,path.length);
  assert.equal(path.length,board.size+mapTopics(st).length+lessons.length);
  assert.equal(path.filter(r=>r.title==='Course à pied').length,1);
  for(const r of path){
    if(r.kind==='skill'){
      const plan=r.irregular?verbPlan(st,r.inf,r.tense):regularPlan(r.tense,false,r.ending);
      assert.deepEqual(plan.skills,[r.id]);
      assert.ok(board.has(r.id));
    }else if(r.kind==='grammar'){
      const lesson=lessons.find(l=>l.id===r.lesson);
      assert.equal(r.id,'rule-'+lesson.id);
      assert.equal(r.title,lesson.title);
      assert.equal(r.art,lesson.art);
    }else{
      const {topic}=topicEntry(r.id,st,()=>{throw Error('read only')});
      assert.equal(topic.title,r.title);
      assert.ok(topic.items.length);
    }
  }
  assert.deepEqual(JSON.parse(exportData(st)).data,JSON.parse(before).data);
});

test('the grammar filter covers the same ordered lessons as recommendations in all six cities',()=>{
  const rows=unitPath(load());
  const {shown,groups,next}=routeView(rows,'grammar');
  assert.deepEqual(new Set(grammarPath),new Set(lessons));
  assert.equal(shown.length,lessons.length);
  assert.deepEqual(shown.map(r=>r.lesson),grammarPath.map(l=>l.id));
  assert.equal(next.id,'rule-questions');
  assert.ok(groups.every(g=>g.main.length && !g.extra.length));
  assert.ok(shown.every(r=>r.medal===0 && !r.progress));
  const noRules=routeView(rows,'all',['grammar']).shown;
  assert.deepEqual(noRules,rows.filter(r=>r.kind!=='grammar'));
  assert.deepEqual(routeView(rows,['topic','grammar'],['topic']).shown,shown);
  const before=id=>rows.findIndex(r=>r.id===id);
  assert.ok(before('ir|pres')<before('rule-futur') && before('rule-futur')<before('-ar|irA'));
  assert.ok(before('rule-estar')>before('estar|pres'));
});

test('rule evidence drives the map after reload, with no cross-credit or medals for hints and misses',()=>{
  const st=load();
  const lesson=lessons.find(l=>l.id==='lieux');
  const stop=rows=>rows.find(r=>r.id==='rule-lieux');
  const read=()=>unitPath(importData(exportData(st)));
  const answer=(i,result='exact',aided=false,day='2026-01-01')=>
    registerRule(st,{lesson,item:lesson.items[i]},result,{day,aided});
  const before=read();
  answer(0,'exact',true);
  answer(1,'miss');
  let rows=read();
  assert.equal(stop(rows).medal,0);
  assert.equal(returnStop(rows,routeView(rows,'new').shown,'rule-lieux'),stop(rows));
  assert.equal(stop(rows).progress.done,0);
  assert.equal(stop(rows).progress.weak,1);
  assert.equal(routeView(rows,'started').next.id,'rule-lieux');
  answer(1);
  assert.equal(stop(read()).medal,1);
  rows=read();
  assert.equal(returnStop(rows,routeView(rows,'new').shown,'rule-lieux').id,'rule-futur');
  assert.equal(returnStop(rows,[],'rule-lieux'),undefined);
  answer(2);
  assert.equal(stop(read()).medal,2);
  answer(3);
  answer(lesson.items.findIndex(i=>i.kind==='limit'));
  assert.equal(stop(read()).medal,2);
  answer(1,'exact',false,'2026-01-02');
  rows=read();
  assert.equal(ruleStats(st,lesson).level,3);
  assert.equal(stop(rows).medal,3);
  assert.equal(stop(rows).progress,null);
  assert.ok(!stop(routeView(rows,'unfinished').shown));
  assert.ok(stop(routeView(rows,'gold').shown));
  assert.deepEqual(rows.filter(r=>r.id!=='rule-lieux'),before.filter(r=>r.id!=='rule-lieux'));
  answer(2,'miss');
  assert.ok(stop(read()).medal<3);
});

test('an exchange alone starts its own stop without granting a gap medal',()=>{
  const st=load();
  const lesson=lessons.find(l=>l.id==='lieux');
  const exchange=exchangeFor(lesson);
  const started=()=>routeView(unitPath(st),'started').shown;
  registerRule(st,exchange,'miss',{day:'2026-01-01'});
  assert.deepEqual(started().map(row=>row.id),['rule-lieux']);
  assert.ok(started()[0].progress.weak);
  registerRule(st,exchange,'exact',{day:'2026-01-01'});
  assert.deepEqual(started()[0].progress,{exchange:true,weak:false,solo:true});
  assert.equal(started()[0].medal,0);
  registerRule(st,{lesson,item:lesson.items[0]},'exact',{day:'2026-01-02'});
  assert.equal(started()[0].progress.done,1);
  assert.equal(started()[0].medal,1);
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
