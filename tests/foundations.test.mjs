import {sentenceCards} from '../js/sentence-memory.js';
import {readingGloss} from '../js/gloss.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {compile,inputs,preserve,render,uses} from '../scripts/foundations.mjs';
import {foundations} from '../js/foundation-batches.js';
import {appendBatches} from '../js/batch-registry.js';
import {batches} from '../js/content-batches.js';
import {topics,baseTopics,uniqueCards} from '../js/catalog.js';
import {keyFor} from '../js/stars.js';
import {metadata} from '../js/taxonomy.js';
import {suggestions} from '../js/search-index.js';
import {unitPath} from '../js/unit-path.js';
import {load} from '../js/store.js';
import {progression} from '../js/levels.js';
import {practicePack,scenes} from '../js/group-practice.js';
import {assessTurn} from '../js/flow-feedback.js';
import {genderFor} from '../js/word-hints.js';
import {inventory} from '../scripts/curriculum-audit.mjs';
import {resolveVerb} from '../js/verb-roster.js';

const id=b=>Number(b.unit.slice(6));
const old=appendBatches(baseTopics,batches);
const installed=()=>readFileSync(new URL('../js/foundation-batches.js',import.meta.url),'utf8');

test('reviewed groups compile deterministically and fail closed on incomplete or conflicting evidence',()=>{
  const next=compile(inputs());
  assert.equal(render(next),installed());
  preserve(next);
  for(const corrupt of [
    b=>b.rows[0][1]='',
    b=>b.rows[0][3]='No está la palabra.',
    b=>b.rows[0][5]='unknown',
    b=>b.rows[0][6]='sens incorrect',
    b=>b.rows.push(b.rows[0]),
    b=>b.reuse.push('carte inconnue'),
    b=>b.starters=['foo'],
    b=>b.starters=[b.rows[0][0],b.rows[0][0]],
    b=>b.examples={absent:['uno','deux']},
    b=>b.tips={absent:'test'},
  ]){
    const draft=inputs();
    corrupt(draft[0]);
    assert.throws(()=>compile(draft));
  }
  const draft=inputs();
  const media=draft.find(b=>b.unit==='theme-38');
  media.rows.find(([es])=>es==='el anuncio')[1]='La publicité';
  assert.throws(()=>compile(draft),/Ambiguous French prompt/);
  next[0].cards[0].fr='sens différent';
  assert.throws(()=>preserve(next),/Migrate/);
});

test('every new meaning has a bilingual, answerable practice row, exact sense and metadata',()=>{
  const before=new Set(old.flatMap(t=>t.items.map(keyFor)));
  const active=new Set(uniqueCards.map(keyFor));
  const added=new Set();
  for(const b of foundations){
    const t=topics[id(b)],pack=practicePack(t,b.unit,scenes[id(b)]);
    assert.equal(t.title,b.title);
    assert.ok(new Set(t.items.map(keyFor)).size>=20,t.title);
    for(const c of b.cards){
      const k=keyFor(c), meta=metadata(c);
      assert.ok(!before.has(k) && active.has(k) && !added.has(k),c.es);
      added.add(k);
      assert.equal(meta.category,c.domain,c.es);
      assert.equal(meta.pos,c.pos,c.es);
      assert.ok(meta.family && meta.family!=='Vocabulaire',c.es);
      const row=pack.rows.find(r=>r.sense===k && r.es===c.example && r.fr===c.translation);
      assert.ok(row,c.es+' · '+c.example);
      assert.equal(row.before+row.answer+row.after,row.es);
      assert.ok(row.answer && row.answer!==row.es,c.es);
      assert.ok(assessTurn({type:'full',row},row.es).right,c.es);
    }
    for(const [es,fr] of b.reuse){
      const card=t.items.find(c=>c.es===es && c.fr===fr);
      assert.ok(card && topics.some(g=>g!==t && g.items.includes(card)),es);
      assert.ok(pack.rows.some(r=>r.sense===keyFor(card)),es);
    }
  }
  const addedSlots=old.flatMap(t=>t.items.filter(c=>c.wave===155));
  assert.equal(addedSlots.length,10);
  assert.equal(before.size,663+addedSlots.length);
  assert.ok(added.size>=758);
  assert.deepEqual(active,new Set([...before,...added]));
  assert.ok(inventory().anchors.every(a=>a.gap===0 && a.count>=20));
});

