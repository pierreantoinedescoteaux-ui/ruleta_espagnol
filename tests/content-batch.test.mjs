import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {source,compile,render,checkContinuity} from '../scripts/content-batch.mjs';
import {reviewQueue} from '../scripts/candidate-queue.mjs';
import {audit} from '../scripts/metadata.mjs';
import {batches} from '../js/content-batches.js';
import {baseTopics,topics} from '../js/catalog.js';
import {progression} from '../js/levels.js';
import {load,exportData,importData} from '../js/store.js';
import {keyFor} from '../js/stars.js';
import {sentenceCards} from '../js/sentence-memory.js';
import {allows,practicePack} from '../js/group-practice.js';
import {scenariosFor,generateScenario} from '../js/scenario-engine.js';
import {createFlow} from '../js/flow.js';
import {openScenario} from '../js/topic-study.js';
import {categoryLinks,subjectLinks,slotTerms} from '../js/connections.js';
import {suggestions} from '../js/search-index.js';
import {unitPath} from '../js/unit-path.js';
import {brief} from '../scripts/topic-brief.mjs';

const pack=i=>practicePack(topics[i],'theme-'+i);
test('a second build is identical and cannot silently replace a unit, sense or example',()=>{
  assert.equal(render(compile(source())),readFileSync(new URL('../js/content-batches.js',import.meta.url),'utf8'));
  assert.deepEqual(topics.slice(0,baseTopics.length).map(g=>g.title),baseTopics.map(g=>g.title));
  for(const change of [
    b=>b.unit='theme-32',b=>b.cards[0][4]=['mango','Manguier','n'],
    b=>b.cards[0][3]='',b=>b.cards[0][0]='una mandarina',
    b=>b.cards.push(b.cards[0]),b=>b.reuse.push(['el café','wrong']),
    b=>b.cards.splice(2),b=>b.pattern='unknown',b=>b.art='missing',b=>b.related=['theme-99']
  ]){
    const input=source();
    change(input[1]);
    assert.throws(()=>compile(input));
  }
  const input=source(),row=input[1].cards.at(-1);
  row[0]='un mandarina';row[2]='Quiero un mandarina.';
  assert.throws(()=>compile(input),/gender/);
});

test('one exact dictionary meaning supplies the fruit, never a handle, tree or preserve',()=>{
  const {dictionary}=audit();
  const find=(es,fr)=>dictionary.find(d=>d.es===es && d.fr===fr && d.code==='n');
  for(const [, , , ,[es,fr]] of source()[1].cards){
    const row=find(es,fr);
    assert.deepEqual(row.path,batches[1].path);
    assert.deepEqual(row.contexts,['theme-31']);
    assert.ok(row.slots.includes('theme-31-correct:item'));
  }
  for(const [es,fr] of [['mango','Manguier'],['mango','Manche (d’un outil)'],['piña','Pigne de pin, pomme de pin'],['guayaba','Ce fruit en conserve ou en gelée']]){
    assert.deepEqual(find(es,fr).contexts,[]);
    assert.deepEqual(find(es,fr).slots,[]);
  }
  assert.equal(find('mandarina','Mandarine').gender,'f');
  assert.equal(slotTerms({pos:'Nom',category:'Fruits',context:'theme-14'}).length,0);
  assert.ok(categoryLinks('Fruits').parents.includes('Alimentation'));
  assert.ok(subjectLinks(pack(31)).contexts.some(g=>g.id==='theme-14'));
  assert.equal(suggestions('Au marché')[0].group,31);
  assert.equal(suggestions('Fruits')[0].collection,'category-Fruits');
  assert.equal(unitPath(load()).filter(u=>u.id==='theme-31').length,1);
  const a=pack(31).items.find(c=>c.es==='la tarjeta');
  assert.equal(a,pack(14).items.find(c=>c.es==='la tarjeta'));
  assert.equal(keyFor(a),'cafe.tarjeta');
  assert.ok(sentenceCards({},'Pago con tarjeta.').some(c=>keyFor(c)===keyFor(a)));
});

test('candidate review excludes homonyms, duplicate feeds and incomplete dictionaries',()=>{
  const rows=[{es:'mango',fr:'Mangue'},{es:'mango',fr:'Manguier'},{es:'higo',fr:'Figue'}]
    .map(r=>({...r,code:'n',gender:'m'}));
  const data=rows.map(r=>({sense:[r.es,r.fr,'n'],status:'candidate',branches:['fruit'],synsets:['01']}));
  const {queue}=reviewQueue(rows,data);
  assert.deepEqual(queue.map(r=>r.sense[0]),['higo']);
  assert.throws(()=>reviewQueue(rows,data.slice(1)),/Incomplete/);
  assert.throws(()=>reviewQueue(rows,data.concat(data)),/Duplicate/);
});

