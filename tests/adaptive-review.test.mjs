import test from 'node:test';
import assert from 'node:assert/strict';
import { createFlow } from '../js/flow.js';
import { applyTurn, assessTurn } from '../js/flow-feedback.js';
import { reviewFormat, freshCount, reviewPolicy } from '../js/adaptive-review.js';
import { load, importData, exportData } from '../js/store.js';
import { keyFor } from '../js/stars.js';
import { uniqueCards } from '../js/catalog.js';
import { recordWord, observe, needsMeaning, resting, wordStrength, evidenceFor, reviewDate } from '../js/review.js';
import { replyEvidence } from '../js/exchange-ui.js';
import { packs } from '../js/free-data.js';
import { memoryPack, reviewableWords } from '../js/memory.js';
import { repeatedMiss } from '../js/verb-round.js';

const noun=uniqueCards.find(c=>c.es==='la máquina');
const words=uniqueCards.filter(c=>!c.base && c.example && !c.contextOnly && c.es.split(' ').length<=2);
const roundTrip=st=>importData(exportData(st));
test('recognition promotes a sense to recall without awarding mastery, then only real mistakes lower the floor',()=>{
  const st=load(), key=keyFor(noun);
  observe(st,noun,'shown');
  assert.equal(reviewFormat(st,noun),'words');
  recordWord(st,noun,'seen');
  assert.equal(st.wordReview[key].level,0);
  assert.equal(reviewFormat(st,{...noun},true),'recall');
  recordWord(st,noun,'recalled');
  const recall=()=>({type:'recall',card:noun});
  const answer=text=>applyTurn(st,recall(),assessTurn(recall(),text));
  answer('el autobús');
  assert.equal(reviewFormat(st,noun),'recall');
  answer('la maquina');
  assert.equal(st.wordReview[key].errors,1);
  answer('el autobús');
  assert.equal(reviewFormat(roundTrip(st),noun,true),'words');
  recordWord(st,noun,'seen');
  assert.equal(reviewFormat(st,noun,true),'recall');
});
test('preferences and history survive export. A hint cannot count as a second actual mistake',()=>{
  const st=load();
  Object.assign(st.settings,{reviewChoices:2,reviewMisses:3,reviewSentences:0,reviewFresh:40});
  recordWord(st,noun,'seen');
  assert.equal(reviewFormat(st,noun),'words');
  recordWord(st,noun,'seen');
  assert.equal(reviewFormat(st,noun),'recall');
  for(const kind of ['recalled','miss','help','miss'])recordWord(st,noun,kind);
  const saved=roundTrip(st);
  assert.deepEqual(reviewPolicy(saved.settings),{recognition:2,misses:3,sentences:0,fresh:40});
  assert.equal(reviewFormat(saved,noun),'recall');
  recordWord(saved,noun,'miss');
  assert.equal(reviewFormat(saved,noun),'words');
});
test('a reviewed sentence is an earned extension. Same-day repetition is insufficient',()=>{
  const st=load(), time=Date.now()-4*86400000;
  for(let i=0;i<4;i++)recordWord(st,noun,'recalled',time+i);
  assert.equal(reviewFormat(st,noun,true),'recall');
  recordWord(st,noun,'recalled');
  assert.equal(reviewFormat(st,noun,false),'recall');
  assert.equal(reviewFormat(st,noun,true),'full');
  const pack=memoryPack(st,[noun]);
  assert.equal(createFlow(pack.id,st,{},pack).next('mix',null,false,true).type,'full');
  st.settings.reviewSentences=0;
  assert.equal(reviewFormat(st,noun,true),'recall');
});
test('ten turns can add new words before mastery, but never outside an explicit collection',()=>{
  const st=load(), items=words.slice(0,100), studyPool=words.slice(100,118);
  items.forEach((item,i)=>i<60?recordWord(st,item,'seen'):observe(st,item,'shown'));
  assert.equal(freshCount(st,items,4),4);
  const draw=pack=>{
    const flow=createFlow(pack.id,st,{pace:4,random:()=>.42},pack);
    return Array.from({length:10},()=>flow.next('mix',null,false,true));
  };
  const pack=memoryPack(st,items);
  const mixed=draw({...pack,studyPool});
  assert.equal(mixed.filter(t=>needsMeaning(st,t.card)).length,4);
  assert.ok(mixed.filter(t=>studyPool.includes(t.card)).every(t=>t.type==='words' && t.options.includes(t.card.es)));
  assert.ok(draw(pack).every(t=>items.includes(t.card)));
  st.settings.reviewFresh=80;
  assert.equal(freshCount(st,items,4),0);
  st.settings.reviewFresh=40;
  items.slice(60,90).forEach(item=>recordWord(st,item,'miss'));
  assert.equal(freshCount(st,items,4),2);
  items.slice(0,25).forEach(item=>recordWord(st,item,'miss'));
  assert.equal(freshCount(st,items,4),0);
});
test('one review uses distinct exercises for the weakest word and a previously recalled one',()=>{
  const st=load(), items=words.slice(0,5);
  items.forEach((card,i)=>recordWord(st,card,i?'recalled':'miss'));
  const pack=memoryPack(st,items);
  const flow=createFlow(pack.id,st,{},pack);
  const tasks=items.map(()=>flow.next('mix',null,false,true));
  assert.equal(tasks[0].card,items[0]);
  assert.deepEqual(tasks.map(t=>t.type),['words','recall','recall','recall','recall']);
});
test('repeat assistance follows the person and skill and resets after a correct attempt',()=>{
  const current={key:'comer|pret|0',skill:'er|pret',subject:{f:0},form:'comí',graded:true};
  const prior={key:'beber|pret|0',skill:current.skill,person:'yo',grade:0};
  const error={typed:'come',close:true};
  assert.ok(!repeatedMiss([prior],current,error));
  assert.ok(repeatedMiss([prior,prior],current,error));
  assert.ok(!repeatedMiss([prior,{...prior,grade:3},prior],current,error));
  assert.ok(!repeatedMiss([{...prior,key:'beber|pret|1'},prior],current,error));
  assert.ok(!repeatedMiss([prior,prior],current,{typed:'cmoí',close:true}));
});
test('a starred word and a returning word both respect a custom two-choice threshold',()=>{
  const st=load();
  st.settings.reviewChoices=2;
  st.saved.push(keyFor(noun));
  for(const stage of ['initial','recovery']){
    if(stage==='recovery'){
      for(const result of ['recalled','miss','miss'])recordWord(st,noun,result);
    }
    recordWord(st,noun,'seen');
    assert.equal(reviewFormat(st,noun),'words');
    recordWord(st,noun,'seen');
    assert.equal(reviewFormat(roundTrip(st),noun),'recall');
  }
});
test('reviewing a newly opened subject does not force nine new words on the learner with one miss',()=>{
  const st=load(), items=words.slice(0,16);
  recordWord(st,items[0],'miss');
  const pack=memoryPack(st,items), flow=createFlow(pack.id,st,{},pack);
  const first=flow.next('mix',null,false,true);
  assert.equal(first.card,items[0]);
  recordWord(st,first.card,'seen');
  flow.record(first,'right');
  const next=Array.from({length:5},()=>flow.next('mix',null,false,true));
  assert.ok(next.some(t=>t.card===first.card && t.type==='recall'));
});

