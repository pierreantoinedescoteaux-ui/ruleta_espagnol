import test from 'node:test';
import assert from 'node:assert/strict';
import { advancePath, pathMatch, pathState, pathTask, progressAt, stops } from '../js/path.js';
import { exportData, importData, load } from '../js/store.js';
import { readingGloss } from '../js/gloss.js';
import { evidenceFor, sprintReady } from '../js/review.js';
import { suggestions } from '../js/search-index.js';

test('the guided route is discoverable, every reply recombines supported chunks and has local lookup',()=>{
  assert.equal(suggestions('parcours guidé')[0].kind,'path');
  for(const [pos,stop] of stops.entries()){
    const independent=new Set();
    for(let cycle=0;cycle<3;cycle++){
      const turns=[0,1,2].map(t=>pathTask(pos,t,cycle));
      const [model,second,transfer]=turns;
      assert.equal(new Set(turns.map(t=>t.es)).size,3);
      assert.equal(new Set(turns.map(t=>t.fr)).size,3);
      independent.add(transfer.es);
      for(const part of transfer.bits)assert.ok([...model.bits,...second.bits].includes(part),part);
      for(const task of turns){
        assert.ok(task.cards.every(c=>c?.fr && c?.es));
        assert.ok(pathMatch(task,task.bits.join(' ')));
        assert.ok(pathMatch(task,task.es.toLowerCase()));
        assert.ok(!pathMatch(task,task.bits.slice(1).join(' ')));
        for(const line of [stop.prompt[0],task.es]){
          for(const m of line.matchAll(/\p{L}+/gu)){
            assert.ok(readingGloss({word:m[0],before:line.slice(0,m.index),after:line.slice(m.index+m[0].length)}).lines.length,m[0]);
          }
        }
      }
    }
    assert.equal(independent.size,3);
  }
});

test('detours, export and reopening keep each stop separate from the other study goals',()=>{
  let st=load();
  st.settings.lastGoal={kind:'roulette'};
  advancePath(st,0,0,0,false);
  advancePath(st,3,0,0,false);
  st=importData(exportData(st));
  assert.equal(pathState(st).pos,3);
  assert.equal(progressAt(st,0).turn,1);
  assert.equal(progressAt(st,3).turn,1);
  advancePath(st,3,1,0,false);
  const result=advancePath(st,3,2,0,false);
  assert.equal(result.next,0);
  assert.equal(pathState(st).turn,1);
  assert.deepEqual(st.settings.lastGoal,{kind:'roulette'});
  assert.equal(progressAt(st,3).solo,false);
  assert.equal(st.course,0);
  assert.equal(st.xp,8);
  st.settings.caliRoute={id:'old-branch',steps:{meet:{cycle:'oops',turn:8}}};
  assert.equal(pathState(st).pos,0);
  assert.equal(pathState(st).turn,0);
  assert.equal(pathState(st).cycle,0);
});

test('assisted completion never promotes a card and a later production uses shared memory',()=>{
  const st=load(),card=pathTask(1,2).cards[0];
  for(const t of [0,1,2])advancePath(st,1,t,0,false);
  assert.equal(evidenceFor(st,card).assisted,true);
  assert.equal(sprintReady(st,card),false);
  advancePath(st,1,2,1,true);
  assert.equal(sprintReady(st,card),true);
  assert.equal(progressAt(st,1).solo,true);
  const entry=pathTask(1,2);
  assert.equal(pathMatch(entry,'Quieres correr por el parque el sabado',true),true);
  assert.equal(pathMatch(entry,'Quieres correr por el parque el sabado'),false);
  assert.equal(pathMatch(entry,'Quiero correr por el parque el sábado',true),false);
});

test('completion prioritizes unfinished stops, then independent recall opportunities',()=>{
  const st=load();
  let status;
  for(let i=0;i<stops.length;i++){
    status=advancePath(st,i,2,0,i!==2);
    assert.equal(status.complete,i===stops.length-1);
  }
  assert.equal(status.count,3);
  assert.equal(status.next,2);
  assert.equal(pathState(st).cycle,1);
  assert.equal(advancePath(st,2,2,1,true).count,4);
});

import { pathNudge } from '../js/path.js';
test('the sentence suggestion respects the topic, existing reviews, filters and independent success',()=>{
  const st=load(),gate={n:5,right:4,repairs:new Set()};
  for(const [i,s] of stops.entries()){
    const pack={id:s.topic};
    assert.equal(pathNudge(st,pack,gate,'recall').index,i);
    assert.equal(pathNudge(st,pack,{...gate,right:2},'recall'),undefined);
    assert.equal(pathNudge(st,pack,{...gate,repairs:new Set(['x'])},'recall'),undefined);
    assert.equal(pathNudge(st,{...pack,practiceItems:[]},gate,'words'),undefined);
    assert.equal(pathNudge(st,{...pack,reviewOnly:true},gate,'mix'),undefined);
    assert.equal(pathNudge(st,pack,gate,'talk'),undefined);
    advancePath(st,i,2,0,true);
    assert.equal(pathNudge(st,pack,gate,'recall'),undefined);
  }
});
