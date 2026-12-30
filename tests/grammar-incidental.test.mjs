import test from 'node:test';
import assert from 'node:assert/strict';
import {load,importData,exportData} from '../js/store.js';
import {grammarGap, grammarWeights} from '../js/grammar-evidence.js';
import {noteUse} from '../js/grammar-memory.js';
import {assessTurn,applyTurn} from '../js/flow-feedback.js';
import {createFlow} from '../js/flow.js';
import {dialogueParts} from '../js/answer-parts.js';
import {partialReply,replyEvidence} from '../js/exchange-ui.js';
import {scenariosFor} from '../js/scenario-engine.js';
import {dialogueOpening,sampleDialogue,openScenario} from '../js/topic-study.js';
import {observe} from '../js/review.js';
import {sentenceCards} from '../js/sentence-memory.js';
import {keyFor} from '../js/stars.js';
import {uniqueCards} from '../js/catalog.js';
import {placementPlan} from '../js/placement-plan.js';
import {repairCards,recordRepair} from '../js/repair-practice.js';
import {phrases, assessPhrase} from '../js/situations.js';
import {advancePath,pathTask,rememberPathAttempt} from '../js/path.js';

const uses=st=>st.ruleProgress?.uses||{};
const park={es:'parque',fr:'parc'};
const go={headword:'parque',es:'Voy al parque.',fr:'Je vais au parc.',frame:'go',answer:'parque',before:'Voy al ',after:'.',options:['parque','mercado']};
const stay={...go,es:'Estoy en el parque.',fr:'Je suis au parc.',before:'Estoy en el ',frame:'stay'};
const task=()=>({type:'full',row:go,card:park});
const al='destination-al';

test('only committed independent production can change grammar and a fresh example transfers across modes',ctx=>{
  const now=Date.now();
  ctx.mock.method(Date,'now',()=>now);
  const st=load(), t=task(), correct=assessTurn(t,go.es,st);
  assert.deepEqual(uses(st),{});
  for(const [fields,opts] of [[{retry:true}],[{targetHelp:true}],[{helped:new Set(['hint:al'])}],[{},{self:true}],[{},{assisted:true}]]){
    applyTurn(st,{...task(),...fields},correct,opts);
    assert.deepEqual(uses(st),{});
  }
  const control=importData(exportData(st));
  control.settings.grammarContext=false;
  for(const state of [st,control])applyTurn(state,task(),assessTurn(task(),go.es,state));
  assert.deepEqual(uses(control),{});
  assert.equal(uses(st)[al].solo,1);
  for(const key of ['xp','items','wordReview','evidence','repairs'])assert.deepEqual(st[key],control[key],key);
  const restored=importData(exportData(st));
  const turn={options:[go],target:0};
  replyEvidence(restored,turn,go.es,false);
  assert.equal(uses(restored)[al].solo,1);
  const line={es:'Voy al mercado.',fr:'Je vais au marché.'};
  replyEvidence(restored,{options:[line],target:0},line.es,false);
  assert.equal(uses(restored)[al].solo,2);
  assert.ok(!JSON.stringify(uses(restored)).includes('mercado'));
});

test('an isolated contraction selected for review can recover through a different destination, with no new vocabulary grades',()=>{
  const st=load(),t=task(), result=assessTurn(t,'Voy a el parque.',st);
  assert.equal(result.parts.aligned,true);
  result.parts.reviewed=true;
  result.parts.changes[0].review='error';
  applyTurn(st,t,result);
  assert.equal(uses(st)[al].misses,1);
  assert.equal(st.repairs[0].target,'al');
  const [repair]=repairCards(st);
  assert.notEqual(repair.example,go.es);
  const before=JSON.stringify([st.evidence,st.wordReview,st.items,st.xp]);
  grammarGap(st,repair.example,repair.cue,repair.es);
  recordRepair(st,repair,true);
  assert.equal(uses(st)[al].weak,false);
  assert.equal(st.repairs.length,0);
  assert.equal(JSON.stringify([st.evidence,st.wordReview,st.items,st.xp]),before);
});

test('a word lookup, a rejected paraphrase, an override and a typo cannot become confirmed grammar errors',()=>{
  for(const review of ['ignore','slip','error']){
    const st=load(),t=task(),r=assessTurn(t,'Voy del parque.',st);
    r.parts.changes[0].review=review;
    r.parts.reviewed=true;
    if(review==='error')t.helped=new Set(['hint:parque']);
    applyTurn(st,t,r);
    assert.deepEqual(uses(st),{});
  }
  const st=load(),t=task();
  applyTurn(st,t,assessTurn(t,'Tengo que salir ahora.',st));
  assert.deepEqual(uses(st),{});
});

test('gaps assess only hidden text whether the learner types one form or dictates the whole answer',()=>{
  for(const text of ['en','estoy en el parque']){
    const st=load();
    grammarGap(st,stay.es,'Estoy ___ el parque.',text);
    assert.deepEqual(Object.keys(uses(st)),['location']);
    assert.equal(uses(st).location.solo,1);
  }
  const st=load();
  for(const row of [go,stay]){
    const t={type:'gap',card:park,row,produced:true};
    applyTurn(st,t,assessTurn(t,'parque',st));
  }
  const fill={...stay,before:'Estoy ',after:' el parque.',answer:'en',options:['en','el']};
  const card={es:'en',fr:'à'};
  const t={type:'gap',row:fill,card};
  applyTurn(st,t,assessTurn(t,'en',st));
  assert.deepEqual(uses(st),{});
  t.produced=true;
  applyTurn(st,t,assessTurn(t,'en',st));
  assert.deepEqual(Object.keys(uses(st)),['location']);
});

