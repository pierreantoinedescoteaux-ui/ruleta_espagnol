import test from 'node:test';
import assert from 'node:assert/strict';
import { assessTurn, applyTurn } from '../js/flow-feedback.js';
import { createFlow } from '../js/flow.js';
import { load, importData, exportData, itemKey } from '../js/store.js';
import { sprintReady, evidenceFor } from '../js/review.js';
import { packs } from '../js/free-data.js';
import { examples, variations } from '../js/free-engine.js';

const row=variations('run').find(r=>r.es==='Ayer caminé por la orilla del río con Ana.');
const card=packs[0].items.find(c=>c.es===row.headword);
const task=()=>({type:'full',row,card});

test('assistance, recognition, and self validation cannot promote a word or a form',()=>{
  const st=load();
  for(const type of ['words','recall']){
    const t={type,card};
    assert.equal(applyTurn(st,t,assessTurn(t,card.es),{assisted:true}),'help');
    assert.equal(sprintReady(st,card),false);
  }
  const t=task(),other=assessTurn(t,'Ana y yo fuimos a pasear.');
  assert.ok(other.uncertain);
  assert.equal(applyTurn(st,t,other,{self:true}),'self');
  assert.deepEqual(st.repairs,[]);
  assert.equal(applyTurn(st,task(),assessTurn(task(),row.es),{assisted:true}),'help');
  assert.equal(st.total,0);
  const recall={type:'recall',card};
  assert.equal(applyTurn(st,recall,assessTurn(recall,card.es)),'right');
  assert.equal(sprintReady(st,card),true);
  assert.equal(applyTurn(st,task(),assessTurn(task(),row.es)),'right');
  assert.equal(st.items[itemKey(row.inf,row.tense,row.person)].n,1);
});

test('an isolated error away from the verb schedules its own repair and spares the form',()=>{
  const st=load(),t=task();
  const supporting=assessTurn(t,row.es.replace('río','rio'));
  assert.equal(supporting.amber,true);
  assert.equal(applyTurn(st,t,supporting),'right');
  assert.equal(st.items[itemKey(row.inf,row.tense,row.person)].n,1);
  assert.equal(st.repairs[0].target,'río');
  const v=task();
  const accent=assessTurn(v,row.es.replace('caminé','camine'));
  assert.equal(accent.amber,true);
  assert.equal(applyTurn(st,v,accent),'right');
  assert.equal(v.skipForm,true);
  assert.equal(st.items[itemKey(row.inf,row.tense,row.person)].n,1);
  assert.equal(st.repairs[0].target,'caminé');
  assert.equal(st.total,1);
});

test('flow evidence round-trips and rejects invalid counts',()=>{
  const st=load(),flow=createFlow('run',st);
  flow.record(flow.next('talk'),'self');
  assert.deepEqual(importData(exportData(st)).flowSkills,st.flowSkills);
  st.flowSkills['talk|run'].self=-1;
  assert.throws(()=>importData(exportData(st)),/pratique/);
  delete st.flowSkills;
  assert.deepEqual(importData(exportData(st)).flowSkills,{});
});

function sentence(id,model) {
  const row=examples(id).find(r=>r.es===model);
  const card=packs.find(pack=>pack.id===id).items.find(c=>c.es===row.headword);
  return {type:'full',row,card};
}

test('reviewed alternatives preserve the target and bypass repairs only in meaning exercises',()=>{
  for (const [id,model,answer] of [
    ['coffee','¿Volvemos el sábado?','¿Regresamos el sábado?'],
    ['run','¿Cómo te encuentro en Strava?','¿Cómo te busco en Strava?'],
  ]) {
    const st=load(), t=sentence(id,model), result=assessTurn(t,answer);
    assert.equal(result.expected,answer);
    assert.equal(applyTurn(st,t,result),'right');
    assert.equal(sprintReady(st,t.card),true);
    assert.deepEqual(st.repairs,[]);
  }
  const strict=task();
  strict.row={...row,alternatives:[row.es.replace('caminé','anduve')]};
  const result=assessTurn(strict,strict.row.alternatives[0]);
  assert.equal(result.uncertain,false);
  // R177 supersedes the old form penalty. The requested verb was absent,
  // but both are valid first-person preterites for the French cue marcher.
  const st=load();
  assert.equal(applyTurn(st,strict,result),'miss');
  assert.equal(strict.skipForm,true);
  assert.deepEqual(st.items,{});
  assert.ok(Object.values(st.wordReview).every(r=>!r.missed));
  assert.ok(!Object.keys(st.wordReview).some(k=>/andar|caminar/.test(k)));
  assert.equal(st.wordReview['["ayer","hier"]'].level,1);
});

