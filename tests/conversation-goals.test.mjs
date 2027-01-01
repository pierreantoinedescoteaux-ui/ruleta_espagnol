import test from 'node:test';
import assert from 'node:assert/strict';
import {load,exportData,importData} from '../js/store.js';
import {topicEntry} from '../js/topics.js';
import {progression} from '../js/levels.js';
import {dialogueList,openScenario} from '../js/topic-study.js';
import {generateScenario,scenariosFor,scopedTask} from '../js/scenario-engine.js';
import {conversationGoals} from '../js/conversation-goals.js';
import {createFlow} from '../js/flow.js';
import {matchIntent,replyEvidence,dialogueTargets} from '../js/exchange-ui.js';
import {replyForms} from '../js/phrase-variants.js';
import {keyFor} from '../js/stars.js';
import {localGloss} from '../js/gloss.js';

const goal=(id,task)=>scenariosFor('theme-'+id).find(d=>d.task===task);
const start=(id,task,x=0,x2=1,wording=0)=>
  generateScenario(goal(id,task),{indices:{x,x2,wording,q0_0:0,a0_0:0}});
const groups=['theme-0','theme-35','theme-42','theme-54'];

test('R231 · all four books expose two roles per medal and hand off exact bilingual meanings',()=>{
  assert.deepEqual(conversationGoals.map(g=>g.pack),groups);
  for(const id of groups){
    const st=load(),{topic}=topicEntry(id,st),progress=progression(topic,st);
    const defs=dialogueList(topic,progress).filter(d=>d.exactFocus && !d.transfer);
    assert.deepEqual(defs.map(d=>d.level),[1,1,2,2,3,3]);
    assert.equal(new Set(defs.map(d=>d.title)).size,6);
    for(const def of defs){
      progress.explore(def.level);
      const flow=createFlow(topic.id,st,{...progress.scope(),social:topic.social},topic);
      const pool=def.slots.x;
      assert.equal(scopedTask(def,c=>keyFor(c)===keyFor(pool[0].source)),null);
      for(const {source} of pool){
        const card=topic.items.find(c=>keyFor(c)===keyFor(source));
        const next=flow.followUp('recall',[card]);
        assert.equal(next?.mode,'talk',def.id+' / '+source.es);
        assert.equal(next.scenario.level,def.level);
        const first=openScenario(st,next.scenario,0,false,()=>{});
        // Two situations can practise the same meaning at different slot indices.
        assert.equal(keyFor(next.scenario.slots.x[first.indices.x].source),keyFor(card));
        assert.ok(first.choose(0).hits.includes(source.es));
      }
    }
  }
});

test('R231 · approved short and full replies resolve exactly one choice for every lead fact and setting',()=>{
  const checked=new Set();
  for(const id of groups)for(const def of scenariosFor(id).filter(d=>d.exactFocus)){
    for(let x=0;x<def.slots.x.length;x++)for(let wording=0;wording<def.wordings.length;wording++){
      const x2=(x+1)%def.slots.x.length;
      const scene=generateScenario(def,{indices:{x,x2,wording,q0_0:wording,a0_0:0}});
      while(scene.turn){
        const t=scene.turn;
        assert.doesNotMatch(t.prompt.fr+' '+t.instruction,/undefined|[{}]|\bque il\b/);
        const key=JSON.stringify(t.options);
        if(!checked.has(key)){
          checked.add(key);
          for(const [i,o] of t.options.entries()){
            assert.doesNotMatch(o.fr,/undefined|[{}]|\bque il\b/);
            for(const phrase of replyForms(o))assert.equal(matchIntent(t,phrase),i,def.id+' '+phrase);
          }
          assert.equal(matchIntent(t,t.options[0].es,[t.options[1].es]),-1);
        }
        scene.choose((wording+x)%2);
      }
    }
  }
});

test('R231 · time, place and motive are distinct and a short question earns no unsaid verb',()=>{
  const byTime=start(0,'meetup',2,0),byPlace=start(0,'meetup',2,0);
  const t=byTime.turn,st=load();
  assert.equal(matchIntent(t,'¿A qué hora?'),0);
  assert.equal(matchIntent(t,'¿Me puedes decir dónde nos vemos?'),1);
  assert.equal(matchIntent(t,'¿Quién?'),-1);
  const time=byTime.choose(0,'¿A qué hora?');
  assert.deepEqual(time.hits,['a qué hora']);
  const targets=dialogueTargets(topicEntry('theme-0',st).topic.items,time.hits);
  const heard=replyEvidence(st,t,'¿A qué hora?',false,new Set(),new Set(),targets);
  assert.deepEqual(heard.map(c=>c.es),['a qué hora','a','qué','la hora']);
  assert.match(heard.at(-1).fr,/horloge/);
  assert.ok(!heard.some(c=>c.es==='una hora'));
  assert.deepEqual(st.items,{});
  byPlace.choose(1);
  assert.match(byTime.turn.prompt.es,/A las seis/);
  assert.match(byPlace.turn.prompt.es,/En la entrada del parque/);
  assert.equal(matchIntent(byTime.turn,'En la entrada del parque.'),-1);
  assert.equal(matchIntent(byTime.turn,'A las seis.'),0);
  assert.match(byTime.choose(1).reply.es,/A las seis/);
  assert.deepEqual(start(0,'trip',4,1).choose(0).hits,['por qué']);
});

