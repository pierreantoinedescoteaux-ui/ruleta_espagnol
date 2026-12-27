import test from 'node:test';
import assert from 'node:assert/strict';
import {topics,uniqueCards} from '../js/catalog.js';
import {load,exportData,importData} from '../js/store.js';
import {keyFor} from '../js/stars.js';
import {lessons} from '../js/rule-data.js';
import {sentenceTerms} from '../js/sentence-terms.js';
import {sentenceCards} from '../js/sentence-memory.js';
import {recordWord,evidenceFor} from '../js/review.js';
import {placement} from '../js/word-start.js';
import {wordContext} from '../js/word-lesson.js';
import {targetLabel} from '../js/target-kind.js';
import {suggestions} from '../js/search-index.js';
import {practicePack,scenes} from '../js/group-practice.js';
import {assessTurn} from '../js/flow-feedback.js';
import {releaseIndex,withdraw} from '../scripts/import-trace.mjs';

const cards=uniqueCards.filter(c=>c.wave===170);
const batch='rumbo-170-bridge';
test('every bridge target reaches group placement, including reusable frames containing a finite verb',()=>{
  const d=placement(load());
  const missing=cards.filter(c=>!d.entries.has(keyFor(c))).map(c=>c.es);
  assert.deepEqual(missing,[]);
  assert.equal(targetLabel(cards.find(c=>c.es==='creo que')),'Expression');
  assert.equal(targetLabel({es:'Creo que llegamos tarde.',pos:'Expression'}),'Phrase');
});
test('all nine books keep searchable, traceable targets with independent recall and contextual practice',()=>{
  const index=releaseIndex(),others=withdraw(index,batch);
  assert.equal(cards.length,108);
  assert.equal(index.size-others.size,cards.length);
  let units=0,examples=0;
  for(const [i,t] of topics.entries()){
    const added=t.items.filter(c=>c.wave===170);
    if(!added.length)continue;
    units++;
    assert.equal(added.length,12);
    const unit='theme-'+i, pack=practicePack(t,unit,scenes[i]);
    assert.ok(suggestions(added[0].es).some(r=>r.group===i && t.items[r.item]===added[0]),t.title);
    for(const card of added){
      const id=keyFor(card);
      assert.equal(index.get(id).unit,unit);
      assert.equal(index.get(id).batch,batch);
      assert.ok(wordContext(card),card.es);
      assert.ok(assessTurn({type:'recall',card},card.es).right,card.es);
      assert.ok(!assessTurn({type:'recall',card},'el helicóptero').right,card.es);
      for(const [es,fr] of [[card.example,card.translation],...(card.moreExamples||[])]){
        const row=pack.rows.find(r=>r.sense===id && r.es===es && r.fr===fr);
        assert.ok(row && row.answer && row.answer!==es,es);
        assert.ok(assessTurn({type:'full',row},es).right,es);
        assert.ok(sentenceCards({},es,{translation:fr}).some(c=>keyFor(c)===id),es);
        examples++;
      }
    }
  }
  assert.equal(units,9);
  assert.equal(examples,147);
});
test('promoting sentence and rule vocabulary preserves both histories across a profile reload',()=>{
  const rule=lessons.flatMap(l=>l.items).find(i=>i.id==='idad-realidad');
  const prior=[sentenceTerms.find(c=>c.es==='ayer'),{es:'la '+rule.answer,fr:'la '+rule.base}];
  const st=load();
  for(const old of prior){
    assert.equal(keyFor(old),keyFor(cards.find(c=>c.es===old.es)));
    recordWord(st,old,'recalled');
  }
  const restored=importData(exportData(st)),d=placement(restored);
  for(const old of prior){
    assert.ok(evidenceFor(restored,cards.find(c=>c.es===old.es)).recalled,old.es);
    assert.equal([...d.entries.values()].filter(r=>r.card.es===old.es).length,1,old.es);
  }
  assert.ok(!evidenceFor(restored,cards.find(c=>c.es==='hoy')).recalled);
});

test('a supporting sense keeps its catalogue example in review after being encountered in a longer phrase',async()=>{
  const {studyCards}=await import('../js/study-cards.js');
  const st=load(),ayer=sentenceTerms.find(c=>c.es==='ayer');
  recordWord(st,ayer,'recalled');
  const restored=importData(exportData(st));
  assert.equal(studyCards(restored).get(keyFor(ayer)),cards.find(c=>c.es==='ayer'));
});

test('an isolated reply and an idiom never award the unrelated literal sense',async()=>{
  const {wordReading}=await import('../js/sentence-memory.js');
  for(const [line,word,unrelated] of [
    ['No puedo.','No','no'],['No me acuerdo.','acuerdo','el acuerdo'],
    ['Estoy a punto de salir.','punto','el punto'],['A pesar de todo.','pesar','pesar'],
    ['En vez de salir.','vez','la vez'],['Un azul claro.','claro','claro'],
    ['La cerca está rota.','cerca','cerca']
  ]){
    const i=line.indexOf(word);
    const reading=wordReading({word,before:line.slice(0,i),after:line.slice(i+word.length)});
    assert.notEqual(reading.card?.es,unrelated,line);
    assert.ok(!sentenceCards({},line).some(c=>c.es===unrelated),line);
  }
  for(const es of ['no','claro','cerca']){
    const card=cards.find(c=>c.es===es);
    assert.ok(sentenceCards({},card.example).includes(card),card.example);
  }
});