test('a returning learner keeps the old Bronze syllabus and earned medal across import and restore',()=>{
  const st=load(),old=practicePack(baseTopics[14],'theme-14');
  const prior=progression(old,st);
  prior.startConversation();
  const record=st.topicProgress[old.id];
  record.earned=1;
  const bronze=[...record.tiers[0]];
  const restored=importData(exportData(st));
  const upgraded=progression(pack(14),restored);
  assert.deepEqual(restored.topicProgress[old.id].tiers[0],bronze);
  assert.equal(upgraded.rankOf(batches[0].cards[0]),2);
  assert.equal(unitPath(restored).find(u=>u.id===old.id).medal,1);
  assert.ok(!restored.topicProgress['theme-31']);
});

for(const n of [14,31]){
  const p=pack(n),definitions=scenariosFor(p.id);
  test(p.title+' · follow recall into a named dialogue and resume the actual choice',()=>{
    const st=load(),progress=progression(p,st);
    const {production}=brief({title:p.title,kind:'situation',keywords:[],goal:'Acheter et rectifier.'});
    assert.equal(production.scenarios.length,3);
    assert.equal(production.cached,true);
    assert.deepEqual(production.uncovered,[]);
    assert.deepEqual(definitions.map(d=>d.steps.length),[2,4,6]);
    for(const d of definitions){
      progress.explore(d.level);
      const scope=progress.scope(), flow=createFlow(p.id,st,{...scope,social:p.social},p);
      const items=d.slots.item;
      const targets=items.map(v=>p.items.find(c=>keyFor(c)===keyFor(v.source)));
      assert.ok(targets.every(c=>scope.cards.includes(c)));
      assert.ok(allows(p,scope.cards,'talk'));
      assert.equal(allows(p,[targets[0]],'talk'),false);
      assert.equal(flow.next('talk').type,'talk');
      const focus=targets.at(-1),plan=flow.followUp('recall',[focus,targets[0]]);
      assert.equal(plan.scenario.id,d.id);
      const scene=openScenario(st,plan.scenario,0,false,()=>{});
      assert.ok(scene.turn.options[0].es.includes(focus.es));
      scene.choose(1);scene.checkpoint(1,{});
      const next=openScenario(st,d,0,true,()=>{});
      assert.deepEqual(next.turn,scene.turn);
      assert.deepEqual(next.indices,scene.indices);
      assert.equal(next.resume.index,1);
    }
  });
  test(p.title+' · preserve product, time, correction and payment on every decision path',()=>{
    for(const d of definitions)for(let path=0;path<2**d.steps.length;path++){
      const answer=i=>(path>>i)&1;
      const scene=generateScenario(d,{random:()=>0});
      const product=d.slots.item[answer(0) ^ (d.level>1 ? answer(2) : 0)];
      const hour=d.level>1 && d.slots.hour[answer(1) ^ (1-answer(2))];
      const paid=d.slots.payment[answer(d.steps.length-1)];
      let result;
      for(let t=0;t<d.steps.length;t++){
        if(d.level===3 && t===4){
          assert.ok(!scene.turn.prompt.es.includes(product.es));
          assert.ok(scene.turn.options.every(o=>o.es.includes(product.es)));
          assert.ok(scene.turn.prompt.es.includes(answer(3)?'después':'aquí mismo'));
        }
        result=scene.choose(answer(t));
      }
      for(const lang of ['es','fr']){
        const summary=result.reply[lang];
        for(const fact of [product,paid,hour].filter(Boolean))assert.ok(summary.includes(fact[lang]),summary);
      }
    }
  });
}


test('later imports cannot change a saved choice or take over a category',()=>{
  const input=source();
  input[1].path=['Autre','Oiseaux'];
  assert.throws(()=>compile(input),/Conflicting path/);
  const edits=structuredClone(batches);
  edits[1].cards[0].example='Me gusta un mango.';
  assert.doesNotThrow(()=>checkContinuity(edits));
  assert.doesNotThrow(()=>checkContinuity(batches,edits.map(b=>({...b,cards:b.cards.slice(0,5)}))));
  for(const change of [b=>b.pop(),b=>b[1].cards.reverse(),b=>b[1].reuse.shift(),
      b=>b[0].cards[0].fr='un autre sens',b=>b[0].purpose='fruit']){
    const next=structuredClone(batches);
    change(next);
    assert.throws(()=>checkContinuity(next),/migration/);
  }
});

test('Silver and Gold keep their studied tiers, including after a second offline restore',()=>{
  for(const earned of [2,3]){
    let st=load();
    const old=practicePack(baseTopics[14],'theme-14');
    progression(old,st).startConversation();
    const record=st.topicProgress[old.id];
    record.earned=earned;
    const studied=structuredClone(record.tiers.slice(0,earned));
    for(let reload=0;reload<2;reload++){
      st=importData(exportData(st));
      const course=progression(pack(14),st);
      assert.equal(st.topicProgress[old.id].earned,earned);
      assert.deepEqual(st.topicProgress[old.id].tiers.slice(0,earned),studied);
      for(const card of batches[0].cards)assert.equal(course.rankOf(card),earned===3?0:3);
      course.explore(0);
      assert.deepEqual(new Set(course.scope().cards.map(keyFor)),new Set(topics[14].items.map(keyFor)));
    }
  }
});