const find=es=>uniqueCards.find(c=>c.es===es);
const review=flow=>flow.next('mix',null,false,true);

test('two recalls and one dialogue answer retire a meaning, with a real miss reopening it immediately',()=>{
  const st=load(),red=find('rojo'),other=find('verde'),id=keyFor(red);
  const reply=(assisted=false,helped)=>replyEvidence(st,{},'Me gusta el rojo.',assisted,helped);
  for(let i=0;i<4;i++)recordWord(st,red,'seen');
  assert.equal(wordStrength(st,red),30);
  for(let i=0;i<2;i++)recordWord(st,red,'recalled');
  const level=st.wordReview[id].level;
  reply(true);
  reply(false,new Set([id]));
  assert.equal(evidenceFor(st,red).sentenceRun,undefined);
  assert.equal(resting(st,red),false);
  reply();
  // Dialogue completion may also report the turn's target. Do not
  // mistake that summary event for another independent production.
  recordWord(st,red,'recalled',Date.now(),null);
  const copy=roundTrip(st);
  assert.equal(copy.wordReview[id].level,level);
  assert.equal(evidenceFor(copy,red).sentenceRun,1);
  assert.equal(wordStrength(copy,red),85);
  const due=reviewDate(copy,red);
  assert.ok(resting(copy,{...red},due-1));
  assert.ok(!resting(copy,red,due));
  assert.deepEqual(reviewableWords(copy,[red,other]),[other]);
  recordWord(copy,red,'miss');
  assert.deepEqual(reviewableWords(copy,[red,other]),[red,other]);
  assert.equal(evidenceFor(copy,red).wordRun,undefined);
  assert.equal(evidenceFor(copy,red).sentenceRun,undefined);
  assert.equal(reviewFormat(copy,red),'recall');
});

