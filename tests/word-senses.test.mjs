import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { supplemental } from '../js/rule-words.js';
import { sentenceTerms } from '../js/sentence-terms.js';
import { uniqueCards } from '../js/catalog.js';
import { catalogSenses, addedSenses } from '../js/word-sense-data.js';
import { extraWords, cardForSense, senseIdFor, decomposition, generatedSlots, lemmaFor, wordTokens } from '../js/word-senses.js';
import { draftSenses, validateSenses } from '../scripts/word-senses.mjs';
import { keyFor } from '../js/stars.js';
import { load, exportData, importData } from '../js/store.js';
import { wordStrength, evidenceFor, observe } from '../js/review.js';
import { observeSentence } from '../js/sentence-memory.js';
import { catalogSense } from '../js/notebook.js';

const find=es=>uniqueCards.find(c=>c.es===es);
const all=[...new Set([...uniqueCards,...extraWords,...sentenceTerms,...supplemental])];
const fixture=JSON.parse(readFileSync(new URL('./fixtures/generated-senses.json',import.meta.url)));
test('every expression resolves all surface slots to permanent word IDs',()=>{
  const stats=validateSenses();
  assert.ok(stats.expressions>=754 && stats.links>=2322 && stats.fixed>=97 && stats.frames>=14);
  for(const c of all){
    const id=senseIdFor(c);
    assert.ok(id,c.es);
    assert.equal(keyFor(cardForSense(id)),keyFor(c));
    const d=decomposition(c);
    if(!d)continue;
    assert.equal(d.parts.length,wordTokens(c.es).length);
    for(const part of d.parts){
      assert.equal(part.word,c.es.slice(part.start,part.end));
      assert.equal(part.status,'linked');
      assert.equal(part.card,cardForSense(part.senseId));
      assert.equal(decomposition(part.card),undefined);
    }
  }
  for(const es of ['por favor','o sea','mucho gusto','qué tal','la hoja de vida'])assert.ok(decomposition(find(es)).fixed);
  assert.equal(senseIdFor({id:'mine-123456',es:'piso',fr:'appartement',catalogKey:'s0162'}),'s0162');
  assert.equal(decomposition(find('al lado de la fuente')).fixed,false);
  assert.equal(senseIdFor(decomposition(find('al lado de la fuente')).parts.at(-1).card),'s0342');
  assert.equal(senseIdFor(find('comprar un piso')),'w0585');
  assert.equal(catalogSense({es:'el piso',fr:'l’appartement (Espagne)'}),cardForSense('s0162'));
});
test('a changed import cannot ship unresolved or stale links, drafts require review',()=>{
  const candidate={es:'comprar un libro',fr:'acheter un livre'};
  const [draft]=draftSenses([candidate]);
  assert.match(draft[3],/^w1534 \? w0297$/);
  const base=[...catalogSenses,draft];
  assert.throws(()=>validateSenses([...uniqueCards,candidate]),/Unprocessed/);
  assert.throws(()=>validateSenses([...uniqueCards,candidate],base),/Missing expression/);
  draft[4]=false;
  assert.throws(()=>validateSenses([...uniqueCards,candidate],base),/Unresolved/);
  draft[3]='w1534 w0297';
  assert.throws(()=>validateSenses([...uniqueCards,candidate],base),/Incomplete/);
  draft[3]='w1534 w0585 w0297';
  assert.throws(()=>validateSenses([...uniqueCards,candidate],base),/non-word/);
  draft[3]='w1534 s0029 w0116';
  assert.throws(()=>validateSenses([...uniqueCards,candidate],base),/Wrong surface/);
  draft[3]='w1534 s0029 w0297';
  assert.equal(validateSenses([...uniqueCards,candidate],base).cards,uniqueCards.length+1);
  assert.throws(()=>validateSenses(uniqueCards,base),/Stale/);
  assert.throws(()=>validateSenses(uniqueCards,catalogSenses,[...addedSenses,addedSenses[0]]),/duplicate/);
});
test('offline additions abstain on homographs, conflicting cues and unknown words',()=>{
  const local=(es,fr)=>decomposition({id:'mine-abcdef',es,fr});
  assert.deepEqual(local('comprar un libro','acheter un livre').parts.map(p=>p.senseId),['w1534',null,'w0297']);
  assert.equal(local('comprar un piso','acheter un étage').parts.at(-1).status,'undecided');
  assert.equal(local('comprar un piso','acheter un appartement (Espagne)').parts.at(-1).senseId,'s0162');
  assert.equal(local('Por favor !','S’il vous plaît !').fixed,true);
  assert.equal(local('pintar un banco','peindre un banc').parts.at(-1).card,null);
  assert.equal(local('mi zorbito','mon zorbito').parts.at(-1).card,null);
});
test('20 generated sentences select ten pairs of competing meanings and survive export',()=>{
  assert.equal(fixture.length,20);
  const seen=new Set();
  for(const {text,senseId,fr} of fixture){
    const st=load(),target=cardForSense(senseId);
    const support=generatedSlots(text,[{senseId}]);
    assert.equal(target.fr,fr);
    const others=all.filter(c=>lemmaFor(c)===lemmaFor(target) && c!==target);
    assert.ok(others.length);
    assert.ok(!seen.has(senseId));
    seen.add(senseId);
    observeSentence(st,text,{kind:'shown',support});
    assert.equal(wordStrength(st,target),0);
    observeSentence(st,text,{kind:'context',support});
    const copy=importData(exportData(st));
    assert.equal(evidenceFor(copy,target).context,1,text);
    assert.ok(wordStrength(copy,target)>0);
    for(const other of others)assert.equal(wordStrength(copy,other),0,text+' → '+other.fr);
  }
  assert.equal(new Set([...seen].map(id=>lemmaFor(cardForSense(id)))).size,10);
});
test('missing, repeated and omitted generated words do not imply production',()=>{
  const st=load(), text='Veo un banco y otro banco.';
  assert.throws(()=>generatedSlots(text,[{senseId:'bad'}]));
  assert.throws(()=>generatedSlots(text,[{senseId:'w0116'}]));
  assert.throws(()=>generatedSlots('No está.',[{senseId:'w0116'}]));
  const support=generatedSlots(text,[{senseId:'w0116',start:7},{senseId:'s0490',start:20}]);
  observeSentence(st,'No lo veo.',{kind:'context',support});
  for(const s of support)assert.equal(wordStrength(st,s.card),0);
  observeSentence(st,text,{kind:'context',support});
  for(const s of support)assert.equal(evidenceFor(st,s.card).context,1);
});
