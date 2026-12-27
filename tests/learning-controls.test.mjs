import test from 'node:test';
import assert from 'node:assert/strict';
import { load, exportData, importData } from '../js/store.js';
import { mixes, currentMix, learningSettings, intervals, pref, paceBounds, paceSteps, canOfferGrammarBonus } from '../js/learning-policy.js';
import { reviewMix } from '../js/practice-plan.js';
import { lessonBatch, wordLesson, recentRepair, lessonStage } from '../js/word-lesson.js';
import { uniqueCards } from '../js/catalog.js';
import { keyFor } from '../js/stars.js';
import { adaptivePlanner, reviewableWords } from '../js/adaptive-review.js';
import { drillDeck, reviewPlan } from '../js/drill.js';
import { selectBatch } from '../js/guided-pass.js';
import { placement } from '../js/word-start.js';
import { placeWords } from '../js/memory.js';
import { createFlow, paceTracker, reviewFirst, stageSuggestion } from '../js/flow.js';
import { recordWord, reviewDate, dueWords, wordStrength, evidenceFor, resting } from '../js/review.js';
import { exampleLines } from '../js/group-practice.js';
import { applyTurn, assessTurn } from '../js/flow-feedback.js';

const find=es=>uniqueCards.find(c=>c.es===es);
const cards=['rojo','amarillo','verde','azul','morado','negro','blanco','rosado','dorado','marrón','anaranjado'].map(find);
const [red,yellow]=cards;
const row=(st,c=red)=>st.wordReview[keyFor(c)];
const midnight=(now,n)=>{const d=new Date(now);d.setDate(d.getDate()+n);return d.setHours(0,0,0,0)};
const copy=st=>importData(exportData(st));
const fixed=()=>.5;
test('profiles use the same defaults as upgrades and never overwrite placement and unrelated choices',()=>{
  const st=load();
  assert.equal(currentMix(st.settings),'balanced');
  Object.assign(st.settings,{recallNew:3,pauseMastered:true,masteredDays:60,goal:30},mixes.explore);
  assert.equal(currentMix(st.settings),'explore');
  st.settings.repairSlots=2;
  assert.equal(currentMix(st.settings),'custom');
  Object.assign(st.settings,{autoRest:-1,knownDays:'7',spacing:'other',reviewOrder:null,reviewShare:15,parkAfter:0});
  const after=copy(st);
  assert.equal(after.settings.goal,30);
  assert.deepEqual(learningSettings(after.settings),{...learningSettings(),...mixes.explore,
    repairSlots:2,reviewShare:25,parkAfter:2,recallNew:3,pauseMastered:true,masteredDays:60});
});
test('one shared selection policy responds to all three mixes and still permits deliberate retries',()=>{
  for(const [name,style] of Object.entries(mixes)){
    const st=load(),now=Date.now();
    Object.assign(st.settings,style);
    const hard=cards.slice(0,3);
    for(const c of hard)for(let i=0;i<style.parkAfter;i++)recordWord(st,c,'miss',now);
    assert.equal(lessonBatch(st,cards).filter(c=>hard.includes(c)).length,style.repairSlots,name);
    assert.equal(lessonBatch(st,hard).length,3);
    const lesson=wordLesson(st,[red]);
    assert.equal(lesson.next(),red);
    for(let n=0;n<style.parkAfter;n++){
      assert.ok(lesson.stage(red));
      lesson.answer(red,'miss');
      assert.equal(lesson.next(),undefined,'an isolated miss cannot immediately loop');
    }
    assert.equal(lesson.stage(red),undefined);
    assert.equal(recentRepair(st,red,now+style.parkMinutes*60000-1),true);
    assert.equal(recentRepair(st,red,now+style.parkMinutes*60000),false);
    st.settings.parkMinutes=0;
    assert.equal(recentRepair(st,red,now),false);
  }
});
test('adaptive recovery distance and the optional stronger-card slot are real, not labels',()=>{
  for(const gap of [1,2,3,4]){
    const st=load();
    st.settings.retryGap=gap;
    for(const c of cards)recordWord(st,c,'seen');
    const flow=createFlow('run',st,{random:fixed});
    const missed=flow.next('words');
    flow.record(missed,'miss');
    for(let i=0;i<gap;i++)assert.equal(flow.next('words').retry,false);
    assert.equal(flow.next('words').retry,true);
    const plan=adaptivePlanner(st,fixed);
    const next=()=>plan.draw(cards,[],4,()=>false).card;
    const first=next();
    plan.record(first,'miss');
    for(let i=0;i<gap;i++)assert.notEqual(next(),first);
    assert.equal(next(),first);
  }
  for(const probeEvery of [0,3,5,10]){
    const deck=reviewMix(cards,{settings:{probeEvery},weak:c=>c!==red,due:()=>true,
      strength:c=>c===red?90:0,size:11,random:fixed});
    assert.equal(deck.indexOf(red)+1,probeEvery||11);
  }
});
test('older due work can precede a new mistake across review, a guided quota and the verb wall',()=>{
  const st=load(),now=Date.now();
  for(const c of cards)recordWord(st,c,'seen',midnight(now,c===red?-10:-2));
  recordWord(st,yellow,'miss',now-1);
  st.items={'llegar|pres|1':{g:0,d:now-1},'hablar|pres|0':{g:3,d:midnight(now,-20)}};
  for(const [mode,first,verb] of [['miss',yellow,'llegar'],['due',red,'hablar']]){
    st.settings.reviewOrder=mode;
    assert.equal(dueWords(st,cards)[0],first);
    assert.equal(adaptivePlanner(st,fixed).draw(cards,[],4,()=>false).card,first);
    assert.equal(drillDeck(st,reviewPlan(st)).next().key.split('|')[0],verb);
    assert.ok(selectBatch(st,{cards},{onlyReview:true,random:fixed}).includes(first));
  }
});
test('doubling after due productions preserves prior dates and stops at the cap, including across reload',()=>{
  let st=load(),now=Date.now();
  st.settings.spacing='double';
  st.settings.fluentDays=1;
  for(const delay of [...intervals.double,256]){
    recordWord(st,red,'recalled',now);
    const due=midnight(now,delay);
    assert.equal(reviewDate(st,red),due);
    const before=row(st).step;
    recordWord(st,red,'recalled',now+1);
    assert.equal(row(st).step,before);
    st=copy(st);
    assert.equal(row(st).due,due);
    now=due;
  }
  st.settings.spacing='short';
  assert.equal(reviewDate(st,red),now);
  recordWord(st,red,'miss',now);
  recordWord(st,red,'recalled',now+1);
  assert.equal(row(st).step,1);
  assert.equal(row(st).streak,undefined);
});
test('pre-upgrade progress carries into doubling without inventing a run of successes',()=>{
  const st=load(),now=midnight(Date.now(),0);
  st.wordReview[keyFor(red)]={level:5,missed:false,due:now};
  const after=copy(st);
  Object.assign(after.settings,{spacing:'double',autoRest:3});
  recordWord(after,red,'recalled',now);
  assert.equal(reviewDate(after,red),midnight(now,32));
  assert.equal(row(after).streak,1);
  recordWord(after,red,'miss',now+1000);
  recordWord(after,red,'recalled',now+2000);
  assert.equal(reviewDate(after,red),midnight(now,1));
  assert.equal(row(after).streak,undefined);
});
test('only real due successes can suspend automatically, a manual estimate or a lapse reopens the word',()=>{
  for(const threshold of [3,5,8]){
    const st=load();
    st.settings.autoRest=threshold;
    let now=Date.now();
    recordWord(st,red,'seen',now);
    for(let n=1;n<=threshold;n++){
      now=reviewDate(st,red);
      recordWord(st,red,'recalled',now);
      recordWord(st,red,'recalled',now+1);
      assert.equal(row(st).streak,n);
      if(n===2){
        now=midnight(now,5);
        placeWords(st,[red],'mastered',now);
        recordWord(st,red,'recalled',now+1);
        assert.equal(row(st).streak,2);
        assert.equal(reviewDate(st,red),midnight(now,30));
      }
    }
    assert.equal(reviewDate(copy(st),red),Infinity);
    assert.deepEqual(dueWords(st,[red],midnight(now,366)),[]);
    assert.equal(resting(st,red,midnight(now,366)),true);
    st.settings.autoRest=0;
    assert.ok(Number.isFinite(reviewDate(st,red)));
    st.settings.autoRest=threshold;
    placeWords(st,[red],'known',now);
    assert.ok(Number.isFinite(reviewDate(st,red)));
    recordWord(st,red,'miss',now);
    assert.equal(reviewDate(st,red),now);
    assert.equal(row(st).streak,undefined);
  }
});
test('∞ can retire a whole group except one, without changing other checks or losing credit',()=>{
  const st=load(),now=Date.now(),draft=placement(st);
  const g=draft.groups.find(g=>g.id==='quick|Les pronoms sujets');
  const [first,second]=g.rows;
  const c=first.card;
  recordWord(st,c,'recalled',now);
  const history=structuredClone(st.wordReview);
  draft.bulk(g,'retired');
  draft.set(second,'known');
  assert.equal(draft.apply(()=>false),undefined);
  assert.ok(!evidenceFor(st,c).known);
  const undo=draft.apply(()=>true);
  const after=copy(st);
  assert.equal(reviewDate(after,c),Infinity);
  assert.equal(lessonStage(after,c),undefined);
  assert.equal(reviewDate(after,second.card),midnight(now,3));
  assert.deepEqual(reviewableWords(after,[c],midnight(now,366)),[]);
  assert.deepEqual(selectBatch(after,{cards:[c]},{onlyReview:true}),[]);
  assert.deepEqual(after.wordReview,history);
  assert.equal(placement(after).entries.get(keyFor(c)).mark,'retired');
  assert.equal(undo(),g.rows.length);
  assert.deepEqual(st.wordReview,history);
  placeWords(after,[c],'mastered',now);
  assert.equal(reviewDate(after,c),midnight(now,30));
  placeWords(after,[c],'retired',now);
  recordWord(after,c,'recalled',now+1);
  assert.equal(reviewDate(after,c),Infinity);
  recordWord(after,c,'miss',now+2);
  assert.equal(reviewDate(after,c),now+2);
});
test('correct French to Spanish target earns credit in a partially wrong sentence, with no credit from help',()=>{
  for(const assisted of [false,true]){
    const st=load(),card=find('cuándo');
    const task={type:'full',card,row:exampleLines([card])[0]};
    const r=assessTurn(task,'¿Cuándo llegas a Cali?',st);
    assert.equal(wordStrength(st,card),0);
    applyTurn(st,task,r,{assisted});
    assert.equal(wordStrength(st,card),assisted?20:80);
    assert.equal(evidenceFor(st,card).sentenceRun||0,Number(!assisted));
    assert.deepEqual(st.items,{});
    if(!assisted)assert.equal(row(st,find('volver')).errors,1);
  }
});

