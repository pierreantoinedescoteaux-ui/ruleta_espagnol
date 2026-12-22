import test from 'node:test';
import assert from 'node:assert/strict';
import { uniqueCards } from '../js/catalog.js';
import { readingGloss } from '../js/gloss.js';
import { sentenceCards, observeSentence } from '../js/sentence-memory.js';
import { applyTurn, assessTurn } from '../js/flow-feedback.js';
import { observeRecall } from '../js/recall.js';
import { load, importData, exportData } from '../js/store.js';
import { evidenceFor, sprintReady } from '../js/review.js';
import { createCard } from '../js/notebook.js';
import { studyCards } from '../js/study-cards.js';
import { keyFor } from '../js/stars.js';

function tap(text,word,last=false,cards=[]){
  const i=text.toLowerCase()[last?'lastIndexOf':'indexOf'](word);
  assert.ok(i>=0,word);
  return readingGloss({word,before:text.slice(0,i),after:text.slice(i+word.length)},cards);
}

test('a tap and the sentence identify the same reviewed sense at each occurrence',()=>{
  for(const [text,word,es,fr,last] of [
    ['Empezamos a paso suave.','paso','el paso','l’allure / le rythme'],
    ['Empezamos a paso suave.','suave','suave','tranquille / modéré'],
    ['Este café está muy suave.','suave','suave','doux'],
    ['¿Me enseñas el paso básico?','paso','el paso básico','le pas de base'],
    ['Yo paso por casa.','paso','pasar','passer'],
    ['Mañana por la mañana.','mañana','mañana','demain'],
    ['Mañana por la mañana.','mañana','la mañana','le matin',true],
    ['Te espero en la entrada del parque.','entrada','la entrada','l’entrée (lieu)'],
    ['De entrada, quiero una sopa.','entrada','la entrada','l’entrée (premier plat)'],
    ['¿Hacemos una vuelta más?','vuelta','la vuelta','le tour (distance)'],
    ['Yo trabajo después del trabajo.','trabajo','trabajar','travailler'],
    ['Yo trabajo después del trabajo.','trabajo','el trabajo','le travail',true],
    ['Ven, te doy un abrazo.','ven','venir','venir'],
    ['Nos vemos cerca del puente.','cerca','cerca de','près de'],
    ['Nos vemos al lado de la fuente.','lado','al lado de','à côté de'],
    ['Nos vemos frente al estadio.','frente','frente a','devant, en face de'],
    ['Quedamos detrás del parque.','detrás','detrás de','derrière'],
  ]){
    const {card}=tap(text,word,last);
    assert.deepEqual([card?.es,card?.fr],[es,fr],text);
    assert.ok(sentenceCards({},text).includes(card),text);
  }
});

test('duration has no carrying credit, and independently identifiable words still count',()=>{
  for(const text of ['Llevo dos horas estudiando.','Llevo 20 minutos esperando el bus.','Ana lleva dos noches sin dormir.',
    '¿Cuánto tiempo llevas viviendo aquí?','Voy a llevar dos meses en Colombia.']){
    const word=text.toLowerCase().match(/llev\p{L}+/u)[0];
    const reading=tap(text,word);
    assert.match(reading.lines[0],/depuis/);
    assert.equal(reading.card,undefined);
    assert.ok(!sentenceCards({},text).some(c=>c.es==='llevar'),text);
  }
  const text='Llevo dos horas estudiando. Llevo la mochila.';
  const carrying=tap(text,'llevo',true).card;
  assert.equal(carrying.es,'llevar');
  assert.equal(tap(text,'llevo').card,undefined);
  for(const word of ['dos','estudiando','mochila']){
    assert.ok(sentenceCards({},text).includes(tap(text,word).card));
  }
  assert.equal(tap(text,'estudiando').card.es,'estudiar');
});

test('ambiguous or unrelated senses never get evidence by default',()=>{
  for(const word of ['paso','entrada','vuelta','ven','bajo','llevo','suave','fui']){
    assert.equal(tap(word,word).card,undefined,word);
    assert.deepEqual(sentenceCards({},word),[],word);
  }
  for(const [text,es] of [
    ['A paso suave.','pasar'],['El camino es largo.','caminar'],['El seguro.','seguro'],
    ['La orquesta toca en vivo.','vivir'],['Me queda lejos.','quedar'],['Ven, te doy un abrazo.','ver'],
    ['Desde hace dos días.','hacer'],['Desde hace dos días.','hace dos días'],['¿Qué hora es?','una hora'],
    ['Cerca. Del puente.','cerca de'],
  ])assert.ok(!sentenceCards({},text).some(card=>card.es===es),text);
});

test('full answers and recall use the same supporting senses, without promoting them to mastery',()=>{
  const st=load(),text='Empezamos a paso suave.';
  const target=uniqueCards.find(c=>c.es==='a paso suave');
  const coffee=uniqueCards.find(c=>c.es==='suave');
  const pace=tap(text,'paso').card, moderate=tap(text,'suave').card;
  const task={type:'full',row:{es:text,fr:target.translation,answer:'Empezamos',before:'',after:' a paso suave.',
    inf:'empezar',tense:'pres',person:3}};
  applyTurn(st,task,assessTurn(task,text));
  observeRecall(st,target,text,'',text);
  observeSentence(st,text,{kind:'guided'});
  const restored=importData(exportData(st));
  for(const card of [pace,moderate]){
    assert.equal(studyCards(restored).get(keyFor(card)),card);
    assert.equal(evidenceFor(restored,card).context,2);
    assert.equal(sprintReady(restored,card),false);
  }
  assert.deepEqual(evidenceFor(restored,coffee),{});
  assert.equal(evidenceFor(restored,target).context,1);
});

test('personal glosses stay visible without overwriting reviewed senses or merging private homographs',()=>{
  const st=load(),cards=st.notebook.cards;
  const add=(es,fr)=>cards.push(createCard({es,fr,pos:'Nom'},null,cards));
  add('el paso','mon allure');
  add('el quokka','le quokka');
  const text='A paso suave con el quokka.';
  assert.deepEqual(tap(text,'paso',false,cards).lines,['l’allure / le rythme','Mon carnet · mon allure']);
  assert.equal(tap(text,'quokka',false,cards).card,cards[1]);
  assert.ok(sentenceCards(st,text).includes(cards[1]));
  add('el quokka','autre sens personnel');
  assert.equal(tap(text,'quokka',false,cards).card,undefined);
  assert.ok(!sentenceCards(st,text).some(c=>cards.includes(c)));
});