test('placement and contextual word recall keep the sense and ignore bare nouns, private prompts and aided answers',()=>{
  const st=load(),card=uniqueCards.find(c=>c.es==='en');
  const plan=()=>placementPlan({items:[card]},st,{});
  for(const flags of [{choice:true},{assisted:true}])plan().answer(card,'en',flags);
  const noun=uniqueCards.find(c=>c.es==='la bicicleta');
  for(const [entry,text] of [[noun,'bicicleta'],[{...card,id:'mine-1'},'en']]){
    const t={type:'recall',card:entry};
    applyTurn(st,t,assessTurn(t,text,st));
  }
  assert.deepEqual(uses(st),{});
  plan().answer(card,'en');
  assert.equal(uses(st).location.solo,1);
  const t={type:'recall',card:noun};
  applyTurn(st,t,assessTurn(t,'el bicicleta',st));
  assert.equal(uses(st).article.misses,1);
});

test('dialogues credit the accepted form only, never a visible model, competing intent, incomplete draft or unconfirmed correction',()=>{
  const st=load();
  const turn={target:0,options:[go,stay]};
  replyEvidence(st,turn,go.es,true);
  replyEvidence(st,turn,go.es,false,new Set(['hint:al']));
  const peeked=new Set(sentenceCards(st,go.es).map(keyFor));
  replyEvidence(st,turn,go.es,false,peeked);
  replyEvidence(st,turn,go.es,false,new Set(),new Set(['al']));
  replyEvidence(st,turn,stay.es,false);
  replyEvidence(st,turn,'Voy a otro lugar.',false);
  const attempt='Voy a el parque.';
  const plan=dialogueParts(turn,attempt,st);
  plan.changes[0].review='error';
  partialReply(st,turn,plan,attempt,true);
  assert.deepEqual(uses(st),{});
  partialReply(st,turn,plan,attempt,false);
  assert.equal(uses(st)[al].misses,1);
  const option={...go,alternatives:['Voy a Cali.']};
  const later=uniqueCards.find(c=>c.es==='la bicicleta');
  replyEvidence(st,{options:[option]},'Voy a Cali.',false,new Set([keyFor(later)]));
  assert.equal(uses(st).destination.solo,1);
  assert.equal(uses(st)[al].weak,true);
});

test('the learner’s own clock mistake, visible venue contexts and guided path models stay distinct',()=>{
  const st=load();
  const row={es:'Son las tres y cuarto.',fr:'Il est trois heures et quart.',answer:'tres',before:'Son las ',after:' y cuarto.'};
  const t={type:'full',row,card:{es:'tres',fr:'trois'}};
  const r=assessTurn(t,'Son los tres y cuarto.',st);
  r.parts.changes[0].review='error';
  r.parts.reviewed=true;
  applyTurn(st,t,r);
  assert.equal(uses(st).clock.misses,1);
  const venue=phrases('cafe','pres')[0];
  const venueState=load();
  for(const full of [false,true]){
    const {task,result}=assessPhrase(venue.es,venue,full,venueState);
    applyTurn(venueState,task,result);
    assert.equal(!!uses(venueState).indefinite,full);
  }
  const path=load();
  rememberPathAttempt(path,2,true);
  advancePath(path,2,0,0,true,pathTask(2,0).es);
  assert.deepEqual(uses(path),{});
  advancePath(path,2,1,0,true,pathTask(2,1).es);
  assert.equal(uses(path).clock.solo,1);
});

test('an unresolved grammar use biases existing frames and permitted dialogue replies, preserving rotation, replay and opt-out',()=>{
  const st=load();
  const draw=()=>createFlow('trial',st,{random:()=>.65},{items:[park],rows:[go,stay]});
  assert.equal(draw().next('full',park).row.es,stay.es);
  noteUse(st,al,'Voy al mercado.',false);
  const before=JSON.stringify(st);
  const flow=draw();
  assert.equal(flow.next('full',park).row.es,go.es);
  assert.equal(flow.next('full',park).row.es,stay.es);
  assert.equal(draw().next('gap',park).row.es,stay.es);
  assert.deepEqual(grammarWeights(st,[1,4],[[go],[go,stay]]),[1,4]);
  assert.equal(JSON.stringify(st),before);
  for(const line of [go,stay])for(const c of sentenceCards(st,line.es))observe(st,c,'shown');
  const generate=random=>({turn:{options:random()<.5?[stay,go]:[go,stay],target:0},choose(){this.turn=null;return true}});
  function scene(previous){
    const seeds=[0,1000,1];
    return dialogueOpening(st,generate,previous,()=>seeds.shift()/4294967296);
  }
  const result=scene();
  assert.equal(result.scene.turn.options[0].es,go.es);
  st.settings.grammarContext=false;
  assert.equal(scene(result.seed).scene.turn.options[0].es,go.es);
  assert.equal(scene().scene.turn.options[0].es,stay.es);
  assert.equal(draw().next('full',park).row.es,stay.es);
});

test('a named running dialogue can revisit an indefinite article, preserving the exact preview and resume draw',()=>{
  const st=load(),def=scenariosFor('run').find(d=>d.id==='run-adjust');
  const before=sampleDialogue(st,def,5);
  noteUse(st,'indefinite','Quiero un café.',false);
  const after=sampleDialogue(st,def,5);
  const usesRhythm=scene=>scene.requirements.lines.some(line=>line.es.includes('un ritmo suave'));
  assert.equal(usesRhythm(before),false);
  assert.equal(usesRhythm(after),true);
  const preview={sequence:5,indices:before.indices};
  const manual=openScenario(st,{...def,preview},5,false,()=>{},true);
  assert.deepEqual(manual.indices,before.indices);
  st.settings.grammarContext=false;
  const resumed=openScenario(st,def,5,true,()=>{},true);
  assert.deepEqual(resumed.indices,manual.indices);
});
