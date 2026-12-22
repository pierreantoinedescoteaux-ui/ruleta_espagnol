import test from 'node:test';
import assert from 'node:assert/strict';
import { packs, colorGroup } from '../js/free-data.js';
import { load, exportData, importData } from '../js/store.js';
import { progression, levelSizes, validProgress, fastMin } from '../js/levels.js';
import { keyFor } from '../js/stars.js';
import { recordWord } from '../js/review.js';
import { suggestions } from '../js/search-index.js';

const [run,feel,coffee]=packs;
const firstColors=colorGroup.items.filter(c=>['rojo','azul','negro','blanco'].includes(c.es));
const respond=(p,card,n=1,type='recall',outcome='right',retry=false)=>
  p.record({targets:[card],type,outcome,day:'2026-03-0'+n,retry});
function answerAll(p,day=1){
  const {cards}=p.scope();
  for(const card of cards)respond(p,card,day);
}
const current=(p,n)=>p.info().stages[n-1];

test('scale foundations by distinct sense count and expand in cumulative stages',()=>{
  for(const [n,totals] of [[100,[35,70,100]],[59,[21,41,59]],[36,[20,25,36]],[39,[20,27,39]],[8,[6,7,8]]]){
    assert.deepEqual(levelSizes(n),totals);
  }
  const p=progression(run,load());
  const first=p.scope().cards;
  assert.ok(first.some(c=>c.es==='correr'));
  p.choose(2);
  assert.ok(first.every(c=>p.scope().cards.includes(c)));
  p.choose(0);
  assert.equal(p.scope().cards.length,59);
  assert.equal(p.info().recommended,1);
});

test('foundation needs coverage and independent production, never one repeated easy card',()=>{
  const p=progression(run,load());
  const {cards}=p.scope();
  for(const c of cards)respond(p,c,1,'words','help');
  for(let i=0;i<50;i++)respond(p,cards[0]);
  for(const c of cards.slice(1,16)) respond(p,c);
  assert.equal(current(p,1).covered,21);
  assert.equal(current(p,1).mastered,16);
  assert.equal(current(p,1).earned,false);
  assert.equal(respond(p,cards[16]),true);
  assert.equal(p.info().recommended,2);
  assert.equal(current(p,2).days,0);
});

test('three distinct days per higher level survive export, and old awards survive mistakes',()=>{
  const st=load(),p=progression(run,st);
  answerAll(p);
  answerAll(p);
  const card=p.scope().cards[0];
  respond(p,card,1);
  respond(p,card,2,'sprint');
  respond(p,card,2,'recall','self');
  assert.equal(current(p,2).days,1);
  respond(p,card,2,'full');
  const restored=importData(exportData(st));
  const q=progression(run,restored);
  assert.equal(q.info().level,2);
  respond(q,card,3);
  assert.equal(q.info().level,3);
  answerAll(q,3);
  respond(q,card,4);
  assert.equal(current(q,3).earned,false);
  respond(q,card,5,'talk');
  assert.equal(q.info().recommended,0);
  respond(q,card,5,'recall','miss');
  assert.equal(q.info().review,true);
  assert.ok(q.info().stages.every(s=>s.earned));
  respond(q,card,5);
  assert.equal(q.info().review,false);
});

test('only the four qualifying first-try scores can waive the wait and never waive breadth',()=>{
  const p=progression(coffee,load());
  answerAll(p);
  const {cards}=p.scope();
  const one=cards[0];
  for(const [mode,min] of Object.entries(fastMin)){
    for(let i=0;i<min;i++)respond(p,cards[i%4],1,mode);
  }
  assert.ok(Object.values(current(p,2).fast).every(Boolean));
  assert.equal(p.info().level,2);
  for(const c of cards)respond(p,c,1,'full');
  assert.equal(p.info().level,3);
  const extra=colorGroup.items[0];
  for(let i=0;i<20;i++){
    respond(p,extra,1,'sprint');
    respond(p,one,1,'talk','right',true);
    respond(p,one,1,'gap','help');
  }
  assert.deepEqual(current(p,3).samples,{words:0,phrases:0,talk:0,sprint:0});
  for(let i=0;i<20;i++)respond(p,cards[i],1,'sprint',i<2?'miss':'right');
  assert.equal(current(p,3).fast.sprint,false);
  respond(p,one,1,'sprint');
  assert.equal(current(p,3).fast.sprint,true);
});

test('global evidence survives across topics without gifting an award or punishing an extra',()=>{
  const st=load(),p=progression(feel,st),q=progression(run,st);
  const common=feel.items.find(c=>c.es==='preferir');
  recordWord(st,common,'recalled');
  respond(p,common);
  assert.equal(current(q,1).covered,0);
  respond(q,colorGroup.items[0],1,'full','miss');
  assert.equal(current(q,1).covered,0);
  assert.equal(current(q,1).samples.phrases,0);
  assert.ok(st.evidence[keyFor(common)].recalled);
  assert.ok(suggestions('couleurs').some(row=>row.title==='Les couleurs'));
});

test('reordering and additions preserve active targets and completed awards',()=>{
  const st=load(),p=progression(run,st);
  const original=p.scope().cards.map(keyFor);
  respond(p,p.scope().cards[0]);
  const enlarged={...run,items:[...firstColors,...run.items.slice().reverse()]};
  const q=progression(enlarged,st);
  assert.deepEqual(q.scope().cards.map(keyFor),original);
  answerAll(q);
  assert.ok(q.scope().cards.includes(colorGroup.items[0]));
  assert.deepEqual(q.info().stages.map(s=>s.total),[21,44,63]);
  answerAll(q);
  const expanded=progression({...enlarged,items:enlarged.items.concat({es:'otro',fr:'autre'})},st);
  assert.equal(current(expanded,2).total,current(q,2).total);
  assert.equal(current(expanded,1).earned,true);
});