test('queued targets can retire in another answer, including a partner word repeated inside the same line',()=>{
  const st=load(),you=find('tú'),b=find('feliz');
  const line=()=>replyEvidence(st,{},'¿Y tú? ¿Y tú?',false);
  line();
  assert.equal(evidenceFor(st,you).sentenceRun,1);
  line();
  assert.equal(reviewFormat(st,you),'recall');
  recordWord(st,b,'miss');
  const pack=memoryPack(st,[you,b]),flow=createFlow(pack.id,st,{},pack);
  assert.equal(flow.reviewCount(),2);
  const first=review(flow);
  assert.equal(first.card,b);
  line();
  assert.equal(flow.reviewCount(),1);
  assert.equal(review(flow).card,b);
  for(let i=0;i<3;i++)recordWord(st,b,'recalled');
  assert.equal(flow.reviewCount(1),0);
});

test('an early retention probe cannot reselect a just-produced colour before untouched alternatives',()=>{
  const st=load(),red=find('rojo'),items=words.filter(c=>c!==red).slice(0,12);
  recordWord(st,red,'recalled');
  for(const c of items)observe(st,c,'shown');
  const pack=memoryPack(st,[red,...items]),flow=createFlow(pack.id,st,{random:()=>.25},pack);
  const batch=Array.from({length:10},()=>review(flow).card);
  assert.equal(new Set(batch).size,10);
  assert.ok(batch.every(c=>items.includes(c)));
  recordWord(st,red,'miss');
  assert.equal(review(flow).card,red);
});

test('a tier and cross-topic review count useful targets only, including eligible reserve, with an explicit override',()=>{
  const run=packs.find(p=>p.id==='run'),items=run.items.slice(0,9);
  const st=load(),extra=find('verde');
  for(const c of items.slice(1))observe(st,c,'mastered');
  recordWord(st,items[0],'miss');
  const unit=createFlow(run.id,st,{cards:items,level:1});
  const pack=memoryPack(st,items),global=createFlow(pack.id,st,{},pack);
  for(const flow of [global,unit]){
    assert.equal(flow.reviewCount(),1);
    assert.equal(review(flow).card,items[0]);
  }
  observe(st,items[0],'mastered');
  assert.equal(global.reviewCount(),0);
  const expanded=createFlow(pack.id,st,{},{...pack,studyPool:[extra]});
  assert.equal(expanded.reviewCount(),1);
  assert.equal(review(expanded).card,extra);
  recordWord(st,extra,'seen');
  assert.equal(expanded.reviewCount(),1);
  // A deliberately filtered review can still exercise an entirely
  // mastered collection without reaching for unrelated vocabulary.
  const picks=items.map(()=>review(global).card);
  assert.deepEqual(new Set(picks),new Set(items));
});
