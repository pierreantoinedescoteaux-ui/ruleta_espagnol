import test from 'node:test';
import assert from 'node:assert/strict';
import { farewellIntent, matchIntent } from '../js/exchange-ui.js';

const turn={options:[{es:'Sí, gracias.'},{es:'Hoy no puedo.',alternatives:['Mañana mejor.']}]};

test('complete farewells have reviewed Spanish and French, even with dictation punctuation',()=>{
  for(const text of ['¡Adiós!', 'ADIOS', 'hasta luego…', 'ME TENGO QUE IR, GRACIAS.',
    'tengo que irme gracias', 'hasta la próxima'.normalize('NFD'), 'chao nos vemos', 'chau',
    'ya me voy', 'me tengo que ir nos vemos', 'gracias hasta luego', 'hasta mañana']) {
    const line=farewellIntent(turn,text,[text]);
    assert.ok(line?.es && line.fr,text);
    assert.equal(farewellIntent(turn,line.es),line,text);
  }
});

test('gratitude, plans and longer statements do not exit practice',()=>{
  for(const text of ['Gracias', 'No, gracias', 'Sí, gracias', 'Tengo que ir al gimnasio',
    'Nos vemos el sábado', 'Me voy a correr', '¡No me voy!', '¿Te vas?', 'Hasta las ocho',
    'gracias por la ayuda', 'No sé', ''])assert.equal(farewellIntent(turn,text),null,text);
});

test('an alternative transcript cannot exit or override a lesson answer',()=>{
  assert.equal(farewellIntent(turn,'no sé',['chao']),null);
  assert.equal(farewellIntent(turn,'hasta luego',['mañana mejor']),null);
  assert.equal(farewellIntent(turn,'chao',['sí gracias']),null);
  const planned={options:[{es:'Nos vemos.',alternatives:['Hasta mañana.']}]};
  for(const text of ['nos vemos','hasta mañana']){
    assert.equal(farewellIntent(planned,text),null);
    assert.equal(matchIntent(planned,text),0);
  }
});
