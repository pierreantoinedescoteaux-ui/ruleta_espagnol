import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {reviewedWave,renderSlots} from '../scripts/category-wave.mjs';
import {releaseIndex} from '../scripts/import-trace.mjs';
import {baseTopics,topics,uniqueCards} from '../js/catalog.js';
import {facets} from '../js/taxonomy.js';
import {suggestions} from '../js/search-index.js';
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
test('every 1.55 addition has one exact dictionary sense, a unit and a usable bilingual example',()=>{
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

const questions=JSON.parse(read('data/questions-pronouns.json'));
for(const [version,groups,count] of [[155,wave,12],[157,questions,2]]){
  test('manual practice reaches every addition from batch '+version+' without leaking from the larger unit',()=>{
    const units=new Set(groups.map(c=>c.unit));
    assert.equal(units.size,count);
    for(const unit of units){
      const t=topics[Number(unit.slice(6))],id=t.pack||unit;
      const base=practicePack({title:t.title,items:t.items},id);
      const items=t.items.filter(c=>c.wave===version);
      assert.ok(items.length,id);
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
}

for(const [i,before,after] of [[19,20,41],[0,10,33],[12,10,24]]){
  test(topics[i].title+' retains old records and medals across repeat restores',()=>{
    const group=topics[i],id='theme-'+i,full=practicePack(group,id);
    assert.equal(full.items.length,after);
    assert.equal(progression(full,load()).scope().cards.length,20);
    const previous=practicePack({...group,items:group.items.slice(0,before)},id);
    assert.equal(progression(previous,load()).scope().cards.length,before-2);
    for(const earned of [0,1,2,3]){
      let st=load();
      progression(previous,st).startConversation();
      const hist=st.topicProgress[id];
      hist.earned=earned;
      hist.records[hist.tiers[0][0]]='active';
      const frozen=hist.tiers.slice(0,Math.max(1,earned));
      for(let retry=0;retry<2;retry++){
        st=importData(exportData(st));
        const course=progression(full,st),now=st.topicProgress[id];
        assert.equal(now.earned,earned);
        assert.deepEqual(now.records,hist.records);
        assert.deepEqual(now.tiers.slice(0,frozen.length),frozen);
        course.explore(0);
        assert.deepEqual(course.scope().cards.map(keyFor),full.items.map(keyFor));
      }
    }
  });
}

test('shared additions preserve the original meaning and its source history',()=>{
  const eye=topics[19].items.find(c=>c.es==='el ojo');
  assert.ok(eye && topics.some(t=>t!==topics[19] && t.items.includes(eye)));
  const index=releaseIndex();
  for(const {unit,reuse} of questions){
    const n=Number(unit.slice(6)),group=topics[n];
    assert.deepEqual(group.items.slice(0,10),baseTopics[n].items);
    for(const es of reuse){
      const card=group.items.find(c=>c.es===es);
      assert.ok(card && topics.some(t=>t!==group && t.items.includes(card)),es);
      assert.notEqual(card.wave,157);
      assert.notEqual(index.get(keyFor(card))?.batch,'ritmo-157-questions');
    }
  }
});

test('question words and object pronouns keep two exact practice contexts per addition',()=>{
  const index=releaseIndex(),added=uniqueCards.filter(c=>c.wave===157);
  assert.equal(added.length,30);
  for(const {unit,rows} of questions){
    const i=Number(unit.slice(6)),pack=practicePack(topics[i],unit);
    assert.equal(suggestions(pack.title)[0].group,i);
    assert.equal(pack.social.length,0);
    for(const [es,fr,,,,,source] of rows){
      const c=added.find(c=>c.es===es && c.fr===fr);
      assert.ok(c?.tip && c.en && pack.items.includes(c),es);
      const record=index.get(keyFor(c));
      assert.equal(record.batch,'ritmo-157-questions');
      assert.equal(record.unit,unit);
      assert.equal(record.sourceKey,source && JSON.stringify([es,source,'p']));
      const facet=facets.find(f=>f.id==='category-'+c.domain);
      assert.ok(facet.items.includes(c));
      assert.ok(assessTurn({type:'recall',card:c},c.es).right,es);
      for(const view of [pack,practicePack(facet,facet.id)]){
        const uses=view.rows.filter(r=>r.sense===keyFor(c));
        assert.equal(uses.length,2,es);
        for(const row of uses){
          assert.equal(row.answer.toLowerCase(),es);
          assert.ok(assessTurn({type:'gap',card:c,row},es).right,es);
          assert.ok(assessTurn({type:'full',card:c,row},row.es).right,row.es);
        }
      }
    }
  }
  for(const [es,wrong] of [['de quién','a quién'],['para qué','por qué'],
    ['desde cuándo','hasta cuándo'],['conmigo','contigo'],['se lo','se las']]){
    const card=added.find(c=>c.es===es);
    assert.equal(assessTurn({type:'recall',card},wrong).right,false,es);
  }
  const card=added.find(c=>c.es==='desde cuándo');
  assert.equal(card.example,'¿Desde cuándo vives en Cali?');
  assert.ok(assessTurn({type:'recall',card},'desde cuando').right);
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