test('unreviewed word substitutions and rephrasings can be compared without attributing a miss',()=>{
  for (const answer of ['¿Retornamos el sábado?', '¿Volvemos el finde?', '¿Y si volvemos el sábado?']) {
    const st=load(), t=sentence('coffee','¿Volvemos el sábado?');
    const result=assessTurn(t,answer);
    assert.equal(result.uncertain,true,answer);
    assert.equal(applyTurn(st,t,result,{self:true}),'self');
    assert.equal(t.targetOutcome,'self');
    assert.deepEqual(st.wordReview,{});
    assert.deepEqual(st.repairs,[]);
  }
});

test('meaning reversals never award retrieval and real omissions still get a correction',()=>{
  const st=load(), t=sentence('coffee','¿Volvemos el sábado?');
  const result=assessTurn(t,'¿No volvemos el sábado?');
  assert.equal(result.right,false);
  assert.equal(applyTurn(st,t,result),'miss');
  assert.equal(t.targetOutcome,'self');
  assert.equal(sprintReady(st,t.card),false);

  const negative=sentence('run','Hoy no traje los tenis de correr.');
  const omitted=assessTurn(negative,'Hoy traje los tenis de correr.');
  assert.equal(omitted.comparison.kind,'missing');
  assert.equal(omitted.comparison.status,'close');
  assert.equal(applyTurn(st,negative,omitted),'miss');
  assert.equal(negative.targetOutcome,'self');
  assert.equal(negative.skipForm,true);
  assert.equal(st.repairs[0].target,'no');
  assert.equal(st.total,0);
});

const red={id:'test.rojo',es:'rojo',fr:'rouge'};
function shoes() {
  const t=sentence('run','¿Dónde dejaste los tenis de correr?');
  t.row={...t.row,es:'¿Dónde dejaste los tenis de correr rojos?',after:' rojos?',
    support:[{surface:'rojos',card:red,forms:['rojo','roja','rojas'],contrasts:['azules','negros']}]};
  return t;
}

test('a supporting color error corrects the whole phrase while preserving verified shoe recall',()=>{
  for (const assisted of [false,true]) {
    const st=load(), t=shoes(), result=assessTurn(t,t.row.es.replace('rojos','azules'));
    assert.equal(result.uncertain,false);
    assert.equal(result.supportError,'word');
    assert.equal(result.amber,true);
    assert.equal(applyTurn(st,t,result,{assisted}),assisted?'help':'right');
    assert.equal(t.targetOutcome,assisted?'help':'right');
    assert.equal(sprintReady(st,t.card),!assisted);
    assert.equal(st.wordReview[red.id].missed,true);
    assert.equal(st.repairs[0].target,'rojos');
    assert.equal(st.total,0);
  }
});

test('missing agreement corrects the form only and never marks the color unknown',()=>{
  const st=load(), t=shoes(), result=assessTurn(t,t.row.es.replace('rojos','rojo'));
  assert.equal(result.supportError,'agreement');
  assert.equal(result.amber,true);
  assert.equal(applyTurn(st,t,result),'right');
  assert.equal(t.targetOutcome,'right');
  assert.equal(evidenceFor(st,red).recognized,true);
  assert.equal(st.wordReview[red.id].missed,false);
  assert.equal(sprintReady(st,red),false);
  assert.equal(st.repairs[0].target,'rojos');
});

test('unknown support cannot prove a target and the same color tested directly gets a real miss',()=>{
  const st=load(), t=shoes();
  const result=assessTurn(t,t.row.es.replace('rojos','nuevos'));
  assert.equal(result.uncertain,true);
  assert.equal(applyTurn(st,t,result),'miss');
  assert.equal(t.targetOutcome,'self');
  assert.ok(Object.values(st.wordReview).every(r=>!r.missed));
  assert.ok(!Object.keys(st.wordReview).some(k=>/tenis|rojo/.test(k)));
  const direct={type:'full',card:red,row:{es:'El carro es rojo.',before:'El carro es ',answer:'rojo',
    after:'.',options:['rojo','azul','verde','negro']}};
  const wrong=assessTurn(direct,'El carro es azul.');
  assert.equal(wrong.uncertain,false);
  assert.equal(applyTurn(st,direct,wrong),'miss');
  assert.equal(direct.targetOutcome,'miss');
  assert.equal(st.wordReview[red.id].missed,true);
});