test('all ordered pace pairs share the same validated thresholds, with old profiles and manual mode intact',()=>{
  assert.deepEqual(paceSteps,[30,35,40,45,50,55,60,65,70,75,80,85,90,95]);
  for(const lo of paceSteps)for(const hi of paceSteps){
    const value=lo+'-'+hi;
    assert.equal(pref({paceBand:value},'paceBand'),lo<hi ? value : '60-80');
    assert.deepEqual(paceBounds(value),lo<hi ? [lo,hi] : [60,80]);
  }
  for(const band of ['50-70','60-80','60-90','off','65-85','30-95','90-95']){
    for(const support of ['auto','guided','recall']){
      const st=load();
      Object.assign(st.settings,{paceBand:band,grammarSupport:support,grammarBonus:false});
      const {settings}=copy(st);
      assert.equal(settings.paceBand,band);
      assert.equal(settings.grammarSupport,support);
      assert.equal(settings.grammarBonus,false);
      assert.equal(canOfferGrammarBonus(settings),band!=='off' && support!=='guided');
      assert.equal(currentMix(settings),'balanced');
    }
  }
  assert.equal(pref({},'grammarBonus'),true);
  assert.equal(pref({},'grammarSupport'),'auto');
  for(const paceBand of ['custom','','0-95','60-100','60-81','60-70-80',[60,80],null,0]){
    const st=load();
    Object.assign(st.settings,{paceBand,grammarSupport:'unexpected',grammarBonus:'false',recallGoal:90});
    assert.deepEqual(learningSettings(copy(st).settings),{...learningSettings(),recallGoal:90});
  }
});

test('custom pace changes actual review, stage and intake decisions only outside the band',()=>{
  const band='65-75';
  assert.equal(reviewFirst(65,100,band),false);
  assert.equal(reviewFirst(64,100,band),true);
  assert.equal(reviewFirst(64,100,'60-80'),false);
  const suggestion=correct=>stageSuggestion({mode:'words',correct,total:8,distinct:8,band});
  assert.equal(suggestion(6),'');
  assert.equal(suggestion(7),'recall');
  const step=(n,retry=false)=>{
    const track=paceTracker();
    const attempt=(solved,retry=false)=>track({mode:'words',pace:4,solved,retry,available:5,band:n});
    const changes=[true,true,true,!retry,false].map(ok=>attempt(ok));
    return retry?attempt(false,true):changes.at(-1);
  };
  assert.equal(step(band),7);
  assert.equal(step('60-80'),undefined);
  assert.equal(step(band,true),2);
  assert.equal(step('off'),undefined);
  assert.equal(step('off',true),undefined);
  const track=paceTracker();
  for(const key of [band,band,band,band,'60-80']){
    assert.equal(track({mode:'words',pace:4,solved:true,available:5,band:key}),undefined);
  }
});
