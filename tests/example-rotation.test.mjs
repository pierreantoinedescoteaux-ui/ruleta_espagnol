import test from 'node:test';
import assert from 'node:assert/strict';
import { uniqueCards } from '../js/catalog.js';
import { practicePack, feedbackExample } from '../js/group-practice.js';
import { createFlow } from '../js/flow.js';
import { assessTurn } from '../js/flow-feedback.js';
import { load, exportData, importData } from '../js/store.js';
import { lessons } from '../js/rule-data.js';
import { assessRule } from '../js/rule-engine.js';
import { varyRule, varySentence, validExampleHistory, rememberExample } from '../js/example-rotation.js';
import { wordCue } from '../js/word-cue.js';

const find=es=>uniqueCards.find(c=>c.es===es);

test('feedback rotates reviewed models, keeping the authored target and number drills intact',()=>{
  const card=find('desde hace dos años');
  const st=load();
  assert.equal(feedbackExample(st,card).example,card.example);
  const next=feedbackExample(st,card);
  assert.match(next.example,/desde hace cinco años/);
  assert.match(next.translation,/depuis cinq ans/);
  assert.equal(card.es,'desde hace dos años');
  assert.deepEqual(st.wordReview,{});
  assert.deepEqual(st.evidence,{});
  for(let i=0;i<6;i++){
    const model=feedbackExample(st,find('quince minutos'));
    assert.match(model.example,/quince minutos/);
    assert.match(model.translation,/quinze minutes/);
  }
  let changed=0;
  for(const item of uniqueCards){
    if(wordCue(item).full)continue;
    const history={};
    const first=feedbackExample(history,item);
    const second=feedbackExample(history,item);
    if(first.example!==second.example){
      assert.ok(second.example && second.translation);
      changed++;
    }
  }
  assert.ok(changed>=371);
});

test('reopened sentence practice avoids the previous wording in both modes and honors the graded gap',()=>{
  for(const es of ['desde hace dos años','el viaje','la reserva']){
    let st=load();
    const card=find(es);
    const pack=practicePack({field:'memory',items:[card]},'review');
    let previous;
    for(const mode of ['gap','full','gap','full']){
      const flow=createFlow('review',st,{random:()=>0},pack);
      const task=flow.next(mode);
      const {row}=task;
      assert.notEqual(row.es,previous);
      assert.equal(row.before+row.answer+row.after,row.es);
      assert.ok(row.es.toLowerCase().includes(card.es.replace(/^(la|el) /,'')));
      assert.equal(assessTurn(task,mode==='gap'?row.answer:row.es).right,true);
      flow.record(task,'right');
      st=importData(exportData(st));
      previous=row.es;
    }
  }
});

test('duration rotation aligns cue, gap, spoken model and answer without changing subjects',()=>{
  const lesson=lessons.find(l=>l.id==='llevar');
  const selected=lesson.items.filter(i=>varyRule(i,1)!==i);
  assert.equal(selected.length,8);
  for(const item of selected){
    for(let i=1;i<=6;i++){
      const model=varyRule(item,i);
      assert.equal(model.es,model.prompt.replace('___',item.answer));
      assert.equal(model.id,item.id);
      if(model.es!==item.es){
        assert.notEqual(model.cue,item.cue);
        assert.notEqual(model.fr,item.fr);
        assert.equal(assessRule(model,item.es),'miss');
      }
      assert.equal(assessRule(model,model.es),'exact');
      assert.equal(assessRule(model,item.answer),'exact');
    }
  }
  const friends=varyRule(selected.find(i=>i.base==='entrenar'),1);
  assert.match(friends.es,/Los dos amigos llevan cinco meses/);
  assert.match(friends.cue,/les deux amis .*cinq mois/);
  const row={es:'El viaje dura dos horas.',fr:'Le voyage dure deux heures.',before:'El viaje dura ',answer:'dos horas',after:'.'};
  assert.equal(varySentence(row,1),row);
});

test('history is bounded, survives backup and cannot contain unchecked cursor values',()=>{
  const st=load();
  for(let i=0;i<400;i++)rememberExample(st,{id:'demo'+i},'Modelo');
  assert.equal(st.exampleHistory.length,256);
  assert.equal(validExampleHistory(st.exampleHistory),true);
  assert.deepEqual(importData(exportData(st)).exampleHistory,st.exampleHistory);
  assert.deepEqual(importData(exportData({items:{}})).exampleHistory,[]);
  assert.throws(()=>importData(exportData({items:{},exampleHistory:[['bad']]})));
  assert.equal(validExampleHistory([['a','b',-1,0]]),false);
  assert.equal(validExampleHistory([['a','b',1,0,'extra']]),false);
});
