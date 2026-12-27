import test from 'node:test';
import assert from 'node:assert/strict';
import { load, exportData, importData } from '../js/store.js';
import { keyFor } from '../js/stars.js';
import { uniqueCards } from '../js/catalog.js';
import { exampleLines } from '../js/group-practice.js';
import { applyTurn, assessTurn, unknownAnswer } from '../js/flow-feedback.js';
import { answerParts, dialogueParts, applyParts } from '../js/answer-parts.js';
import { evidenceFor, recordWord } from '../js/review.js';
import { memorySnapshot } from '../js/memory.js';
import { personalPair, contrastNote, rememberChoice } from '../js/similar.js';
import { catalogVerbs, resolveVerb } from '../js/verb-roster.js';
import { TENSES } from '../js/verbs.js';
import { conjugate } from '../js/conjugate.js';

const card=es=>uniqueCards.find(c=>c.es===es);
const taskFor=es=>({type:'full',card:card(es),row:exampleLines([card(es)])[0]});
const key=es=>keyFor(card(es));
const pair=st=>personalPair(st,memorySnapshot(st).inventory);
const copy=st=>importData(exportData(st));
const wrong='¿Cuándo llegas a Cali?';

test('a real contrast survives recall, sentence and dialogue even across distant spellings',()=>{
  for(const type of ['recall','full','dialogue']){
    const st=load(),task=taskFor('cuándo');
    if(type==='dialogue'){
      const plan=dialogueParts({target:0,options:[{es:task.row.es,fr:task.row.fr}]},wrong,st);
      assert.equal(plan.clear,true);
      applyParts(st,plan,{dialogue:true});
    }else{
      if(type==='recall')delete task.row;
      task.type=type;
      const r=assessTurn(task,wrong,st);
      assert.match(r.note,/llegar = arriver .* volver = revenir/);
      applyTurn(st,task,r);
      assert.equal(task.targetOutcome,'right');
      assert.equal(evidenceFor(st,card('cuándo')).sentenceRun,1);
    }
    assert.deepEqual(st.items,{});
    assert.equal(st.wordReview[key('volver')].errors,1);
    assert.equal(st.wordReview[key('llegar')],undefined);
    assert.deepEqual(st.confusions,[[key('volver'),key('llegar')]]);
    const after=copy(st);
    assert.deepEqual(pair(after).cards.map(c=>c.es),['volver','llegar']);
    assert.equal(contrastNote('llegar','volver'),undefined);
    for(let i=0;i<3;i++)recordWord(after,card('volver'),'recalled');
    assert.equal(pair(after),undefined);
  }
});

test('a missing acute accent alongside another mistake never creates a repair or a second miss',()=>{
  for(const text of ['Cuando llegas a Cali','Cuando vuelvo a Cali']){
    const st=load(),task=taskFor('cuándo');
    const r=assessTurn(task,text,st);
    unknownAnswer(r);
    applyTurn(st,task,r);
    assert.equal(st.repairs.length,0);
    assert.ok(!evidenceFor(st,task.card).missed);
    assert.equal(st.wordReview[key('cuándo')]?.level||0,0);
    if(text.includes('llegas'))assert.equal(st.wordReview[key('volver')].errors,1);
    else assert.equal(st.items['volver|pres|1'].g,0);
  }
});

test('a wrong ending on an inflected vocabulary example repairs its form only',()=>{
  for(const type of ['full','recall'])for(const answer of ['Abres','Abrí','Abrir']){
    const st=load(),task=taskFor('abrir');
    task.type=type;
    if(type==='recall')delete task.row;
    const r=assessTurn(task,answer+' la puerta.',st);
    assert.equal(r.parts?.target?.form?.inf,'abrir',type);
    assert.equal(r.issue.kind,'verb');
    applyTurn(st,task,r);
    assert.equal(st.items['abrir|pres|0'].g,0);
    assert.equal(task.targetOutcome,'self');
    assert.equal(st.wordReview[key('abrir')],undefined);
    assert.deepEqual(st.confusions,[]);
  }
});

test('same slot, different infinitive repairs the lexical sense across a card and dialogue',()=>{
  for(const dialogue of [false,true]){
    const st=load(),task=taskFor('abrir'),text='Cierro la puerta.';
    if(dialogue){
      const plan=dialogueParts({options:[task.row],target:0},text,st);
      assert.equal(plan.clear,true);
      applyParts(st,plan,{dialogue:true});
    }else{
      const r=assessTurn(task,text,st);
      assert.equal(r.parts.target.swap.kind,'word');
      applyTurn(st,task,r);
      assert.equal(task.targetOutcome,'miss');
    }
    assert.deepEqual(st.items,{});
    assert.equal(st.wordReview[key('abrir')].errors,1);
    assert.equal(st.wordReview[key('cerrar')],undefined);
    assert.deepEqual(st.confusions,[[key('abrir'),key('cerrar')]]);
  }
});

test('explicit meaning correction and a previous hint both protect the conjugation',()=>{
  for(const mode of ['meaning','hint']){
    const st=load(),task=taskFor('cuándo');
    const r=assessTurn(task,'Cuándo a Cali',st);
    const part=r.parts.changes[0];
    if(mode==='hint'){
      task.helped=new Set([key('volver')]);
      recordWord(st,card('volver'),'help');
    }else part.review='meaning';
    applyTurn(st,task,r);
    assert.deepEqual(st.items,{});
    assert.equal(st.wordReview[key('volver')].errors,mode==='hint'?0:1);
    assert.equal(task.targetOutcome,'right');
  }
});

