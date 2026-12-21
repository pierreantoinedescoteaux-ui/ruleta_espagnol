import { examples, variations } from '../js/free-engine.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { topics,uniqueCards } from '../js/catalog.js';
import { facets } from '../js/taxonomy.js';
import { scenes, practicePack, relatedLists, exampleLines, allows } from '../js/group-practice.js';
import { createFlow } from '../js/flow.js';
import { progression, validProgress } from '../js/levels.js';
import { keyFor } from '../js/stars.js';
import { preview } from '../scripts/preview-subject.mjs';
import { suggestions } from '../js/search-index.js';
import { assessTurn } from '../js/flow-feedback.js';

const category=name=>facets.find(f=>f.id==='category-'+name);
const packFor=f=>practicePack(f,'facet-'+f.id);
test('each category can use a scoped flow and keeps the source sense throughout a sentence',()=>{
  for(const f of facets){
    const pack=packFor(f);
    const st={};
    const progress=progression(pack,st);
    const flow=createFlow(pack.id,st,progress.scope(),pack);
    for(const level of [1,2,3,0]){
      progress.choose(level);
      const scope=progress.scope();
      flow.configure(scope);
      for(const mode of ['mix','words','recall','gap','full','talk']){
        if(mode==='talk' && !allows(pack,scope.cards,mode))continue;
        const task=flow.next(mode);
        if(mode==='talk')assert.ok(scope.cards.some(c=>c.es===task.focus));
        else assert.ok(scope.cards.includes(task.card),f.id+' '+mode);
        if(task.row){
          const row=task.row;
          assert.equal(row.sense,keyFor(task.card));
          assert.equal(row.before+row.answer+row.after,row.es);
          assert.ok(assessTurn(task,mode==='gap'?row.answer:row.es).right);
        }
        assert.ok(flow.record(task,'right'));
      }
    }
    assert.ok(validProgress(st.topicProgress));
  }
});

test('each reviewed example targets a word, without synthesizing a replacement translation',()=>{
  for(const card of uniqueCards){
    const rows=exampleLines([card]);
    assert.equal(rows.length,1+(card.moreExamples?.length || 0),card.es);
    assert.deepEqual(rows.slice(1).map(r=>[r.es,r.fr]),card.moreExamples || []);
    assert.equal(rows[0].es,card.example);
    assert.equal(rows[0].fr,card.translation);
    assert.equal(rows[0].options.length,1);
  }
  assert.deepEqual(exampleLines([{es:'pan',fr:'pain',example:'Voy a Panamá.',translation:'Je vais au Panama.'}]),[]);
  assert.equal(exampleLines([uniqueCards.find(c=>c.es==='la')])[0].before,'¿La maleta? ');
});

test('birds inherit wildlife, with separate progress and no mammals among the targets',()=>{
  const birds=category('Oiseaux'), animals=topics[21];
  assert.deepEqual(relatedLists(birds),[animals,birds,category('Mammifères'),category('Insectes')]);
  assert.equal(suggestions('birds')[0].collection,birds.id);
  assert.equal(suggestions('conversation oiseaux')[0].mode,'talk');
  const pack=packFor(birds),st={};
  const p=progression(pack,st);
  p.choose(0);
  assert.equal(progression(practicePack(animals,'theme-21'),st).scope().level,1);
  assert.equal(pack.social[0].pool.length,4);
  assert.ok(pack.rows.every(r=>birds.items.some(c=>keyFor(c)===r.sense)));
  assert.ok(!allows(pack,pack.items.slice(0,1),'talk'));
  const solo=packFor(category('Insectes'));
  assert.equal(solo.items.length,1);
  assert.equal(createFlow(solo.id,{}, {},solo).next('words').type,'recall');
  assert.equal(solo.rows[0].answer,'mariposa');
});

test('C02 uses bounded duration slots and all route detours link to the running vocabulary',()=>{
  const draft=preview({title:'Heure et durée'});
  assert.equal(draft.recipes[0].sentences.length,24);
  assert.ok(draft.recipes[0].support.every(row=>row.matched));
  assert.equal(suggestions('conversation durée')[0].mode,'talk');
  assert.equal(packFor(category('Durées')).social[0].key,'duration');
  assert.equal(packFor(category('Heures')).social.length,0);
});

test('a new learner only sees stage one birds in word and gap choices, then all four in Libre',()=>{
  const pack=packFor(category('Oiseaux'));
  const progress=progression(pack,{});
  const flow=createFlow(pack.id,{},progress.scope(),pack);
  for(const mode of ['words','gap']){
    const task=flow.next(mode);
    assert.equal((task.row || task).options.length,2);
  }
  progress.choose(0);
  flow.configure(progress.scope());
  assert.equal(flow.next('words').options.length,4);
});

test('narrowing a running category reuses the existing generated frames',()=>{
  const pack=packFor(category('Choisir une allure'));
  assert.ok(pack.rows.length>pack.items.length*2);
  assert.ok(pack.rows.every(row=>pack.items.some(c=>keyFor(c)===row.sense)));
});

test('one French production prompt cannot silently demand two different Spanish answers across lessons',()=>{
  // Same-sense aliases are fine when either response will actually be accepted.
  // Compare the French line even when a tense hint is available.
  const prompts=new Map();
  const clean=s=>s.normalize().trim().replace(/\s+/g,' ').toLowerCase();
  for(const [i,group] of [...topics,...facets].entries()){
    const id=group.field?'facet-'+group.id:'theme-'+i;
    const rows=group.pack?[...examples(group.pack),...variations(group.pack)]:practicePack(group,id,scenes[i]).rows;
    for(const row of rows){
      const context=group.title+' · '+row.es;
      assert.ok(row.fr?.trim() && row.answer?.trim(),context);
      assert.equal(row.es,row.before+row.answer+row.after,context);
      assert.ok(row.options.includes(row.answer),context);
      for(const text of [row.es,row.fr,row.reply,row.replyFr,...(row.alternatives || [])].filter(Boolean)){
        assert.doesNotMatch(text,/@|#|___|undefined|\{\w+\}/u,context);
      }
      for(const text of [row.fr,row.replyFr].filter(Boolean)){
        assert.doesNotMatch(text,/(?:^|\s)(?:de (?:le |les |un |une |[aeioué])|à les |à le )/iu,context);
      }
      const prompt=clean(row.fr);
      const earlier=prompts.get(prompt);
      if(!earlier)prompts.set(prompt,new Map([[row.es,row]]));
      else if(!earlier.has(row.es)){
        for(const previous of earlier.values()){
          for(const [target,input] of [[row,previous.es],[previous,row.es]]){
            assert.ok(assessTurn({type:'full',row:target},input).right,
              row.fr+' · '+input+' / '+target.es+' · distinguish the prompts or review accepted alternatives');
          }
        }
        earlier.set(row.es,row);
      }
    }
  }
});
