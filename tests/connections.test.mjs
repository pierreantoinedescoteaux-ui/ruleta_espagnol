import test from 'node:test';
import assert from 'node:assert/strict';
import { categoryLinks, contextLinks, contextsFor, senseFor, slotTerms, sources, subjectLinks } from '../js/connections.js';
import { scenariosFor, generateScenario } from '../js/scenario-engine.js';
import { sentenceCards } from '../js/sentence-memory.js';
import { keyFor } from '../js/stars.js';
import { uniqueCards, topics } from '../js/catalog.js';
import { sentenceTerms } from '../js/sentence-terms.js';
import { facets, metadata } from '../js/taxonomy.js';

const query={category:'Parties du corps',pos:'Nom',singular:true};
test('a body part can belong to two situations without coupling the rest of the category',()=>{
  const run=slotTerms({...query,context:'run'}), gym=slotTerms({...query,context:'theme-18'});
  assert.deepEqual(run.map(c=>c.es).sort(),['el pie','el tobillo','la pierna','la rodilla']);
  assert.deepEqual(gym.map(c=>c.es).sort(),['el brazo','el hombro','la espalda','la pierna']);
  assert.deepEqual(run.filter(c=>gym.includes(c)).map(c=>c.es),['la pierna']);
  assert.deepEqual(slotTerms({...query,pos:'Adjectif'}),[]);
  assert.deepEqual(slotTerms({...query,context:'coffee'}),[]);
  const hand=uniqueCards.find(c=>c.es==='la mano');
  assert.deepEqual(contextsFor(hand),['theme-32']);
  assert.ok(slotTerms(query).includes(hand));
  assert.ok(subjectLinks({id:'theme-19'}).contexts.some(c=>c.id==='run'));
  assert.ok(!subjectLinks({id:'theme-18'}).contexts.some(c=>c.id==='theme-29'));
});

test('one pain dialogue uses the filtered pool and keeps standalone word identity in sentences',()=>{
  const def=id=>scenariosFor(id).find(d=>d.id===id+'-pain');
  assert.equal(def('run').steps,def('theme-18').steps);
  for(const context of ['run','theme-18']){
    const {part}=def(context).slots;
    for(const [i,term] of part.entries()){
      const scene=generateScenario(def(context),{indices:{part:i,a0_0:0}});
      const line=scene.turn.options[0];
      assert.equal(line.es,'Me duele '+term.es+'.');
      assert.ok(line.fr.includes(term.fr));
      assert.ok(sentenceCards({},line.es).some(c=>keyFor(c)===keyFor(term.source)));
      scene.choose(0);
      assert.match(scene.turn.options[0].fr,/légère|intense/);
    }
  }
});

test('direct links are reciprocal and never propagate through a neighboring subject',()=>{
  const names=new Set(uniqueCards.flatMap(c=>senseFor(c).paths.flat()));
  for(const name of names){
    const links=categoryLinks(name);
    for(const parent of links.parents)assert.ok(categoryLinks(parent).children.includes(name));
    for(const child of links.children)assert.ok(categoryLinks(child).parents.includes(name));
    for(const other of links.categories)assert.ok(categoryLinks(other).categories.includes(name));
    for(const id of links.contexts)assert.ok(contextLinks(id).categories.includes(name));
  }
  for(const {id} of sources){
    const links=contextLinks(id);
    for(const name of links.categories)assert.ok(categoryLinks(name).contexts.includes(id));
    for(const other of links.contexts)assert.ok(contextLinks(other).contexts.includes(id));
  }
  assert.deepEqual(categoryLinks('Parties du corps').contexts,['run','theme-18']);
  assert.ok(categoryLinks('Parties du corps').categories.includes('Musculation'));
  assert.ok(contextLinks('theme-18').contexts.includes('run'));
  assert.ok(contextLinks('theme-56').categories.includes('Métiers et travail'));
  assert.ok(categoryLinks('Métiers et travail').contexts.includes('theme-56'));
  assert.ok(!contextLinks('theme-18').contexts.includes('theme-29'));
  // A subgroup can keep the owner's book shortcuts without gaining its links.
  assert.ok(subjectLinks({id:'facet-category-Musculation'}).categories.some(l=>l.title==='Durées'));
  assert.ok(!categoryLinks('Musculation').categories.includes('Durées'));
});

