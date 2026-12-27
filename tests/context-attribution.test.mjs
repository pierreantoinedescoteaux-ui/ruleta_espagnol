import test from 'node:test';
import assert from 'node:assert/strict';
import { supportingError } from '../js/correction.js';
import { queueRepair, repairModel, validRepairs } from '../js/repairs.js';
import { uniqueCards } from '../js/catalog.js';
import { wordCue } from '../js/word-cue.js';
import { placementPlan } from '../js/placement-plan.js';
import { load, importData, exportData } from '../js/store.js';
import { applyTurn, assessTurn } from '../js/flow-feedback.js';
import { createFlow } from '../js/flow.js';
import { recordWord, sprintReady } from '../js/review.js';
import { keyFor } from '../js/stars.js';

const cards=uniqueCards.filter(c=>wordCue(c).full);
const card=cards.find(c=>c.es==='te');
const sentence='Te encuentro en la salida.';

test('every reviewed gap keeps its own target, including a repeated article before a pronoun',()=>{
  assert.ok(cards.length>=22);
  for(const c of cards){
    const {gap,full}=wordCue(c);
    assert.equal(supportingError(full,c),undefined);
    assert.equal(supportingError(c.es,c),undefined);
    assert.equal(supportingError(gap.replace('___','otro'),c),undefined);
    assert.equal(supportingError(gap.replace('___',''),c),undefined);
    // Change each other word individually. The authored Spanish and French
    // stay paired even for a word that precedes the target.
    for(const m of full.matchAll(/\p{L}+/gu)){
      if(m.index===gap.indexOf('___'))continue;
      for(const replacement of ['', 'otra']){
        const input=full.slice(0,m.index)+replacement+full.slice(m.index+m[0].length);
        const other=supportingError(input,c);
        assert.equal(other?.comparison.expectedWord,m[0],input);
        const st=load();
        queueRepair(st,other.expected,other.comparison,c.translation);
        assert.ok(validRepairs(st.repairs));
        assert.equal(st.repairs[0].fr,c.translation);
        assert.equal(repairModel(st.repairs[0]),full);
        assert.equal(st.repairs[0].cue.indexOf('___'),m.index);
      }
    }
  }
});

test('placement leaves uncertain speech editable and never promotes or penalizes the isolated target',()=>{
  for(const known of [false,true]){
    const st=load();
    if(known)recordWord(st,card,'recalled');
    const before=structuredClone(st);
    const plan=placementPlan({items:[card]},st,{place(){assert.fail('no target evidence')}});
    assert.equal(plan.answer(card,sentence,{spoken:true}),undefined);
    assert.equal(plan.current,card);
    assert.deepEqual(st,before);
    assert.equal(plan.answer(card,sentence),'context');
    assert.equal(plan.current,undefined);
    const summary=plan.summary();
    assert.deepEqual(summary.context,[card]);
    assert.deepEqual([...summary.weak,...summary.known,...summary.pending],[]);
    assert.equal(sprintReady(st,card),known);
    assert.deepEqual(st.wordReview,before.wordReview);
    assert.deepEqual(st.evidence,before.evidence);
    const restored=importData(exportData(st));
    assert.deepEqual(restored.repairs,[{target:'entrada',cue:'Te encuentro en la ___.',fr:card.translation}]);
  }
});

test('free recall distinguishes an imperfect sentence, an orthographic slip and an actual target miss',()=>{
  const st=load();
  const pack={items:[card],rows:[]};
  const flow=createFlow('one',st,{},pack);
  for(const [answer,kind] of [[sentence,'mismatch'],['Te encuentro en la','missing'],['Te encuentro en la entrrada','typo']]){
    const task=flow.next('recall');
    const result=assessTurn(task,answer);
    assert.equal(result.right,false);
    assert.equal(result.comparison.kind,kind);
    if(kind==='typo')assert.equal(result.comparison.status,'close');
    assert.equal(result.scope,'other');
    const status=applyTurn(st,task,result);
    assert.equal(status,'miss');
    assert.equal(task.targetOutcome,'self');
    assert.equal(flow.record(task,status),true);
    assert.equal(st.repairs.length,1);
    assert.equal(st.repairs[0].target,'entrada');
    assert.equal(sprintReady(st,card),false);
    assert.equal(st.wordReview[keyFor(card)],undefined);
    assert.ok(Object.values(st.wordReview).every(r=>!r.missed && r.level===1));
    assert.equal(st.evidence[keyFor(card)],undefined);
    const verb=uniqueCards.find(c=>c.es==='encontrar');
    assert.ok(st.evidence[keyFor(verb)].context>=1);
    assert.equal(sprintReady(st,verb),false);
  }
  assert.deepEqual(st.flowSkills['recall|'+keyFor(card)],{right:0,miss:0,self:3,help:0});
  const task=flow.next('recall');
  const wrong=assessTurn(task,'Me encuentro en la entrada');
  assert.notEqual(wrong.scope,'other');
  assert.equal(applyTurn(st,task,wrong),'miss');
  assert.equal(st.wordReview[keyFor(card)].missed,true);
  assert.equal(st.repairs.length,1);
});

test('accent corrections use the whole word for review and ambiguous attempts never invent a repair',()=>{
  const con=cards.find(c=>c.es==='con');
  const result=supportingError('Tomo cafe con leche.',con);
  assert.equal(result.comparison.kind,'accent');
  assert.equal(result.comparison.status,'close');
  assert.equal(result.comparison.expectedWord,'café');
  assert.equal(supportingError('Te encuentro aquí',card),undefined);
  assert.equal(supportingError('Te encuentro en la entrada mañana',card),undefined);
  assert.equal(supportingError('entrada',card),undefined);
  assert.equal(supportingError('Café con leche', {...con,contextOnly:true}),undefined);
});

import { lessons } from '../js/rule-data.js';
import { varyRule } from '../js/example-rotation.js';
import { gapError } from '../js/correction.js';

test('a correct gap in every rule model protects the rule when another word differs',()=>{
  const models=lessons.flatMap(l=>l.items).filter(i=>i.prompt.includes('___'));
  assert.ok(models.length>=27);
  for(const item of models)for(const turn of [0,1,2]){
    const {prompt:gap,es:full,fr,answer}=varyRule(item,turn);
    const cue={gap,full};
    assert.equal(gapError(gap.replace('___','otra'),cue),undefined);
    assert.equal(gapError(answer,cue),undefined);
    for(const match of full.matchAll(/\p{L}+/gu)){
      if(match.index>=gap.indexOf('___') && match.index<gap.indexOf('___')+answer.length){
        assert.equal(gapError(full.slice(0,match.index)+'zzz'+full.slice(match.index+match[0].length),cue),undefined);
        continue;
      }
      const input=full.slice(0,match.index)+'zzz'+full.slice(match.index+match[0].length);
      const other=gapError(input,cue);
      assert.equal(other?.comparison.expectedWord,match[0],input);
      const st=load(),batch=new Set();
      queueRepair(st,full,other.comparison,fr);
      queueRepair(st,full,other.comparison,fr,batch);
      assert.deepEqual([...batch],st.repairs);
      assert.equal(st.repairs[0].fr,fr);
      assert.equal(repairModel(st.repairs[0]),full);
    }
  }
});
