import test from 'node:test';
import assert from 'node:assert/strict';
import { uniqueCards } from '../js/catalog.js';
import { wordParts, phraseSpans, timePattern } from '../js/word-parts.js';
import { wordReading, sentenceCards, observeSentence } from '../js/sentence-memory.js';
import { load, exportData, importData } from '../js/store.js';
import { keyFor } from '../js/stars.js';
import { knownCombination } from '../js/measures.js';
import { newTargets } from '../js/guided-pass.js';
import { recordWord, evidenceFor, sprintReady, wordStrength } from '../js/review.js';
import { assessTurn, applyTurn, unknownAnswer } from '../js/flow-feedback.js';
import { studyCards } from '../js/study-cards.js';

const find=es=>uniqueCards.find(c=>c.es===es);
const one=find('a la una'),eight={es:'a las ocho',fr:'à huit heures'};
const [frame,number]=wordParts(eight);
const parts=c=>wordParts(c).map(x=>x.es);

test('all twelve hours share a meeting pattern, a separate clock pattern and the exact counting word',()=>{
  for(const n of 'uno dos tres cuatro cinco seis siete ocho nueve diez once doce'.split(' ')){
    const first=n==='uno',count=find(n);
    for(const [pattern,singular,fr] of [['a las','a la','à'],['son las','es la','il est']]){
      const es=first?singular+' una':pattern+' '+n;
      const hour=first?'une heure':count.fr+' heures';
      for(const [extra,label] of [['',''],['y media','et demie'],['y cuarto','et quart'],['en punto','pile'],['menos cuarto','moins le quart']]){
        const card={es:(es+' '+extra).trim(),fr:(fr+' '+hour+' '+label).trim()};
        assert.deepEqual(parts(card),[pattern,n,extra].filter(Boolean),card.es);
        assert.deepEqual(sentenceCards({},card.es).map(x=>x.es),parts(card),card.es);
        assert.equal(phraseSpans(card).map(s=>card.es.slice(s.start,s.end)).join(' '),card.es);
        assert.equal(wordParts(card)[1],count);
      }
    }
  }
  for(const card of [{...eight,id:'mine-8'},{...eight,fr:'à sept heures'},{...eight,es:'a la ocho'},
    {...one,es:'a las una'},{es:'son las uno',fr:'il est une heure'},{es:'a las trece',fr:'à treize heures'}])
    assert.deepEqual(wordParts(card),[]);
});

test('an earlier successful recall supports only its pattern, without writing new evidence or clearing a miss',()=>{
  let st=load();
  recordWord(st,one,'recalled');
  st=importData(exportData(st));
  const prior=structuredClone(st);
  assert.equal(wordStrength(st,{...frame}),60);
  assert.equal(wordStrength(st,eight),0);
  assert.equal(wordStrength(st,find('uno')),0);
  assert.equal(wordStrength(st,wordParts(find('es la una'))[0]),0);
  assert.equal(sprintReady(st,frame),false);
  assert.deepEqual(st,prior);
  recordWord(st,number,'recalled');
  assert.equal(knownCombination(st,eight),true);
  assert.equal(wordStrength(st,eight),60);
  assert.deepEqual(newTargets(st,[eight]),[]);
  assert.equal(st.wordReview[keyFor(eight)],undefined);
  assert.equal(st.evidence[keyFor(frame)],undefined);
  recordWord(st,frame,'miss');
  assert.equal(knownCombination(st,eight),false);
  assert.equal(wordStrength(st,frame),5);
  assert.equal(wordStrength(st,one),75);
  const guided=load();
  recordWord(guided,one,'guided');
  assert.equal(wordStrength(guided,frame),0);
});