test('new subject names go directly to a single shared progress page and every map stop works',()=>{
  const path=unitPath(load());
  for(const b of foundations.filter(b=>b.kind==='new')){
    const t=topics[id(b)],p=practicePack(t,b.unit);
    const hits=suggestions(t.title);
    assert.equal(hits[0].topicId,b.unit,t.title);
    assert.equal(hits.filter(h=>h.title===t.title).length,1,t.title);
    assert.equal(path.filter(u=>u.id===b.unit).length,1,t.title);
    const cards=progression(p,{}).scope().cards;
    assert.ok(cards.length>=20,t.title);
    if(b.starters)assert.deepEqual(cards.slice(0,b.starters.length).map(c=>c.es),b.starters);
  }
  assert.equal(suggestions('hiking')[0].group,29);
  assert.equal(suggestions('el banco')[0].item,0);
});

test('every extended unit preserves prior positions and a started Bronze scope after restoration',()=>{
  for(const b of foundations.filter(b=>b.kind==='extend')){
    const i=id(b),previous=old[i],expanded=topics[i];
    assert.deepEqual(expanded.items.slice(0,previous.items.length),previous.items);
    const state={},progress=progression({...previous,id:b.unit},state);
    const start=progress.scope().cards;
    progress.record({type:'words',outcome:'right',targets:[start[0]]});
    const resumed=progression({...expanded,id:b.unit},JSON.parse(JSON.stringify(state)));
    assert.deepEqual(resumed.scope().cards.map(keyFor),start.map(keyFor),b.title);
    resumed.choose(0);
    assert.deepEqual(resumed.scope().cards.map(keyFor),expanded.items.map(keyFor),b.title);
  }
});

test('stressed initial a, occupational nouns, regional pairs and register are separate from verb recognition',()=>{
  const find=es=>uniqueCards.find(c=>c.es===es);
  for(const noun of ['el ama de casa','el aula','el agua'])assert.equal(genderFor(find(noun)),'f',noun);
  assert.equal(genderFor(find('el arte')),'m');
  assert.equal(resolveVerb('el comercial',find('el comercial')),null);
  assert.equal(find('el helado').fr,'la glace');
  assert.equal(find('el banco').fr,'la banque');
  assert.equal(find('la colonia').fr,'l’eau de Cologne');
  assert.equal(find('el oído').fr,'l’oreille (organe de l’audition)');
  assert.ok(find('el móvil') && find('el celular'));
  assert.equal(uniqueCards.filter(c=>/socorro/i.test(c.es)).length,1);
});

test('the local reading of each authored example retains its exact bilingual focus without guessing from a keyword',()=>{
  for(const b of foundations)for(const c of b.cards){
    for(const [es,translation] of [[c.example,c.translation],...(c.moreExamples||[])]){
      assert.ok(sentenceCards({},es,{translation}).some(v=>keyFor(v)===keyFor(c)),es);
    }
  }
  const greeting=uniqueCards.find(c=>c.es==='hola');
  assert.ok(!sentenceCards({},greeting.example,{translation:'unrelated'}).includes(greeting));
  for(const [text,bad] of [['Sal de aquí.','la sal'],['El libro está sobre la mesa.','el sobre'],
    ['Él la firma.','la firma'],['Él la cocina.','la cocina'],['Me siento en el banco del parque.','el banco'],
    ['¿Estás usando este banco?','el banco'],['Yo traje la maleta.','el traje']]){
    assert.ok(!sentenceCards({},text).some(c=>c.es===bad),text);
  }
  assert.equal(readingGloss({word:'sal',before:'¿Dónde está la ',after:'?'}).lines[0],'le sel');
  assert.match(readingGloss({word:'Sal',after:' de aquí.'}).lines[0],/sors/);
  assert.equal(readingGloss({word:'sobre',before:'en el ',after:'.'}).lines[0],'l’enveloppe');
  assert.match(readingGloss({word:'sobre',after:' la mesa'}).lines[0],/sur/);
});

