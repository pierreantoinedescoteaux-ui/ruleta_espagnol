import test from 'node:test';
import assert from 'node:assert/strict';
import { uniqueCards } from '../js/catalog.js';
import { wordParts } from '../js/word-parts.js';
import { keyFor } from '../js/stars.js';
import { load, exportData, importData } from '../js/store.js';
import { evidenceFor, recordWord } from '../js/review.js';
import { compareAnswer, correctionRanges } from '../js/correction.js';
import { assessTurn, applyTurn, unknownAnswer } from '../js/flow-feedback.js';
import { answerParts, dialogueParts, applyParts, observeMatches, reviewAnswer } from '../js/answer-parts.js';

const find=es=>uniqueCards.find(c=>c.es===es);
const clock=find('son las tres y cuarto');
const [frame,hour,quarter]=wordParts(clock);
const missed=st=>Object.keys(st.wordReview).filter(k=>st.wordReview[k].missed);

test('an article in the clock model keeps its own offsets, prompt and review across reload',()=>{
  for(const type of ['recall','gap'])for(const article of ['los','la','']){
    const task={type,card:clock,...type==='gap' && {produced:true,row:{answer:clock.es}}};
    const st=load(),repairs=new Set();
    recordWord(st,clock,'recalled');
    const previous=structuredClone(st.wordReview[keyFor(clock)]);
    const text='Son '+article+' tres y cuarto.';
    const result=assessTurn(task,text,st);
    assert.equal(result.right,false);
    assert.equal(applyTurn(st,task,result,{repairs}),'miss');
    const copy=importData(exportData(st));
    assert.deepEqual(copy.wordReview[keyFor(clock)],previous);
    assert.equal(task.targetOutcome,'self');
    assert.deepEqual(missed(copy),[keyFor(frame)]);
    assert.equal(evidenceFor(copy,hour).context,1);
    assert.equal(evidenceFor(copy,quarter).context,1);
    assert.equal(evidenceFor(copy,find('el cuarto')).context,undefined);
    assert.equal(evidenceFor(copy,find('ser')).context,undefined);
    assert.deepEqual([...repairs],[{target:'las',cue:'son ___ tres y cuarto',fr:clock.fr,misses:1}]);
    assert.deepEqual(copy.repairs,[...repairs]);
    const ranges=correctionRanges(text,clock.es,result.parts);
    assert.equal(text.slice(...ranges.inputRange),article);
    assert.equal(clock.es.slice(...ranges.expectedRange),'las');
  }
});

test('one missed or changed time word in a complete example preserves all other time components',()=>{
  for(const type of ['full','recall'])for(const [text,wrong,token] of [
    ['Ya son los tres y cuarto.',frame,'las'],
    ['Ya son tres y cuarto.',frame,'las'],
    ['Ya son las tres y.',quarter,'cuarto'],
    ['Ya son las tres y media.',quarter,'cuarto'],
    ['Ya son las dos y cuarto.',hour,'tres']
  ]){
    const st=load();
    const row={answer:clock.es,es:clock.example,fr:clock.translation,before:'Ya ',after:'.'};
    const task={type,card:clock,...type==='full' && {row}};
    const result=assessTurn(task,text,st);
    if(result.uncertain)unknownAnswer(result);
    assert.equal(applyTurn(st,task,result),'miss',text);
    assert.deepEqual(missed(st),[keyFor(wrong)],text);
    assert.equal(task.targetOutcome,'self');
    assert.equal(st.wordReview[keyFor(clock)],undefined);
    for(const c of wordParts(clock))if(c!==wrong)assert.equal(evidenceFor(st,c).context,1,text+' · '+c.es);
    assert.deepEqual(st.repairs.map(r=>r.target),[token]);
  }
});

test('a dialogue can repair one word without interpreting cuarto as a room or double counting the hour',()=>{
  for(const text of ['Son los tres y cuarto.', 'Son las tres y media.']){
    const st=load(),turn={target:0,options:[{es:'Son las tres y cuarto.',fr:clock.fr}]};
    const plan=dialogueParts(turn,text,st);
    assert.ok(plan.aligned);
    const [change]=plan.changes;
    const wrong=text.includes('los')?frame:quarter;
    assert.equal(change.component,wrong);
    change.review='error';
    applyParts(st,plan,{dialogue:true});
    observeMatches(st,plan,text);
    assert.deepEqual(missed(st),[keyFor(wrong)]);
    assert.equal(evidenceFor(st,wrong).context,undefined);
    for(const c of wordParts(clock))if(c!==wrong)assert.equal(evidenceFor(st,c).context,1);
    assert.equal(evidenceFor(st,find('el cuarto')).context,undefined);
  }
});

