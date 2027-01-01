import test from 'node:test';
import assert from 'node:assert/strict';
import {load,importData,exportData} from '../js/store.js';
import {observe,evidenceFor} from '../js/review.js';
import {useScore,noteUse} from '../js/grammar-memory.js';
import {memorySnapshot} from '../js/memory.js';
import {uniqueCards} from '../js/catalog.js';
import {verbReadiness} from '../js/verb-progress.js';
import {estimateFor,seenForm} from '../js/transfer-evidence.js';
import {tasks,checkLesson} from '../js/transfer-lessons.js';
import {transferPath} from '../js/transfer-path.js';
import {verdict,recordReply,endingKey} from '../js/transfer-result.js';

const clone=st=>importData(exportData(st));
const word=es=>uniqueCards.find(c=>c.es===es && !c.base);
const base=word('rápido'), adverb=word('rápidamente');
const map={model:'Voy a guardarlo.',tests:['object','infinitive']};
const read=skills=>({status:'read',message:'met',skills});
const mark=(st,t,r,help)=>recordReply(st,t,verdict(t,r,help));

test('an inferred adverb gets a quick try and no unearned mastery in Mes mots or Continuer',()=>{
  const st=load(),path=transferPath();
  observe(st,base,'known');
  assert(!estimateFor(st,adverb));
  noteUse(st,'mente','Caminamos suavemente.',true);
  const before=structuredClone(st);
  const rows=memorySnapshot(st).inventory.filter(r=>r.card.es===adverb.es);
  assert.equal(rows.length,2);
  assert(rows.every(r=>r.expected && !r.seen && !r.score));
  const t=path.next(st);
  assert.equal(t.focus,adverb.es);
  assert(t.shortcut && !t.teach);
  assert.deepEqual(st,before);
  const duplicate=path.next(st);
  const result=path.submit(st,t,'rapidamente');
  assert.equal(result.skills.mente,'ok');
  assert.equal(result.notes.length,1);
  assert.equal(evidenceFor(st,adverb).context,1);
  assert.equal(st.ruleProgress.uses.mente.solo,2);
  assert(!path.submit(st,t,'rapidamente'));
  assert(!path.submit(st,duplicate,'rapidamente'));
  const restored=clone(st);
  assert.equal(restored.ruleProgress.uses.mente.solo,2);
  assert.notEqual(path.next(restored).focus,t.focus);
  assert(!estimateFor(restored,adverb));
  assert(!evidenceFor(st,rows.find(r=>r.card.base).card).shown);
});
test('either vocabulary card, a rule item or a previous turn prevents repeat -mente credit',()=>{
  const t={model:'Vuelve rápidamente.',tests:['mente']};
  for(const card of uniqueCards.filter(c=>c.es===adverb.es)){
    const st=load();
    observe(st,card,'seen');
    assert(seenForm(st,'mente',card.es));
    assert.deepEqual(mark(st,t,read({mente:'ok'})),[]);
  }
  const st=load();
  st.ruleProgress.mente={'mente-rapido':{tries:1}};
  assert.deepEqual(mark(st,t,read({mente:'ok'})),[]);
  delete st.ruleProgress.mente;
  assert.deepEqual(mark(st,t,read({mente:'ok'})),['mente']);
  assert.deepEqual(mark(st,{...t,model:'Lee rápidamente.'},read({mente:'ok'})),[]);
});
test('French and English shortcuts require opt-in and exclude traps',()=>{
  const st=load(),path=transferPath();
  assert(!path.next(st).shortcut);
  for(const [lang,key] of [['fr','idad'],['en','en-ant-ante']]){
    st.settings.transferFrom=lang;
    const t=path.next(clone(st));
    assert.equal(t.key,key);
    assert(t.shortcut);
    assert(!t.key.startsWith('trap-'));
  }
});
test('accepted avoidance, changed facts, uncertainty and unrelated corrections cannot create grades',()=>{
  for(const message of ['changed','unknown']){
    const st=load();
    const r=verdict(map,{...read({object:'ok',infinitive:'miss'}),message,facts:[{said:'no',right:'sí'}]});
    assert.deepEqual(r.skills,{object:'check',infinitive:'check'});
    assert.deepEqual(recordReply(st,map,r),[]);
    assert(!st.ruleProgress.uses);
  }
  const st=load();
  const r=verdict(map,{...read({object:'other',infinitive:'other',article:'ok'}),errors:[{skill:null,why:'Accent'}]});
  assert.equal(r.errors[0].skill,null);
  assert.deepEqual(recordReply(st,map,r),[]);
  assert(!st.ruleProgress.uses);
});
test('one word can prove two skills. Help does not lower a high score or clear an old mistake',()=>{
  const st=load();
  for(const [day,es] of [['2026-01-01','La veo.'],['2026-01-02','Los llevo.'],['2026-01-03','Las guardo.']])
    noteUse(st,'object',es,true,{day});
  const before=useScore(st.ruleProgress.uses.object);
  mark(st,map,read({object:'miss',infinitive:'ok'}),['object']);
  const {object,infinitive}=st.ruleProgress.uses;
  assert.equal(before,100);
  assert.equal(useScore(object),100);
  assert(!object.weak);
  assert.equal(object.guided,1);
  assert.equal(infinitive.solo,1);
  mark(st,{...map,model:'Voy a comprarlo.'},read({object:'miss',infinitive:'ok'}));
  assert(object.weak);
  mark(st,map,{...read({object:'ok'}),help:['object']});
  assert(object.weak);
  assert.equal(object.solo,3);
  assert.equal(object.guided,2);
});
test('the verb board sees a single regular ending grade, no second skill record',()=>{
  const st=load(),t=tasks.find(t=>t.verb?.inf==='abrir');
  const key='abrir|pres|1';
  assert.equal(t.key,'ending-ir-pres-1');
  assert(!endingKey({inf:'tener',tense:'pres',f:0}));
  mark(st,t,read({[t.key]:'ok'}));
  const after=clone(st);
  assert.equal(after.items[key].g,3);
  assert.equal(verbReadiness(after,'subir','pres',1).people[1].state,'recalled');
  mark(after,t,read({[t.key]:'miss'}),[t.key]);
  assert.equal(after.items[key].g,3);
  assert(!after.ruleProgress.uses);
  assert.deepEqual(mark(after,{...t,verb:{...t.verb,f:2}},read({[t.key]:'ok'})),[]);
});
test('all short task models and gap answers work. Unknown full sentences remain ungraded',()=>{
  assert.equal(new Set(tasks.map(t=>t.id)).size,tasks.length);
  for(const t of tasks){
    for(const answer of [t.model,t.item.answer]){
      assert.equal(checkLesson(t,answer).skills[t.key],'ok',t.id);
    }
    assert.equal(checkLesson(t,'Yo digo algo totalmente distinto').message,'unknown');
  }
});
// Synthetic interface fixture only. Never use Claude's holdout data here.
test('a linked repair resumes the conversation, then revisits another topic after restore',()=>{
  const am='2026-02-01',later='2026-02-02';
  const turn=(id,focus)=>({id,focus,model:'Vamos '+focus+'.',tests:['mente'],ask:'¿Cómo vamos?',askFr:'Comment y va-t-on ?',cue:'Réponds.'});
  const path=transferPath({
    situations:[
      {topic:'Course à pied',turns:[turn('run-1','regularmente'),turn('run-2','libremente')]},
      {topic:'Dans les transports',turns:[turn('ride','cómodamente')]}
    ],
    read:(t,text)=>read({mente:text==='oops'?'miss':'ok'})
  });
  const st=load();
  const first=path.next(st,am);
  assert(first.teach);
  path.submit(st,first,first.item.answer,[],am);
  const scene=path.next(st,am);
  assert.equal(scene.id,'run-1');
  path.submit(st,scene,'oops',[],am);
  const repair=path.next(st,am);
  assert(repair.repair);
  assert.notEqual(repair.focus,first.focus);
  path.submit(st,repair,repair.item.answer,[],am);
  const restored=clone(st);
  const follow=path.next(restored,am);
  assert.equal(follow.id,'run-2');
  path.submit(restored,follow,'ok',[],am);
  assert.notEqual(path.next(restored,am).id,'ride');
  assert.equal(path.next(clone(restored),later).id,'ride');
});
test('all-success runs hand back to the curriculum instead of recycling old examples',()=>{
  const st=load(),path=transferPath(),seen=new Set();
  st.settings.transferFrom='both';
  for(let i=0;i<=tasks.length;i++){
    const t=path.next(st);
    if(!t)break;
    assert(!seen.has(t.id),t.id);
    seen.add(t.id);
    path.submit(st,t,t.item.answer);
  }
  assert(seen.size>=25);
  assert(!path.next(st));
  assert(!path.next(clone(st)));
  assert(seenForm(st,'mente','claramente'));
});
test('assisted misses stay guided on fresh skills and copies of shown adverbs are excluded',()=>{
  const st=load(),path=transferPath();
  const t=path.next(st);
  path.submit(st,t,'rapidez',['mente']);
  const r=st.ruleProgress.uses.mente;
  assert.equal(r.guided,1);
  assert(!r.weak);
  assert.equal(r.solo,0);
  assert(!st.wordReview[JSON.stringify([adverb.es,adverb.fr])]);
  assert.deepEqual(mark(st,{tests:['mente'],model:'Hablamos claramente.'},read({mente:'ok'})),[]);
  assert.equal(r.solo,0);
});
test('a learner typing the whole example receives only the changed ending as feedback',()=>{
  const t=tasks.find(t=>t.verb?.inf==='abrir' && t.verb.f===1);
  const result=checkLesson(t,t.item.prompt.replace('___','abras'));
  assert.equal(result.errors[0].said,'abras');
  assert.equal(result.errors[0].right,'abres');
  assert.equal(result.skills[t.key],'miss');
});
