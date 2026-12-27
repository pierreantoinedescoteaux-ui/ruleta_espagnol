import test from 'node:test';
import assert from 'node:assert/strict';
import { localGloss, dictionaryGloss, readingGloss, tokenAt } from '../js/gloss.js';
import { VERBS, TENSES } from '../js/verbs.js';
import { conjugate } from '../js/conjugate.js';

test('tap boundaries preserve punctuation, combining marks and gaps', () => {
  assert.deepEqual(tokenAt('¿Qué tomas?', 3),{word:'Qué',start:1,end:4});
  assert.equal(tokenAt('Yo ___ hoy',4),undefined);
  assert.equal(tokenAt('cafe\u0301',4).word.normalize(),'café');
});

test('all verb forms resolve without flattening ambiguity or accents', () => {
  for (const v of VERBS) for (const tense of Object.keys(TENSES)) {
    for (const form of conjugate(v,tense)) {
      assert.ok(localGloss(form).some(line=>line.startsWith(v.inf+' · ')),form);
    }
  }
  assert.equal(localGloss('fui').length,2);
  assert.match(localGloss('TOMÓ')[0],/passé/);
  assert.match(localGloss('tomo')[0],/présent/);
  assert.notDeepEqual(localGloss('sí'),localGloss('si'));
});

test('single headwords resolve to catalog and personal entries without guessing from phrases', () => {
  assert.ok(localGloss('tinto').includes('un café noir'));
  assert.deepEqual(localGloss('quokka',[{es:'el quokka',fr:'le quokka'}]),['Mes ajouts · le quokka']);
  assert.deepEqual(localGloss('quokka',[{es:'veo un quokka',fr:'je vois un quokka'}]),[]);
});

test('dictionary fallback rejects prefixes and French reverse hits, with attribution', async () => {
  const match = await dictionaryGloss('mochila');
  assert.match(match.lines.join(' '),/sac à dos/i);
  assert.match(match.credit,/Wiktionnaire.*CC BY-SA/);
  assert.match(match.source,/wiki\/mochila/);
  assert.match(match.history,/history/);
  assert.equal(await dictionaryGloss('mochil'),null);
  assert.equal(await dictionaryGloss('sac à dos'),null);
});

test('all built-in example words have a local entry or an exact dictionary headword', async () => {
  const { uniqueCards } = await import('../js/catalog.js');
  const words = new Set(uniqueCards.flatMap(card => card.example.toLowerCase().match(/\p{L}+/gu) || []));
  for (const word of words) {
    if (!localGloss(word).length) assert.ok(await dictionaryGloss(word), word);
  }
});

test('generated lines, partner replies and table examples are covered too', async () => {
  const { packs } = await import('../js/free-data.js');
  const { examples, variations } = await import('../js/free-engine.js');
  const { VERBS, TENSES, SUBJECTS } = await import('../js/verbs.js');
  const { tableExample } = await import('../js/verb-sheet.js');
  const { createExchange } = await import('../js/exchange.js');
  const lines = packs.flatMap(p => [...examples(p.id), ...variations(p.id)]
    .flatMap(e=>[e.es,e.reply,...(e.alternatives||[])]));
  for(const {id} of packs) for(const initiator of [true,false]) for(let i=0;i<20;i++) {
    const scene=createExchange(id,{level:3,sequence:i,initiator,random:()=>i/20});
    while(scene.turn){
      const {prompt,options,target}=scene.turn;
      if(prompt)lines.push(prompt.es);
      for(const option of options)lines.push(option.es,...(option.alternatives||[]));
      const {reply}=scene.choose(target??(i%options.length));
      if(reply)lines.push(reply.es);
    }
  }
  for(const verb of [...VERBS,{inf:'entrenar'}]) for(const tense of Object.keys(TENSES)) {
    for(const person of SUBJECTS) lines.push(tableExample(verb.inf,tense,person).es);
  }
  for(const word of new Set(lines.join(' ').toLowerCase().match(/\p{L}+/gu))) {
    if(!localGloss(word).length) assert.ok(await dictionaryGloss(word),word);
  }
});

function read(text,word,index=text.toLowerCase().indexOf(word)) {
  const {start,end} = tokenAt(text,index);
  return readingGloss({word:text.slice(start,end),before:text.slice(0,start),after:text.slice(end)});
}