test('level evidence rejects malformed backups and supports earlier saves',()=>{
  const st=load();
  delete st.topicProgress;
  assert.deepEqual(importData(exportData(st)).topicProgress,{});
  const p=progression(run,st);
  respond(p,p.scope().cards[0]);
  assert.ok(validProgress(st.topicProgress));
  for(const entry of [ {earned:4}, {tiers:[['a'],['a'],[]]}, {sequence:-1}, {records:{a:'bad'}} ]) {
    const data=structuredClone(st);
    Object.assign(data.topicProgress.run,entry);
    assert.throws(()=>importData(exportData(data)),/Niveaux/);
  }
});

test('when a subject grows to 100, started lists stay put and unstarted tiers grow proportionally',()=>{
  const st=load(),p=progression(run,st);
  answerAll(p);
  const bigger={...run,items:run.items.concat(Array.from({length:41},(_,i)=>({es:'extra'+i,fr:'autre'+i})))};
  const q=progression(bigger,st);
  assert.deepEqual(q.info().stages.map(s=>s.total),[21,70,100]);
  assert.deepEqual(progression(bigger,load()).info().stages.map(s=>s.total),[35,70,100]);
  q.choose(3);
  respond(q,q.scope().cards.at(-1));
  const future=progression({...bigger,items:bigger.items.concat(firstColors)},st);
  assert.deepEqual(future.info().stages.map(s=>s.total),[21,70,100]);
  future.choose(0);
  assert.equal(future.scope().cards.length,104);
});

test('Mix pace persists by topic without changing stage or contaminating earlier backups',()=>{
  const st=load(),p=progression(run,st);
  assert.equal(p.pace(),4);
  p.setPace(2);
  for(const invalid of [0,2.5,11,null,"5"]) p.setPace(invalid);
  assert.equal(p.scope().pace,2);
  assert.equal(progression(coffee,st).scope().pace,4);
  const restored=importData(exportData(st));
  const q=progression(run,restored);
  assert.equal(q.pace(),2);
  assert.equal(q.info().level,1);
  delete restored.topicProgress.run.pace;
  assert.equal(progression(run,importData(exportData(restored))).pace(),4);
  restored.topicProgress.run.pace=0;
  assert.throws(()=>importData(exportData(restored)),/Niveaux/);
});

test('abandoned scenes advance the conversation once on entry and grant no credit',()=>{
  const st=load(),p=progression(run,st);
  assert.equal(p.startConversation(),0);
  const q=progression(run,importData(exportData(st)));
  assert.equal(q.info().stages[0].samples.talk,0);
  assert.equal(q.info().stages[0].covered,0);
  assert.equal(q.startConversation(),1);
  respond(q,q.scope().cards[0],1,'talk');
  assert.equal(q.info().stages[0].samples.talk,1);
  assert.equal(q.sequence(),2);
  assert.equal(q.startConversation(),2);
});

test('an award during a word pass keeps the conversation in that level, then releases the new vocabulary',()=>{
  const st=load(), p=progression(run,st);
  const {cards}=p.scope();
  for(const c of cards)respond(p,c,1,'words','help');
  for(const c of cards.slice(0,16))respond(p,c);
  assert.ok(p.record({type:'recall',targets:[cards[16]],outcome:'right',day:'2026-03-01',keepLevel:true}));
  assert.equal(p.info().level,1);
  assert.equal(p.info().recommended,2);
  assert.equal(progression(run,importData(exportData(st))).scope().level,2);
  respond(p,cards[3],1,'talk');
  assert.equal(current(p,1).samples.talk,1);
  assert.equal(current(p,2).samples.talk,0);
  assert.equal(p.finishPass(),true);
  assert.equal(p.scope().level,2);
  assert.ok(p.scope().cards.length>cards.length);
  assert.equal(p.finishPass(),false);
});

test('dialogue coverage survives sessions without counting a choice as independent use or raising a level',()=>{
  const st=load(), p=progression(run,st);
  const [a,b]=p.scope().cards;
  assert.equal(p.dialogueCoverage().remaining.length,p.scope().cards.length);
  const before=p.info();
  p.usedInDialogue([a],[],false);
  assert.deepEqual(p.dialogueCoverage().guided,[a]);
  p.usedInDialogue([a],[],true);
  p.usedInDialogue([],[a.es,b.es],false);
  assert.deepEqual(p.info(),before);
  const again=progression(run,importData(exportData(st)));
  const {guided,solo,remaining,total}=again.dialogueCoverage();
  assert.deepEqual(solo,[a]);
  assert.deepEqual(guided,[b]);
  assert.equal(remaining.length,total-2);
  assert.equal(progression(coffee,st).dialogueCoverage().solo.length,0);
  again.choose(2);
  assert.equal(again.dialogueCoverage().total,again.scope().cards.length);
});

test('a pending automatic conversation can resume after the last recall earned a new level',()=>{
  const st=load(),p=progression(run,st);
  const {cards}=p.scope();
  for(const c of cards)respond(p,c,1,'words','help');
  for(const c of cards.slice(0,17))respond(p,c);
  const again=progression(run,importData(exportData(st)));
  assert.equal(again.info().level,2);
  again.resumePass(1);
  assert.equal(again.info().level,1);
  assert.equal(again.info().recommended,2);
  again.finishPass();
  assert.equal(again.info().level,2);
  again.choose(3);
  again.resumePass(1);
  assert.equal(again.info().level,3);
});
