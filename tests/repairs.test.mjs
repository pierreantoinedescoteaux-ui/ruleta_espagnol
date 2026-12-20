import test from 'node:test';
import assert from 'node:assert/strict';
import { queueRepair,validRepairs } from '../js/repairs.js';
import { compareAnswer } from '../js/correction.js';
import { importData,exportData,load } from '../js/store.js';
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
