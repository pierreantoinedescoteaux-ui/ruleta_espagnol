import assert from 'node:assert/strict';
import test from 'node:test';
import { knownCombination, measureComponents, varyDistance } from '../js/measures.js';
import { packs } from '../js/free-data.js';
import { createFlow, flowForms } from '../js/flow.js';
import { applyTurn, assessTurn } from '../js/flow-feedback.js';
import { evidenceFor, observe, recordWord } from '../js/review.js';
import { sentenceCards } from '../js/sentence-memory.js';
import { keyFor } from '../js/stars.js';
import { load } from '../js/store.js';
import { progression } from '../js/levels.js';
import { selectBatch } from '../js/guided-pass.js';
import { spokenNumber } from '../js/quantities.js';

const card=packs.find(p=>p.id==='run').items.find(c=>c.es==='dos kilómetros');
const [two,unit]=measureComponents(card.es);
const [five]=measureComponents('cinco kilómetros');
const [one]=measureComponents('un kilómetro');
const rows=flowForms('run').filter(r=>r.es.includes(card.es));
const sample=rows.find(r=>r.frameId==='run.report');
function setup(){
  const st=load();
  for(const c of [two,five,one,unit])recordWord(st,c,'seen');
  return st;
}

test('an exact number and unit must each be practised, without an active miss',()=>{
  const st=load();
  recordWord(st,two,'seen');
  observe(st,unit,'mention');
  assert.equal(knownCombination(st,card),false);
  assert.equal(varyDistance(st,sample,1),sample);
  recordWord(st,unit,'recalled');
  assert.equal(knownCombination(st,card),true);
  assert.equal(knownCombination(st,{...card,id:'mine-1'}),false);
  assert.equal(knownCombination(st,{...card,fr:'une autre distance'}),false);
  assert.equal(knownCombination(st,{es:'quinientos metros',fr:'cinq cents mètres'}),false);
  assert.equal(knownCombination(st,{es:'una vuelta más',fr:'un tour de plus'}),false);
  assert.equal(varyDistance(st,sample,1).es,sample.es);
  recordWord(st,unit,'miss');
  assert.equal(knownCombination(st,card),false);
  const minutes={es:'diez minutos',fr:'dix minutes'};
  for(const c of measureComponents(minutes.es))recordWord(st,c,'recalled');
  assert.equal(knownCombination(st,minutes),true);
});

test('all running slots preserve Spanish, French, gap, verb and bank identity across distance changes',()=>{
  const st=setup();
  const before=structuredClone(rows);
  for(const row of rows){
    for(const [n,es,fr] of [[1,'cinco kilómetros','cinq kilomètres'],[2,'un kilómetro','un kilomètre']]){
      const varied=varyDistance(st,row,n);
      assert.equal(varied.es,row.es.replace(card.es,es));
      assert.equal(varied.fr,row.fr.replace(card.fr,fr));
      assert.equal(varied.es,varied.before+varied.answer+varied.after);
      assert.equal(varied.options.filter(o=>o===varied.answer).length,1);
      if(row.slots)assert.equal(varied.slots.distance.es,es);
      if(row.inf){
        assert.equal(varied.answer,row.answer);
        assert.equal(varied.measure,undefined);
      }else{
        assert.deepEqual(varied.measure,measureComponents(es));
        assert.equal(varied.answer,es);
      }
    }
  }
  assert.deepEqual(rows,before);
});

test('repeated production rotates existing numbers and credits only the words practised',()=>{
  const st=setup();
  const flow=createFlow('run',st,{random:()=>0});
  for(const expected of ['dos kilómetros','cinco kilómetros','un kilómetro']){
    const task=flow.next('full',card);
    assert.equal(task.row.answer,expected);
    const result=applyTurn(st,task,assessTurn(task,task.row.es));
    assert.equal(result,'right');
    assert.equal(task.targetOutcome,'self');
    flow.record(task,result);
    for(const c of measureComponents(expected))assert.ok(evidenceFor(st,c).recalled);
    assert.ok(!st.wordReview[keyFor(card)]);
  }
  assert.ok(!sentenceCards(st,'Corrí dos kilómetros.').includes(card));
  assert.ok(sentenceCards(st,'Hice un kilómetro.').includes(one));
  assert.ok(!sentenceCards(st,'Tengo un amigo.').includes(one));
});

test('a wrong number in a known distance does not count against the unit or the template',()=>{
  for(const type of ['gap','full']){
    const st=setup();
    const row=varyDistance(st,sample,1);
    const task={type,row,card};
    const text=(type==='full'?row.es:row.answer).replace('cinco','tres');
    assert.equal(applyTurn(st,task,assessTurn(task,text)),'miss');
    assert.ok(evidenceFor(st,five).missed);
    assert.ok(!evidenceFor(st,unit).missed);
    assert.equal(!!evidenceFor(st,unit).recalled,type==='full');
    assert.ok(!evidenceFor(st,two).missed);
    assert.ok(!st.wordReview[keyFor(card)]);
  }
});

test('digit transcripts use un only before a supported singular measure in the requested answer',()=>{
  assert.equal(spokenNumber('Corrí 1 kilómetro.',['Corrí un kilómetro.']),'Corrí un kilómetro.');
  assert.equal(spokenNumber('1 minuto',['un minuto']),'un minuto');
  assert.equal(spokenNumber('1',['uno']),'uno');
  assert.equal(spokenNumber('1 café',['un café']),'1 café');
  assert.equal(spokenNumber('1 kilómetro',['dos kilómetros']),'1 kilómetro');
});

test('known quantities stay in the book without blocking Bronze or receiving a fictional success',()=>{
  const st=setup(),pack=packs.find(p=>p.id==='run');
  const progress=progression(pack,st);
  const scope=progress.scope();
  assert.ok(scope.cards.includes(card));
  const remaining=scope.cards.filter(c=>c!==card);
  assert.ok(!selectBatch(st,scope,{recent:remaining}).includes(card));
  const before=progress.info().stages[0];
  assert.equal(before.total,remaining.length);
  assert.equal(before.mastered,0);
  for(const c of remaining)progress.record({type:'recall',targets:[c],outcome:'right'});
  assert.ok(progress.info().stages[0].earned);
  assert.equal(st.topicProgress.run.records[keyFor(card)],undefined);
  assert.equal(progress.rankOf(card),1);
  recordWord(st,unit,'miss');
  assert.equal(progress.info().stages[0].total,scope.cards.length);
  assert.ok(progression(pack,st).info().stages[0].earned);
});
