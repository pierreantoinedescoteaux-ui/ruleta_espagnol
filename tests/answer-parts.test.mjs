import test from 'node:test';
import assert from 'node:assert/strict';
import { applyTurn, assessTurn } from '../js/flow-feedback.js';
import { answerParts, applyParts, dialogueParts } from '../js/answer-parts.js';
import { examples } from '../js/free-engine.js';
import { packs } from '../js/free-data.js';
import { load, exportData, importData } from '../js/store.js';
import { evidenceFor, sprintReady, recordWord } from '../js/review.js';
import { keyFor } from '../js/stars.js';
import { sentenceCards } from '../js/sentence-memory.js';

const weekly='Yo salgo a correr los domingos, ¿y tú?';
const bottle='¿Dónde dejaste la botella de agua?';
function model(es,type='full'){
  const row=examples('run').find(r=>r.es===es);
  const card=packs.find(p=>p.id==='run').items.find(c=>c.es===row.headword);
  return {type,card,...type==='full'?{row}:{}};
}
test('weekly habit and bottle retain their own evidence across full sentences, recall and reload',()=>{
  for(const type of ['full','recall'])for(const [es,answer,key] of [
    [weekly,'yo siempre correr los domingos y tú','correr|pres|0'],
    [bottle,'¿Dónde dejo la botella de agua?','dejar|pret|1'],
  ]){
    const st=load(),task=model(es,type),result=assessTurn(task,answer);
    assert.equal(result.right,false);
    assert.equal(result.scope,'other');
    assert.equal(result.parts.changes.length,1);
    assert.equal(result.issue.kind,'verb');
    assert.equal(applyTurn(st,task,result),'miss');
    assert.equal(task.targetOutcome,'right');
    const copy=importData(exportData(st));
    assert.ok(sprintReady(copy,task.card));
    assert.equal(evidenceFor(copy,task.card).missed,false);
    assert.deepEqual(Object.keys(copy.items),[key]);
    assert.equal(copy.items[key].g,0);
    assert.equal(copy.items[key].n,1);
    assert.equal(st.dayCount,1);
    assert.ok(!JSON.stringify(copy).includes(answer));
  }
});

test('two wrong slots and two exact forms belong to separate review keys and one attempt',()=>{
  const task=model(bottle),st=load();
  const {row}=task;
  const es='Hoy corro y tú sales. '+row.es;
  task.row={...row,es,before:'Hoy corro y tú sales. '+row.before,
    forms:[{inf:'correr',tense:'pres',person:0},{inf:'salir',tense:'pres',person:1}]};
  const result=assessTurn(task,'Hoy corro y tú sales. ¿Dónde dejé el reloj?');
  assert.equal(result.parts.changes.length,2);
  assert.equal(applyTurn(st,task,result),'miss');
  assert.equal(st.wordReview[keyFor(task.card)].missed,true);
  assert.equal(st.items['dejar|pret|1'].g,0);
  assert.equal(st.items['salir|pres|1'].g,3);
  assert.equal(st.items['correr|pres|0'].g,3);
  assert.equal(st.dayCount,1);
  assert.equal(st.total,3);
  assert.ok(!JSON.stringify(st).includes('¿Dónde dejé el reloj?'));
});

test('a spelling slip schedules a lighter check even alongside a genuine verb error',()=>{
  const task=model(bottle),st=load();
  const answer='¿Dónde dejé la botellla de agua?';
  const result=assessTurn(task,answer);
  assert.deepEqual(result.parts.changes.map(c=>c.review),['error','slip']);
  applyTurn(st,task,result);
  assert.equal(task.targetOutcome,'self');
  assert.equal(st.items['dejar|pret|1'].g,0);
  assert.equal(st.wordReview[keyFor(task.card)].missed,false);
  assert.ok(st.wordReview[keyFor(task.card)].due>Date.now());
  assert.equal(sprintReady(st,task.card),false);
  assert.deepEqual(st.repairs.map(r=>r.target),['botella']);
  const water=sentenceCards(st,'el agua').find(c=>c.es==='el agua');
  // This cue means a flask (la gourde). A slip in a fixed expression
  // cannot demonstrate the standalone meaning of agua.
  assert.equal(evidenceFor(st,water).context,undefined);
  const single=model(bottle,'recall'),slip=load();
  applyTurn(slip,single,assessTurn(single,'la botellla de agua'));
  assert.equal(single.targetOutcome,'self');
  assert.equal(slip.wordReview[keyFor(single.card)].missed,false);
  assert.equal(sprintReady(slip,single.card),false);
});

test('the selected review can ignore one error, lighten another, and never grant a new success',()=>{
  const task=model(bottle),st=load();
  const result=assessTurn(task,'¿Dónde dejé el reloj?');
  const [form,target]=result.parts.changes;
  form.review='ignore';
  target.review='slip';
  applyTurn(st,task,result);
  assert.equal(task.targetOutcome,'self');
  assert.equal(st.total,0);
  assert.equal(sprintReady(st,task.card),false);
  assert.equal(st.wordReview[keyFor(task.card)].missed,false);
  const other=model(bottle),unknown=assessTurn(other,'¿Dónde está la botella de agua?');
  assert.ok(unknown.uncertain);
  assert.equal(unknown.parts.changes[0].review,'ignore');
  unknown.parts.changes[0].review='error';
  applyTurn(st,other,unknown);
  assert.deepEqual(Object.keys(st.items),['dejar|pret|1']);
  assert.equal(st.wordReview[keyFor(task.card)].missed,false);
});

test('paraphrases, changed polarity and ambiguous conjugations cannot manufacture a word or tense miss',()=>{
  for(const phrase of ['¿Dónde está la botella de agua?','No dejaste la botella de agua.','Es otra frase con la botella de agua.']){
    const st=load(),task=model(bottle);
    recordWord(st,task.card,'recalled');
    const prior=structuredClone(st.wordReview);
    const result=assessTurn(task,phrase);
    applyTurn(st,task,result,{self:result.uncertain});
    assert.deepEqual(st.wordReview,prior,phrase);
    assert.equal(st.total,0,phrase);
  }
  const ambiguous=answerParts({es:'Caminamos por el parque.'},'Caminar por el parque.');
  assert.ok(!ambiguous.clear);
  assert.equal(ambiguous.parts.find(p=>p.surface==='Caminamos').form,undefined);
});

test('dialogue comparison requires a unique line and cannot credit the partner or an assisted exact form',()=>{
  const st=load();
  const row=model(bottle).row;
  const turn={prompt:{es:'Yo corro.'},options:[row,{es:'No sé.'}],grammar:{inf:'dejar',tense:'pret',person:1}};
  const plan=dialogueParts(turn,'¿Dónde dejé la botella de agua?');
  assert.equal(plan.index,0);
  assert.equal(plan.clear,true);
  applyParts(st,plan,{dialogue:true});
  assert.deepEqual(Object.keys(st.items),['dejar|pret|1']);
  assert.equal(st.items['dejar|pret|1'].g,0);
  assert.deepEqual(st.wordReview,{});
  assert.equal(dialogueParts(turn,'Quizá puedo ir mañana.'),undefined);
  assert.equal(dialogueParts(turn,row.es),undefined);
  const ambiguous={options:[{es:'Corro al parque.'},{es:'Corres al parque.'}]};
  assert.equal(dialogueParts(ambiguous,'Correr al parque.'),undefined);
  const assisted=load();
  const task=model(bottle);
  applyTurn(assisted,task,assessTurn(task,'¿Dónde dejar la botella de agua?'),{assisted:true});
  assert.ok(!sprintReady(assisted,task.card));
});