test('spoken or written sentences reuse the same pattern once and never schedule a generated phrase',()=>{
  let st=load();
  observeSentence(st,'¿A la una o a las ocho?',{kind:'context'});
  assert.equal(evidenceFor(st,frame).context,1);
  assert.equal(evidenceFor(st,number).context,1);
  assert.equal(evidenceFor(st,find('uno')).context,1);
  observeSentence(st,'Nos vemos a las ocho.',{kind:'context',helped:new Set([keyFor(number)])});
  st=importData(exportData(st));
  assert.equal(wordStrength(st,frame),80);
  assert.equal(wordStrength(st,number),70);
  assert.equal(wordReading({word:'la',before:'Nos vemos a ',after:' una.'}).card,frame);
  assert.equal(wordReading({word:'una',before:'Nos vemos a la ',after:'.'}).card,find('uno'));
  assert.equal(studyCards(st).get(keyFor(frame)),frame);
  assert.equal(studyCards(st).has(keyFor(eight)),false);
  for(const card of [one,eight]){
    assert.ok(!st.evidence[keyFor(card)]);
    assert.ok(!st.wordReview[keyFor(card)]);
  }
  for(const card of uniqueCards.filter(timePattern)){
    assert.ok(!sentenceCards({},card.es,{translation:card.fr}).includes(card),card.es);
    for(const part of wordParts(card))assert.ok(sentenceCards({},card.example).some(c=>keyFor(c)===keyFor(part)),card.es+' / '+part.es);
  }
});

test('one wrong hour, agreement marker or ending never penalizes an intact part',()=>{
  for(const [card,text,wrong] of [
    [eight,'a las nueve','ocho'],[eight,'a la una','ocho'],[one,'a las dos','uno'],
    [eight,'a la ocho','a las'],[eight,'son las ocho','a las'],
    [find('a las ocho y cuarto'),'a las ocho y media','y cuarto'],
    [find('a las ocho y cuarto'),'a las ocho','y cuarto'],
    [find('dos veces por semana'),'una vez por semana','dos']
  ]){
    const st=load(),task={card,type:'recall'};
    assert.equal(applyTurn(st,task,assessTurn(task,text)),'miss');
    const target=wordParts(card).find(c=>c.es===wrong);
    assert.deepEqual(Object.keys(st.wordReview).filter(k=>st.wordReview[k].missed),[keyFor(target)],text);
    assert.ok(evidenceFor(st,target).missed);
    for(const part of wordParts(card).filter(c=>c!==target))assert.equal(evidenceFor(st,part).context,1);
  }
});

test('a confirmed full sentence error works inside the primary slot and in a supporting time',()=>{
  for(const primary of [true,false]){
    const card=primary?eight:find('correr'),st=load();
    const row={es:'Quiero correr a las ocho.',fr:'Je veux courir à huit heures.',answer:card.es,
      before:primary?'Quiero correr ':'Quiero ',after:primary?'.':' a las ocho.'};
    const task={card,type:'full',row};
    const result=assessTurn(task,'Quiero correr a la una.');
    assert.ok(result.uncertain);
    applyTurn(st,task,unknownAnswer(result));
    assert.equal(evidenceFor(st,frame).context,1);
    assert.ok(evidenceFor(st,number).missed);
    assert.equal(st.wordReview[keyFor(frame)].level,1);
    assert.ok(!st.wordReview[keyFor(eight)]);
    assert.equal(st.wordReview[keyFor(number)].errors,1);
  }
});

test('frequency, duration, elapsed time and remaining time stay separate from other uses',()=>{
  for(const [es,fr,keys] of [
    ['una vez por semana','une fois par semaine',['uno','veces por semana']],
    ['cuatro veces por semana','quatre fois par semaine',['cuatro','veces por semana']],
    ['dos horas y media','deux heures et demie',['dos','una hora','y media']],
    ['hace tres meses','il y a trois mois',['hace','tres','un mes']],
    ['desde hace dos horas','depuis deux heures',['desde hace','dos','una hora']],
    ['dentro de dos semanas','dans deux semaines',['dentro de','dos','una semana']]
  ]){
    assert.deepEqual(parts({es,fr}),keys);
    assert.deepEqual(sentenceCards({},es).map(c=>c.es),keys);
  }
  for(const text of ['A las ocho personas.','Son las dos hermanas.','Vamos a la playa.','Dos horas.',
    'La una y la otra.','Vamos a las dos clases.','Dentro de la casa.','Son las una.','Uno y medio.']){
    assert.ok(!sentenceCards({},text).some(timePattern),text);
  }
});
