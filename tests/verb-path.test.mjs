import test from 'node:test';
import assert from 'node:assert/strict';
import { load, grade, exportData, importData, weakItems } from '../js/store.js';
import { family } from '../js/conjugate.js';
import { regularPlan, verbPlan, reviewPlan, nextDrill, drillDeck, drillOutcome,
  skillBoard, suggestedTense } from '../js/drill.js';
import { verbReadiness } from '../js/verb-progress.js';
import { roulettePrompt, showInfinitive, creditInfinitive } from '../js/roulette-recall.js';

const cards=deck=>Array.from({length:deck.len},()=>deck.next());
function run(st,plan,gradeAt=()=>3){
  const deck=drillDeck(st,plan), rows=[];
  for(let i=0;i<deck.len;i++){
    const row=deck.next();
    row.prompt=roulettePrompt(st,row,{drill:plan});
    if(!row.prompt.french)showInfinitive(st,row.prompt);
    const g=gradeAt(i,row);
    row.correct=g>=2;
    row.hinted=g===2;
    grade(st,row.key,g);
    creditInfinitive(st,row);
    rows.push(row);
    if(deck.requeue(row.key,g,row))break;
  }
  return rows;
}

test('placement covers 15 independent grammar cells even with a smaller saved cap',()=>{
  const st=load(),plan=regularPlan('pres',true);
  st.settings.spins=5;
  const rows=run(st,plan,i=>i===0 ? 0 : 3);
  assert.equal(rows.length,15);
  assert.equal(new Set(rows.map(r=>family(r.v)+r.subject.f)).size,15);
  assert.ok(rows.every(c=>!c.prompt.french));
  assert.deepEqual(st.wordReview,{});
  const copy=importData(exportData(st));
  const read=skillBoard(copy);
  assert.ok(plan.skills.every(id=>read.get(id).score<=60));
  assert.deepEqual(weakItems(copy).map(c=>c.key),[rows[0].key]);
  assert.equal(suggestedTense(read),'pret');
  assert.equal(drillDeck(copy,reviewPlan(copy)).next().key,rows[0].key);
  const grades=rows.map(c=>copy.items[c.key].g);
  const result=drillOutcome(copy,plan,grades);
  assert.equal(result.passed,true);
  assert.deepEqual(result.next,regularPlan('pret'));
  grades[1]=2;
  assert.equal(drillOutcome(copy,plan,grades).passed,false);
  assert.equal(drillOutcome(copy,plan,grades.slice(2)).passed,false);
});

test('a repeated placement needs independent confirmation on another day',()=>{
  const st=load(), plan=regularPlan('pret',true);
  run(st,plan);
  run(st,plan);
  assert.ok(plan.skills.every(id=>skillBoard(st).get(id).score===60));
  for(const item of Object.values(st.items))item.recallDays=['2025-01-01'];
  run(st,plan);
  assert.ok(plan.skills.every(id=>skillBoard(st).get(id).score===100));
});

test('one tense mixes all three families and revisits weak forms only after coverage',()=>{
  const st=load(), plan=regularPlan('pres');
  st.settings.shortFirst=false;
  st.settings.spins=30;
  const rows=run(st,plan,i=>i===0 ? 0 : 3);
  assert.equal(new Set(rows.slice(0,15).map(r=>family(r.v)+r.subject.f)).size,15);
  assert.ok(rows.slice(15).some(r=>r.key===rows[0].key));
  assert.equal(rows[0].prompt.french,false);
  if(rows.length<30)assert.equal(new Set(rows.filter(c=>c.prompt.french).map(c=>c.skill+c.subject.f)).size,15);
});

test('regular contrasts retain independent family credit and can be disabled',()=>{
  for(const frequency of [3,4,0]){
    const st=load(), plan=verbPlan(st,'hacer','pres');
    st.settings.shortFirst=false;
    st.settings.spins=15;
    st.settings.contrastEvery=frequency;
    const rows=cards(drillDeck(st,plan));
    assert.ok(rows.every(c=>c.v.inf==='hacer' && !!c.contrast===(c.subject.f!==0)));
    assert.equal(rows.filter(c=>c.contrast).length,frequency===3 ? 5 : frequency===4 ? 4 : 0);
    if(!frequency)continue;
    assert.ok(rows[1].contrast);
    grade(st,rows[1].key,3);
    assert.equal(verbReadiness(st,'hacer','pres').score,0);
    assert.equal(verbReadiness(st,'comer','pres').score,12);
  }
});

