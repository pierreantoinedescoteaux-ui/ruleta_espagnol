import test from 'node:test';
import assert from 'node:assert/strict';
import { uniqueCards } from '../js/catalog.js';
import { sentenceTerms } from '../js/sentence-terms.js';
import { wordReading, sentenceCards } from '../js/sentence-memory.js';
import { keyFor } from '../js/stars.js';
import { extraWords, decomposition, wordTokens } from '../js/word-senses.js';
import { reviewedPatternParts, wordParts, phraseSpans, measureComponents, distances, nounLink } from '../js/word-parts.js';

const find=es=>{
  const matches=uniqueCards.filter(c=>c.es===es);
  assert.equal(matches.length,1,es);
  return matches[0];
};
const parts=es=>wordParts(find(es)).map(c=>c.es);
const spans=card=>phraseSpans(card).map(({card:part,start,end})=>[card.es.slice(start,end),part.es]);

test('the same short question keeps its accent, bilingual cue and actual offsets',()=>{
  for(const card of [find('¿y tú?'),{es:'¿Y tú?',fr:'Et toi ?'},{es:'y tú',fr:'et toi'}]){
    const start=card.es.indexOf(' ')-1;
    assert.deepEqual(wordParts(card).map(c=>c.es),['y','tú']);
    assert.deepEqual(phraseSpans(card).map(({start,end})=>[start,end]),[[start,start+1],[start+2,start+4]]);
  }
  for(const es of ['¿Y tu?','y él','y tú también','tú y','y tú o yo'])
    assert.deepEqual(wordParts({es,fr:'et toi ?'}),[]);
  assert.deepEqual(wordParts({es:'y tú',fr:'et ton'}),[]);
});

test('all reviewed distance variants use the number actually shown and one distance unit',()=>{
  assert.equal(distances.length,10);
  for(const pair of distances){
    const [count,unit]=pair.es.split(' ');
    const number=count==='un'?'uno':count;
    assert.deepEqual(spans(pair),[[count,number],[unit,'el kilómetro']]);
    assert.deepEqual(wordParts(pair),measureComponents(pair.es));
    assert.equal(wordParts(pair)[0],find(number));
    assert.deepEqual(wordParts({...pair,fr:'un autre nombre'}),[]);
  }
  for(const [es,fr] of [['un minuto','une minute'],['veinte minutos','vingt minutes']]){
    assert.deepEqual(wordParts({es,fr}),measureComponents(es));
    assert.equal(wordParts({es,fr})[1],find('el minuto'));
  }
  assert.deepEqual(parts('dos mil'),['dos','mil']);
  for(const es of ['un amigo','quinientos metros','dos metros','uno kilómetro','un kilómetros','once kilómetros'])
    assert.equal(measureComponents(es),undefined);
});

test('a point in time, ongoing duration and elapsed time use distinct frames',()=>{
  assert.deepEqual(parts('desde enero'),['desde','enero']);
  assert.deepEqual(parts('desde ayer'),['desde','ayer']);
  assert.deepEqual(spans(find('desde hace dos años')),[['desde hace','desde hace'],['dos','dos'],['años','un año']]);
  assert.deepEqual(parts('desde hace un mes'),['desde hace','un mes']);
  assert.deepEqual(spans(find('hace dos días')),[['hace','hace'],['dos','dos'],['días','el día']]);
  assert.deepEqual(parts('hacer un ejercicio'),['hacer','el ejercicio']);
  assert.deepEqual(parts('mañana por la mañana'),['mañana','por la mañana']);
  assert.deepEqual(parts('por la mañana temprano'),['por la mañana','temprano']);
  for(const es of ['hace calor','hace sol','hace frío','desde mi infancia','desde hace poco'])
    assert.ok(parts(es).length>=2,es);
});

// Once a support word has its own unit, both readers must return that
// exact catalogue object. Continue testing the original example too.
const canonical=term=>uniqueCards.find(c=>keyFor(c)===keyFor(term)) || term;

test('the new supporting meanings each have a bilingual example and a limited set of reviewed uses',()=>{
  for(const [es,fr,targets] of [
    ['y','et',['¿y tú?']],['ayer','hier',['desde ayer']],['enero','janvier',['desde enero']],
    ['por','par / dans (trajet)',['por dónde','por el barrio','por el parque','por la orilla del río','por la pista']],
    ['la pista','la piste de course',['por la pista']],['hace','il y a (durée)',['hace dos días']]
  ]){
    const term=sentenceTerms.find(c=>c.es===es && c.fr===fr);
    assert.ok(term?.example.includes(es) && term?.translation,es);
    const target=canonical(term);
    const uses=uniqueCards.filter(c=>reviewedPatternParts(c).includes(target)).map(c=>c.es);
    assert.deepEqual(uses.sort(),targets.sort(),es);
  }
  const cause=find('por');
  assert.equal(cause.fr,'à cause de');
  assert.ok(!uniqueCards.some(c=>reviewedPatternParts(c).includes(cause)));
});