test('every reviewed equipment and injury contrast reaches its own global review card',()=>{
  const rows=variations('run').filter(r=>r.support);
  assert.ok(rows.some(r=>r.es==='¿Me prestas los tenis de correr rojos?'));
  assert.ok(rows.some(r=>r.es==='Me duele la rodilla. ¿Podemos caminar?'));
  for (const row of rows) for (const support of row.support) {
    const card=packs.find(p=>p.id==='run').items.find(item=>item.es===row.headword);
    for (const [kind,replacements] of [['word',support.contrasts],['agreement',support.forms]]) {
      for (const replacement of replacements) {
        const st=load(), t={type:'full',row,card};
        const changed=row.es.replace(support.surface,replacement);
        const result=assessTurn(t,changed);
        assert.equal(result.supportError,kind,changed);
        assert.equal(result.amber,true);
        assert.equal(applyTurn(st,t,result),'right');
        assert.equal(t.targetOutcome,'right');
        assert.equal(sprintReady(st,t.card),true);
        assert.equal(!!evidenceFor(st,support.card).missed,kind==='word');
        assert.equal(sprintReady(st,support.card),false);
      }
    }
  }
});

test('a choice that changes the primary, or an assist on a correct model, cannot unlock Sprint',()=>{
  for (const assisted of [true,false]) {
    const t=shoes(), st=load();
    const answer=assisted?t.row.es:t.row.es.replace(t.row.answer,'el reloj');
    const result=assessTurn(t,answer);
    assert.equal(applyTurn(st,t,result,{assisted}),assisted?'help':'miss');
    assert.equal(t.targetOutcome,assisted?'help':'miss');
    assert.equal(sprintReady(st,t.card),false);
    assert.equal(st.wordReview[red.id]?.level,assisted?undefined:1);
    assert.equal(sprintReady(st,red),false);
  }
});

test('correct verb with one supporting noun error passes in amber, with a focused repair',()=>{
  for(const correction of ['lago','', 'riyo']){
    const t=task(), st=load();
    const result=assessTurn(t,row.es.replace('río',correction));
    assert.equal(result.amber,true);
    assert.equal(result.right,true);
    assert.equal(applyTurn(st,t,result),'right');
    assert.equal(st.items[itemKey('caminar','pret',0)].g,3);
    assert.deepEqual(st.repairs.map(r=>r.target),['río']);
    assert.equal(st.wordReview['["ayer","hier"]'].level,1);
    assert.ok(Object.values(st.wordReview).every(r=>!r.missed));
    assert.ok(!Object.keys(st.wordReview).some(k=>k.includes('río')));
  }
  for(const answer of ['Ayer no caminé por la orilla del río con Ana.',
    'Ayer caminé por la orilla del nadie con Ana.',row.es.replace('por','a'),
    row.es.replace('caminé','caminamos'),row.es.replace('Ayer','Mañana')]){
    assert.equal(assessTurn(task(),answer).right,false,answer);
  }
});

test('word recall accepts a verified article, while corrected articles stay out of Sprint',()=>{
  const st=load(), card={es:'castillo',fr:'château',pos:'Nom'}, t={type:'recall',card};
  const corrected=assessTurn(t,'la castillo');
  assert.equal(corrected.expected,'el castillo');
  assert.equal(corrected.amber,true);
  assert.equal(applyTurn(st,t,corrected),'right');
  assert.equal(t.targetOutcome,'self');
  assert.equal(sprintReady(st,card),false);
  assert.equal(evidenceFor(st,card).recognized,true);
  assert.equal(st.repairs.length,0);
  const next={type:'recall',card};
  const accepted=assessTurn(next,'el castillo');
  assert.equal(accepted.comparison.exact,true);
  applyTurn(st,next,accepted);
  assert.equal(sprintReady(st,card),true);
  assert.equal(assessTurn({type:'words',card},'la castillo').right,false);
});
