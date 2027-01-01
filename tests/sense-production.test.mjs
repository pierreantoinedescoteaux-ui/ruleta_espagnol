import test from 'node:test';
import assert from 'node:assert/strict';
import { uniqueCards } from '../js/catalog.js';
import { keyFor } from '../js/stars.js';
import { load,exportData,importData } from '../js/store.js';
import { decomposition,isExpression } from '../js/word-senses.js';
import { reviewedPatternParts,timePattern,wordParts } from '../js/word-parts.js';
import { hasAttempt,evidenceFor,observe,wordStrength,estimatedFromParts,sprintReady } from '../js/review.js';
import { observeSentence,sentenceCards } from '../js/sentence-memory.js';
import { assessTurn,applyTurn } from '../js/flow-feedback.js';
import { placementPlan } from '../js/placement-plan.js';

const find=es=>uniqueCards.find(c=>c.es===es);
function submit(st,card,text=card.es,options){
  const task={type:'recall',card};
  return applyTurn(st,task,assessTurn(task,text,st),options);
}
const produced=st=>new Set(Object.keys(st.evidence).filter(k=>st.evidence[k].context));
const roundTrip=st=>importData(exportData(st));

test('every expression credits exactly its reviewed meanings through the real recall grader',t=>{
  const initial=load();
  let checked=0;
  for(const card of uniqueCards.filter(c=>isExpression(c.es))){
    const recipe=decomposition(card);
    assert.ok(recipe,card.es);
    const st={...initial,evidence:{},wordReview:{},items:{},settings:{...initial.settings},confusions:[]};
    assert.equal(submit(st,card),'right',card.es);
    assert.equal(evidenceFor(st,card).wordRun,1,card.es);
    // Clock expressions retain their dedicated frames. An explicitly
    // reviewed multiword unit such as "cerca de" keeps its review key.
    const expected=recipe.fixed ? [] : timePattern(card) ? reviewedPatternParts(card) :
      [...recipe.parts.map(p=>p.card),...reviewedPatternParts(card).filter(c=>isExpression(c.es))];
    const keys=new Set(expected.map(keyFor));
    assert.deepEqual(produced(st),keys,card.es);
    for(const key of keys){
      assert.equal(st.evidence[key].sentenceRun,1,card.es);
      assert.equal(st.evidence[key].context,1,card.es);
      assert.equal(st.evidence[key].recalled,false,card.es);
      assert.equal(st.wordReview[key].level,1,card.es);
    }
    const translated=sentenceCards(initial,card.es,{translation:card.fr});
    if(!timePattern(card))keys.add(keyFor(card));
    assert.deepEqual(new Set(translated.map(keyFor)),keys,card.es);
    checked++;
  }
  assert.ok(checked>=754);
  t.diagnostic(checked+' catalog expressions tested individually');
});

test('the actual French meaning wins over a matching spelling in recall and placement after reload',()=>{
  for(const [phrase,meaning,other] of [
    ['comprar un piso','l’appartement (Espagne)','el piso'],
    ['hacer ejercicio','l’exercice physique','el ejercicio'],
    ['el programa de televisión','la télévision (média)','la televisión'],
    ['tomar el tren','prendre (transport)','tomar']
  ]){
    const card=find(phrase);
    const sense=decomposition(card).parts.find(p=>p.card.fr===meaning).card;
    for(const mode of ['recall','placement']){
      const st=load();
      if(mode==='placement'){
        const p=placementPlan({items:[card]},st,{});
        assert.equal(p.answer(card,phrase),'right');
        assert.equal(p.answer(card,phrase),undefined);
      }else assert.equal(submit(st,card),'right');
      const copy=roundTrip(st);
      assert.equal(evidenceFor(copy,sense).context,1);
      assert.equal(wordStrength(copy,sense),70);
      assert.equal(sprintReady(copy,sense),false);
      assert.equal(wordStrength(copy,find(other)),0);
      assert.ok(!hasAttempt(copy,find(other)));
    }
  }
});