test('de links only reviewed noun pairs, preserving the precise senses on both sides',()=>{
  const de=sentenceTerms.find(c=>c.es==='de' && c.fr==='de (lien entre deux noms)');
  assert.ok(de?.example.includes(' de ') && de?.translation);
  const pairs=uniqueCards.filter(c=>reviewedPatternParts(c).includes(de));
  assert.ok(pairs.length>=42);
  for(const card of pairs){
    const {start,end}=wordTokens(card.es).find(t=>['de','del'].includes(t.word) &&
      nounLink(card.es.slice(0,t.start),card.es.slice(t.end),t.word)===de);
    const before=card.es.slice(0,start),after=card.es.slice(end),word=card.es.slice(start,end);
    assert.equal(nounLink(before,after,word),de,card.es);
    assert.equal(nounLink(before,after,word==='de'?'del':'de'),undefined);
  }
  assert.equal(nounLink('¿Me trae un JUGO ',' MANGO?'),de);
  assert.equal(nounLink('El número ',' teléfono.','de'),de);
  for(const [before,after] of [['basta','mango'],['jugo','mangos'],['jugo,','mango'],['jugo','tomar'],
    ['jugo','; mango'],['rejugo','mango'],['cerca','la casa'],['número','la casación'],['soy','aquí']])
    assert.equal(nounLink(before,after),undefined);
  assert.equal(wordParts(find('un jugo de mango'))[0].fr,'le jus de fruits');
  assert.equal(wordParts(find('el jugo de tomate'))[0].fr,'le jus');
  assert.equal(wordParts(find('la entrada del museo'))[0].fr,'le billet d’entrée');
  assert.equal(wordParts(find('la entrada del metro'))[0].fr,'l’entrée (lieu)');
  assert.equal(wordParts(find('en la entrada del parque'))[1].fr,'l’entrée (lieu)');
  for(const es of ['la casa de cambio','la hoja de vida'])
    assert.deepEqual(parts(es),[]);
});

test('only reviewed senses, inflections and contractions can share progress',()=>{
  assert.deepEqual(spans(find('ir al hospital')),[['ir','ir'],['al','a'],['hospital','el hospital']]);
  assert.deepEqual(spans(find('cerca del puente')),[['cerca del','cerca de'],['puente','el puente']]);
  assert.deepEqual(spans(find('los ojos pequeños')),[['los ojos','el ojo'],['pequeños','pequeño']]);
  assert.deepEqual(spans(find('un café con leche')),[['un café','el café'],['con','con'],['leche','la leche']]);
  assert.deepEqual(parts('pedir la carta'),['pedir','la carta']);
  assert.deepEqual(parts('tomar el metro'),['tomar','el metro']);
  assert.deepEqual(parts('con quién'),['con','quién']);
  for(const es of ['escribir una carta','comprar un piso','quinientos metros','la pista de baile',
    'el billete de tren','sin gas','el paso básico','los tenis de correr','para quién','hacer ejercicio',
    'la receta de la sopa','la salsa de tomate','el compañero de piso']){
    assert.ok(parts(es).length>=2,es);
    assert.equal(decomposition(find(es)).fixed,false);
  }
  for(const es of ['el peso muerto','por la mañana','por qué','por favor','por fin','de nada','el plato fuerte','el guion bajo'])
    assert.deepEqual(parts(es),[],es);
  // Plausible but unauthored combinations cannot be inferred from their words.
  assert.deepEqual(wordParts({es:'con la casa',fr:'avec la maison'}),[]);
});

test('spans cover the exact surface once and never create a new identity or accept a conflicting cue',()=>{
  const pool=new Set([...uniqueCards,...sentenceTerms,...extraWords]);
  let linked=0;
  for(const card of uniqueCards){
    const components=wordParts(card);
    if(!components.length)continue;
    linked++;
    const ranges=phraseSpans(card);
    assert.deepEqual(ranges.map(s=>s.card),components);
    const words=text=>wordTokens(text).map(t=>t.word);
    assert.deepEqual(ranges.flatMap(s=>words(card.es.slice(s.start,s.end))),words(card.es),card.es);
    const ids=new Set([keyFor(card)]);
    for(const part of components){
      assert.ok(pool.has(part),part.es);
      assert.ok(!ids.has(keyFor(part)),card.es);
    }
    assert.deepEqual(wordParts({source:card}),components);
    assert.deepEqual(phraseSpans({source:card}),[]);
    for(const other of [{...card,id:'mine-1',fr:'autre sens'},{...card,fr:'autre sens'},{es:card.es}]){
      assert.deepEqual(wordParts(other),[],card.es);
      assert.deepEqual(phraseSpans(other),[],card.es);
    }
  }
  assert.ok(linked>=135);
});

