import test from 'node:test';
import assert from 'node:assert/strict';
import { load, grade, exportData, importData } from '../js/store.js';
import { resolveVerb, verbSense, roster } from '../js/verb-roster.js';
import { createCard } from '../js/notebook.js';
import { verbReadiness } from '../js/verb-progress.js';
import { regularPlan, skillBoard, continueDrill, drillDeck } from '../js/drill.js';
import { wallGroups } from '../js/verb-wall.js';
import { gradeFor, logAttempt, keepRound, readRound, repeatedMiss } from '../js/verb-round.js';
import { roulettePrompt, frenchMiss, supplyInfinitive, scoreRoulette } from '../js/roulette-recall.js';
import { evidenceFor, sprintReady, recordWord, wordStrength } from '../js/review.js';
import { mistakes } from '../js/mistakes.js';
import { keyFor } from '../js/stars.js';

function mastered(){
  const st=load();
  for(const inf of ['llegar','hablar'])for(let f=0;f<5;f++){
    // These two days of prior practice must precede the answer under test.
    // Ten synchronous grades can otherwise share a millisecond with it.
    const prior=grade(st,inf+'|pres|'+f,3);
    prior.recallDays=['2026-01-01','2026-01-02'];
    prior.s=Date.UTC(2026,0,2);
  }
  const v=resolveVerb('llegar'), card=verbSense(st,v);
  recordWord(st,card,'recalled');
  const turn={key:'llegar|pres|0',skill:'-ar|pres',v,tense:'pres',subject:{s:'yo',f:0},attempted:true};
  turn.prompt=roulettePrompt(st,turn);
  assert.equal(turn.prompt.french,true);
  return {st,turn,card};
}

test('a different conjugated verb sends only the target infinitive to Mes erreurs and keeps the ring intact',()=>{
  const {st,turn,card}=mastered();
  const old=structuredClone(st.items), day=st.dayCount, strength=wordStrength(st,card);
  for(const typed of ['llevo','¡HABLO!','como'])assert.equal(frenchMiss(st,turn,{typed}),'word');
  turn.wordOnly=true;
  assert.equal(gradeFor(turn,3),0);
  scoreRoulette(st,turn,0);
  const copy=importData(exportData(st));
  assert.equal(copy.dayCount,day+1);
  assert.deepEqual(copy.items,old);
  assert.equal(verbReadiness(copy,'bailar','pres').score,100);
  assert.equal(skillBoard(copy).get('-ar|pres').weak,false);
  assert.ok(wordStrength(copy,card)<strength);
  assert.equal(sprintReady(copy,card),false);
  assert.equal(copy.wordReview[keyFor(card)].errors,1);
  assert.deepEqual(evidenceFor(copy,verbSense(copy,resolveVerb('llevar'))),{});
  assert.deepEqual(mistakes(copy).words,[card]);
  assert.deepEqual(mistakes(copy).forms,[]);
});

test('the requested verb at a different person, tense, or with an incorrect ending remains a form error',()=>{
  const {st,turn,card}=mastered();
  for(const typed of ['llegas','llegué','llegar','llege'])assert.equal(frenchMiss(st,turn,{typed}),undefined);
  for(const typed of ['','arrivo','zzzz','o','llevas'])assert.equal(frenchMiss(st,turn,{typed}),'ask');
  assert.equal(frenchMiss(st,turn,null),'ask');
  assert.equal(frenchMiss(st,turn,{typed:'llevo',wrongSubject:true}),undefined);
  assert.equal(frenchMiss(st,{...turn,hinted:true},{typed:'llevo'}),undefined);
  assert.equal(frenchMiss(st,{...turn,prompt:{card,french:false}},{typed:'llevo'}),undefined);
  assert.equal(frenchMiss(st,{...turn,v:resolveVerb('tener')},{typed:'teno'}),undefined);
  assert.equal(frenchMiss(st,{...turn,tense:'irA'},{typed:'voy a hablar'}),'word');
  assert.equal(frenchMiss(st,{...turn,tense:'irA'},{typed:'vas a llegar'}),undefined);
  scoreRoulette(st,turn,0);
  assert.ok(st.items[turn.key].s>st.items['hablar|pres|0'].s);
  assert.equal(verbReadiness(st,'hablar','pres').score,94);
  assert.deepEqual(mistakes(st).forms.map(f=>f.key),[turn.key]);
  assert.deepEqual(mistakes(st).words,[]);
  assert.equal(sprintReady(st,card),true);
});

test('revealing the infinitive records one word miss, then a real form can be earned after restoration',()=>{
  const {st,turn,card}=mastered();
  const drill=regularPlan('pres',false,'ar'), session=drillDeck(st,drill);
  session.next();
  const game={drill,session,len:session.len,res:[],xp:0,attempts:[]};
  const before=st.dayCount, n=st.items[turn.key].n;
  assert.equal(supplyInfinitive(st,turn),true);
  assert.equal(supplyInfinitive(st,turn),false);
  assert.equal(st.dayCount,before);
  assert.equal(st.items[turn.key].n,n);
  keepRound(st,game,turn);
  const copy=importData(exportData(st)), saved=readRound(copy,copy.settings.lastGoal);
  const current=saved.current;
  assert.equal(current.supplied,true);
  current.prompt=roulettePrompt(copy,current,saved);
  assert.equal(current.prompt.french,false);
  assert.equal(supplyInfinitive(copy,current),false);
  current.correct=current.attempted=true;
  scoreRoulette(copy,current,gradeFor(current,3));
  assert.equal(copy.items[current.key].n,n+1);
  assert.equal(copy.items[current.key].g,3);
  assert.equal(copy.dayCount,before+1);
  assert.equal(copy.wordReview[keyFor(card)].errors,1);
  assert.equal(sprintReady(copy,card),false);
  assert.deepEqual(mistakes(copy).words,[card]);
});

