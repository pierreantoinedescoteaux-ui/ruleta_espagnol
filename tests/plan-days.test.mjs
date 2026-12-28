import test from 'node:test';
import assert from 'node:assert/strict';
import { load,exportData,importData,countPractice } from '../js/store.js';
import { draftTrip,tripPace,addDays } from '../js/trip-plan.js';
import { defaultSections } from '../js/trip-sections.js';
import { recordTask } from '../js/independent.js';
import { dayInfo,archiveDays,practiceRun } from '../js/plan-days.js';

const day=i=>addDays('2026-12-30',i);
const noon=i=>new Date(day(i)+'T12:30:00');
const play=(st,id,i,outcome='self')=>recordTask(st,id,outcome,+noon(i));
const pace=(st,i)=>tripPace(st,st.settings.learningGoal,day(i));
const info=(st,i)=>dayInfo(st,st.settings.learningGoal.slots,day(i));
function start(days=23){
  const st=load();
  st.settings.learningGoal=draftTrip(st,{by:day(days-1),groups:defaultSections},null,day(0));
  return st;
}

test('finish early across New Year, no extra tasks, no phantom streak or second celebration',()=>{
  const st=start(61);
  const id=pace(st,0).queue[0].id;
  assert.equal(play(st,id,0),true);
  assert.ok(!play(st,id,0));
  for(let i=1;i<=2;i++){
    const t=pace(st,0).agenda.next;
    assert.equal(t.id,info(st,i).items[0].id);
    play(st,t.id,0);
    assert.ok(info(st,i).complete && !info(st,i).active);
    assert.equal(pace(st,i).queue.length,0);
    assert.equal(info(st,i).items[0].done,day(0));
  }
  assert.equal(practiceRun(st,day(1)),1);
  assert.equal(practiceRun(st,day(2)),0);
  countPractice(st,noon(2));
  assert.equal(practiceRun(st,day(2)),1);
  assert.equal(info(st,2).history.answers,1);
  const saved=importData(exportData(st));
  assert.deepEqual(info(st,0),info(saved,0));
  assert.deepEqual(info(st,2),info(saved,2));
});

test('partial stays on original date, catch-up marks it retroactively and logs the actual day',()=>{
  const st=start();
  const original=pace(st,0).queue;
  play(st,original[0].id,0);
  assert.equal(info(st,0).done,1);
  assert.equal(info(st,0).items.length,3);
  assert.equal(pace(st,1).agenda.late.length,2);
  for(const t of original.slice(1))play(st,t.id,1);
  assert.ok(info(st,0).complete);
  assert.equal(info(st,1).done,0);
  assert.equal(practiceRun(st,day(1)),2);
  assert.equal(info(st,1).history.tasks[original[1].id],1);
  assert.equal(pace(st,1).agenda.late.length,0);
  const previous=st.settings.learningGoal;
  const edited=draftTrip(st,{...previous,minutes:7},previous,day(2));
  assert.deepEqual(edited.slots,previous.slots);
  const shifted=draftTrip(st,{...previous,by:day(88)},previous,day(2));
  archiveDays(st,previous,shifted,day(2));
  st.settings.learningGoal=shifted;
  assert.ok(info(importData(exportData(st)),0).complete);
  assert.ok(shifted.slots.every(x=>x.day>=day(2)));
});

test('viewing help alone earns nothing, actual mistakes are activity, no premature delayed checks',()=>{
  const st=start();
  const [a,b]=pace(st,0).queue;
  play(st,a.id,0,'help');
  assert.ok(!info(st,0).active);
  play(st,a.id,0);
  play(st,b.id,0,'again');
  assert.equal(info(st,0).done,0);
  assert.ok(info(st,0).active);
  play(st,a.id,1);
  const review=st.settings.learningGoal.slots.find(x=>x.review && x.id===a.id+'-bis');
  assert.ok(review);
  assert.equal(pace(st,2).agenda.available(review),null);
  assert.equal(pace(st,3).agenda.available(review).id,review.id);
  play(st,review.id,3);
  assert.equal(review.done,day(3));
  play(st,review.id,4,'again');
  assert.equal(review.done,day(3));
  assert.equal(pace(st,4).checked,0);
});

test('complete all dated tasks despite interruptions without issuing duplicate credit',()=>{
  const st=start();
  for(let i=0;i<31;i++){
    if([1,2,4].includes(i))continue;
    let n=0;
    while(pace(st,i).queue.length){
      assert.ok(++n<50);
      const t=pace(st,i).queue[0];
      play(st,t.id,i);
    }
  }
  assert.ok(pace(st,31).finished);
  assert.ok(st.settings.learningGoal.slots.every(x=>x.done));
});
test('migrate legacy plan on first success and reject damaged activity or lesson data',()=>{
  const st=start();
  delete st.settings.learningGoal.slots;
  assert.ok(!pace(st,0).agenda);
  play(st,pace(st,0).queue[0].id,0);
  assert.equal(info(st,0).done,1);
  const updated=importData(exportData(st));
  updated.settings.practiceDays[day(0)].answers=-1;
  assert.throws(()=>importData(exportData(updated)));
  st.settings.learningGoal.slots[0].id='invalid';
  assert.throws(()=>importData(exportData(st)));
});

test('editing a deadline after winning keeps today closed, even on a second edit',()=>{
  const st=start(31);
  for(const t of pace(st,0).queue)play(st,t.id,0);
  const success=info(st,0).items;
  for(const n of [31,48]){
    const old=st.settings.learningGoal;
    const p=draftTrip(st,{...old,by:day(n)},old,day(0));
    assert.ok(p.slots.every(x=>x.day>day(0)));
    archiveDays(st,old,p,day(0));
    st.settings.learningGoal=p;
    assert.deepEqual(info(st,0).items,success);
    assert.ok(info(st,0).complete);
    assert.equal(pace(st,0).queue.length,0);
    assert.ok(pace(st,1).queue.length);
    assert.ok(info(importData(exportData(st)),0).complete);
  }
});
test('day ahead cannot hide an incomplete earlier date even when aggregate credit catches up',()=>{
  const st=start(31);
  play(st,'a1-origine',0);
  for(const t of info(st,1).items)play(st,t.id,1);
  const r=pace(st,1);
  assert.ok(r.agenda.info.complete);
  assert.equal(r.status,'1 à rattraper');
  assert.equal(r.agenda.next.id,'a1-proche');
  assert.ok(r.agenda.catchup.includes(r.agenda.next));
});
test('a blocked lesson moves forward when the suggested replacement succeeds, without paying twice',()=>{
  const st=start(61);
  play(st,'a1-origine',0,'help');
  const task=pace(st,0).queue[0];
  play(st,task.id,0);
  assert.equal(info(st,0).items[0].original,'a1-origine');
  assert.equal(info(st,0).items[0].via,task.id);
  assert.ok(info(st,0).complete);
  assert.equal(info(st,1).items[0].id,'a1-origine');
  assert.equal(info(st,1).done,0);
  assert.equal(pace(st,0).credit,1);
});
test('a matching real lesson while using another goal keeps the saved plan accurate',()=>{
  const st=start(61);
  const p=st.settings.savedTrip=st.settings.learningGoal;
  delete st.settings.learningGoal;
  const won=play(st,p.slots[0].id,0);
  assert.ok(!won);
  assert.equal(st.streak,0);
  assert.ok(dayInfo(st,p.slots,day(0)).complete);
});
