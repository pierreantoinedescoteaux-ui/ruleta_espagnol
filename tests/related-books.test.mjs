import test from 'node:test';
import assert from 'node:assert/strict';
import { topics, places } from '../js/catalog.js';
import { libraryItems } from '../js/library.js';
import { createCard } from '../js/notebook.js';
import { relatedBooks, vocabularyLabel } from '../js/related-books.js';
import { subjectLinks } from '../js/connections.js';
import { facets } from '../js/taxonomy.js';
import { scenes, practicePack } from '../js/group-practice.js';
import { progression } from '../js/levels.js';

test('running, gym and its exercise subgroup share one complete optional body book',()=>{
  const body=topics.find(t=>t.title==='Le corps en mouvement');
  const gym=places.find(p=>p.slug==='gym');
  const run=topics.find(t=>t.pack==='run');
  const progress=progression(run,{});
  const before=progress.info();
  const elbow=createCard({es:'el codo',fr:'le coude',category:'Haut du corps',pos:'Nom'},null,[]);
  const forearm=createCard({es:'el antebrazo',fr:'l’avant-bras',category:'Haut du corps',pos:'Nom'},null,[]);
  // Before the expansion, a saved elbow had no catalog key.
  delete elbow.catalogKey;
  for(const source of [run,gym,{id:'theme-18'},{id:'facet-category-Musculation'}]){
    const [link]=relatedBooks(source);
    assert.equal(link.title,'Parties du corps');
    assert.equal(link.target,body);
    assert.equal(vocabularyLabel(link,{notebook:{cards:[elbow,forearm]}}),
      'Parties du corps · '+(body.items.length+1)+' fiches');
    assert.deepEqual(libraryItems(link.target,[forearm]),[...body.items,forearm]);
    const augmented=libraryItems(link.target,[elbow,forearm]);
    assert.deepEqual(augmented,[...body.items.map(c=>c.es==='el codo'?elbow:c),forearm]);
    assert.ok(body.items.some(c=>c.es==='la rodilla'));
    assert.ok(body.items.some(c=>c.es==='la mano'));
  }
  assert.deepEqual(progress.info(),before);
  assert.equal(progress.rankOf(elbow),0);
  for(const card of body.items)assert.equal(progress.rankOf(card),0);
});

test('venue books and free practice share links even without the scene shortcut',()=>{
  for(const [index,slug] of Object.entries(scenes)){
    const venue=places.find(p=>p.slug===slug);
    const links=relatedBooks(venue);
    assert.ok(links.length);
    assert.deepEqual(relatedBooks({id:'theme-'+index}),links);
  }
});

test('reviewed references use the exact category, never a same-named tag or draft',()=>{
  for(const [i,topic] of topics.entries()){
    if(!topic.relatedCategories)continue;
    const links=relatedBooks({id:'theme-'+i});
    assert.deepEqual(links.map(link=>link.title),topic.relatedCategories);
    for(const {title,target} of links){
      assert.equal(target,facets.find(f=>f.id==='category-'+title));
      assert.ok(target.items.length);
    }
  }
  assert.deepEqual(relatedBooks({id:'mine:Gym',relatedCategories:['Danse']}),[]);
  assert.deepEqual(relatedBooks({id:'run',reviewOnly:true}),[]);
});

test('gym and running link both ways while the book keeps only vocabulary',()=>{
  for(const [id,other] of [['run','theme-18'],['theme-18','run']]){
    const links=subjectLinks({id});
    assert.ok(links.contexts.some(link=>link.id===other));
    assert.deepEqual(relatedBooks({id}),links.categories);
    assert.ok(links.categories.some(link=>link.title==='Parties du corps'));
    assert.ok(!links.categories.some(link=>link.id===other));
  }
});

test('birds connect to their animal parent without copying subject entries',()=>{
  const birds=facets.find(f=>f.id==='category-Oiseaux');
  const link=subjectLinks({id:'theme-21'}).children.find(link=>link.target===birds);
  assert.ok(link);
  for(const source of [birds,{id:link.id},practicePack(birds,link.id)]){
    assert.ok(subjectLinks(source).parents.some(row=>row.target===topics[21]));
  }
});