test('never manufacture pairs from synonyms, prose, ambiguous forms or assisted answers',()=>{
  for(const text of ['¿Cuándo regresas a Cali?','¿Cuándo no llegas a Cali?',wrong]){
    const st=load(),task=taskFor('cuándo');
    applyTurn(st,task,assessTurn(task,text,st),{assisted:text===wrong});
    assert.deepEqual(st.confusions,[]);
  }
  const st=load();
  assert.equal(rememberChoice(st,card('volver'),'regresar'),undefined);
  assert.equal(rememberChoice(st,card('volver'),'llegar tarde'),undefined);
  assert.equal(rememberChoice(st,card('volver'),'el perro'),undefined);
  const row={es:'Caminamos por el parque.',answer:'Caminamos',headword:'caminar'};
  assert.equal(answerParts(row,'Caminar por el parque.',card('caminar')).target.form,undefined);
});

test('audit all uniquely conjugated vocabulary prompts and avoid borrowing form successes',t=>{
  const verbs=uniqueCards.filter(c=>catalogVerbs.some(v=>v.inf===c.es));
  const rows=exampleLines(verbs);
  let covered=0;
  for(const row of rows){
    const c=verbs.find(c=>keyFor(c)===row.sense),v=resolveVerb(c.es,c);
    if(!v || c.es===row.answer.toLowerCase())continue;
    const cells=Object.keys(TENSES).flatMap(tense=>conjugate(v,tense).flatMap((form,person)=>
      form===row.answer.toLowerCase()?[{inf:v.inf,tense,person}]:[]));
    if(cells.length!==1)continue;
    const text=row.before+c.es+row.after;
    const p=answerParts(row,text,c);
    if(!p?.target)continue;
    assert.deepEqual(p.target.form,cells[0],row.es);
    const st=load();
    applyParts(st,answerParts(row,row.es,c));
    assert.deepEqual(st.items,{},row.es);
    covered++;
  }
  assert.ok(covered>=60);
  t.diagnostic(covered+' uniquely attributable inflected examples');
});

test('a shifted sentence cannot create a cascade of missed words or guessed conjugations',()=>{
  for(const answer of ['¿Por qué llegas a Cali?', '¿Cuándo quieres ir a Cali?']){
    const task=taskFor('cuándo'),st=load();
    const result=assessTurn(task,answer,st);
    applyTurn(st,task,unknownAnswer(result));
    assert.deepEqual(st.items,{});
    assert.ok(Object.keys(st.wordReview).every(k=>k===key('cuándo')));
    assert.deepEqual(st.confusions,[]);
  }
});

test('record real confusions for short verbs and same-category vocabulary only',()=>{
  for(const [target,other] of [['volver','ir'],['azul','morado'],['veinte','treinta']]){
    const st=load(),task={type:'recall',card:card(target)};
    assert.ok(task.card,target);
    applyTurn(st,task,assessTurn(task,other,st));
    assert.deepEqual(st.confusions,[[key(target),key(other)]]);
    assert.deepEqual(pair(st).cards.map(c=>c.es),[target,other]);
  }
});

test('selecting a different role in a dialogue records only the selected target',()=>{
  for(const choice of ['ignore','error','meaning']){
    const st=load(),row=taskFor('abrir').row;
    const plan=dialogueParts({options:[row],target:0},'Abres la puerta.',st);
    assert.equal(plan.changes[0].meaning.es,'abrir');
    plan.changes[0].review=choice;
    applyParts(st,plan,{dialogue:true});
    assert.deepEqual(Object.keys(st.items),choice==='error'?['abrir|pres|0']:[]);
    assert.deepEqual(Object.keys(st.wordReview),choice==='meaning'?[key('abrir')]:[]);
    assert.deepEqual(st.confusions,[]);
  }
});

test('missing stress that coincides with another person does not create a second penalty',()=>{
  const st=load(),row={es:'Ayer llegó a Cali.',answer:'Ayer',headword:'ayer',before:'',after:' llegó a Cali.',
    options:['Ayer','Hoy'],fr:'Hier il est arrivé à Cali.'};
  const task={type:'full',row,card:card('ayer')};
  const answer='Hoy llego a Cali.';
  const r=assessTurn(task,answer,st);
  applyTurn(st,task,r);
  assert.deepEqual(st.items,{});
  assert.equal(st.wordReview[key('ayer')].errors,1);
  assert.ok(!st.repairs.some(x=>x.target==='llegó'));
  const dialogue=load(),plan=dialogueParts({options:[row],target:0},answer,dialogue);
  assert.equal(plan.changes.find(p=>p.surface==='llegó').review,'ignore');
  applyParts(dialogue,plan,{dialogue:true});
  assert.deepEqual(dialogue.items,{});
});

test('only the swapped verb is highlighted when an acute is missing elsewhere',async()=>{
  const {correctionRanges}=await import('../js/correction.js');
  for(const text of ['Cuando llegas a Cali','¿Cuándo llegas a Cali?'.normalize('NFD')]){
    const task=taskFor('cuándo'),r=assessTurn(task,text,load());
    const {inputRange,expectedRange}=correctionRanges(text,r.expected,r.parts);
    assert.equal(text.slice(...inputRange),'llegas');
    assert.equal(r.expected.slice(...expectedRange),'vuelves');
  }
});
