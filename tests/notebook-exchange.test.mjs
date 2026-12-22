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
