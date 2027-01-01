import test from 'node:test';
import assert from 'node:assert/strict';
import { load, exportData, importData } from '../js/store.js';
import { validActivity } from '../js/goal-calendar.js';
import { creditUnit, draftTrip, tripPace, selectLesson, addDays } from '../js/trip-plan.js';
import { companionTopic, defaultSections } from '../js/trip-sections.js';
import { dayInfo } from '../js/plan-days.js';
import { recordTask } from '../js/independent.js';

const start='2026-12-28';
const date=n=>new Date(addDays(start,n)+'T12:00:00');
function setup(){
  const st=load();
  st.settings.learningGoal=draftTrip(st,{by:addDays(start,60),groups:defaultSections},null,start);
  return st;
}
const pace=(st,n=0)=>tripPace(st,st.settings.learningGoal,addDays(start,n));
test('a series earns one slot, leaves assessment alone and survives export and replanning',()=>{
  const st=setup(),plan=st.settings.learningGoal;
  const [task]=pace(st).queue;
  const unit=companionTopic(task);
  const before=structuredClone(st.settings.objectives);
  assert.equal(creditUnit(st,'unrelated',date(0)),undefined);
  assert.equal(st.settings.practiceDays,undefined);
  assert.deepEqual(creditUnit(st,unit,date(0)),{won:true,id:task.id});
  assert.equal(creditUnit(st,unit,date(0)),undefined);
  assert.deepEqual(st.settings.objectives,before);
  const copy=importData(exportData(st));
  assert.equal(pace(copy).agenda.info.complete,true);
  assert.equal(copy.streak,1);
  assert.equal(pace(copy,1).credit,1);
  assert.deepEqual(copy.settings.practiceDays[start].units,{[task.id]:true});
  copy.settings.learningGoal=draftTrip(copy,{...plan,by:addDays(start,45)},plan,start);
  assert.equal(pace(copy).credit,1);
  assert.equal(validActivity({[start]:{units:{unknown:true}}}),false);
});
test('explicit early work and catch-up keep the assigned day and the actual practice date',()=>{
  for(const n of [1,-1]){
    const st=setup(),day=addDays(start,n===1?0:1),assigned=addDays(day,n);
    const a=pace(st,n===1?0:1).agenda;
    const slot=a.slots.find(s=>s.day===assigned);
    const task=a.available(slot),unit=companionTopic(task),view=new EventTarget();
    selectLesson(st,unit,task,view);
    assert.equal(slot.done,undefined);
    assert.equal(creditUnit(st,unit,new Date(day+'T12:00:00')).won,false);
    assert.equal(slot.done,day);
    assert.equal(dayInfo(st,a.slots,assigned).complete,true);
    assert.equal(dayInfo(st,a.slots,assigned).active,false);
    assert.equal(dayInfo(st,a.slots,day).active,true);
    assert.equal(dayInfo(st,a.slots,day).complete,false);
  }
});
test('viewing a finished slot does not credit a different lesson and existing badges survive',()=>{
  const st=setup(),[first]=pace(st).queue;
  recordTask(st,first.id,'solo',+date(0));
  const {agenda,queue}=pace(st,1);
  assert.equal(agenda.slots[0].done,start);
  const unit=companionTopic(queue[0]),dialog=new EventTarget();
  selectLesson(st,unit,null,dialog);
  assert.equal(creditUnit(st,unit,date(1)),undefined);
  dialog.dispatchEvent(new Event('close'));
  assert.ok(creditUnit(st,unit,date(1)).won);
  assert.equal(agenda.slots[0].done,start);
});
test('repeated daily practice finishes a full multi-section plan with spaced returns',()=>{
  const st=setup();
  for(let n=0;n<=60 && !pace(st,n).finished;n++){
    for(const task of pace(st,n).queue){
      const unit=companionTopic(task);
      selectLesson(st,unit,task,new EventTarget());
      assert.equal(creditUnit(st,unit,date(n))?.id,task.id);
    }
  }
  assert.equal(pace(st,60).finished,true);
  assert.ok(st.settings.learningGoal.slots.every(x=>x.done));
});
