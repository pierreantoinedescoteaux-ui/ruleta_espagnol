import test from 'node:test';
import assert from 'node:assert/strict';
import { queueRepair,validRepairs,repairModel } from '../js/repairs.js';
import { compareAnswer } from '../js/correction.js';
import { importData,exportData,load } from '../js/store.js';
import { recoverRepairs, mistakes } from '../js/mistakes.js';
import { recordWord } from '../js/review.js';
import { uniqueCards } from '../js/catalog.js';
import { assessTurn, applyTurn } from '../js/flow-feedback.js';
import { practicePack } from '../js/group-practice.js';
import { facets } from '../js/taxonomy.js';

test('Only the missing word and authored context survive a backup',()=>{
  const st={repairs:[],items:{}};
  for(const [expected,attempt] of [['Corro con el club de Cali.', 'Corro con el de Cali.'],['Me gusta el café.', 'Me gusta el cafe.'],['Estoy cerca del agua.', 'Estoy cerrca del agua.']]){
    const result=compareAnswer(attempt,expected);
    assert.ok(queueRepair(st,expected,result));
    assert.equal(queueRepair(st,expected,result),false);
  }
  assert.deepEqual(importData(exportData(st)).repairs, [
    {target:'cerca',cue:'Estoy ___ del agua.'},{target:'café',cue:'Me gusta el ___.'},
    {target:'club',cue:'Corro con el ___ de Cali.'}]);
  assert.equal(validRepairs([{target:'club',cue:'el ___',transcript:'x'}]),false);
  assert.throws(()=>importData(exportData({...st,repairs:[{}]})));
});
test('Single words and unclear mistakes stay out of the cloze queue',()=>{
  const st={repairs:[]};
  for(const [expected,attempt] of [['club','clib'],['Hay un club de salsa','Voy al café'],['Hola, Sara','Hola Sara']]){
    assert.equal(queueRepair(st,expected,compareAnswer(attempt,expected)),false);
  }
  assert.equal(load().settings.autoMic,true);
});


test('No vocabulary recall across the catalog creates a second, contextless blank',()=>{
  const st=load();
  for(const card of uniqueCards){
    const task={type:'recall',card};
    applyTurn(st,task,assessTurn(task,card.es+'x'));
    assert.equal(st.repairs.length,0,card.es);
  }
  for(const es of ['la máquina','el club','las pesas','una silla']){
    const typo=compareAnswer(es+'x',es);
    assert.ok(typo.expectedWord);
    assert.equal(queueRepair(st,es,typo,'Une traduction'),false);
  }
});
test('Restore old bilingual prompts once, keep future reviews and never guess a meaning',()=>{
  const st=load(), card=uniqueCards.find(c=>c.es==='la máquina');
  const legacy={target:'máquina',cue:'la ___'};
  recordWord(st,card,'help');
  const before=structuredClone(st.wordReview);
  st.repairs=[legacy,{target:'máquina',cue:'¿Está libre esta ___?'},{target:'sombrerito',cue:'mi ___'}];
  assert.ok(recoverRepairs(st));
  assert.deepEqual(st.wordReview,before);
  assert.deepEqual(mistakes(st).words,[card]);
  assert.deepEqual(st.repairs,[{target:'máquina',cue:'¿Está libre esta ___?',fr:card.translation},{target:'sombrerito',cue:'mi ___'}]);
  assert.equal(recoverRepairs(st),false);
  recordWord(st,card,'recalled');
  st.repairs=[legacy];
  recoverRepairs(st);
  assert.equal(mistakes(st).total,0);
  const empty=load();
  empty.repairs=[legacy];
  recoverRepairs(empty);
  assert.deepEqual(mistakes(empty).words,[card]);
});
test('Sentence repairs keep the original French prompt across practice packs and backups',()=>{
  const st=load(), covered=new Set();
  for(const facet of facets){
    for(const row of practicePack(facet,'facet-'+facet.id).rows){
      const token=Array.from(row.es.matchAll(/[\p{L}\p{N}][\p{L}\p{M}\p{N}]*/gu)).at(-1);
      if(!token)continue;
      const attempt=row.es.slice(0,token.index)+token[0]+'x'+row.es.slice(token.index+token[0].length);
      if(!queueRepair(st,row.es,compareAnswer(attempt,row.es),row.fr))continue;
      const saved=st.repairs[0];
      assert.equal(repairModel(saved),row.es);
      assert.ok(saved.fr,row.es);
      assert.equal(saved.fr,row.fr.trim());
      covered.add(facet.id);
    }
  }
  assert.ok(covered.size>100);
  assert.deepEqual(importData(exportData(st)).repairs,st.repairs);
  for(const fr of ['',null,false,' '.repeat(501)])assert.equal(validRepairs([{...st.repairs[0],fr}]),false);
});
