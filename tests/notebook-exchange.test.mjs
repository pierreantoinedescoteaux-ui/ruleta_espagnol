import assert from 'node:assert/strict';
import test from 'node:test';
import { createCard, updateNotebook, validNotebook } from '../js/notebook.js';
import { handoff, reviewAdditions, notebookQueue } from '../js/notebook-exchange.js';
import { load, exportData, importData } from '../js/store.js';
import { keyFor } from '../js/stars.js';

function fixture(){
  const card=createCard({es:'un canasto',fr:'une corbeille',note:'private',pos:'Nom',source:'private'},null,[]);
  const draft=createCard({es:'empacar'},null,[],{allowDraft:true});
  return updateNotebook({cards:[],notes:{x:'private'}},[card,draft]);
}
test('one optional file carries chosen reports and incomplete sheets without notes, XP, or the rest of the save',()=>{
  const file=handoff(fixture(),[{id:'R',screen:'Test',note:'Selected report',raw:'private'}]);
  assert.equal(file.words.length,2);
  assert.ok(!JSON.stringify(file).includes('private'));
  assert.ok(file.words[1].missing.includes('fr'));
  assert.equal(file.feedback[0].note,'Selected report');
  assert.equal(file.words[0].current.es,'un canasto');
});
test('fill only missing fields, preserve real evidence and promote a translated draft exactly once',()=>{
  const st=load();
  const book=st.notebook=fixture();
  const key=keyFor(book.cards[0]);
  const file=handoff(book,[]);
  file.words[0].fill={gender:'m',category:'Maison'};
  file.words[1].fill={fr:'emballer',pos:'Verbe'};
  const result=reviewAdditions(book,file);
  assert.equal(book.cards.length,1);
  assert.equal(result.changes.length,2);
  assert.ok(validNotebook(result.updated));
  st.notebook=result.updated;
  const restored=importData(exportData(st));
  assert.equal(restored.notebook.cards[0].gender,'m');
  assert.equal(keyFor(restored.notebook.cards[0]),key);
  assert.deepEqual(restored.notebook.notes,book.notes);
  assert.equal(restored.notebook.cards[1].id,book.drafts[0].id);
  assert.equal(reviewAdditions(restored.notebook,file).changes.length,0);
  assert.ok(!notebookQueue(restored.notebook)[1].missing.includes('fr'));
});
test('untrusted files cannot edit a known field, a score or an unrelated sense',()=>{
  const book=fixture(),file=handoff(book,[]);
  const [first]=file.words;
  for(const fill of [{fr:'incorrect'},{note:'replace'},{es:'nuevo'},{id:'overwrite'},{gender:'x'}, {xp:'999'}, {tags:'x'.repeat(401)}]){
    first.fill=fill;
    assert.throws(()=>reviewAdditions(book,file));
  }
  first.fill={category:'New'};
  first.current.fr='edited elsewhere';
  assert.equal(reviewAdditions(book,file).skipped,1);
  assert.equal(book.cards[0].fr,'une corbeille');
  assert.throws(()=>reviewAdditions(book,{...file,words:[first,first]}));
  assert.throws(()=>reviewAdditions(book,{data:{xp:99}}));
});

test('the wider opt-in export labels the source, includes complete additions and cannot overwrite them',()=>{
  const sample=fixture();
  const imported=createCard({es:'mochila',fr:'sac à dos',pos:'Nom',category:'Voyages',gender:'f',
    tags:'Bagages',en:'backpack',example:'Una mochila azul.',translation:'Un sac à dos bleu.',
    source:'mochila',note:'private'},null,[]);
  const book=updateNotebook(sample,[...sample.cards,...sample.drafts,imported]);
  assert.equal(handoff(book,[]).words.length,2);
  const file=handoff(book,[],{includeComplete:true});
  assert.equal(file.words.length,3);
  assert.ok(!JSON.stringify(file).includes('private'));
  const complete=file.words.find(row=>row.id===imported.id);
  assert.equal(complete.origin,'dictionary');
  assert.deepEqual(complete.missing,[]);
  assert.equal(file.words.find(row=>row.id===sample.drafts[0].id).origin,'personal');
  assert.deepEqual(reviewAdditions(book,file).updated,book);
  complete.fill={fr:'sac'};
  assert.throws(()=>reviewAdditions(book,file));
});

test('release helper proposes only missing fields for uniquely paired meanings, without including feedback',async()=>{
  const {fillAdditions}=await import('../scripts/fill-additions.mjs');
  const bag=createCard({es:'mochila',fr:'sac à dos',category:'Voyages',note:'private',example:'Mi propia mochila.'},null,[]);
  const other=createCard({es:'gato',fr:'cric',pos:'Nom'},null,[]);
  const draft=createCard({es:'el perro'},null,[],{allowDraft:true});
  const book=updateNotebook({cards:[],notes:{}},[bag,other,draft]);
  const file=handoff(book,[{note:'private'}]);
  const result=fillAdditions(file);
  assert.ok(!JSON.stringify(result).includes('private'));
  assert.equal(result.words.length,1);
  const [{fill}]=result.words;
  assert.equal(fill.gender,'f');
  assert.equal(fill.pos,'Nom');
  assert.equal(fill.en,'backpack');
  assert.ok(!fill.category && !fill.translation && !fill.fr);
  const {updated}=reviewAdditions(book,result);
  assert.equal(updated.cards[0].category,'Voyages');
  assert.deepEqual(updated.drafts,[draft]);
  assert.equal(keyFor(updated.cards[0]),keyFor(bag));
  assert.equal(reviewAdditions(updated,result).changes.length,0);
  assert.throws(()=>fillAdditions(result));
  assert.throws(()=>fillAdditions({...file,words:file.words.concat(file.words)}));
});
