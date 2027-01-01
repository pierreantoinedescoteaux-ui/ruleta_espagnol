import test from 'node:test';
import assert from 'node:assert/strict';
import { load, importData, exportData } from '../js/store.js';
import { decomposition } from '../js/word-senses.js';
import { keyFor } from '../js/stars.js';
import { trackPart } from '../js/part-practice.js';
import { validRepairs, repairModel } from '../js/repairs.js';
import { recallResult } from '../js/correction.js';
import { applyTurn, assessTurn } from '../js/flow-feedback.js';
import { packs } from '../js/free-data.js';
import { variations } from '../js/free-engine.js';

const card=packs.find(p=>p.id==='run').items.find(c=>c.es==='en el grupo de corredores');
const wrong='en el grupo de runners';
function attempt(st,text=wrong,options={},item=card){
  const result=recallResult(text,item);
  trackPart(st,{type:'recall',card:item},result,options);
  return result.partPractice;
}

test('the same identifiable error isolates only the reviewed word at the configured threshold',()=>{
  for(const threshold of [2,3,4]){
    const st=load(),repairs=new Set();
    st.settings.reviewMisses=threshold;
    for(let i=1;i<threshold;i++)assert.equal(attempt(st,wrong,{repairs}),undefined);
    assert.equal(repairs.size,0);
    const copy=importData(exportData(st));
    const {repair,meaning}=attempt(copy,'en el grupo de corredor',{repairs});
    assert.equal(meaning,'coureurs');
    assert.deepEqual(repair,{target:'corredores',cue:'en el grupo de ___',fr:card.fr,misses:threshold});
    assert.equal(repairModel(repair),card.es);
    assert.deepEqual([...repairs],[repair]);
    assert.deepEqual(copy.wordReview,{});
    assert.deepEqual(copy.items,{});
    assert.doesNotMatch(JSON.stringify(copy.repairs),/runners/);
    assert.equal(attempt(copy,card.es),undefined);
    assert.equal(attempt(copy),undefined);
  }
});

test('a slip, skipped answer, assisted attempt or ambiguous change cannot trigger isolation',()=>{
  const st=load();
  for(const text of ['',card.es+'x','en la casa de runners','en el grupo de nadie','en el grupo de corredores más']){
    assert.equal(attempt(st,text),undefined);
  }
  for(const option of [{assisted:true},{self:true}])attempt(st,wrong,option);
  for(const [es,answer] of [['en el banco','en el grupo'],['la máquina','la casa'],
    ['de dónde','de semana'],['en la clasificación','en la casa'],
    ['el grupo y el grupo','el grupo y el otro'],['en el grupo de nopalitos','en el grupo de amigos']]){
    attempt(st,answer,{}, {es,fr:'Exemple'});
  }
  assert.deepEqual(st.repairs,[]);
  assert.equal(attempt(st),undefined);
  assert.equal(attempt(st,'en el grupo de').meaning,'coureurs');
  assert.equal(attempt({}),undefined);
});

test('free practice schedules only the failed meaning when the expression has reviewed links',()=>{
  const st=load(), task={type:'recall',card};
  for(let i=0;i<2;i++){
    const result=assessTurn(task,wrong);
    assert.equal(applyTurn(st,task,result),'miss');
    assert.equal(result.partPractice?.meaning,i?'coureurs':undefined);
  }
  assert.equal(st.repairs.length,1);
  assert.equal(Object.values(st.wordReview).filter(r=>r.missed).length,1);
  const runner=decomposition(card).parts.at(-1).card;
  assert.equal(runner.fr,'le coureur');
  assert.equal(st.wordReview[keyFor(runner)]?.errors,2);
  assert.equal(st.wordReview[keyFor(card)],undefined);
  assert.deepEqual(st.items,{});
});

test('a full-sentence paraphrase must be explicitly reviewed before it counts',()=>{
  const row=variations('run').find(r=>r.answer===card.es);
  const task={type:'full',row,card}, st=load();
  const phrase=row.es.replace('corredores','runners');
  const ask=()=>assessTurn(task,phrase);
  const result=ask();
  assert.ok(result.uncertain);
  trackPart(st,task,result);
  assert.deepEqual(st.repairs,[]);
  for(let i=0;i<2;i++){
    const review=ask();
    review.parts.changes[0].review='error';
    trackPart(st,task,review);
    assert.equal(review.partPractice?.meaning,i?'coureurs':undefined);
  }
  assert.equal(st.repairs.length,1);
  assert.equal(repairModel(st.repairs[0]),row.es);
  assert.deepEqual(st.items,{});
});

test('repair rows retain their legacy shape and reject out-of-range counters or private text',()=>{
  const row={target:'corredores',cue:'en el grupo de ___'};
  assert.ok(validRepairs([row]));
  assert.ok(validRepairs([{...row,misses:4}]));
  for(const misses of [0,5,2.5,null,'2'])assert.equal(validRepairs([{...row,misses}]),false);
  assert.equal(validRepairs([{...row,misses:2,attempt:'secret'}]),false);
});
