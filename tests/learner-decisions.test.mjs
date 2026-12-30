import test from 'node:test';
import assert from 'node:assert/strict';
import { uniqueCards } from '../js/catalog.js';
import { compareAnswer } from '../js/correction.js';
import { correctionTip } from '../js/repair-practice.js';
import { applyTurn, assessTurn } from '../js/flow-feedback.js';
import { load, importData, exportData } from '../js/store.js';
import { keyFor } from '../js/stars.js';
import { nextShelf } from '../js/word-home.js';
import { sharedExpression } from '../js/repairs.js';
import { mistakes } from '../js/mistakes.js';

test('a gender contrast changes a Spanish subject, a true typo remains a slip',()=>{
  for(const pair of [['nosotros','nosotras'],['ellos','ellas']]){
    for(const es of pair){
      const text=pair.find(w=>w!==es);
      const card=uniqueCards.find(c=>c.es===es);
      assert.equal(compareAnswer(es.slice(0,-2)+'xs',es).kind,'typo');
      const sentence=compareAnswer(text+' llegaron',es+' llegaron');
      assert.equal(sentence.pronoun,true);
      assert.deepEqual(sentence.expectedRange,[0,es.length]);
      for(const review of ['error','slip','ignore']){
        const st=load(),task={type:'recall',card};
        const result=assessTurn(task,text,st);
        assert.equal(result.right,false);
        assert.equal(result.comparison.kind,'mismatch');
        assert.equal(result.comparison.pronoun,true);
        assert.ok(result.comparison.message.includes(text));
        result.review=review;
        applyTurn(st,task,result);
        const saved=importData(exportData(st));
        assert.deepEqual(mistakes(saved).words.map(c=>keyFor(c)),review==='error'?[keyFor(card)]:[]);
        assert.ok(!saved.wordReview[keyFor(card)]?.produced);
      }
    }
  }
  assert.equal(compareAnswer('tú','tu').kind,'accent');
  assert.equal(compareAnswer('llegar','llevar').kind,'mismatch');
});

test('the immediate explanation follows the changed slot, without assuming every cuarto is a clock',()=>{
  const tip=(input,model)=>correctionTip(model,compareAnswer(input,model));
  assert.match(tip('Son los tres y cuarto','Son las tres y cuarto'),/f[ée]minin pluriel.*las/);
  assert.match(tip('es las una','es la una'),/singulier/);
  assert.match(tip('Son las tres y media','Son las tres y cuarto'),/15 minutes/);
  assert.match(tip('estoy a Cali','estoy en Cali'),/estar en/);
  assert.equal(tip('son las tres y cuarto','son las tres y cuarto'),undefined);
  assert.equal(tip('yo como','son las tres'),undefined);
  assert.doesNotMatch(tip('un cuarto','el cuarto')||'',/minutes/);
});

test('one-off continuation follows the path without widening or rewriting exclusions',()=>{
  const row=(id,fresh=[],cooling=false)=>({id,fresh,pending:[],cooling});
  const rows=[row('prior',[1]),row('known'),row('excluded',[2]),row('cooling',[3],true),row('next',[4])];
  const excluded=Object.freeze(['excluded']);
  assert.equal(nextShelf(rows,rows[1],excluded),rows[4]);
  assert.equal(nextShelf(rows,rows[4],excluded),rows[0]);
  assert.equal(nextShelf(rows,rows[1],['prior','next','excluded']),undefined);
  assert.equal(nextShelf(rows,null,excluded),undefined);
});

test('show the queue connection only for the actual position',()=>{
  const row={cue:'Son ___ tres y cuarto.',target:'las'};
  for(const word of ['las','son las','son las tres y cuarto'])assert.ok(sharedExpression(word,row));
  for(const word of ['la','cuarto','y cuarto','alas',''])assert.ok(!sharedExpression(word,row));
});