test('the same spelling resolves to a running pace, dance step or conjugation in context', () => {
  const pace = read('Empezamos a paso suave.', 'paso');
  assert.deepEqual(pace.lines,['l’allure / le rythme']);
  assert.equal(pace.hint.es,'el paso');
  assert.equal(pace.hint.pos,'Nom');
  assert.match(read('A paso suave','suave').lines[0],/tranquille/);
  assert.deepEqual(read('Cerca del puente','cerca').lines,['près de']);
  assert.deepEqual(read('A paso rápido','paso').lines,pace.lines);
  assert.deepEqual(read('¿Me enseñas el paso básico?', 'paso').lines,['le pas de danse']);
  assert.match(read('Yo paso por casa.', 'paso').lines[0],/^pasar · /);
  assert.equal(read('Paso la noche en Cali.', 'paso').hint.pos,'Verbe');
});

test('catalog nouns and phrase components survive a conjugation collision', () => {
  for (const [text,word,fr,verb] of [
    ['El camino es largo.','camino','le chemin','caminar'],
    ['¿Qué incluye el almuerzo?','almuerzo','le repas du midi','almorzar'],
    ['Necesito un descanso.','descanso','la pause','descansar'],
    ['Estoy feliz por la visita.','visita','la visite','visitar'],
    ['Entiendo la pregunta.','pregunta','la question','preguntar'],
    ['Salgo después del trabajo.','trabajo','le travail','trabajar'],
    ['Necesito ayuda.','ayuda','l’aide','ayudar'],
  ]) {
    assert.ok(read(text,word).lines.includes(fr),word);
    assert.ok(localGloss(word).some(line=>line.startsWith(verb+' · ')),word);
  }
  assert.match(read('La orquesta toca en vivo.', 'vivo').lines[0],/direct/);
  assert.match(read('Vivo en Medellín.', 'vivo').lines[0],/^vivir/);
  assert.match(read('Te espero en la entrada del parque.', 'entrada').lines[0],/lieu/);
  assert.match(read('De entrada, quiero una sopa.', 'entrada').lines[0],/premier plat/);
  assert.equal(read('Tengo una reserva.', 'reserva').lines[0],'la réservation (hôtel)');
});

test('disambiguation uses the tapped occurrence and retains the learner’s own gloss', () => {
  const text='Mañana por la mañana';
  assert.deepEqual(read(text,'mañana').lines,['demain']);
  assert.deepEqual(read(text,'mañana',text.lastIndexOf('mañana')).lines,['le matin']);
  assert.deepEqual(readingGloss({word:'paso',before:'a '},[{es:'el paso',fr:'mon allure'}]).lines,
    ['l’allure / le rythme','Mes ajouts · mon allure']);
});

test('duration and frequency readings distinguish time expressions from ordinary verbs', () => {
  assert.match(read('Hace dos días.', 'hace').lines[0],/il y a/);
  assert.deepEqual(read('Desde hace un mes.', 'hace').lines,['depuis']);
  assert.match(read('Hace ejercicio.', 'hace').lines[0],/^hacer/);
  assert.deepEqual(read('¿Cada cuánto vienes?', 'cuánto').lines,['à quelle fréquence']);
  assert.deepEqual(read('A la una.', 'una').lines,['à une heure']);
  assert.deepEqual(read('Una hora.', 'una').lines,['une']);
  assert.match(read('Suelo ir por el parque.', 'suelo').lines[0],/^soler/);
  assert.deepEqual(read('En el suelo.', 'suelo').lines,['le sol']);
});

test('an invitation to come closer differs from seeing someone, and passing a number means sharing it',()=>{
  assert.equal(read('Ven, te doy un abrazo.','ven').hint.es,'venir');
  assert.match(read('¿Se ven seguido?','ven').lines[0],/^ver ·/);
  assert.match(read('¿Me pasas tu número?','pasas').lines[0],/tu me donnes/);
  assert.match(read('Pasas por el parque.','pasas').lines[0],/passer/);
});

test('grammar decisions have the right reading without stealing a verb or a pronoun',()=>{
  for(const [text,word,fr] of [
    ['Aquí se vive bien.','se',/^on ·/],['Se alquilan dos casas.','se',/^on ·/],
    ['Se lo mandé.','se',/le lui/],['No quiero nada.','nada',/^rien$/],
    ['Ana nada en el río.','nada',/^nadar/],['Camino tan rápido como tú.','como',/^que ·/],
    ['Como pan.','como',/^comer/],['Todavía no tengo el boleto.','todavía',/pas encore/],
    ['Ya no vivo aquí.','ya',/plus/],['Vamos a correr.','a',/futur proche/],
    ['El agua está fría.','fría',/froide/],['Hay que reservar.','que',/il faut/]
  ])assert.match(read(text,word,text==='Vamos a correr.'?6:undefined).lines[0],fr,text);
  for(const place of ['Cali','Santander'])assert.doesNotMatch(read('Voy a '+place+'.','a').lines[0],/futur/);
});
