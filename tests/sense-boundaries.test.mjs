import test from 'node:test';
import assert from 'node:assert/strict';
import { entries } from '../js/dictionary-data.js';
import * as dictionary from '../js/dictionary.js';
import { uniqueCards } from '../js/catalog.js';
import { lookupWords } from '../js/lookup-index.js';
import { sheetChoices, sheetFields } from '../js/notebook-ui.js';
import { createCard } from '../js/notebook.js';
import { readingGloss, dictionaryGloss } from '../js/gloss.js';
import { sentenceCards, observeSentence } from '../js/sentence-memory.js';
import { keyFor } from '../js/stars.js';
import { evidenceFor, recordWord } from '../js/review.js';
import { load, importData, exportData } from '../js/store.js';
import { studyCards } from '../js/study-cards.js';
import { choiceDeck, choiceTargets } from '../js/target-kind.js';
import { translateQuiz } from '../js/directions.js';

const pos={n:'Nom',a:'Adjectif',v:'Verbe',d:'Adverbe',p:'Pronom',r:'Préposition',c:'Conjonction',x:'Expression'};
const add=(st,m)=>createCard({...m,...sheetFields(m)},null,[...uniqueCards,...st.notebook.cards],{allowCatalog:true});
function book(){
  const st=load();
  for(const word of ['mango','muñeca'])for(const option of sheetChoices(word))st.notebook.cards.push(add(st,option));
  return st;
}
test('every literal source meaning survives exact lookup, including shared translations and different parts of speech',async()=>{
  const groups=Map.groupBy(entries,([es])=>es.toLowerCase().normalize());
  let multiple=0;
  for(const [word,rows] of groups){
    if(rows.length>1)multiple++;
    const result=dictionary.exactSenses(word);
    assert.deepEqual(result,rows.map(([es,fr,code])=>({es,fr,pos:pos[code]})),word);
    assert.equal(new Set(result.map(r=>JSON.stringify(r))).size,result.length,word);
  }
  assert.ok(multiple>4000);
  assert.deepEqual(dictionary.exactSenses(' MUN\u0303ECA '),dictionary.exactSenses('muñeca'));
  for(const key of ['si','ano','el',''])assert.ok(dictionary.exactSenses(key).every(c=>c.es===key));
  assert.equal((await dictionaryGloss('bajo')).lines.length,8);
});
test('articles never hide other meanings or cause a silent autofill, and search collapses the catalog copy',()=>{
  for(const [word,article,count] of [['mango','el',3],['muñeca','la',2]]){
    const labels=x=>sheetChoices(x).map(m=>m.fr).sort();
    assert.equal(labels(word).length,count);
    assert.deepEqual(labels(article+' '+word),labels(word));
    const hits=lookupWords(word,uniqueCards,dictionary.lookup(word));
    assert.equal(hits.filter(r=>r.card.es.split(' ').at(-1)===word && r.card.es.split(' ').length<=2).length,count);
  }
  assert.deepEqual(sheetChoices('la mango'),[]);
});
test('same printed translation can have two grammatical roles, but adding the same role twice is rejected',()=>{
  const st=load(),m=sheetChoices('abisinio');
  assert.equal(m.length,2);
  const hits=lookupWords('abisinio',[],dictionary.lookup('abisinio'));
  assert.equal(hits.filter(r=>r.card.es==='abisinio').length,2);
  for(const option of m)st.notebook.cards.push(add(st,option));
  assert.throws(()=>add(st,m[0]),/existe/);
  assert.equal(new Set(st.notebook.cards.map(keyFor)).size,2);
});
test('three meanings remain separately reviewable through a miss, successful recall, save and retry',()=>{
  const st=book(),cards=st.notebook.cards;
  const fruit=cards.find(c=>c.fr==='Mangue'),tree=cards.find(c=>c.fr==='Manguier'),tool=cards.find(c=>c.fr.startsWith('Manche'));
  assert.equal(new Set(cards.map(keyFor)).size,5);
  assert.equal(keyFor(fruit),keyFor(uniqueCards.find(c=>c.es==='un mango')));
  recordWord(st,tool,'miss');
  recordWord(st,tree,'recalled');
  const copy=importData(exportData(st));
  assert.equal([...studyCards(copy).values()].filter(c=>cards.some(a=>keyFor(a)===keyFor(c))).length,5);
  assert.ok(evidenceFor(copy,tool).missed);
  assert.ok(evidenceFor(copy,tree).recalled);
  assert.equal(copy.wordReview[keyFor(fruit)],undefined);
  recordWord(copy,tool,'recalled');
  assert.deepEqual(copy.wordReview[keyFor(tree)],st.wordReview[keyFor(tree)]);
});
test('translation and evidence agree on each occurrence and never borrow another sense',()=>{
  for(const st of [load(),book()]){
    for(const [text,word,meaning] of [
      ['El mango de la sartén está roto.','mango','manche'],
      ['Este mango da frutos.','mango','manguier'],
      ['Quiero un mango.','mango','mangue'],
      ['Un jugo de mango, por favor.','mango','mangue'],
      ['Me torcí la muñeca.','muñeca','poignet'],
      ['La niña juega con su muñeca de trapo.','muñeca','poupée'],
    ]){
      const [before,after]=text.split(word);
      const hit=readingGloss({word,before,after},st.notebook.cards);
      const cards=sentenceCards(st,text).filter(c=>c.es.split(' ').at(-1)===word && c.es.split(' ').length<=2);
      assert.equal(hit.lines.length,1,text);
      assert.match(hit.lines[0],new RegExp(meaning,'i'),text);
      assert.deepEqual(cards.map(keyFor),hit.card?[keyFor(hit.card)]:[],text);
      if(st.notebook.cards.length || ['poignet','mangue'].includes(meaning))assert.match(hit.card.fr,new RegExp(meaning,'i'));
      else assert.equal(hit.card,undefined);
    }
    for(const [word,count] of [['mango',3],['muñeca',2]]){
      const hit=readingGloss({word,before:word==='mango'?'Mira el ':'Mira la '},st.notebook.cards);
      assert.equal(hit.lines.length,count);
      assert.equal(hit.card,undefined);
      assert.ok(!sentenceCards(st,'¿Dónde está mi '+word+'?').some(c=>c.es.endsWith(word)));
    }
  }
});
test('repeated headwords in one sentence can mean different things. Context evidence requires agreement',()=>{
  const st=book();
  const a='El mango de la sartén', b='un mango maduro';
  const text=a+' y '+b+' y '+b+'.';
  const hits=sentenceCards(st,text).filter(c=>c.es.endsWith('mango'));
  assert.equal(hits.length,2);
  observeSentence(st,a,{kind:'context',matched:b});
  for(const c of hits)assert.ok(!evidenceFor(st,c).context);
  observeSentence(st,text,{kind:'context'});
  for(const c of hits)assert.equal(evidenceFor(st,c).context,1);
});
test('practice keeps meanings selectable but never sets one against another as a decoy',()=>{
  const st=book();
  const forms=st.notebook.cards.filter(c=>c.es==='mango');
  const fruit=uniqueCards.find(c=>c.es==='un mango');
  assert.deepEqual(choiceTargets([...forms,fruit]),[]);
  const items=[...forms,fruit,...st.notebook.cards.filter(c=>c.es==='muñeca')];
  for(const [from,to] of [['fr','es'],['es','fr']]){
    const translated=translateQuiz({items},from,to).items;
    const deck=choiceDeck(translated,st,rows=>[...rows]);
    for(const target of translated){
      const choices=deck.alternatives(target);
      assert.equal(choices.length,1);
      assert.notEqual(choices[0].source.es.replace(/^un /,''),target.source.es.replace(/^un /,''));
    }
  }
});
test('a private competing meaning blocks automatic attribution even outside the reviewed cue list',()=>{
  const st=load();
  const card=uniqueCards.find(c=>c.es==='la mochila');
  assert.ok(card);
  assert.ok(sentenceCards(st,'La mochila.').includes(card));
  st.notebook.cards.push(createCard({es:'mochila',fr:'sac artisanal colombien',pos:'Nom'},null,[]));
  assert.equal(readingGloss({word:'mochila',before:'La '},st.notebook.cards).card,undefined);
  assert.ok(!sentenceCards(st,'La mochila.').some(c=>c.es.endsWith('mochila')));
});
test('competing cues, a nearby clause and a private alias never hijack a reviewed reading',()=>{
  const st=book();
  for(const text of ['Quiero un mango de la sartén.','El mango. Da frutos.','El mango, de madera.']){
    assert.ok(!sentenceCards(st,text).some(c=>c.es.endsWith('mango')),text);
  }
  st.notebook.cards.push(createCard({es:'el mango',fr:'le manche',pos:'Nom'},null,st.notebook.cards));
  const hit=readingGloss({word:'mango',after:' de madera'},st.notebook.cards);
  assert.match(hit.lines[0],/manche/);
  assert.equal(hit.card,undefined);
});
test('a bilingual market slot identifies the fruit for selection without teaching it from an isolated spelling',async()=>{
  const {goals}=await import('../js/scenario-data.js');
  const {generateScenario}=await import('../js/scenario-engine.js');
  const {scenarioWeight}=await import('../js/scenario-progress.js');
  const market=goals.find(g=>g.pack==='theme-31');
  const recipe=market.scenarios.find(s=>s.id==='theme-31-order');
  const fruit=recipe.slots.item.find(c=>c.es==='un mango');
  const st=book();
  const key=keyFor(fruit.source);
  const slot=fr=>sentenceCards(st,fruit.es,{translation:fr}).map(keyFor);
  assert.ok(!slot().includes(key));
  assert.ok(!slot('le manche').includes(key));
  assert.ok(slot(fruit.fr).includes(key));
  const draw=()=>{
    const scores=[];
    generateScenario({...recipe,pack:market.pack},{random:()=>0,weight:(es,fr)=>{
      const score=scenarioWeight(st,es,fr);
      if(es===fruit.es)scores.push(score);
      return score;
    }});
    assert.ok(scores.length);
    return scores[0];
  };
  const unseen=draw();
  recordWord(st,st.notebook.cards.find(c=>c.fr==='Manguier'),'miss');
  assert.equal(draw(),unseen);
  recordWord(st,fruit.source,'miss');
  assert.ok(draw()>unseen);
  assert.ok(sentenceCards(st,'Prefiero un mango, por favor.').some(c=>keyFor(c)===key));
});
