import test from 'node:test';
import assert from 'node:assert/strict';
import { load, exportData, importData } from '../js/store.js';
import { validPlan } from '../js/goal-calendar.js';
import { draftTrip, tripPace, addDays } from '../js/trip-plan.js';
import { sections,defaultSections,extension } from '../js/trip-sections.js';
import { recordTask } from '../js/independent.js';
import { progressToday } from '../js/goal-ui.js';
const start='2026-12-28';
const when=(i=0)=>addDays(start,i);
const score=(st,t,i=0,result='solo')=>recordTask(st,t.id,result,+new Date(when(i)+'T12:00:00'));
const get=(st,i=0)=>progressToday(st,st.settings.learningGoal,when(i));
const original=defaultSections.slice(0,4);
function setup(n=23,groups=defaultSections){
  const st=load();
  st.settings.learningGoal=draftTrip(st,{by:when(n-1),groups},null,start);
  return st;
}
test('recalculate from saved evidence, protect original pace when behind, validate backup',()=>{
  const st=setup(23,original),p=st.settings.learningGoal;
  const r=get(st);
  assert.deepEqual([r.size,r.required,r.target,r.total],[21,15,36,2]);
  const late=get(st,14);
  assert.ok(late.balance<0 && late.total>r.total);
  assert.equal(late.target,36);
  assert.deepEqual(late.timeline,r.timeline);
  score(st,late.queue[0],14);
  const notes=[{id:'meet',text:'Essai libre',checked:true}];
  const edited=draftTrip(st,{...p,minutes:9,notes},p,when(14));
  assert.equal(edited.start,start);
  assert.equal(tripPace(st,edited,when(14)).credit,1);
  const shifted=draftTrip(st,{...edited,by:when(44)},p,when(14));
  assert.equal(shifted.initial,1);
  assert.equal(shifted.start,when(14));
  assert.equal(tripPace(st,shifted,when(14)).timeline.at(-1).by,when(44));
  st.settings.learningGoal=shifted;
  assert.deepEqual(importData(exportData(st)).settings.learningGoal,shifted);
  for(const bad of [{minutes:0},{groups:['meet','meet']},{groups:['new']},{start:'bad'},{notes:[null]},{initial:90}]){
    st.settings.learningGoal={...shifted,...bad};
    assert.ok(!validPlan(st.settings.learningGoal));
    assert.throws(()=>importData(exportData(st)));
  }
});
test('no same-day copy, abandonment, or reactivated historical proof after help',()=>{
  const st=setup();
  const {first,other}=sections[0].goals[0];
  st.settings.objectives={[first.id]:{shownOn:start}};
  assert.ok(!get(st).queue.includes(first));
  score(st,first);
  assert.equal(get(st).credit,0);
  score(st,first,1);
  score(st,other,2);
  assert.equal(get(st,2).checked,0);
  score(st,other,3);
  assert.equal(get(st,3).checked,1);
  score(st,other,4,'help');
  score(st,other,4);
  assert.equal(get(st,4).checked,0);
  assert.equal(get(st,5).checked,0);
  score(st,other,5,'self');
  assert.equal(get(st,5).checked,1);
});
test('projected pace closes each day, feasible scopes finish, no hidden extra questions or duplicate awards',()=>{
  for(const [days,groups] of [[3],[4],[7],[15],[23],[31],[61],...sections.map(g=>[10,[g.id]]),[23,sections.map(g=>g.id)]]){
    const st=setup(days,groups);
    const r=get(st);
    assert.equal(r.schedule.flatMap(x=>x.tasks).length,r.target);
    for(let i=0;i<days;i++){
      const row=get(st,i);
      if(row.finished)break;
      assert.ok(row.exam.length<=3);
      const seen=new Set();
      while(get(st,i).queue.length){
        const batch=get(st,i).queue;
        for(const task of batch){
          assert.ok(!seen.has(task.id));
          seen.add(task.id);
          score(st,task,i);
        }
      }
      assert.equal(seen.size,row.total,'day '+i+' of '+days);
      if(!i)assert.equal(st.streak,1);
    }
    assert.ok(get(st,days-1).finished);
    assert.equal(get(st,days-1).queue.length,0);
  }
});
test('impossible dates keep the workload, expose the gap and never prescribe immediate repeats',()=>{
  const st=setup(1,original),r=get(st);
  assert.equal(r.total,21);
  assert.equal(r.readyBy,when(2));
  assert.equal(r.status,'Délai trop court');
  for(const t of r.fresh)score(st,t);
  assert.equal(get(st).queue.length,0);
  assert.equal(get(st,1).status,'Date dépassée');
  assert.equal(get(st,1).exam.length,0);
  assert.equal(get(st,2).exam.length,3);
  assert.equal(get(st,2).remaining,15);
});

test('oral target includes listening, editable extra time never changes evidence or credits',()=>{
  const st=setup(),r=get(st),p=st.settings.learningGoal;
  assert.deepEqual([r.size,r.required,r.target,r.days,r.total],[31,22,53,23,3]);
  assert.deepEqual(r.queue.map(t=>t.id),['a1-origine','a1-proche','a1-famille']);
  assert.ok(r.label.includes('Oral A2'));
  for(const group of sections)for(const pair of group.goals){
    for(const task of [pair.first,pair.other])assert.ok(extension(task));
  }
  for(const extra of [0,15,120]){
    const a=draftTrip(st,{...p,extra},p,start);
    assert.ok(validPlan(a));
    assert.deepEqual(a.milestones,p.milestones);
    assert.equal(tripPace(st,a,start).credit,0);
    assert.equal(tripPace(st,a,start).total,3);
  }
  for(const extra of [-1,121,'5',.4,null])assert.equal(validPlan({...p,extra}),false);
  const old=setup(23,original);
  assert.deepEqual([get(old).target,get(old).total],[36,2]);
  assert.ok(!get(old).label.includes('Oral A2'));
  assert.equal(get(setup(23,['meet'])).label.includes('A2'),false);
});