function tap(text,word){
  const i=text.toLowerCase().indexOf(word);
  assert.ok(i>=0,text);
  return wordReading({word,before:text.slice(0,i),after:text.slice(i+word.length)}).card;
}

test('every reviewed component is discoverable in its bilingual card and the new terms are usable in context',()=>{
  const components=new Set();
  for(const card of uniqueCards){
    const parts=wordParts(card);
    if(!parts.length)continue;
    const keys=new Set(sentenceCards({},card.es,{translation:card.fr}).map(keyFor));
    for(const part of parts){
      assert.ok(keys.has(keyFor(part)),card.es+' → '+part.es);
      components.add(keyFor(part));
    }
  }
  for(const term of sentenceTerms.filter(c=>['y','enero','ayer','por','la pista','hace','de'].includes(c.es))){
    assert.ok(components.has(keyFor(term)),term.es);
    assert.ok(sentenceCards({},term.example).includes(canonical(term)),term.example);
    assert.equal(tap(term.example,term.es==='la pista'?'pista':term.es),canonical(term),term.example);
  }
});

test('route and destination evidence stays local to the correct preposition',()=>{
  for(const [text,word] of [
    ['Voy a Bogotá mañana.','a'],['Voy a clase.','a'],['Voy a la escuela.','a'],
    ['Fuimos al parque.','al'],['Iré a casa mañana.','a'],['¿Vamos al teatro?','al']
  ]){
    const target=find('a');
    assert.equal(tap(text,word),target,text);
    assert.ok(sentenceCards({},text).includes(target),text);
  }
  for(const text of ['Voy a estudiar.','Voy a correr.','Voy a mudarme.','Voy a freír el huevo.',
    'Voy a las ocho.','Voy a pie.','Voy a la una.','Voy a leerlo.','Voy a ver el parque.']){
    assert.notEqual(tap(text,'a')?.es,'a',text);
    assert.ok(!sentenceCards({},text).some(c=>c.es==='a'),text);
  }
  for(const text of ['Paso por la pista de baile.','Gracias por la pista.','Paso por la pista de aterrizaje.']){
    assert.ok(!sentenceCards({},text).some(c=>['por','por la pista','la pista'].includes(c.es)),text);
    assert.notEqual(tap(text,'pista')?.es,'la pista',text);
  }
  assert.equal(tap('Paso por la pista de baile.','pista')?.es,'la pista de baile');
});

test('a bare substring cannot give a second reading to a ticket, email or dish',()=>{
  for(const [text,fr] of [
    ['¿Cuánto cuesta la entrada del museo?','le billet d’entrée'],
    ['¿Dónde se compra la entrada del museo?','le billet d’entrée'],
    ['Te espero en la entrada del museo.','l’entrée (lieu)'],
    ['La entrada del museo está cerrada.','l’entrée (lieu)'],
    ['La entrada del museo.',undefined]
  ]){
    const cards=sentenceCards({},text);
    assert.equal(tap(text,'entrada')?.fr,fr,text);
    assert.deepEqual(cards.filter(c=>c.es==='la entrada').map(c=>c.fr),fr?[fr]:[],text);
    assert.equal(cards.some(c=>c.es==='la entrada del museo'),fr==='le billet d’entrée',text);
  }
  for(const [text,word,expected] of [
    ['Voy a pedir el plato del día.','plato','el plato del día'],
    ['Escribo un correo electrónico.','correo','el correo electrónico']
  ]){
    assert.equal(tap(text,word)?.es,expected);
    assert.ok(!sentenceCards({},text).some(c=>c.es==='el '+word));
  }
});

test('elapsed time never substitutes for ongoing duration, weather or ordinary hacer',()=>{
  for(const [text,expected] of [
    ['Llegué hace dos días.','hace'],['Hace dos días que corro.',undefined],
    ['Corro desde hace dos años.','desde hace'],['Hace mucho que corro.',undefined],
    ['Hace mucho ejercicio.','hacer'],['Ella hace una pausa.','hacer'],
    ['Hoy hace mucho calor.','hace calor'],['Hace frío.','hace frío']
  ]){
    assert.equal(tap(text,'hace')?.es,expected,text);
    const matches=sentenceCards({},text).filter(c=>['hace','hacer','desde hace','hace calor','hace frío'].includes(c.es));
    assert.deepEqual(matches.map(c=>c.es),expected?[expected]:[],text);
  }
});