test('narrow and broad noun pools use the same senses, independently of navigation',()=>{
  const nouns=category=>slotTerms({pos:'Nom',category});
  const birds=nouns('Oiseaux'), animals=nouns('Animaux');
  assert.deepEqual(animals,topics[21].items);
  assert.deepEqual(birds,facets.find(f=>f.id==='category-Oiseaux').items);
  assert.ok(birds.every(c=>animals.includes(c) && nouns('Nature').includes(c)));
  assert.deepEqual(categoryLinks('Oiseaux'),{parents:['Animaux'],children:[],
    categories:['Observer la faune'],contexts:['theme-29']});
  assert.ok(subjectLinks({id:'theme-21'}).categories.some(l=>l.title==='Observer la faune'));
  assert.ok(subjectLinks({id:'facet-category-Observer la faune'}).categories.some(l=>l.target===topics[21]));
  assert.deepEqual(slotTerms({pos:'Nom',category:'Oiseaux',context:'theme-29'}),[]);
  assert.ok(!animals.some(c=>c.es==='las huellas'));
  assert.equal(categoryLinks('Équipement').parents.length,2);
  assert.deepEqual(subjectLinks({id:'facet-category-Équipement'}).parents,[]);
  assert.ok(!nouns('Sport et santé').some(c=>c.es==='la lavadora'));
  assert.ok(!nouns('Vie quotidienne').some(c=>c.es==='la gorra'));
});

test('secondary paths share an ID and leave the original book and direct contexts alone',()=>{
  const milk=uniqueCards.find(c=>c.id==='cafe.leche');
  assert.equal(senseFor(milk).id,keyFor(milk));
  assert.deepEqual(senseFor(milk).paths.map(p=>p.at(-1)),['Ingrédients','Boissons']);
  assert.equal(metadata(milk).category,'Ingrédients');
  assert.ok(!facets.find(f=>f.id==='category-Boissons').items.includes(milk));
  for(const category of ['Ingrédients','Boissons','Alimentation','Repas et boissons']){
    assert.equal(slotTerms({pos:'Nom',category}).filter(c=>c===milk).length,1);
  }
  assert.deepEqual(contextsFor(milk),['theme-17']);
  assert.deepEqual(slotTerms({pos:'Nom',category:'Boissons',context:'theme-17'})
    .filter(c=>c.es==='el jugo').map(c=>c.fr),['le jus']);
  assert.deepEqual(slotTerms({pos:'Nom',category:'Boissons',context:'theme-14'})
    .filter(c=>c.es==='el jugo').map(c=>c.fr),['le jus de fruits']);
});

test('general descriptors need no context but a requested context or agreement stays binding',()=>{
  const size={pos:'Adjectif',category:'Taille et difficulté',number:'singular',gender:'f'};
  assert.deepEqual(slotTerms(size).map(c=>c.es).sort(),['difícil','fácil','grande']);
  assert.deepEqual(contextsFor(slotTerms(size).find(c=>c.es==='fácil')),[]);
  assert.deepEqual(slotTerms({...size,context:'run'}),[]);
  assert.deepEqual(slotTerms({...size,number:'plural'}).map(c=>c.es),['grandes']);
  const intensity={pos:'Adjectif',category:'Intensité',number:'singular'};
  assert.deepEqual(slotTerms({...intensity,gender:'m'},sentenceTerms).map(c=>c.es),['leve','intenso']);
  assert.deepEqual(slotTerms({...intensity,gender:'f'},sentenceTerms).map(c=>c.es),['leve']);
  assert.deepEqual(slotTerms({...intensity,context:'theme-18'},sentenceTerms),[]);
  assert.deepEqual(slotTerms({pos:'Nom',category:'Boissons',article:'el',gender:'f'}).map(c=>c.es),['el agua']);
  assert.deepEqual(slotTerms({pos:'Nom',category:'Matériel',number:'plural',context:'theme-18'})
    .map(c=>c.es),['las pesas']);
});

test('invalid filters, private entries, stale IDs and duplicates cannot loosen the pilot',()=>{
  const leg=uniqueCards.find(c=>c.es==='la pierna'), run={...query,context:'run'};
  for(const invalid of [{context:''},{context:undefined},{context:null},{contex:'run'},
    {category:undefined},{pos:''},{gender:'unknown'},{number:'plural'},{singular:'true'}]){
    assert.deepEqual(slotTerms({...query,...invalid}),[]);
  }
  const privateCard={...leg,id:'mine-test',pos:'Nom',category:'Jambes et pieds',tags:'Gym'};
  assert.deepEqual(contextsFor(privateCard),['theme-18']);
  assert.equal(senseFor(privateCard),undefined);
  const wrong=[privateCard,{...leg,id:keyFor(leg),fr:'une autre signification'},
    {...leg,id:keyFor(leg),es:'la mano'},{...leg,pos:'Verbe'}];
  assert.deepEqual(slotTerms(query,wrong),[]);
  assert.deepEqual(slotTerms(run,[...wrong,leg,{...leg}]),[leg]);
  assert.deepEqual(slotTerms(run,[]),[]);
});
