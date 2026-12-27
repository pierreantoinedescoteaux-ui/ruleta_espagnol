import test from 'node:test';
import assert from 'node:assert/strict';
import { topics } from '../js/catalog.js';
import { facets } from '../js/taxonomy.js';
import { suggestions } from '../js/search-index.js';
import { allows, practicePack } from '../js/group-practice.js';
import { localGloss, readingGloss } from '../js/gloss.js';
import { progression } from '../js/levels.js';
import { keyFor } from '../js/stars.js';
import { recordWord, sprintReady } from '../js/review.js';
import { load, exportData, importData } from '../js/store.js';

const colors=practicePack(topics[25],'theme-25');
const time=practicePack(topics[26],'theme-26');
const category=title=>facets.find(f=>f.id==='category-'+title);

test('each color has four reviewed contexts with choices that fit the same noun',()=>{
  assert.ok(colors.items.length>=12);
  assert.deepEqual(new Set(category('Couleurs').items),new Set(colors.items));
  assert.equal(suggestions('marrón')[0].title,'Les couleurs');
  for(const card of colors.items){
    const rows=colors.rows.filter(row=>row.sense===keyFor(card));
    assert.equal(rows.length,4);
    assert.ok(card.en);
    for(const row of rows){
      assert.equal(new Set(row.options).size,4);
      for(const option of row.options){
        assert.ok(colors.rows.some(other=>other.es===row.before+option+row.after));
        assert.ok(localGloss(option).length);
      }
    }
  }
  for(const [es,fr] of [
    ['¿Cuánto cuesta el reloj morado?', 'Combien coûte la montre violette ?'],
    ['Busco una gorra anaranjada.', 'Je cherche une casquette orange.'],
    ['Llevo los tenis marrones.', 'Je porte les chaussures marron.'],
    ['¿Tienes medias amarillas?', 'Tu as des chaussettes jaunes ?'],
  ])assert.equal(colors.rows.find(r=>r.es===es).fr,fr);
  // Two reviewed colours support a shop choice. One cannot.
  const pair=colors.items.filter(c=>['azul','rojo'].includes(c.es));
  assert.equal(pair.length,2);
  for(const level of [1,2,3]){
    assert.equal(allows(colors,colors.items,'talk',level),true);
    assert.equal(allows(colors,pair,'talk',level),true);
    assert.equal(allows(colors,pair.slice(0,1),'talk',level),false);
  }
});

test('clock times and parts of the day have contexts of their own outside duration dialogue',()=>{
  for(const title of ['Heures','Moments de la journée']){
    const group=category(title), pack=practicePack(group,'facet-'+group.id);
    assert.ok(group.items.length>=4);
    assert.equal(pack.social.length,0);
    for(const card of group.items){
      assert.ok(time.items.includes(card));
      assert.ok(card.en);
      assert.equal(pack.rows.filter(row=>row.sense===keyFor(card)).length,2);
    }
  }
  assert.equal(time.social.find(role=>role.key==='duration').pool.length,6);
  assert.ok(time.items.every(c=>time.rows.filter(r=>r.sense===keyFor(c)).length>=2));
  for(const [before,word,fr] of [
    ['Ya es la ','una','il est une heure'],['Nos vemos a la ','una','à une heure'],
    ['Son las tres y ','cuarto','et quart'],['Son las cinco y ','media','et demie'],
    ['El concierto termina a ','medianoche','minuit'],
  ])assert.ok(readingGloss({before,word}).lines.includes(fr));
});

test('an earned four-color level and independent recalls survive the larger group',()=>{
  const old=[['rojo','rouge'],['azul','bleu'],['negro','noir'],['blanco','blanc']].map(([es,fr])=>({es,fr}));
  const state=load(), original=progression({id:colors.id,items:old},state);
  for(const card of original.scope().cards){
    recordWord(state,card,'recalled');
    original.record({targets:[card],type:'recall',outcome:'right',day:'2026-03-01'});
  }
  assert.equal(original.info().stages[0].earned,true);
  const saved=importData(exportData(state)), expanded=progression(colors,saved);
  assert.equal(expanded.info().stages[0].earned,true);
  expanded.choose(1);
  assert.deepEqual(expanded.scope().cards.map(keyFor),old.slice(0,2).map(keyFor));
  expanded.choose(0);
  assert.equal(expanded.scope().cards.length,colors.items.length);
  assert.deepEqual(colors.items.filter(c=>sprintReady(saved,c)).map(keyFor),old.slice(0,2).map(keyFor));
});