test('opening a card, hearing its model or selecting an option cannot demonstrate its components',()=>{
  const st=load(),card=find('comprar un piso');
  const words=wordParts(card);
  observe(st,card,'shown');
  observeSentence(st,card.es,{translation:card.fr});
  assert.equal(wordStrength(st,card),0);
  const choice={type:'words',card};
  applyTurn(st,choice,assessTurn(choice,card.es,st));
  submit(st,card,card.es,{assisted:true});
  for(const part of words){
    assert.equal(hasAttempt(st,part),false);
    assert.equal(wordStrength(st,part),0);
  }
  for(const part of words)observe(st,part,'known');
  const saved=roundTrip(st);
  assert.equal(wordStrength(saved,card),60);
  assert.ok(estimatedFromParts(saved,card,60));
  assert.ok(!sprintReady(saved,card));
  const fixed=find('por favor');
  for(const {card:part} of decomposition(fixed).parts)observe(st,part,'mastered');
  assert.equal(wordStrength(st,fixed),0);
  assert.ok(!estimatedFromParts(st,fixed,0));
});

test('an offline private expression may teach a clear word but cannot resolve an undecided one by spelling',()=>{
  const st=load();
  const card={id:'mine-12345',es:'visitar el piso',fr:'visiter l’appartement',pos:'Expression'};
  const d=decomposition(card);
  assert.equal(d.parts[0].card,find('visitar'));
  assert.equal(d.parts[2].status,'undecided');
  assert.equal(submit(st,card),'right');
  assert.deepEqual(produced(st),new Set([keyFor(find('visitar'))]));
  assert.equal(wordStrength(st,find('el piso')),0);
});

test('production requires an actual slot and a distinct occurrence for each homograph',()=>{
  const room=decomposition(find('comprar un piso')).parts.at(-1).card, floor=find('el piso');
  const text='El piso queda en el primer piso.';
  const support=[{surface:'piso',card:room},{surface:'piso',card:floor}];
  const ambiguous=load();
  observeSentence(ambiguous,text,{kind:'context',support});
  for(const card of [room,floor])assert.ok(!hasAttempt(ambiguous,card));
  const st=load();
  support[0].start=text.indexOf('piso');
  support[1].start=text.lastIndexOf('piso');
  observeSentence(st,text,{kind:'context',support});
  for(const card of [room,floor])assert.equal(evidenceFor(st,card).context,1);
  const omitted=load();
  observeSentence(omitted,'Sí.',{kind:'context',support,targets:[floor,room]});
  for(const card of [room,floor])assert.ok(!hasAttempt(omitted,card));
  const hinted=load();
  observeSentence(hinted,text,{kind:'context',support,helped:new Set([keyFor(floor)])});
  assert.equal(evidenceFor(hinted,room).context,1);
  assert.equal(wordStrength(hinted,floor),0);
});

test('a typed gap credits only its contents and never its displayed frame',()=>{
  const card=find('comprar un piso'), st=load();
  const row={es:'Quiero comprar un piso.',fr:'Je veux acheter un appartement.',
    before:'Quiero ',answer:card.es,after:'.',options:[card.es]};
  const task={type:'gap',card,row};
  assert.equal(applyTurn(st,task,assessTurn(task,card.es,st)),'right');
  assert.deepEqual(produced(st),new Set(decomposition(card).parts.map(p=>keyFor(p.card))));
  assert.equal(wordStrength(st,find('querer')),0);
});

test('a complete utterance keeps its own sense and a fixed farewell grants no literal verb',()=>{
  for(const text of ['¡Nos vemos!','Nos vemos.','¿Cómo te llamas?','Voy a viajar.']){
    const st=load();
    const expected=find(/vemos/.test(text)?'¡Nos vemos!':/llamas/.test(text)?'¿Cómo te llamas?':'voy a viajar');
    const recipe=decomposition(expected);
    observeSentence(st,text,{kind:'context'});
    assert.deepEqual(produced(st),new Set([expected,...(recipe.fixed?[]:recipe.parts.map(p=>p.card))].map(keyFor)),text);
  }
});