test('early completion needs all target persons independently recalled from French',()=>{
  const st=load(),plan=verbPlan(st,'tener','pres');
  st.settings.shortFirst=false;
  st.settings.spins=30;
  let assisted=false;
  const rows=run(st,plan,(_,r)=>{
    if(!assisted && r.prompt.french && !r.contrast){assisted=true;return 2}
    return 3;
  });
  assert.ok(assisted);
  assert.ok(rows.length<30);
  assert.equal(rows[0].prompt.french,false);
  assert.deepEqual(new Set(rows.filter(r=>r.prompt.french && !r.hinted && !r.contrast).map(r=>r.subject.f)),new Set([0,1,2,4]));
  // A French cue giving away the Spanish infinitive stays ineligible.
  assert.equal(run(load(),verbPlan(st,'dormir','pres')).length,10);
  const one=run(load(),verbPlan(st,'hacer','pres'));
  assert.ok(one.some(r=>r.contrast));
  assert.ok(one.at(-1).prompt.french && !one.at(-1).contrast);
});

test('a single-verb path keeps the infinitive even on a fully regular tense',()=>{
  const st=load();
  for(const inf of ['hacer','conocer','tener']){
    const past=nextDrill(st,verbPlan(st,inf,'pres')), future=nextDrill(st,past);
    assert.equal(past.tense,'pret');
    assert.equal(future.tense,'irA');
    for(const plan of [past,future])assert.ok(cards(drillDeck(st,plan)).every(c=>c.v.inf===inf && c.tense===plan.tense));
    const other=nextDrill(st,future);
    assert.notEqual(other.focusInf,inf);
    assert.equal(other.tense,'pres');
  }
  assert.deepEqual(nextDrill(st,{skills:['-ar|pres']}).skills,['-ar|pret']);
  assert.equal(nextDrill(st,{skills:['-er|pret'],resume:()=>{}}),undefined);
});

test('a single verb can reach French on its own regular forms without claiming transfer',()=>{
  const st=load(), plan=verbPlan(st,'hacer','irA');
  const rows=run(st,plan);
  assert.equal(rows.length,10);
  assert.ok(rows.slice(0,5).every(r=>!r.prompt.french));
  assert.ok(rows.slice(5).every(r=>r.prompt.french));
  assert.equal(verbReadiness(st,'comer','irA').ready,false);
  assert.equal(verbReadiness(st,'comer','irA').score,50);
});

test('all-seen review excludes deleted personal cards and includes a retention probe',()=>{
  const st=load();
  st.settings.spins=5;
  st.items['hervir|pres|0']={g:0};
  assert.equal(reviewPlan(st),undefined);
  const weak='hacer|pres|0', due='tener|pres|2', retained='comer|pres|3';
  st.items[weak]={g:0};
  st.items[due]={g:3,d:0};
  st.items[retained]={g:3,recallDays:['2025-01-02','2025-01-03']};
  for(let f=0;f<5;f++)st.items['hablar|pres|'+f]={g:3};
  const rows=cards(drillDeck(st,reviewPlan(st)));
  assert.equal(new Set(rows.map(c=>c.key)).size,5);
  assert.deepEqual(rows.slice(0,2).map(c=>c.key),[weak,due]);
  assert.equal(rows[4].key,retained);
  assert.ok(rows.every(c=>c.v.inf!=='hervir'));
});

test('a first lapse on a retained form lowers its score without erasing the prior days',()=>{
  for(const [g,score] of [[0,70],[1,85]]){
    const st=load(), key='hacer|pres|0';
    grade(st,key,3);
    st.items[key].recallDays=['2025-01-01','2025-01-02'];
    grade(st,key,g);
    const cell=verbReadiness(st,'hacer','pres');
    assert.equal(cell.score,score);
    assert.equal(cell.ready,false);
    assert.equal(cell.weak,true);
    grade(st,key,0);
    assert.equal(verbReadiness(st,'hacer','pres').score,0);
  }
});