test('unbound function words get a cloze, while a reviewed preposition keeps its own sense',()=>{
  for(const [es,text,token] of [
    ['por el parque','por la parque','el'],
    ['la botella de agua','la botella en agua','de'],
    ['por la mañana','con la mañana','por'],
    ['ir al hospital','ir a hospital','al'],
    ['un jugo de mango','un jugo con mango','de']
  ]){
    const st=load(),card=find(es),task={type:'recall',card};
    const result=assessTurn(task,text,st);
    assert.equal(result.right,false,text);
    applyTurn(st,task,result);
    const wrong=wordParts(card).find(c=>c.es===(token==='al'?'a':token));
    assert.deepEqual(missed(st),wrong?[keyFor(wrong)]:[],text);
    assert.equal(st.wordReview[keyFor(card)],undefined,text);
    assert.deepEqual(st.repairs.map(r=>r.target),[token],text);
    assert.equal(task.targetOutcome,'self');
    if(es==='la botella de agua'){
      // The cue is « la gourde ». It tests the fixed term as a whole.
      for(const noun of ['la botella','el agua'])assert.equal(evidenceFor(st,find(noun)).context,undefined);
    }
  }
});

test('correcting a typo acts only on the reviewed component and never erases a hinted word',()=>{
  const text='Son las tres y cuatro.';
  for(const review of ['slip','error','ignore']){
    const st=load(),task={type:'recall',card:clock,helped:new Set([keyFor(hour)])};
    const result=assessTurn(task,text,st);
    assert.equal(result.comparison.kind,'typo');
    result.review=review;
    applyTurn(st,task,result);
    assert.equal(st.wordReview[keyFor(clock)],undefined);
    assert.equal(st.wordReview[keyFor(hour)],undefined);
    assert.deepEqual(missed(st),review==='error'?[keyFor(quarter)]:[]);
    assert.equal(st.wordReview[keyFor(quarter)]?.missed,review==='ignore'?undefined:review==='error');
  }
});

test('letter-level contrasts outside grammar and isolated accents keep their grading',()=>{
  const diff=compareAnswer('Yo hablo','Yo habla');
  assert.equal('Yo habla'.slice(...diff.expectedRange),'a');
  for(const [text,model] of [['el cafe','el café'],['Tengo un año','Tengo un año']])
    assert.ok(['exact','accent'].includes(compareAnswer(text,model).kind));
});

test('the editable review labels only the intended word for both corrections and typo choices',t=>{
  const createElement=()=>({
    children:[],dataset:{},append(...items){this.children.push(...items)},add(){},addEventListener(){}
  });
  globalThis.document={createElement};
  globalThis.Option=class {};
  t.after(()=>{delete globalThis.document;delete globalThis.Option});
  const row={es:clock.example,fr:clock.translation,answer:clock.es,before:'Ya ',after:'.'};
  for(const [type,text,word] of [
    ['full','Ya son los tres y cuarto.','las'],
    ['full','Ya son las tres y media.','cuarto'],
    ['recall','Son las tres y cuatro.','cuarto']
  ]){
    const task={type,card:clock,...type==='full' && {row}};
    const result=assessTurn(task,text,load());
    const box=reviewAnswer(createElement(),result);
    const [label,choice]=box.children[1].children;
    assert.equal(label.textContent,word);
    assert.equal(choice.value,type==='recall'?'slip':'error');
  }
  const one=find('a la una');
  const parts=answerParts({es:'Voy a la una.',answer:one.es},'Voy a las ocho.',one);
  assert.equal(parts.changes[0].component.es,'uno');
  assert.equal(reviewAnswer(createElement(),{parts}).children[1].children[0].textContent,'una');
});

test('an accepted accent elsewhere cannot extend an aligned correction over correct words',()=>{
  const es='Aquí ya son las tres y cuarto.',text='Aqui ya son los tres y cuarto.';
  const plan=answerParts({es,answer:clock.es},text,clock);
  assert.ok(plan.aligned);
  const ranges=correctionRanges(text,es,plan);
  assert.equal(text.slice(...ranges.inputRange),'los');
  assert.equal(es.slice(...ranges.expectedRange),'las');
});

