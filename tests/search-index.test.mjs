import test from 'node:test';
import assert from 'node:assert/strict';
import { destinations, search } from '../js/search-index.js';
import { readFileSync } from 'node:fs';
import { activities, places, topics, uniqueCards } from '../js/catalog.js';
import { collections } from '../js/taxonomy.js';
import { libraryResults } from '../js/library.js';
import { createCard } from '../js/notebook.js';
import { units } from '../js/course.js';
import { catalogVerbs } from '../js/verb-roster.js';
import { VERBS } from '../js/verbs.js';

test('common requests lead with the matching destination', () => {
  for (const [q,kind,field,value] of [
    ['expression','section','section',0], ['expressions','section','section',0],
    ['Jim','venue','slug','gym'], ['GYM','venue','slug','gym'],
    ['cafe','venue','slug','cafe'], ['conjugaison','drill','irregular',false],
    ['irréguliers','drill','irregular',true], ['irregular verbs','drill','irregular',true],
    ['tomar','verb','inf','tomar'], ['tinto','card','title','un tinto'],
    ['favorites','topic','group','saved'], ['micro','page','hash','#reglages'],
    ['workout','venue','slug','gym'], ['conjugai','drill','irregular',false],
    ['autobus','venue','slug','bus'], ['sentence','mode','mode','phrases'],
  ]) {
    const [first] = search(q);
    assert.equal(first.kind,kind,q);
    assert.equal(first[field],value,q);
  }
});

test('conjugated forms open the relevant tense and preserve ambiguous verbs', () => {
  for (const [query,inf,tense] of [
    ['tomó','tomar','pret'],['tendria','tener','cond'],['voy a bailar','bailar','irA'],
    ['vendrás','venir','fut'],['vengo','venir','pres'],
  ]) {
    const [hit] = search(query);
    assert.equal(hit.inf,inf,query);
    assert.equal(hit.tense,tense,query);
  }
  for (const inf of ['ser','ir']) assert.ok(search('fui').some(h=>h.inf===inf && h.tense==='pret'));
  assert.equal(search('tomar')[0].tense,'pres');
});

test('destinations preserve original card, venue, course and verb indices', () => {
  const ofKind = kind => destinations.filter(hit => hit.kind === kind);
  assert.deepEqual(new Set(ofKind('card').map(h=>topics[h.group].items[h.item])), new Set(uniqueCards));
  assert.equal(ofKind('verb').length,catalogVerbs.length);
  assert.equal(ofKind('venue').length,places.reduce((n,p)=>n+1+p.rounds.length,0));
  assert.equal(ofKind('unit').length,units.length*5);
  assert.ok(ofKind('unit').some(h=>h.unit===units.length-1 && h.round===3));
  assert.ok(destinations.every(h=>h.title && h.subtitle));
  for (const q of ['','  ','¿?!','xyzxyzxyz']) assert.deepEqual(search(q),[]);
});

test('venue goals and themed vocabulary outrank incidental metadata', () => {
  for (const [group, names] of [
    [19,['body parts','body part','body','parties du corps','corps']],
    [20,['landscapes','paysage','nature']],
    [21,['animals','animaux']],
  ]) for (const q of names) assert.equal(search(q)[0].group,group,q);
  for (const [q,round] of [['running',3],['gym conversations',2]]) {
    const [hit] = search(q);
    assert.equal(hit.slug,'gym');
    assert.equal(hit.round,round);
  }
  assert.equal(search('entrenamos')[0].inf,'entrenar');
  assert.ok(search('gym').some(hit=>hit.kind==='card'));
  for (const c of collections) {
    for (const q of [c.title,...c.aliases]) assert.ok(search(q).some(hit=>hit.collection===c.id),q);
  }
});

import { facets, sections } from '../js/taxonomy.js';
import { goals, nextGoal, path } from '../js/route-plan.js';
import { slugs } from '../js/lesson.js';

test('the suggested route and search share the 14 independent goals in display order',()=>{
  assert.equal(path.length,places.reduce((sum,p)=>sum+p.rounds.length,0));
  assert.deepEqual(goals(places[3]), [2,3,4,0,1]);
  assert.deepEqual([...new Set(path.map(row=>row.slug))],['cafe','gym','salsa','bus']);
  for (const [i,row] of path.entries()) {
    assert.equal(nextGoal(row.slug,row.round),path[(i+1)%path.length]);
    assert.equal(slugs[places.indexOf(row.place)],row.slug);
    const hit=search(row.title).find(hit=>hit.slug===row.slug && hit.round===row.round);
    assert.equal(hit.subtitle,row.place.label+' · Objectif '+(goals(row.place).indexOf(row.round)+1));
  }
});

