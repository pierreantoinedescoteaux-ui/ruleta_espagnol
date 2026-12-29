import { test } from 'node:test';
import assert from 'node:assert/strict';
import { baseTopics, topics } from '../js/catalog.js';
import { createFlow } from '../js/flow.js';
import { keyFor } from '../js/stars.js';
import { load } from '../js/store.js';
import { venueLines } from '../js/venue-lines.js';
import { practicePack, scenes } from '../js/group-practice.js';

const modes = ['words','recall','gap','full'];

for (const [index,slug] of [[18,'gym'],[16,'salsa']]) {
  const id='theme-'+index;
  const pack={...baseTopics[index],id,rows:venueLines(slug)};
  function start(options={}) {
    const st=load();
    let seed=42;
    const random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
    return {st,flow:createFlow(id,st,{random,...options},pack)};
  }

  function check(task,cards) {
    const {type,card,row}=task;
    assert.ok(modes.includes(type),type);
    assert.ok(cards.includes(card),card.es);
    if (type==='words') {
      assert.equal(new Set(task.options).size,4);
      assert.ok(task.options.includes(card.es));
    }
    if (type==='gap'||type==='full') {
      assert.equal(row.headword,card.es);
      assert.ok(pack.rows.some(r=>r.headword===card.es && r.es===row.es && r.fr===row.fr));
      assert.equal(new Set(row.options).size,4);
      assert.ok(row.options.includes(row.answer));
    }
  }

  test(slug+' • each dedicated mode reaches every card and records the exact sense once',()=>{
    const {flow,st}=start({cards:pack.items,level:1,pace:10});
    if(slug==='gym'){
      // The two original equipment cards now support a named Bronze scene
      // even in the base pack without any shared social roles.
      assert.equal(flow.next('talk').type,'talk');
      for(const es of ['las pesas','la caminadora']){
        const card=pack.items.find(c=>c.es===es);
        const plan=flow.followUp('recall',[card]);
        assert.equal(plan.scenario?.id,'theme-18-task-turn');
        assert.equal(plan.cards[0],card);
        const partial=start({cards:pack.items.filter(c=>c!==card),level:1});
        assert.throws(()=>partial.flow.next('talk'),RangeError);
      }
    }else assert.throws(()=>flow.next('talk'),RangeError);
    for (const mode of modes) {
      const seen=new Set();
      for (let i=0;i<pack.items.length*2;i++) {
        const task=flow.next(mode);
        assert.equal(task.type,mode);
        check(task,pack.items);
        seen.add(task.card);
        const key=mode+'|'+keyFor(task.card);
        const count=st.flowSkills?.[key]?.right || 0;
        assert.ok(flow.record(task,'right'));
        assert.equal(flow.record(task,'miss'),false);
        assert.equal(st.flowSkills[key].right,count+1);
      }
      assert.equal(seen.size,pack.items.length);
    }
  });

  test(slug+' • the full topic covers new and original senses in every exercise',()=>{
    const active=practicePack(topics[index],id,scenes[index]);
    assert.equal(scenes[index],slug);
    assert.deepEqual(new Set(active.rows.map(row=>row.sense)),new Set(active.items.map(keyFor)));
    const st=load();
    const flow=createFlow(id,st,{level:1,cards:active.items,pace:10,random:()=>.43},active);
    const talk=flow.next('talk');
    assert.ok(active.social.some(role=>role.pool.some(c=>c.es===talk.focus)));
    for(const mode of modes){
      const seen=new Set();
      for(let i=0;i<active.items.length*2;i++){
        const task=flow.next(mode);
        assert.equal(task.type,mode);
        assert.ok(active.items.includes(task.card));
        const sense=keyFor(task.card);
        if(task.row){
          assert.equal(task.row.sense,sense);
          assert.equal(task.row.es,task.row.before+task.row.answer+task.row.after);
          assert.ok(task.row.options.includes(task.row.answer));
        }
        const key=mode+'|'+sense;
        const before=st.flowSkills?.[key]?.right || 0;
        assert.ok(flow.record(task,'right'));
        assert.equal(flow.record(task,'right'),false);
        assert.equal(st.flowSkills[key].right,before+1);
        seen.add(sense);
      }
      assert.deepEqual(seen,new Set(active.items.map(keyFor)));
    }
  });

  test(slug+' • Mix includes sentences but no dialogue and respects changed scopes',()=>{
    const {flow,st}=start();
    for (const cards of [pack.items,pack.items.slice(0,4),pack.items.slice(-4)]) {
      if (cards!==pack.items) flow.configure({cards,level:1});
      const seen=new Set();
      for (let i=0;i<35;i++) {
        const task=flow.next('mix');
        check(task,cards);
        seen.add(task.type);
        assert.ok(flow.record(task,'right'));
      }
      assert.deepEqual(seen,new Set(modes));
    }
    assert.ok(Object.keys(st.flowSkills).every(k=>!k.startsWith('talk|') && !k.startsWith('form|')));
  });

  test(slug+' • missed scoped gaps get a spaced retry, switching cards clears pending repairs',()=>{
    const cards=pack.items.slice(0,4);
    const {flow,st}=start({level:1,cards});
    const first=flow.next('gap');
    assert.ok(flow.record(first,'miss'));
    assert.equal(st.flowSkills['gap|'+keyFor(first.card)].miss,1);
    for (let i=0;i<2;i++) {
      const task=flow.next('gap');
      check(task,cards);
      assert.equal(task.retry,false);
      flow.record(task,'right');
    }
    const retry=flow.next('gap');
    assert.equal(retry.retry,true);
    assert.equal(retry.card,first.card);
    assert.ok(flow.record(retry,'miss'));
    const nextCards=pack.items.slice(-4);
    flow.configure({cards:nextCards,level:2});
    for (let i=0;i<8;i++) {
      const task=flow.next('gap');
      check(task,nextCards);
      assert.equal(task.retry,false);
      flow.record(task,'right');
    }
  });
}

test('The same Spanish headword in different venues does not share full-sentence grades',()=>{
  const st=load();
  const keys=[];
  for (const [index,slug,outcome] of [[18,'gym','miss'],[16,'salsa','right']]) {
    const id='theme-'+index;
    const pack={...baseTopics[index],id,rows:venueLines(slug)};
    const card=pack.items.find(c=>c.es==='el descanso');
    const flow=createFlow(id,st,{level:1,cards:[card]},pack);
    const task=flow.next('full');
    assert.equal(task.card,card);
    assert.ok(task.row.fr.includes(card.fr));
    assert.ok(flow.record(task,outcome));
    keys.push('full|'+keyFor(card));
  }
  assert.notEqual(keys[0],keys[1]);
  assert.equal(st.flowSkills[keys[0]].miss,1);
  assert.equal(st.flowSkills[keys[0]].right,0);
  assert.equal(st.flowSkills[keys[1]].right,1);
  assert.equal(st.flowSkills[keys[1]].miss,0);
});
