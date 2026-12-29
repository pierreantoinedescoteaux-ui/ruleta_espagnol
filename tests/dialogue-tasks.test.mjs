import test from 'node:test';
import assert from 'node:assert/strict';
import { domains } from '../js/dialogue-domains.js';
import { generateScenario,scenariosFor,scopedTask } from '../js/scenario-engine.js';
import { matchIntent,replyEvidence,dialogueTargets } from '../js/exchange-ui.js';
import { replyForms } from '../js/phrase-variants.js';
import { load,exportData,importData } from '../js/store.js';
import { evidenceFor } from '../js/review.js';
import { topicEntry } from '../js/topics.js';
import { progression } from '../js/levels.js';
import { dialogueList,openScenario,dialogueSuggestion } from '../js/topic-study.js';
import { scenarioStatus } from '../js/scenario-progress.js';
import { facets } from '../js/taxonomy.js';
import { keyFor } from '../js/stars.js';

const task=(i,name='prefer')=>scenariosFor('theme-'+i).find(d=>d.task===name);
const draw=(i,name,indices={})=>generateScenario(task(i,name),{indices:{x:0,x2:1,q0_0:0,a0_0:0,...indices}});

test('every reviewed domain exposes distinct purposes within each medal, and its exact vocabulary can lead',()=>{
  for(const [i,,,,,,terms] of domains){
    const st=load(),topic=topicEntry('theme-'+i,st).topic;
    const defs=dialogueList(topic,progression(topic,st)).filter(d=>d.task && !d.transfer);
    assert.deepEqual(defs.map(d=>d.level),[1,1,2,2,3,3],topic.title);
    assert.equal(new Set(defs.map(d=>d.task)).size,6);
    for(const [x,[es]] of terms.entries()){
      const d=defs[x%defs.length];
      const scene=generateScenario(d,{indices:{x,x2:(x+1)%terms.length}});
      assert.equal(scene.indices.x,x);
      assert.ok(scene.choose(0).hits?.includes(es),d.id+' '+es);
    }
    for(const d of defs){
      const scene=generateScenario(d,{random:()=>0});
      while(scene.turn){
        const turn=scene.turn;
        for(const [j,option] of turn.options.entries()){
          for(const text of replyForms(option))assert.equal(matchIntent(turn,text),j,d.id+' '+text);
        }
        scene.choose(1);
      }
    }
  }
});

test('the speaker can change the frame, with agreement and exact meaning credit',()=>{
  const scene=draw(25,'prefer',{wording:1,a0_0:1});
  const turn=scene.turn;
  assert.match(turn.options[0].es,/Quiero comprar la gorra roja/);
  assert.equal(matchIntent(turn,'Prefiero la gorra rojo'),-1);
  assert.equal(matchIntent(turn,'Prefiero la gorra roja'),0);
  assert.equal(matchIntent(turn,'Quiero comprar la gorra azul'),1);
  const hit=scene.choose(0,'Prefiero la gorra roja');
  assert.deepEqual(hit.hits,['rojo']);
  const st=load(),items=topicEntry('theme-25',st).topic.items;
  const targets=dialogueTargets(items,hit.hits);
  assert.ok(replyEvidence(st,turn,'Prefiero la gorra roja',false,new Set(),new Set(),targets)
    .some(c=>keyFor(c)===keyFor(targets[0])));
  const call=draw(40);
  assert.equal(matchIntent(call.turn,'Quiero al jefe'),-1);
  assert.ok(call.choose(0,'Quiero llamar al jefe').hits.includes('el jefe'));
  const time=draw(26);
  assert.match(time.turn.options[0].fr,/faire une pause de dix minutes/);
  const count=draw(27);
  assert.match(count.turn.options[0].es,/pedir dos arepas/);
});

test('a reviewed synonym can resolve a live decision without inventing verbatim recall',()=>{
  const scene=draw(15),turn=scene.turn;
  const st=load(),card=task(15).slots.x[0].source;
  const text='Quiero tomar el autobús.';
  assert.equal(matchIntent(turn,text),0);
  assert.equal(matchIntent(turn,'Quiero tomar el tren.'),-1);
  assert.ok(!scene.choose(0,text).hits?.includes('el bus'));
  replyEvidence(st,turn,text,false);
  assert.equal(evidenceFor(st,card).synonym,'el autobús');
  const hinted=load();
  replyEvidence(hinted,turn,text,false,new Set([keyFor(card)]));
  assert.ok(!evidenceFor(hinted,card)?.synonym);
});

test('negotiation and fallback persist actual choices across interruptions',()=>{
  const scene=draw(15,'compromise',{q1_0:0});
  scene.choose(0);
  assert.match(scene.turn.prompt.es,/tomar el bus.*tomar el metro/);
  scene.choose(1);
  assert.match(scene.turn.options[0].es,/tomar el metro/);
  scene.choose(0);
  assert.match(scene.choose(1).reply.es,/tomar el metro/);
  const walk=draw(26,'compromise',{q1_0:0});
  walk.choose(0);
  assert.match(walk.turn.prompt.es,/diez minutos.*Luis.*quince minutos/);
  assert.doesNotMatch(walk.turn.prompt.es,/mañana/);
  const vote=draw(27,'backup');
  for(const n of [0,1,0,1])vote.choose(n);
  assert.match(vote.turn.prompt.es,/votar/);
  const gold=draw(15,'backup');
  for(const n of [0,1,0,1])gold.choose(n);
  assert.match(gold.turn.prompt.es,/pedir ayuda/);
  const def=task(26,'backup'),st=load();
  const play=openScenario(st,def,0,false,()=>{},true);
  for(const n of [1,0,0]){play.choose(n);play.checkpoint(n,{});}
  const restored=importData(exportData(st));
  const resumed=openScenario(restored,def,1,true,()=>{},true);
  assert.deepEqual(resumed.turn,play.turn);
  assert.equal(resumed.resume.index,3);
  while(resumed.turn)resumed.choose(0);
  resumed.finish('right');
  assert.equal(dialogueSuggestion(restored,[def,task(26,'account')],3).task,'account');
});

test('narrow books never draw an unrelated sense, even with forced indices, and save their own evidence',()=>{
  const st=load();
  let found=0;
  for(const f of facets){
    const allowed=new Set(f.items.map(keyFor));
    const defs=scenariosFor('facet-'+f.id).filter(d=>d.task);
    for(const d of defs){
      assert.equal(scopedTask(d,c=>keyFor(c)===keyFor(d.slots.x[d.allowed[0]].source)),null);
      const scene=generateScenario(d,{indices:{x:0,x2:1}});
      for(const k of ['x','x2'])assert.ok(allowed.has(keyFor(d.slots.x[scene.indices[k]].source)));
    }
    if(!defs.length)continue;
    found++;
    const scene=openScenario(st,defs[0],0,false,()=>{},true);
    while(scene.turn)scene.choose(0);
    scene.finish('right');
    assert.equal(scenarioStatus(st,defs[0]).score,33,defs[0].id);
  }
  assert.ok(found>25);
});
