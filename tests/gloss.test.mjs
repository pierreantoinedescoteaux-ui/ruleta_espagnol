import test from 'node:test';
import assert from 'node:assert/strict';
import { localGloss, dictionaryGloss, tokenAt } from '../js/gloss.js';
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
  assert.deepEqual(localGloss('quokka',[{es:'el quokka',fr:'le quokka'}]),['Mon carnet · le quokka']);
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
