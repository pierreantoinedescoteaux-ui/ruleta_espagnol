import test from 'node:test';
import assert from 'node:assert/strict';
import { compareAnswer } from '../js/correction.js';
import { uniqueCards } from '../js/catalog.js';
import { checkWord } from '../js/review.js';

function check(input,expected,status,kind,bad,good,expectedWord) {
  const result=compareAnswer(input,expected);
  assert.equal(result.status,status);
  assert.equal(result.exact,status==='exact');
  assert.equal(result.kind,kind);
  assert.ok(result.message);
  assert.equal(input.slice(...result.inputRange),bad);
  assert.equal(expected.slice(...result.expectedRange),good);
  assert.equal(result.expectedWord,expectedWord);
}

test('correct answers retain existing spelling variants, language and punctuation rules',()=>{
  for (const {es} of uniqueCards) {
    assert.equal(compareAnswer(es,es).exact,true,es);
  }
  check('  MAN\u0303ANA,   te veo!','Mañana te veo.','exact','exact','','','');
  check('a dónde','adónde','exact','exact','','','');
  check('Podría','¿Podría usted…?','exact','exact','','','');
  check('  ','gato','wrong','mismatch','','gato','');
});

test('one omitted or extra word in a longer phrase is close, never correct',()=>{
  check('Mañana te en el estadio.','Mañana te espero en el estadio.','close','missing','','espero','espero');
  check('vamos al parque','Hoy vamos al parque','close','missing','','Hoy','Hoy');
  check('Voy a correr','Voy a correr mañana.','close','missing','','mañana','mañana');
  check('Vamos al parque mañana juntos','Vamos al parque mañana','close','extra','juntos','','');
  check('Voy a a correr mañana.','Voy a correr mañana.','close','extra','a','','');
  check('Me gusta','Me gusta mucho','wrong','missing','','mucho','mucho');
  check('Voy a correr','Voy a correr en Bogotá','wrong','mismatch','','en Bogotá','');
});

test('highlight only the article, accent or changed letters, preserving original offsets',()=>{
  check('gimnasio','el gimnasio','close','article','','el','el');
  check('la agua','el agua','close','article','la','el','el');
  check('Que tal','¿Qué tal?','close','accent','e','é','Qué');
  check('¿Que\u0301 tomas?','Que tomas','close','accent','e\u0301','e','Que');
  check('Voy a corer.','Voy a correr.','close','typo','','r','correr');
  check('Mi amiggo','Mi amigo','close','typo','g','','amigo');
  check('el gimansio','el gimnasio','close','typo','an','na','gimnasio');
  check('tengo una manzena','Tengo una manzana','close','typo','e','a','manzana');
  check('¿Como estas?','¿Cómo estás?','close','accent','Como estas','Cómo estás','');
});

test('preserve ñ and avoid guessing a single word across an unrelated phrase',()=>{
  check('ano','año','wrong','mismatch','n','ñ','año');
  check('manana','mañana','wrong','mismatch','n','ñ','mañana');
  check('man\u0303ana','manana','wrong','mismatch','n\u0303','n','manana');
  check('tú hablas','tú hablas mucho','wrong','missing','','mucho','mucho');
  check('yo habla','yo hablo','wrong','mismatch','a','o','hablo');
  check('Me gusta correr','Me gusta bailar','wrong','mismatch','correr','bailar','bailar');
  check('Vivo en Bogotá','Trabajo en Cali','wrong','mismatch','Vivo en Bogotá','Trabajo en Cali','');
});

test('near misses do not accidentally become independent recall during grading',()=>{
  for (const [input,es] of [['cafe','café'],['tommar','tomar'],['agua','el agua'],['Yo voy a','Yo voy a bailar']]) {
    assert.equal(compareAnswer(input,es).status,'close');
    assert.notEqual(checkWord(input,{es}),'exact');
  }
});