test('every generated vocabulary group and section has a search destination',()=>{
  for (const {title,id,items} of facets) {
    assert.ok(items.length);
    assert.ok(search(title).some(h=>h.collection===id),title);
  }
  for (const [section,[title]] of sections) assert.ok(search(title).some(h=>h.section===section));
  assert.equal(search('birds')[0].collection,'category-Oiseaux');
  assert.equal(search('dialogue gym')[0].mode,'talk');
  assert.equal(search('gym equipment')[0].round,0);
  assert.equal(search('yo hago')[0].person,0);
});

test('each place has a unique route, icon and direct shortcuts to every activity', () => {
  const sprite = readFileSync(new URL('../assets/symbols.svg', import.meta.url),'utf8');
  assert.equal(new Set(slugs).size, places.length);
  assert.equal(new Set(activities.map(a=>a.id)).size, activities.length);
  for (const {slug, icon, label} of places) {
    assert.match(slug, /^[a-z0-9-]+$/);
    assert.ok(sprite.includes('id="'+icon+'"'),slug);
    for (const activity of activities) {
      const query = activity.label + ' ' + label;
      const [hit] = search(query);
      assert.equal(hit.slug,slug,query);
      assert.equal(hit.mode,activity.id,query);
    }
  }
  for (const q of ['gym','jim','café','transports','salsa','phrases']) {
    assert.ok(!search(q).some(h=>h.kind==='mode' && h.slug),q);
  }
  assert.equal(search('parler de course')[0].mode,'talk');
  assert.equal(search('chrono danse')[0].slug,'salsa');
});

import { suggestions } from '../js/search-index.js';
test('all course lessons and mixed challenges are individually reachable from compact search', () => {
  assert.deepEqual(suggestions('défi passé').map(hit=>hit.unit),[3,4]);
  units.forEach((u,unit)=>{
    [...u.rounds.map(r=>r.title),'défi '+u.title].forEach((query,round)=>{
      const hit=suggestions(query).find(h=>h.kind==='unit');
      assert.deepEqual([hit?.unit,hit?.round],[unit,round],query);
    });
  });
});

test('global suggestions are short, category-first and free of individual vocabulary rows', () => {
  for (const q of ['a','verbes','émo','cours','boissons','gym','musique','salsa','animaux','futur',
    'genou','café noir','tinto','el jaguar','tom','pays','abcxyz','',...facets.map(f=>f.title)]) {
    const rows = suggestions(q);
    assert.ok(rows.length<=4,q);
    assert.ok(rows.every(row=>row.kind!=='card'),q);
    assert.equal(rows.length,new Set(rows.map(row=>row.title)).size,q);
  }
  assert.deepEqual(suggestions('emotions').map(h=>h.topicId),['feel']);
  assert.deepEqual(suggestions('gym').map(h=>h.kind),['venue','collection']);
  assert.equal(suggestions('food')[0].collection,'family-Repas et boissons');
  assert.equal(suggestions('genou')[0].group,19);
  assert.equal(suggestions('genou')[0].item,0);
  assert.equal(suggestions('el jaguar')[0].group,21);
  assert.equal(suggestions('tinto')[0].kind,'topic');
  assert.equal(suggestions('tom').some(h=>h.kind==='verb'),false);
  const results=suggestions('pays');
  assert.equal(results[0].topicId,'theme-34');
  const country=results.find(h=>h.item!=null);
  assert.equal(topics[country.group].items[country.item].es,'el país');
});

test('subject aliases open one progress screen while explicit journeys and venue goals remain available',()=>{
  for(const query of ['running','runn','jogging','course à pied','Courir ensemble','run','footing','salir a correr']){
    const hits=suggestions(query);
    assert.deepEqual(hits.map(h=>[h.topicId,h.title]),[['run','Course à pied']],query);
    assert.equal(topics[hits[0].group].pack,'run');
  }
  for(const query of ['parler de course','running conversation','dialogue running']){
    assert.deepEqual(suggestions(query).map(h=>[h.topicId,h.view]),[['run','talk']],query);
  }
  for(const query of ['corps','body parts','parties du corps','Le corps en mouvement']){
    const [hit]=suggestions(query);
    assert.deepEqual([hit.topicId,hit.title],['theme-19','Parties du corps'],query);
  }
  assert.equal(suggestions('Courir entre amis')[0].kind,'session');
  assert.equal(suggestions('Choisir ses exercices')[0].round,4);
  assert.equal(suggestions('dialogue gym')[0].slug,'gym');
  assert.ok(search('Courir ensemble').some(h=>h.slug==='gym' && h.round===3));
});

test('direct words, verb tables and filtered vocabulary retain their original destinations',()=>{
  for(const query of ['courir','correr']){
    const hits=suggestions(query);
    assert.equal(selectedWord(hits[0]),'correr');
    assert.ok(hits.some(hit=>hit.inf==='correr'));
    assert.ok(hits.some(hit=>hit.topicId==='run'));
    assert.ok(!hits.some(hit=>hit.slug==='gym'));
  }
  for(const query of ['el cuerpo','genou','verbes running','verbes émotions']){
    const [hit]=suggestions(query);
    assert.ok(hit.item!=null || hit.pos,query);
    assert.equal(hit.topicId,undefined,query);
  }
});

