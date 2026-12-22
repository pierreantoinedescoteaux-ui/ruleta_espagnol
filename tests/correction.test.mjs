import test from 'node:test';
import assert from 'node:assert/strict';
import { compareAnswer, recallResult, acceptedAccent } from '../js/correction.js';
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

test('location alternatives depend on the French cue and do not generalize to route practice',()=>{
  const location={es:'por la orilla del río',fr:'au bord de la rivière'};
  for(const answer of ['por la orilla del río','a la orilla del río','en la orilla del río']){
    assert.equal(recallResult(answer,location).comparison.exact,true,answer);
  }
  const slip=recallResult('a la orilla del rio',location);
  assert.equal(slip.amber,true);
  assert.equal(slip.expected,'a la orilla del río');
  assert.equal(recallResult('a la orilla del río',{...location,fr:'le long de la rivière'}).right,false);
  assert.equal(recallResult('sin la orilla del río',location).right,false);
  assert.equal(recallResult('el hablar',{es:'hablar',pos:'Verbe'}).right,false);
  assert.equal(recallResult('el castillo',{es:'castillo',base:'otra'}).right,false);
});

test('accept only missing acute accents, including visually ambiguous transcriptions',()=>{
  for(const [actual,model] of [['hablo','habló'],['llego','llegó'],['si','sí'],['como estas','¿Cómo estás?'],['hable','hablé'],['cafe','café'],['Camine al rio','Caminé al río']])
    assert.equal(acceptedAccent(actual,model),true,model);
  for(const [actual,model] of [['habló','hablo'],['término','terminó'],['ano','año'],['hàble','hablé'],['él','el'],['No comí','Comí']])
    assert.equal(acceptedAccent(actual,model),false,model);
});

test('noun recall corrects a wrapper without relaxing directions or grammar drills',()=>{
  for(const c of [{es:'el castillo',pos:'Nom'},{es:'castillo',pos:'Nom'}]){
    for(const answer of ['al castillo','en el castillo','del castillo'])
      assert.equal(recallResult(answer,c).comparison.exact,true,answer);
    for(const [answer,model] of [['en la castillo','en el castillo'],['a el castillo','al castillo'],['de la castillo','del castillo']]){
      const result=recallResult(answer,c);
      assert.ok(result.right && result.amber,answer);
      assert.equal(result.expected,model);
    }
    for(const answer of ['sin el castillo','al la castillo','al parque','voy al castillo'])
      assert.equal(recallResult(answer,c).right,false,answer);
    assert.equal(recallResult('al castillo',{...c,contextOnly:true}).right,false);
  }
  assert.equal(recallResult('la botella de agua',{es:'el botello de agua',pos:'Nom'}).right,false);
  assert.equal(recallResult('el botella de agua',{es:'la botella de agua',pos:'Nom'}).amber,true);
});