test('an ambiguous answer survives as a pending choice, without input text or a retry on the conjugation',()=>{
  const {st,turn,card}=mastered();
  const drill=regularPlan('pres',false,'ar'),session=drillDeck(st,drill);
  session.next();
  const game={drill,session,len:session.len,res:[],xp:0,attempts:[]};
  turn.typed='secret draft';
  turn.feedback={ask:true,attempted:true,ok:false,amber:false,manual:false};
  keepRound(st,game,turn);
  assert.doesNotMatch(JSON.stringify(st.settings.lastGoal),/secret draft/);
  const pending=readRound(st,st.settings.lastGoal);
  assert.equal(pending.current.feedback.ask,true);
  assert.equal(pending.n,0);
  assert.equal(sprintReady(st,card),true);
  turn.wordOnly=true;
  scoreRoulette(st,turn,0);
  logAttempt(game,turn,0);
  game.res.push(0);
  keepRound(st,game);
  const copy=importData(exportData(st));
  const saved=readRound(copy,copy.settings.lastGoal);
  assert.equal(saved.n,1);
  assert.deepEqual(saved.targetGrades,[]);
  assert.equal(saved.focusKeys.size,0);
  assert.equal(repeatedMiss(saved.attempts,{...turn,wordOnly:false,feedback:null}),false);
  assert.equal(copy.wordReview[keyFor(card)].errors,1);
  assert.deepEqual(copy.items,st.items);
});

test('a reviewed alternative is neither a lapse nor proof of the requested form',()=>{
  const st=load(),v=resolveVerb('beber'),card=verbSense(st,v);
  const turn={v,tense:'pres',subject:{f:0},key:'beber|pres|0',attempted:true,prompt:{french:true,card}};
  assert.equal(frenchMiss(st,turn,{typed:'tomo'}),'alternative');
  scoreRoulette(st,{...turn,alternative:true},3);
  assert.equal(st.dayCount,1);
  assert.deepEqual(st.items,{});
  assert.deepEqual(st.wordReview,{});
});

test('an imported verb keeps the selected private meaning and its irregular form separate',()=>{
  const st=load();
  const card=createCard({es:'hervir',fr:'bouillir',pos:'Verbe'},null,[]);
  const other=createCard({es:'hervir',fr:'bouillonner',pos:'Verbe'},null,[card]);
  st.notebook.cards=[card,other];
  const v=roster(st).all.get('hervir');
  for(const f of [0,1,2,4])grade(st,'hervir|pres|'+f,3);
  recordWord(st,card,'recalled');
  recordWord(st,other,'recalled');
  const turn={v,tense:'pres',subject:{f:0},key:'hervir|pres|0',attempted:true};
  turn.prompt=roulettePrompt(st,turn);
  assert.equal(turn.prompt.french,true);
  assert.equal(frenchMiss(st,turn,{typed:'hervo'}),undefined);
  assert.equal(frenchMiss(st,turn,{typed:'vivo'}),'word');
  const before=verbReadiness(st,'hervir','pres');
  scoreRoulette(st,{...turn,wordOnly:true},0);
  const copy=importData(exportData(st));
  assert.deepEqual(verbReadiness(copy,'hervir','pres'),before);
  assert.equal(sprintReady(copy,card),false);
  assert.equal(sprintReady(copy,other),true);
  assert.deepEqual(mistakes(copy).words.map(c=>c.id),[card.id]);
});

test('Continue follows the regular sequence and a valid next-lesson bookmark. Lower review presets surface new skills',()=>{
  const st=load();
  assert.deepEqual(continueDrill(st),regularPlan('pres'));
  for(const inf of ['hablar','cantar','comer','beber','vivir','abrir'])
    for(let f=0;f<5;f++)grade(st,inf+'|pres|'+f,3);
  assert.deepEqual(continueDrill(st),regularPlan('pret'));
  const goal=regularPlan('irA');
  st.settings.lastGoal={kind:'drill',...goal};
  assert.deepEqual(continueDrill(st).skills,goal.skills);
  st.settings.lastGoal.skills=['retired|pres'];
  assert.deepEqual(continueDrill(st),regularPlan('pret'));
  grade(st,'llegar|pres|0',0);
  const board=skillBoard(st);
  assert.equal(wallGroups(board).suggestions[0].id,'-ar|pres');
  for(const share of [0,10]){
    const {suggestions}=wallGroups(board,undefined,[],share);
    assert.equal(suggestions.length,3);
    assert.equal(suggestions[0].seen,false);
    assert.ok(suggestions.some(c=>c.id==='-ar|pres'));
  }
});