test('repetition keeps one contextual prompt, no room gloss, and skips hinted or ambiguous targets',()=>{
  const st=load(),task={type:'recall',card:clock};
  for(let n=1;n<=2;n++){
    const result=assessTurn(task,'Son las tres y media.',st);
    applyTurn(st,task,result);
    assert.equal(st.repairs.length,1);
    assert.equal(st.repairs[0].target,'cuarto');
    assert.equal(st.wordReview[keyFor(quarter)].errors,n);
    assert.equal(evidenceFor(st,find('el cuarto')).context,undefined);
    assert.equal(st.repairs[0].misses,n);
    if(n===2){
      assert.equal(result.partPractice.meaning,undefined);
      assert.notEqual(result.partPractice.varied.cue,st.repairs[0].cue);
      assert.equal(result.partPractice.varied.es,'cuarto');
    }
  }
  const hinted=load(),helped={...task,helped:new Set([keyFor(quarter)])};
  applyTurn(hinted,helped,assessTurn(helped,'Son las tres y media.',hinted));
  assert.deepEqual(missed(hinted),[]);
  assert.deepEqual(hinted.repairs,[]);
  const previous=structuredClone(st.repairs);
  const attempt=assessTurn(helped,'Son las tres y media.',st);
  applyTurn(st,helped,attempt);
  assert.deepEqual(st.repairs,previous);
  assert.equal(attempt.partPractice,undefined);
  const shifted=load();
  const rewrite=assessTurn(task,'Son las cuatro y media.',shifted);
  applyTurn(shifted,task,rewrite);
  for(const c of wordParts(clock))assert.ok(!evidenceFor(shifted,c).missed);
  assert.deepEqual(shifted.repairs,[]);
});

test('full-sentence repairs count the first confirmed error exactly once and preserve the counter after help',()=>{
  const row={es:clock.example,fr:clock.translation,answer:clock.es,before:'Ya ',after:'.'};
  const st=load(),task={type:'full',card:clock,row};
  const submit=(helped,assisted=false)=>{
    const turn={...task,helped};
    const result=unknownAnswer(assessTurn(turn,'Ya son los tres y cuarto.',st));
    applyTurn(st,turn,result,{assisted});
    return result;
  };
  submit();
  assert.equal(st.repairs[0].misses,1);
  assert.equal(submit(new Set([keyFor(frame)])).partPractice,undefined);
  assert.equal(submit(undefined,true).partPractice,undefined);
  assert.equal(st.repairs[0].misses,1);
  assert.equal(st.wordReview[keyFor(frame)].errors,1);
  assert.equal(submit().partPractice.varied.es,'las');
  assert.equal(st.repairs[0].misses,2);
  assert.equal(st.wordReview[keyFor(frame)].errors,2);
  assert.equal(st.repairs.length,1);
});

test('uncontracted articles align only when the rest of the answer is intact',()=>{
  for(const [prep,combo] of [['a','al'],['de','del']]){
    const es='Voy '+combo+' parque.',input='Voy '+prep+' el parque.';
    const comparison=compareAnswer(input,es);
    assert.equal(comparison.expectedWord,combo);
    assert.equal(input.slice(...comparison.inputRange),prep+' el');
    const plan=answerParts({es},input);
    assert.ok(plan.aligned);
    assert.equal(plan.changes[0].repair.expectedWord,combo);
    assert.equal(compareAnswer('Voy '+prep+' él parque.',es).expectedWord,'');
  }
});

test('a dictated numeral stays separate from a missed article or quarter, including on other topics',async()=>{
  const {spokenNumber}=await import('../js/quantities.js');
  for(const [text,target] of [['Son los 3 y cuarto','las'],['Son las 3 y media','cuarto']]){
    const st=load(), task={type:'recall',card:clock};
    const heard=spokenNumber(text,[clock.es]);
    const result=assessTurn(task,heard,st);
    assert.equal(result.right,false);
    applyTurn(st,task,result);
    assert.deepEqual(st.repairs.map(r=>r.target),[target]);
    assert.equal(evidenceFor(st,hour).context,1);
  }
  assert.equal(spokenNumber('Hacemos 3 serie',['Hacemos tres series']),'Hacemos tres serie');
  for(const text of ['Son los 4 y cuarto','Son los 03 y cuarto','Son las 3:15','Son los 3 y media'])
    assert.equal(spokenNumber(text,[clock.es]),text);
});

test('a doubled article after switching from choices is protected, the independent version queues only the article',async()=>{
  const {examples,variations}=await import('../js/free-engine.js');
  const row=[...examples('run'),...variations('run')].find(r=>r.es==='¿Dónde dejaste la botella de agua?');
  for(const assisted of [true,false]){
    const st=load(),task={type:'full',card:find(row.answer),row};
    const result=assessTurn(task,'¿Dónde dejaste lla botella de agua?',st);
    assert.equal(result.parts.changes[0].kind,'slip');
    applyTurn(st,task,result,{assisted});
    assert.deepEqual(st.repairs.map(r=>r.target),assisted?[]:['la']);
    assert.deepEqual(missed(st),[]);
  }
});
