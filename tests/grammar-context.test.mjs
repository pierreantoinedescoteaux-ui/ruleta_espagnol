import test from 'node:test';
import assert from 'node:assert/strict';
import { lessons } from '../js/rule-data.js';
import { exchangeFor } from '../js/grammar-use.js';
import { contrasts, decisions, decisionFor, families, labels } from '../js/grammar-context.js';
import { uniqueCards } from '../js/catalog.js';

const read=es=>decisions(es).map(d=>[d.key,es.slice(d.start,d.end)]);
const keys=es=>decisions(es).map(d=>d.key);
test('each adaptive decision has an exact authored span, two distinct practice contexts and a family',()=>{
  const groups=new Map();
  function check(es,key,start,end,answer,practice=true){
    assert.match(key,/^[a-z][a-z-]{0,49}$/u,es);
    assert.ok(Object.hasOwn(labels,key),key);
    assert.ok(['prep','det','pron','verb','link','other'].includes(families[key]),key);
    assert.ok(decisions(es).some(r=>r.key===key && r.start===start && r.end===end),es);
    assert.equal(es.slice(start,end).toLowerCase(),answer.toLowerCase(),es);
    if(practice){
      if(!groups.has(key))groups.set(key,new Set());
      groups.get(key).add(es);
    }
  }
  for(const lesson of lessons.filter(l=>l.type==='usage'||l.id==='para')){
    for(const item of [...lesson.items,exchangeFor(lesson).item,exchangeFor(lesson,'later').item]){
      const start=item.prompt.indexOf('___');
      check(item.es,decisionFor(lesson,item),start,start+item.answer.length,item.answer,!item.partner);
    }
  }
  const fold=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
  assert.equal(new Set(contrasts.map(c=>c.es)).size,contrasts.length);
  for(const c of contrasts){
    assert.ok(c.es && c.fr && c.why && c.choices.length===3,c.es);
    assert.equal(new Set(c.choices.map(fold)).size,3,c.es);
    assert.ok(c.es.includes(' '));
    check(c.es,c.key,c.start,c.end,c.choices[0]);
  }
  for(const key of Object.keys(labels))assert.ok(groups.get(key)?.size>=2,key);
  assert.equal(decisionFor({id:'unknown'},{id:'unknown',key:'__proto__'}),undefined);
});
test('a, de, en and al keep their use across topics, including repeated a in one turn',()=>{
  assert.deepEqual(read('Voy a visitar a mi abuela.'),[['future','a'],['personal-a','a'],['possessive','mi']]);
  assert.deepEqual(read('Voy al estadio hoy.'),[['destination-al','al']]);
  assert.deepEqual(read('Veo al médico hoy.'),[['personal-a','al']]);
  assert.deepEqual(read('Vuelvo del estadio.'),[['origin-del','del']]);
  assert.deepEqual(read('Camino en el parque.'),[['location','en'],['article','el']]);
  assert.deepEqual(read('Pienso en el parque.'),[['pensar','en'],['article','el']]);
  assert.deepEqual(read('¿Vas en bus?'),[['transport','en']]);
  assert.ok(keys('No corro por el frío.').includes('cause'));
  assert.ok(keys('Corro por el parque.').includes('route'));
  assert.ok(keys('Salgo para entrenar.').includes('purpose'));
  assert.ok(keys('El regalo es para ti.').includes('recipient'));
  assert.ok(!keys('Es importante para ti.').includes('recipient'));
});
test('articles and clitic pronouns are disjoint, including counterexamples',()=>{
  assert.deepEqual(read('¿La foto? La tengo aquí.'),[['article','La'],['object','La']]);
  assert.deepEqual(read('¿Las llaves? Las tengo.'),[['plural','Las'],['object','Las']]);
  assert.deepEqual(read('Son las siete y cuarto.'),[['clock','las']]);
  assert.deepEqual(read('Es la una.'),[['clock','la']]);
  assert.ok(keys('El agua fría.').includes('stressed'));
  assert.ok(!keys('Él la firma.').includes('article'));
  assert.ok(keys('Me quedo aquí.').includes('reflexive'));
  for(const text of ['Me quedan dos días.','Nos queda un minuto.','Te llamo mañana.','El ruido me despierta.']){
    assert.ok(!keys(text).includes('reflexive'),text);
  }
  for(const text of ['al','___ el parque','',null,'Voy. Al.','¿Las?','La. Tengo.'])assert.deepEqual(decisions(text),[]);
});
test('ranges are ordered and preserve original Unicode indices across catalogue examples',()=>{
  const texts=new Set(uniqueCards.flatMap(c=>[c.example,...(c.moreExamples||[]).map(([es])=>es)]).filter(Boolean));
  const nfd='🇨🇴 Música en el parque.';
  assert.deepEqual(read(nfd),[['location','en'],['article','el']]);
  let classified=0;
  for(const es of texts){
    const found=decisions(es);
    if(found.length)classified++;
    let end=0;
    for(const row of found){
      assert.ok(Object.hasOwn(labels,row.key),es);
      assert.ok(row.start>=end && row.end<=es.length,es);
      assert.match(es.slice(row.start,row.end),/^[\p{L}\p{M}]+(?: [\p{L}\p{M}]+)*$/u,es);
      end=row.end;
    }
  }
  // A coverage sanity check. Matching spans alone do not prove learning.
  assert.ok(classified>texts.size*.7);
});
