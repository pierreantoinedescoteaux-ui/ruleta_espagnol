import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {reviewedWave,renderSlots} from '../scripts/category-wave.mjs';
import {releaseIndex} from '../scripts/import-trace.mjs';
import {topics,uniqueCards} from '../js/catalog.js';
import {practicePack,filteredLines} from '../js/group-practice.js';
import {generateScenario,scenariosFor} from '../js/scenario-engine.js';
import {sentenceCards} from '../js/sentence-memory.js';
import {load,importData,exportData} from '../js/store.js';
import {progression} from '../js/levels.js';
import {createFlow} from '../js/flow.js';
import {keyFor} from '../js/stars.js';
import {assessTurn} from '../js/flow-feedback.js';

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const wave=reviewedWave();
test('every addition has one exact dictionary sense, a unit and a usable bilingual example',()=>{
  assert.equal(renderSlots(),read('js/category-slots.js'));
  const text=read('data/category-wave.psv');
  assert.throws(()=>reviewedWave(text+text));
  assert.throws(()=>reviewedWave(text.replace('|león|Lion|','|león|Unknown|')));
  assert.equal(wave.length,162);
  assert.equal(uniqueCards.filter(c=>c.wave===155).length,wave.length);
  const index=releaseIndex();
  for(const {unit,token,es,fr} of wave){
    const c=topics[Number(unit.slice(6))].items.find(c=>c.es===es && c.fr===fr);
    assert.equal(c?.wave,155,es);
    assert.equal(index.get(keyFor(c)).sourceKey,token);
    assert.ok(c.example && c.translation && !/@/.test(c.example+c.translation),es);
    assert.ok(assessTurn({type:'recall',card:c},es).right,es);
  }
  assert.equal(wave.find(c=>c.es==='el águila').row[7],'f');
  assert.equal(wave.find(c=>c.es==='el león').fr,'le lion');
});

test('manual practice reaches every addition without leaking from the larger unit',()=>{
  const units=new Set(wave.map(c=>c.unit));
  assert.equal(units.size,12);
  for(const unit of units){
    const t=topics[Number(unit.slice(6))],id=t.pack||unit;
    const base=practicePack({title:t.title,items:t.items},id);
    const items=t.items.filter(c=>c.wave===155);
    const subset={...base,items,practiceItems:items,rows:filteredLines(base,items,[]),social:[]};
    for(const mode of ['words','recall']){
      const flow=createFlow(id,load(),{random:()=>.37},subset);
      const todo=new Set(items.map(keyFor));
      // The pace limit reserves turns for rehearsal within each ten questions.
      for(let i=0;i<3*items.length && todo.size;i++){
        const turn=flow.next(mode);
        assert.ok(items.includes(turn.card),id+' '+mode+' '+turn.card.es);
        todo.delete(keyFor(turn.card));
        flow.record(turn,'right');
      }
      assert.equal(todo.size,0,id+' '+mode);
    }
  }
});

test('the 20-card body unit retains old records and medals across repeat restores',()=>{
  const group=topics[19],id='theme-19',full=practicePack(group,id);
  assert.equal(full.items.length,41);
  const previous=practicePack({...group,items:group.items.slice(0,20)},id);
  for(const earned of [0,1,2,3]){
    let st=load();
    progression(previous,st).startConversation();
    const hist=st.topicProgress[id];
    hist.earned=earned;
    hist.records[hist.tiers[0][0]]='active';
    const frozen=hist.tiers.slice(0,Math.max(1,earned));
    for(let i=0;i<2;i++){
      st=importData(exportData(st));
      const course=progression(full,st),now=st.topicProgress[id];
      assert.equal(now.earned,earned);
      assert.deepEqual(now.records,hist.records);
      assert.deepEqual(now.tiers.slice(0,frozen.length),frozen);
      course.explore(0);
      assert.deepEqual(course.scope().cards.map(keyFor),full.items.map(keyFor));
    }
  }
  const eye=full.items.find(c=>c.es==='el ojo');
  assert.ok(eye && topics.some(t=>t!==group && t.items.includes(eye)));
});

test('all 14 spoken feelings retain their exact meaning even when the article drops',()=>{
  const def=scenariosFor('feel')[0];
  assert.equal(def.slots.feeling.length,14);
  for(const [feeling,term] of def.slots.feeling.entries()){
    const scene=generateScenario(def,{indices:{feeling},random:()=>0});
    const {es,fr}=scene.turn.options[0];
    assert.equal(es,'Sentí '+term.es+'.');
    assert.equal(fr,'J’ai ressenti '+term.fr+'.');
    assert.ok(sentenceCards({},es,{translation:fr}).some(c=>keyFor(c)===keyFor(term.source)),es);
    while(scene.turn)scene.choose(0);
  }
});
