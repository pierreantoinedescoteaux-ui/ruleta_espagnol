import test from 'node:test';
import assert from 'node:assert/strict';
import { load, exportData, importData } from '../js/store.js';
import { packs } from '../js/free-data.js';
import { memoryPack } from '../js/memory.js';
import { createFlow, paceTracker } from '../js/flow.js';
import { observe, recordWord } from '../js/review.js';
import { reviewFormat, freshCount } from '../js/adaptive-review.js';
import { selectBatch } from '../js/guided-pass.js';
import { progression } from '../js/levels.js';
import { keyFor } from '../js/stars.js';

const run=packs.find(p=>p.id==='run');
const cards=run.items.slice(0,24);
const review=flow=>flow.next('mix',null,false,true);

test('repeated misses in Mémoire and a unit still leave room for every target',()=>{
  for(const size of [1,2,3,4,12]){
    const items=cards.slice(0,size);
    for(const memory of [false,true]){
      const st=load();
      for(const c of items)recordWord(st,c,'miss');
      const pack=memory?memoryPack(st,items):null;
      const flow=createFlow(pack?.id || run.id,st,{cards:items,level:memory?0:1,random:()=>.25},pack);
      const turns=[];
      for(let i=0;i<50;i++){
        const task=review(flow);
        recordWord(st,task.card,'miss');
        assert.equal(flow.record(task,'miss'),true);
        turns.push(task);
      }
      const where=(memory?'Mémoire':'unit')+' · '+size;
      assert.equal(new Set(turns.map(t=>t.card)).size,size,where);
      assert.ok(turns.every(t=>items.includes(t.card)),where);
      assert.ok(turns.every((t,i)=>!t.retry || !turns[i-1]?.retry),where);
      if(size>1)assert.ok(turns.every((t,i)=>t.card!==turns[i-1]?.card),where);
      if(size>=4){
        assert.equal(turns[3].card,turns[0].card);
        assert.ok(turns[3].retry);
      }
    }
  }
});

test('incidental mentions get their own introduction before reserve words enter Mémoire',()=>{
  for(const reviewFresh of [0,60]){
    const st=load();
    st.settings.reviewFresh=reviewFresh;
    const items=cards.slice(0,2);
    for(const card of items)observe(st,card,'mention');
    const saved=importData(exportData(st));
    const pack={...memoryPack(saved,items),studyPool:cards.slice(2)};
    // Favor later candidates to expose any out-of-scope draw.
    let i=1;
    const flow=createFlow(pack.id,saved,{random:()=>1/++i},pack);
    const first=items.map(()=>{
      const task=review(flow);
      recordWord(saved,task.card,'seen');
      flow.record(task,'right');
      return task.card;
    });
    assert.deepEqual(new Set(first),new Set(items));
    const next=Array.from({length:10},()=>review(flow).card);
    assert.equal(next.some(c=>pack.studyPool.includes(c)),reviewFresh!==0);
    assert.deepEqual(saved.topicProgress,{});
  }
});

test('guided caps apply to the available pool after exclusions and never duplicate a meaning',()=>{
  const st=load();
  for(const [spins,cap] of [[5,4],[10,6],[15,8],[20,10],[30,15]]){
    st.settings.spins=spins;
    for(const n of [0,1,cap-1,cap,cap+1]){
      const eligible=cards.slice(1,n+1);
      const pool=[cards[0],...eligible,...eligible.map(c=>({...c}))];
      const result=selectBatch(st,{cards:pool},{recent:[cards[0]]});
      assert.equal(result.length,Math.min(n,cap));
      assert.equal(new Set(result.map(keyFor)).size,result.length);
      assert.ok(result.every(c=>c!==cards[0]));
    }
  }
  assert.deepEqual(st.wordReview,{});
});

test('intake changes at the readiness and weakness boundaries and assistance adds no recall days',()=>{
  const st=load(),items=cards.slice(0,20);
  const count=()=>freshCount(st,items,4);
  items.forEach((c,i)=>i<11?recordWord(st,c,'seen'):observe(st,c,'shown'));
  assert.equal(count(),0);
  recordWord(st,items[11],'seen');
  assert.equal(count(),4);
  for(const c of items.slice(12,16))recordWord(st,c,'miss');
  assert.equal(count(),4);
  recordWord(st,items[16],'miss');
  assert.equal(count(),2);
  for(const c of items.slice(17))recordWord(st,c,'miss');
  for(const c of items.slice(0,2)){
    assert.equal(count(),2);
    recordWord(st,c,'recalled');
    recordWord(st,c,'miss');
    recordWord(st,c,'help');
    assert.equal(reviewFormat(st,c),'recall');
  }
  assert.equal(count(),0);
  const p=progression(run,st);
  for(const card of p.scope().cards)p.record({targets:[card],type:'recall',outcome:'help',day:'2026-01-01'});
  const first=progression(run,importData(exportData(st))).info().stages[0];
  assert.equal(first.covered,first.total);
  assert.equal(first.mastered,0);
  assert.equal(first.days,0);
  assert.equal(first.earned,false);
});

test('a saved low pace score waits for an unaided retry in the same mode',()=>{
  const history={},track=paceTracker(history);
  const attempt={mode:'recall',pace:7,available:10,solved:false};
  for(let i=0;i<5;i++)assert.equal(track({...attempt,solved:i<2}),undefined);
  assert.equal(track.needsRetry,true);
  const resumed=paceTracker(structuredClone(history));
  assert.equal(resumed({...attempt,retry:true,assisted:true}),undefined);
  assert.equal(resumed.needsRetry,true);
  assert.equal(resumed({...attempt,retry:true}),4);
  assert.equal(resumed.needsRetry,false);
  const changed=paceTracker(structuredClone(history));
  assert.equal(changed({...attempt,mode:'words',retry:true}),undefined);
  assert.equal(changed.needsRetry,false);
});
