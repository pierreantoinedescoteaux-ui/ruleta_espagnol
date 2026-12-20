import test from 'node:test';
import assert from 'node:assert/strict';
import { assessTurn, applyTurn } from '../js/flow-feedback.js';
import { createFlow } from '../js/flow.js';
import { load, importData, exportData, itemKey } from '../js/store.js';
import { sprintReady } from '../js/review.js';
import { packs } from '../js/free-data.js';
import { variations } from '../js/free-engine.js';

const row=variations('run').find(r=>r.es==='Ayer caminé por la orilla del río con Ana.');
const card=packs[0].items.find(c=>c.es===row.headword);
const task=()=>({type:'full',row,card});

test('assistance, recognition, and self validation cannot promote a word or a form',()=>{
  const st=load();
  for(const type of ['words','recall']){
    const t={type,card};
    assert.equal(applyTurn(st,t,assessTurn(t,card.es),{assisted:true}),'help');
    assert.equal(sprintReady(st,card),false);
  }
  const t=task(),other=assessTurn(t,'Ana y yo fuimos a pasear.');
  assert.ok(other.uncertain);
  assert.equal(applyTurn(st,t,other,{self:true}),'self');
  assert.deepEqual(st.repairs,[]);
  assert.equal(applyTurn(st,task(),assessTurn(task(),row.es),{assisted:true}),'help');
  assert.equal(st.total,0);
  const recall={type:'recall',card};
  assert.equal(applyTurn(st,recall,assessTurn(recall,card.es)),'right');
  assert.equal(sprintReady(st,card),true);
  assert.equal(applyTurn(st,task(),assessTurn(task(),row.es)),'right');
  assert.equal(st.items[itemKey(row.inf,row.tense,row.person)].n,1);
});

test('an isolated error away from the verb schedules its own repair and spares the form',()=>{
  const st=load(),t=task();
  assert.equal(applyTurn(st,t,assessTurn(t,row.es.replace('río','rio'))),'miss');
  assert.equal(t.skipForm,true);
  assert.equal(st.repairs[0].target,'río');
  const v=task();
  applyTurn(st,v,assessTurn(v,row.es.replace('caminé','camine')));
  assert.equal(v.skipForm,false);
  assert.equal(st.repairs[0].target,'caminé');
  assert.equal(st.total,0);
});

test('flow evidence round-trips and rejects invalid counts',()=>{
  const st=load(),flow=createFlow('run',st);
  flow.record(flow.next('talk'),'self');
  assert.deepEqual(importData(exportData(st)).flowSkills,st.flowSkills);
  st.flowSkills['talk|run'].self=-1;
  assert.throws(()=>importData(exportData(st)),/pratique/);
  delete st.flowSkills;
  assert.deepEqual(importData(exportData(st)).flowSkills,{});
});