test('each reviewed use produces a distinct bilingual exercise in the correct unit',()=>{
  const tally=band=>uses.filter(row=>row[2]===band).length;
  assert.deepEqual([tally('A1'),tally('A2')],[110,176]);
  assert.equal(new Set(uses.map(row=>row[0])).size,286);
  const contexts=new Set();
  const byCard=new Map();
  for(const b of foundations){
    const pack=practicePack(topics[id(b)],b.unit,scenes[id(b)]);
    for(const c of b.cards)byCard.set(c.es,{c,pack});
  }
  for(const [ref,,,es,text,translation] of uses){
    const {c,pack}=byCard.get(es);
    assert.ok(!contexts.has(text),ref+' · '+text);
    contexts.add(text);
    const row=pack.rows.find(r=>r.sense===keyFor(c) && r.es===text && r.fr===translation);
    assert.ok(row,ref+' · '+text);
    assert.ok(row.answer && row.before+row.answer+row.after===text,text);
    assert.ok(assessTurn({type:'full',row},text).right,text);
    assert.ok(sentenceCards({},text,{translation}).some(t=>keyFor(t)===keyFor(c)),text);
  }
  assert.ok(sentenceCards({},'Hay una parada de taxis.').some(c=>c.es==='el taxi'));
  assert.ok(!sentenceCards({},'El taxista llega.').some(c=>c.es==='el taxi'));
  assert.throws(()=>inputs([...uses,uses[0]]),/repeated/);
  const bad=structuredClone(uses);
  bad[0][3]='absent';
  assert.throws(()=>inputs(bad),/unambiguous/);
  const again=structuredClone(uses);
  again[0][4]='Otra cosa.';
  assert.throws(()=>compile(inputs(again)),/target|Target/);
});

test('an expression can change the sense of its noun without hiding the ordinary meaning elsewhere',()=>{
  const variants=JSON.parse(readFileSync(new URL('../data/everyday-variants.json',import.meta.url)));
  for(const [unit,rows] of Object.entries(variants)){
    for(const [es,fr,,text,translation] of rows){
      const item=topics[Number(unit.slice(6))].items.find(c=>c.es===es && c.fr===fr);
      assert.ok(item && sentenceCards({},text,{translation}).includes(item),es);
    }
  }
  for(const [word,other,compound,excluded] of [
    ['partido','político','el partido político','el partido'],
    ['cocina','eléctrica','la cocina eléctrica','la cocina'],
    ['guion','bajo','el guion bajo','el guion'],
    ['mala','letra','mala letra','la letra'],
  ]){
    assert.equal(readingGloss({word,after:' '+other}).card?.es,compound);
    assert.equal(readingGloss({word:other,before:word+' '}).card?.es,compound);
    const learned=sentenceCards({},compound).map(c=>c.es);
    assert.ok(learned.includes(compound) && !learned.includes(excluded),compound);
    assert.ok(sentenceCards({},compound+'. '+excluded+'.').some(c=>c.es===excluded),excluded);
  }
  assert.ok(!sentenceCards({},'Mi abuela tiene buena letra.').some(c=>c.es==='la letra'));
  assert.match(readingGloss({before:'¡',word:'Llama',after:' a los bomberos!'}).lines[0],/appelle/);
  assert.equal(readingGloss({word:'cepillarse'}).lines[0],'se brosser');
});