test('a personal word joins the canonical running result and still has an editable lookup',()=>{
  const card=createCard({es:'la milla',fr:'le mille',pos:'Nom',category:'Running'},null,[]);
  const cards=[card];
  const lookup=q=>libraryResults(cards,q,suggestions(q,cards));
  const hits=lookup('running');
  assert.deepEqual(hits.map(h=>h.topicId),['run']);
  assert.ok(hits[0].subtitle.endsWith((topics[hits[0].group].items.length+1)+' fiches'));
  assert.equal(lookup(card.es)[0].cardId,card.id);
});

test('exact verbs, activities and word class filters survive the compact list', () => {
  for (const verb of VERBS) assert.ok(suggestions(verb.inf).some(h=>h.inf===verb.inf),verb.inf);
  for (const {label,slug} of places) for (const activity of activities) {
    const [first]=suggestions(activity.label+' '+label);
    assert.equal(first.slug,slug);
    assert.equal(first.mode,activity.id);
  }
  assert.equal(suggestions('yo hago').find(h=>h.kind==='verb').inf,'hacer');
  assert.deepEqual(suggestions('fui').map(h=>h.inf).sort(),['ir','ser']);
  for (const q of ['verbes émotions','emotions verbs','nom émotions']) {
    const [hit] = suggestions(q);
    assert.equal(hit.collection,'emotions');
    assert.equal(hit.pos,q.startsWith('nom')?'Nom':'Verbe');
  }
});

function selectedWord(hit) {
  const group = hit.collection
    ? [...collections, ...facets].find(group => group.id === hit.collection)
    : topics[hit.group];
  return group.items[hit.item]?.es;
}

test('singular and plural foot aliases open the exact card within the suggested group', () => {
  for (const query of ['feet','foot','pie','pies','pied','pieds','los pies','les pieds']) {
    const [first] = suggestions(query);
    assert.ok(['Jambes et pieds','Le corps en mouvement'].includes(first.title),query);
    assert.equal(selectedWord(first),'el pie',query);
  }
  assert.equal(selectedWord(suggestions('geno')[0]),'la rodilla');
  assert.ok(suggestions('pa').every(hit => hit.item === undefined));
});

test('a precise verb points to its card and retains the direct conjugation shortcut', () => {
  for (const [query,inf] of [['yo hago','hacer'],['vendrás','venir'],['tomar','tomar'],['entreno','entrenar'],['payer','pagar']]) {
    const hits = suggestions(query);
    assert.equal(selectedWord(hits[0]),inf,query);
    assert.ok(hits.some(hit => hit.kind === 'verb' && hit.inf === inf),query);
  }
  assert.ok(suggestions('fui').every(hit => hit.item === undefined));
});

test('the sentence generator is searchable without displacing venue phrases',()=>{
  for(const term of ['phrases libres','générateur','phrase entière','freeform']) {
    assert.deepEqual(suggestions(term).map(hit=>hit.pack),['run','feel','coffee']);
  }
});

test('explicit generator modes open directly without changing other topic shortcuts',()=>{
  for(const [query,mode] of [['phrase entière','full'],['dialogue libre','talk'],['à trous','gap'],['générateur','mix']]){
    const topics=suggestions(query).filter(h=>h.kind==='free');
    assert.equal(topics.length,3,query);
    assert.ok(topics.every(h=>h.mode===mode));
  }
});

test('specific venue searches reach sentence practice without promising a dialogue pack',()=>{
  for(const [query,pack,mode] of [['gym libre','gym','mix'],['à trous gym','gym','gap'],['phrase entière salsa','salsa','full']]){
    const hit=suggestions(query)[0];
    assert.deepEqual([hit.kind,hit.pack,hit.mode],['free',pack,mode]);
  }
  assert.equal(suggestions('dialogue salsa')[0].kind,'mode');
});

test('exact expression searches anchor the correct person while preserving the verb list',()=>{
  for(const [f,queries] of [
    [1,['pasaste','tú pasaste','¿Cómo la pasaste?','como la pasaste','pasarla','pasarla bien','passer un bon moment']],
    [0,['la pasé bien','La pasé muy bien.','yo la pase bien']]
  ]){
    for(const q of queries){
      const [hit,book]=suggestions(q);
      assert.deepEqual([hit.kind,hit.inf,hit.tense,hit.person],['verb','pasar','pret',f],q);
      assert.equal(hit.model,f?'¿Cómo la pasaste?':'La pasé muy bien.');
      assert.equal(selectedWord(book),'pasar');
    }
  }
  assert.equal(suggestions('pasar')[0].kind,'topic');
  assert.equal(suggestions('pasar').find(h=>h.kind==='verb').tense,'pres');
});
