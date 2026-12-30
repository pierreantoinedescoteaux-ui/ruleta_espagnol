import test from 'node:test';
import assert from 'node:assert/strict';
import {assessRule,finalExchange,registerRule,validRules} from '../js/rule-engine.js';
import {drillRound,drillTurn,embeddedItem,inventory,skillKeys,drillGroups,scores,variants} from '../js/grammar-drills.js';
import {useRecords,noteUse,useScore,observeGrammar} from '../js/grammar-memory.js';
import {decisionFor,families} from '../js/grammar-context.js';
import {bookmark,pendingRules} from '../js/rule-session.js';
import {rulePlan} from '../js/next-step.js';
import {load,exportData,importData} from '../js/store.js';
import {today} from '../js/goal-calendar.js';
import {learningSettings} from '../js/learning-policy.js';
import {uniqueCards} from '../js/catalog.js';

const al='destination-al',day=today();
const item=variants.items.find(i=>i.key===al);
test('guided errors and immediate copies never clear a weak use, on another day a fresh response counts',()=>{
  const st=load();
  noteUse(st,al,item.es,false,{aided:true});
  noteUse(st,al,item.es,true);
  const r=useRecords(st)[al];
  assert.equal(r.solo,0);
  assert.equal(r.weak,true);
  noteUse(st,al,'Voy al parque.',true);
  assert.equal(useScore(r),33);
  assert.equal(r.weak,false);
  noteUse(st,al,'Voy al parque.',true);
  assert.equal(r.solo,1);
  noteUse(st,al,'Voy al cine.',true);
  noteUse(st,al,'Voy al estadio.',true);
  assert.equal(useScore(r),75);
  noteUse(st,al,'Voy al parque.',true,{day:'2099-01-01'});
  assert.equal(useScore(r),100);
  assert.deepEqual(importData(exportData(st)).ruleProgress,st.ruleProgress);
  assert.equal(validRules({uses:{x:{...r,recent:['private']}}}),false);
  assert(!JSON.stringify(useRecords(st)).includes('parque'));
});
test('accent feedback, changed nouns, printed neighbors, wrong clock article and unknown prompts',()=>{
  const st=load();
  observeGrammar(st,'¿Qué hora es?','¿Que hora es?');
  observeGrammar(st,'Busco el hotel.','Busco el bicicleta.');
  observeGrammar(st,'al','del');
  assert.deepEqual(useRecords(st),{});
  observeGrammar(st,'Estoy en el parque.','Estoy en el parque.',{start:6,end:8});
  assert.deepEqual(Object.keys(useRecords(st)),['location']);
  observeGrammar(st,'Son las tres y cuarto.','Son los tres y cuarto.');
  assert.equal(useRecords(st).clock.weak,true);
  assert.equal(useRecords(st).article,undefined);
});
test('every drill has contextual choices and coherent wider chunks',()=>{
  const set=new Set();
  for(const {item} of inventory){
    assert(!set.has(item.id),item.id);set.add(item.id);
    assert.match(item.prompt,/___/);
    assert.match(item.prompt,/\p{L}/u);
    assert.equal(assessRule(item,item.es),'exact',item.id);
    for(const wrong of item.choices.filter(c=>c!==item.answer))assert.equal(assessRule(item,wrong),'miss',item.id);
    const wide=item.transfer;
    assert.equal(wide.prompt.replace('___',wide.answer).toLowerCase(),item.es.toLowerCase(),item.id);
    assert.match(wide.answer,/ /);
  }
  for(const a of ['desde enero','el hotel','a las seis','por el almuerzo','español y francés','se levanta']){
    assert(variants.items.some(i=>i.transfer.answer===a),a);
  }
});
test('all scopes survive reload, alternate contrasts and avoid identical prompts',()=>{
  for(const group of drillGroups){
    const st=load();
    const round=drillRound(st,group.scope,()=>0);
    assert.ok(round.length>=2,group.id);
    if(skillKeys.includes(group.scope)){
      assert.equal(round[0].key,group.scope);
      assert.notEqual(round[1].key,group.scope);
    }
    if(group.scope==='duo')assert.deepEqual(new Set(round.map(t=>families[t.key])),new Set(['det','prep']));
    assert.equal(new Set(round.map(t=>t.item.es)).size,round.length);
    const goal={kind:'rules',group:group.id};
    st.settings.ruleSession={goal,...bookmark(round,1,0,0,[round[0]],[],'auto')};
    const resumed=pendingRules(importData(exportData(st)).settings);
    assert.equal(resumed?.group,group);
    assert.equal(rulePlan(goal).group,group);
    assert.equal(resumed.round[1].item,round[1].item);
    assert.equal(resumed.misses[0],resumed.round[0]);
  }
});
test('a strong mixed series can reach an appropriate dialogue regardless of where the items came from',()=>{
  for(const scope of ['prep','det','duo','all',al]){
    const st=load(),round=drillRound(st,scope,()=>0);
    const solo=round.slice(1).map(t=>t.lesson);
    const send=()=>finalExchange(st,round,solo,day,scope);
    const bonus=send();
    assert(bonus?.item.partner,scope);
    const key=decisionFor(bonus.lesson,bonus.item);
    if(scope===al)assert.equal(key,al);
    if(['prep','det'].includes(scope))assert.equal(families[key],scope);
    st.settings.grammarBonus=false;
    assert.equal(send(),undefined);
  }
});
test('one independent simple form accelerates, manual overrides and assistance still work',()=>{
  const st=load();
  const step=()=>drillTurn(st,{item,lesson:variants}).stage;
  assert.equal(step(),'recall');
  observeGrammar(st,'Voy al estadio.','Voy al estadio.');
  assert.equal(step(),'phrase');
  st.settings.grammarFast=false;
  assert.equal(step(),'recall');
  st.settings.grammarFast=true;
  observeGrammar(st,'Voy al parque.','Voy al parque.');
  assert.equal(step(),'sentence');
  st.settings.paceBand='off';
  assert.equal(step(),'recall');
  st.settings.grammarSupport='guided';
  assert.equal(step(),'choice');
  assert.deepEqual(learningSettings({grammarFast:3,grammarInsert:'all',grammarContext:null}),learningSettings());
});
test('legacy scores seed once, ordinary lessons use only relevant weak decisions and respect review pauses',()=>{
  const st=load();
  const original=inventory.find(t=>t.item.id==='lieux-parc');
  registerRule(st,original,'exact',{day});
  delete st.ruleProgress.uses;
  assert.equal(useRecords(st)[al].solo,1);
  assert(!st.ruleProgress.uses);
  noteUse(st,al,'Voy al estadio.',true);
  assert.equal(useRecords(st)[al].solo,2);
  assert(scores(st).prep.score>0);
  const card=uniqueCards.find(c=>c.es==='cuánto' && c.example.includes('el pasaje'));
  assert(!embeddedItem(st,[card]));
  noteUse(st,'article','Busco el hotel.',false);
  const q=embeddedItem(st,[card]);
  assert.equal(q.key,'article');
  assert.equal(q.es,card.example);
  assert.equal(q.fr,card.translation);
  assert(!embeddedItem(st,[{...card,id:'mine-1'}]));
  assert(!embeddedItem(st,[card],new Set(['article'])));
  noteUse(st,q.key,q.es,false);
  assert(!embeddedItem(st,[card]));
});
test('a prior sentence accelerates a new lesson without overriding established lesson pace',async()=>{
  const {grammarTurn}=await import('../js/rule-engine.js');
  const st=load();
  observeGrammar(st,'Voy al estadio.','Voy al estadio.');
  const task=inventory.find(t=>t.item.id==='lieux-parc');
  assert.equal(grammarTurn(st,{...task,guided:true}).stage,'phrase');
  st.settings.grammarFast=false;
  assert.equal(grammarTurn(st,{...task,guided:true}).stage,'choice');
});
test('the exact reviewed gap recognizes all authored distractors, even when only part of a chunk changes',()=>{
  for(const {key,item} of inventory){
    const start=item.prompt.indexOf('___'),slot={start,end:start+item.answer.length};
    for(const choice of item.choices){
      const st={};
      observeGrammar(st,item.es,item.prompt.replace('___',choice),slot);
      assert.deepEqual(Object.keys(useRecords(st)),[key],item.es);
      assert.equal(useRecords(st)[key].weak,choice!==item.answer,item.es);
    }
  }
});