test('R231 · a later conflicting message must be fixed from the original answer, even after reload',()=>{
  const d=goal(0,'full'),st=load();
  const scene=openScenario(st,{...d,forced:{x:2,x2:0}},0,false,()=>{},true);
  for(const i of [0,1,0]){scene.choose(i);scene.checkpoint(i,{})}
  assert.match(scene.turn.prompt.es,/a las ocho/);
  const restored=openScenario(importData(exportData(st)),d,0,true,()=>{},true);
  assert.deepEqual(restored.turn,scene.turn);
  assert.equal(matchIntent(restored.turn,'No, a las ocho.'),-1);
  assert.equal(matchIntent(restored.turn,'No, a las seis.'),0);
  restored.choose(1);
  assert.match(restored.turn.prompt.es,/a las seis/);
  const other=start(0,'full',2,0,1);
  other.choose(0);
  assert.match(other.turn.prompt.es,/A las ocho/);
  assert.equal(matchIntent(other.turn,'A las seis.'),-1);
});

test('R231 · partner answers depend on the actual weather, social question and opinion',()=>{
  const weather=start(35,'forecast');
  assert.equal(matchIntent(weather.turn,'Hace frío'),1);
  assert.equal(matchIntent(weather.turn,'No hace frío'),-1);
  weather.choose(1);
  assert.match(weather.turn.prompt.es,/chaqueta/);
  const rain=start(35,'caution');
  assert.equal(matchIntent(rain.turn,'El sol.'),1);
  rain.choose(0);
  assert.match(rain.turn.prompt.es,/llover/);
  const origin=start(42,'meet',1,0),home=start(42,'meet',1,0);
  assert.match(origin.turn.options[0].fr,/joyeuse/);
  assert.equal(matchIntent(origin.turn,'Me llamo Camila y soy alegre.'),0);
  assert.equal(matchIntent(origin.turn,'Me llamo Luis y soy alegre.'),-1);
  origin.choose(0);home.choose(0);
  assert.match(origin.choose(0).reply.es,/Soy de Bogotá/);
  assert.match(home.choose(1).reply.es,/Vivo en Cali/);
  const opinion=start(54,'review',3,4);
  assert.equal(matchIntent(opinion.turn,'Fue raro.'),0);
  assert.equal(matchIntent(opinion.turn,'No fue raro.'),-1);
  opinion.choose(0);
  assert.match(opinion.turn.prompt.es,/sorprendió/);
  for(const w of ['presentártelo','salúdalo','comprarlos','repetirlo','volvamos'])assert.ok(localGloss(w).length,w);
});

test('R231 · familiar variants follow the same decisions, without guessing another speaker or intent',()=>{
  const meetup=start(0,'meetup',1,2);
  assert.equal(matchIntent(meetup.turn,'¿Qué día nos vemos?'),0);
  assert.equal(matchIntent(meetup.turn,'¿Cuándo nos encontramos?'),0);
  assert.equal(matchIntent(meetup.turn,'¿A qué hora nos encontramos?'),1);
  assert.equal(meetup.choose(0,"¿Qué día nos vemos?").hits,undefined);
  assert.match(meetup.turn.prompt.es,/El sábado/);
  const trip=start(0,'trip',0,3);
  assert.equal(matchIntent(trip.turn,'¿A dónde vamos?'),0);
  assert.equal(matchIntent(trip.turn,'¿Para dónde vamos?'),0);
  assert.equal(matchIntent(trip.turn,'¿De dónde eres?'),-1);
  const waiting=start(35,'late');
  waiting.choose(0);
  assert.equal(matchIntent(waiting.turn,'Te espero adentro.'),0);
  assert.equal(matchIntent(waiting.turn,'Te espero afuera.'),1);
  waiting.choose(1);
  assert.equal(matchIntent(waiting.turn,'Puedo esperar treinta minutos.'),1);
  const friend=start(42,'story');
  assert.equal(matchIntent(friend.turn,'Mateo es un amigo muy sociable.'),0);
  assert.equal(matchIntent(friend.turn,'Carlos es un amigo muy sociable.'),-1);
  friend.choose(0);
  assert.equal(matchIntent(friend.turn,'Nos conocimos en el trabajo.'),0);
  friend.choose(0);
  assert.equal(matchIntent(friend.turn,'Nos vemos todas las semanas.'),0);
  assert.equal(matchIntent(friend.turn,'De vez en cuando.'),1);
});
