import test from 'node:test';
import assert from 'node:assert/strict';
import {topics, places} from '../js/catalog.js';
import {scenes} from '../js/group-practice.js';
import {libraryItems} from '../js/library.js';
import {createCard} from '../js/notebook.js';
import {sprintPool} from '../js/sprint-plan.js';
import {load} from '../js/store.js';
import {recordWord,sprintReady} from '../js/review.js';

test('venue Sprint and Libre share additions without changing lessons or bypassing recall',()=>{
  for(const place of places){
    const group=topics.find((g,i)=>scenes[i]===place.slug);
    const st=load();
    const base=place.group.items.slice();
    const added=createCard({es:'el vecino',fr:'le voisin',pos:'Nom',category:place.label,tags:place.group.title},null,[]);
    st.notebook.cards=[added];
    assert.ok(libraryItems(group,st.notebook.cards).includes(added));
    const sprint=libraryItems(place.group,st.notebook.cards);
    assert.deepEqual(sprint,[...base,added]);
    assert.ok(place.rounds.every(r=>!r.items.includes(added)));
    const ready=()=>sprintPool(sprint.filter(c=>sprintReady(st,c)));
    recordWord(st,added,'seen');
    assert.ok(!ready().includes(added));
    recordWord(st,added,'recalled');
    assert.ok(ready().includes(added));
    assert.deepEqual(libraryItems(place.group,[]),base);
  }
});

test('the bus keeps question words and accepts a tag from the transport topic',()=>{
  const bus=places.find(p=>p.slug==='bus');
  const card=createCard({es:'el andén',fr:'le quai',pos:'Nom',tags:'Dans les transports'},null,[]);
  const pool=libraryItems(bus.group,[card]);
  assert.ok(pool.includes(card));
  for(const word of ['dónde','adónde','cómo']) assert.ok(pool.some(c=>c.es===word));
});
