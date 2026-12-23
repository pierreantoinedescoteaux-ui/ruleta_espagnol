import test from 'node:test';
import assert from 'node:assert/strict';
import { competencies } from '../js/competencies.js';
import { applications, allSituations } from '../js/independent-cases.js';
import { uses } from '../js/verb-uses.js';
import { load, importData, exportData } from '../js/store.js';
import * as practice from '../js/independent.js';

const goals=competencies.filter(t=>t.band!=='B1');
const first=goals[0],other=applications.find(t=>t.goal===first.id);
const day1=new Date(2026,4,30,23,45).getTime();
const day2=new Date(2026,4,31,10,15).getTime();
const day3=new Date(2026,5,1,12).getTime();
const score=(st,task,outcome,when)=>practice.recordTask(st,task.id,outcome,when);
const plan=(st,now,tasks=[first],prev)=>practice.objectivePlan(st,tasks,prev,now);

test('one additional situation per A1/A2 goal, independent ID, real change and all 40 skill-area pairs per band',()=>{
  assert.equal(applications.length,51);
  assert.equal(allSituations.length,112);
  const ids=[...allSituations,...uses.flatMap(u=>u.tasks)].map(t=>t.id);
  assert.equal(new Set(ids).size,ids.length);
  for(const t of goals){
    const variants=applications.filter(row=>row.goal===t.id);
    assert.equal(variants.length,1,t.id);
    const [v]=variants;
    assert.equal(v.band,t.band);
    assert.equal(v.skill,t.skill);
    for(const k of ['task','title','model','solution','check']){
      assert.ok(v[k] && v[k]!==t[k],v.id+' '+k);
    }
    if(t.input || v.input || ['listen','read','interact'].includes(v.skill)){
      assert.ok(v.input && v.translation && v.input!==t.input,v.id);
    }
    assert.equal(practice.matchTask(v,t.model),'compare',v.id);
    for(const a of [v.model,...v.alternatives])assert.equal(practice.matchTask(v,a),'exact',v.id);
  }
  for(const band of ['A1','A2']){
    const cases=allSituations.filter(t=>t.band===band);
    for(let area=0;area<8;area++)for(const skill of ['listen','read','interact','speak','write']){
      assert.ok(cases.some(t=>t.skill===skill && t.area===area),band+' '+area+' '+skill);
    }
  }
});

test('changed practical constraints require a different response and distinguish a plausible wrong detail',()=>{
  for(const [goal,answer,decoy] of [
    ['a1-famille','chez sa grand-mère','chez son cousin'],
    ['a1-calme','quatre','6'],
    ['a2-prix','12 000 pesos','6 000 pesos'],
    ['a2-annonce','Pasto','Tunja'],
    ['a2-horaires','15h45','8h00'],
    ['a2-depart','10 h','9 h'],
    ['a2-entrainement','A las ocho está bien. Al final somos solo tres. ¿Pedimos dos pizzas?','A las nueve está bien.'],
    ['a2-echange','Me quedan grandes. ¿Tiene la talla treinta y nueve? ¿Me hacen el mismo descuento?','Quiero la talla cuarenta.']
  ]){
    const t=applications.find(c=>c.goal===goal);
    assert.equal(practice.matchTask(t,answer),'exact');
    assert.equal(practice.matchTask(t,decoy),'compare');
  }
});

test('one success counts a goal once, two situations on the same day cannot count as delayed use',()=>{
  const st=load();
  assert.equal(plan(st,day1).next,first);
  score(st,first,'solo',day1);
  assert.equal(plan(st,day1).next,other);
  score(st,other,'solo',day1+5);
  assert.equal(plan(st,day1+6).covered,1);
  assert.equal(plan(st,day1+6).delayed,0);
  assert.ok(plan(st,day1+6).done);
  const resumed=importData(exportData(st));
  const due=plan(resumed,day2);
  assert.equal(due.done,false);
  assert.equal(due.next,first);
  score(resumed,due.next,'solo',day2);
  assert.equal(plan(resumed,day2).delayed,1);
  score(resumed,other,'solo',day2+1);
  assert.equal(plan(resumed,day2+1).delayed,1);
  assert.ok(plan(resumed,day3).done);
  assert.deepEqual(resumed.items,{});
  assert.deepEqual(resumed.topicProgress,{});
});

test('a model or missed response blocks a copied transfer even after a reload, until an independent later day',()=>{
  for(const assisted of ['again','help']){
    const st=load();
    score(st,first,'solo',day1);
    score(st,other,assisted,day2);
    const next=importData(exportData(st));
    score(next,other,'solo',day2+1);
    assert.equal(plan(next,day2+2).delayed,0);
    assert.equal(plan(next,day3).next,other);
    score(next,other,'self',day3);
    assert.equal(plan(next,day3).delayed,1);
    assert.equal(practice.results(next,other.id).self,1);
    assert.equal(practice.results(next,other.id).solo,1);
    assert.ok(!JSON.stringify(next.settings.objectives).includes(other.model));
  }
});

test('recommends a delayed change before another copy, handles legacy, reversed order and bad dates',()=>{
  const st=load(),pair=goals.slice(0,2);
  st.settings.objectives={[first.id]:{solo:1,last:day1}};
  assert.equal(plan(st,day2,pair).next,other);
  assert.equal(plan(st,day1,pair).next,pair[1]);
  score(st,other,'self',day2);
  assert.equal(plan(st,day2,pair).delayed,1);
  score(st,first,'again',day2+1);
  assert.equal(plan(st,day2+2,pair).delayed,0);
  const reverse=load();
  score(reverse,other,'solo',day1);
  assert.equal(plan(reverse,day2).next,first);
  score(reverse,first,'solo',day2);
  assert.equal(plan(reverse,day2).delayed,1);
  for(const last of [0,'corrupt',Number.MAX_SAFE_INTEGER,day3]){
    const bad=load();
    bad.settings.objectives={[other.id]:{solo:1,last}};
    score(bad,first,'solo',day2);
    assert.equal(plan(bad,day2).delayed,0);
  }
});

test('all original and new situations are reachable without repeated recommendations or false B1 pairs',()=>{
  for(const band of ['A1','A2','B1']){
    const st=load(),group=competencies.filter(t=>t.band===band);
    const chosen=new Set();
    const count=allSituations.filter(t=>t.band===band).length;
    let previous;
    for(let i=0;i<count;i++){
      const current=plan(st,day1+i,group,previous);
      assert.ok(!current.done);
      assert.ok(!chosen.has(current.next.id),current.next.id);
      chosen.add(current.next.id);
      score(st,current.next,'solo',day1+i);
      previous=current.next.id;
    }
    assert.equal(plan(st,day1+count,group).covered,group.length);
    assert.ok(plan(st,day1+count,group).done);
    assert.equal(plan(st,day2,group).done,band==='B1');
  }
});

test('two copied models do not leave a permanently finished pair, even with both attempt counters nonzero',()=>{
  const st=load();
  for(const t of [first,other]){
    score(st,t,'help',day1);
    score(st,t,'solo',day1+1);
  }
  assert.equal(plan(st,day1+2).delayed,0);
  assert.ok(plan(st,day1+2).done);
  assert.equal(plan(st,day2).done,false);
  const next=plan(st,day2).next;
  score(st,next,'solo',day2);
  assert.equal(plan(st,day2).delayed,0);
  assert.equal(plan(st,day3).next,other);
  score(st,other,'solo',day3);
  assert.equal(plan(st,day3).delayed,1);
});
