import test from 'node:test';
import assert from 'node:assert/strict';
import { topics, uniqueCards } from '../js/catalog.js';
import { createCard } from '../js/notebook.js';
import { exportData, importData, load, grade } from '../js/store.js';
import { listWords, memorySnapshot, placeWords } from '../js/memory.js';
import { libraryItems, libraryResults } from '../js/library.js';
import { groupMeanings, supportingWords } from '../js/sense-library.js';
import { sentenceTerms } from '../js/sentence-terms.js';
import { wordStrength } from '../js/sentence-memory.js';
import { keyFor } from '../js/stars.js';
import { catalogVerbs } from '../js/verb-roster.js';
import { observe, evidenceFor, recordWord, reviewDate, sprintReady } from '../js/review.js';
import { frequencyRank } from '../js/frequency.js';

const now=new Date(2026,1,10,15).getTime();
const day=86400000;
const word=es=>uniqueCards.find(c=>c.es===es);
const [water,machine,happy,run]=['el agua','la máquina','feliz','correr'].map(word);
const keys=rows=>new Set(rows.map(row=>keyFor(row.card)));

test('a new banco sense stays unseen until practice and has its own score after restore',()=>{
  const st=load();
  const bank=word('el banco');
  const bench=supportingWords.items.find(c=>c.es==='el banco' && c.fr.includes('s’asseoir'));
  assert.ok(bench);
  assert.notEqual(keyFor(bank),keyFor(bench));
  assert.equal(libraryResults([],'banco',[])[0].query,'banco');
  recordWord(st,bank,'recalled',now);
  observe(st,bench,'mention',now);
  observe(st,bench,'shown',now);
  st.saved.push(keyFor(bench));
  const {fresh,inventory,items}=memorySnapshot(st,now);
  const row=inventory.find(r=>r.card===bench);
  assert.ok(row.unseen && row.favorite);
  assert.equal(row.score,null);
  assert.ok(!items.includes(bench) && !fresh.includes(bench));
  assert.equal(wordStrength(st,bench,now),0);
  const bankScore=wordStrength(st,bank,now);
  recordWord(st,bench,'context',now);
  const restored=importData(exportData(st));
  const seen=listWords(memorySnapshot(restored,now).inventory,'all','banco','',{view:'seen'});
  const words=groupMeanings([...seen,...seen]);
  assert.equal(words.length,1);
  assert.equal(words[0].lemma,'banco');
  assert.deepEqual(keys(words[0].entries),new Set([keyFor(bank),keyFor(bench)]));
  assert.equal(words[0].entries.find(r=>r.card===bank).score,bankScore);
  const earned=words[0].entries.find(r=>r.card===bench).score;
  assert.ok(earned>0 && earned!==bankScore);
});

test('grouping keeps accents and distinct phrases but shares a heading across genders',()=>{
  const spellings=['el cometa','la cometa','sí','si','de una vez','de una vez'];
  const grouped=groupMeanings(spellings.map((es,i)=>({card:{es,fr:'sens '+i}})));
  assert.deepEqual(grouped.map(w=>[w.lemma,w.entries.length]),[
    ['cometa',2],['sí',1],['si',1],['',1],['',1]
  ]);
});

test('Vus and Non vus partition the complete course, verb roster and private senses without credit',()=>{
  const st=load();
  const verb=createCard({es:'hervir',fr:'bouillir',pos:'Verbe'},null,[]);
  const other=createCard({es:'correr',fr:'faire glisser',pos:'Verbe'},null,[]);
  const linked=createCard({es:run.es,fr:run.fr,pos:'Verbe'},null,[],{allowCatalog:true});
  st.notebook.cards=[verb,other,linked];
  grade(st,'correr|pret|0',0);
  st.saved.push(keyFor(machine));
  const before=structuredClone(st);
  const {inventory,verbs}=memorySnapshot(st,now);
  const all=listWords(inventory,'all');
  const seen=listWords(inventory,'all','','',{view:'seen'});
  const unseen=listWords(inventory,'all','','',{view:'unseen'});
  assert.equal(all.length,keys(all).size);
  assert.equal(seen.length+unseen.length,all.length);
  assert.deepEqual(seen.map(r=>r.card),[linked]);
  assert.deepEqual(verbs,['correr']);
  assert.ok(!seen[0].sprint);
  assert.ok(unseen.every(r=>r.score===null));
  assert.deepEqual(keys(listWords(unseen,'favorite')),new Set([keyFor(machine)]));
  assert.deepEqual(keys(listWords(unseen,'personal')),new Set([keyFor(verb),keyFor(other)]));
  assert.deepEqual(keys(listWords(all,'course')),new Set(uniqueCards.map(keyFor)));
  const present=keys(all);
  assert.ok(sentenceTerms.every(c=>present.has(keyFor(c))));
  const roster=listWords(inventory,'conjugable');
  assert.equal(roster.length,catalogVerbs.length+1);
  assert.deepEqual(new Set(roster.map(r=>r.card.es)),new Set([...catalogVerbs.map(v=>v.inf),'hervir']));
  assert.deepEqual(st,before);
});

test('unit membership follows actual books while subject, gender, format, score and rank remain independent',()=>{
  const st=load();
  const mine=createCard({es:'la colchoneta',fr:'le tapis',pos:'Nom',category:'Gym'},null,[]);
  st.notebook.cards=[mine];
  observe(st,mine,'known',now);
  recordWord(st,machine,'miss',now);
  recordWord(st,water,'recalled',now-3*day);
  placeWords(st,[happy],'mastered',now);
  const {inventory}=memorySnapshot(st,now);
  const rows=options=>listWords(inventory,'all','','',options);
  const unit='À la salle de sport';
  assert.deepEqual(keys(rows({unit})),new Set(libraryItems(topics.find(t=>t.title===unit),[mine]).map(keyFor)));
  assert.ok(rows({theme:'Gym'}).some(r=>r.card===water));
  assert.ok(!rows({unit}).some(r=>r.card===water));
  assert.deepEqual(rows({unit,gender:'f',pos:'Nom',kind:'word',score:['0','50'],sort:'weak'}).map(r=>r.card),[machine,mine]);
  assert.deepEqual(rows({view:'seen',sort:'strong'}).map(r=>r.card),[happy,water,mine,machine]);
  assert.deepEqual(rows({score:100,mark:'mastered'}).map(r=>r.card),[happy]);
  assert.deepEqual(rows({mark:'known'}).map(r=>r.card),[mine]);
  assert.deepEqual(rows({view:'seen',sort:'recent'})[0].card,machine);
  assert.equal(rows({sort:'due'})[0].card,water);
  const due=listWords(inventory,'all','','0',{pos:'Nom',gender:'f'}).find(r=>r.card===water);
  assert.ok(due.sprint);
  assert.equal(due.score,wordStrength(st,water));
  assert.deepEqual(listWords(inventory,'all','','sprint').map(r=>r.card),[water]);
  const common=rows({pos:['Adverbe','Verbe'],frequency:'high'});
  assert.ok(common.length && common.every(r=>frequencyRank(r.card)<=1000));
  assert.ok(rows({kind:'chunk',pos:'Expression'}).length);
});

test('place the complete result once, adjust it after reload and undo without creating results',()=>{
  const st=load();
  const cards=listWords(memorySnapshot(st).inventory,'all','','',{pos:'Verbe'}).map(r=>r.card);
  assert.ok(cards.length>80);
  recordWord(st,run,'recalled',now);
  placeWords(st,[cards[0]],'known',now-day);
  const before=structuredClone(st);
  const change=placeWords(st,[...cards,run,uniqueCards.find(c=>c.base)],'known',now);
  assert.equal(change.count,cards.length-1);
  assert.equal(placeWords(st,cards,'known',now+day).count,0);
  assert.equal(reviewDate(st,cards[0]),reviewDate(before,cards[0]));
  const restored=importData(exportData(st));
  const upgrade=placeWords(restored,cards,'mastered',now);
  assert.equal(upgrade.count,cards.length);
  assert.ok(cards.every(c=>wordStrength(restored,c)===100));
  assert.deepEqual(cards.filter(c=>sprintReady(restored,c)),[run]);
  assert.deepEqual(restored.wordReview,before.wordReview);
  assert.equal(restored.xp,before.xp);
  assert.deepEqual(restored.topicProgress,before.topicProgress);
  assert.equal(upgrade.undo(),cards.length);
  assert.equal(upgrade.undo(),0);
  assert.deepEqual(restored.evidence,st.evidence);
  placeWords(restored,cards,'clear');
  assert.ok(!evidenceFor(restored,run).known && sprintReady(restored,run));
  assert.deepEqual(restored.wordReview,before.wordReview);
  assert.equal(change.undo(),cards.length-1);
  assert.deepEqual(st,before);
});

test('undo changes only placement and respects a newer manual decision or real attempt',()=>{
  const st=load();
  recordWord(st,machine,'miss',now);
  const misses=structuredClone(st.wordReview);
  const batch=placeWords(st,[water,run,happy,machine],'mastered',now);
  const planned=reviewDate(st,run,now);
  assert.equal(planned,new Date(2026,2,12).getTime());
  observe(st,water,'shown',now+10);
  observe(st,happy,'known',now+10);
  recordWord(st,run,'recalled',now+20);
  assert.equal(batch.undo(),2);
  assert.deepEqual(evidenceFor(st,water),{shown:true});
  assert.equal(evidenceFor(st,happy).known,true);
  assert.ok(!evidenceFor(st,happy).mastered);
  assert.ok(sprintReady(st,run));
  // Since 1.71 an early answer earns recall credit without cancelling
  // the longer placement delay. Undo must preserve both.
  assert.equal(evidenceFor(st,run).knownDue,planned);
  assert.equal(reviewDate(st,run),planned);
  assert.equal(evidenceFor(st,run).wordRun,1);
  assert.equal(st.wordReview[keyFor(run)].streak,undefined);
  assert.equal(st.wordReview[keyFor(run)].last,now+20);
  recordWord(st,run,'recalled',planned);
  assert.equal(evidenceFor(st,run).knownDue,undefined);
  assert.equal(st.wordReview[keyFor(run)].streak,1);
  assert.deepEqual(st.wordReview[keyFor(machine)],misses[keyFor(machine)]);
  assert.ok(evidenceFor(st,machine).missed);
  assert.throws(()=>placeWords(st,[water],'invalid'),RangeError);
});

test('a component estimate does not introduce the whole expression or make it Sprint-ready',()=>{
  const st=load();
  const question=word('¿y tú?');
  placeWords(st,[sentenceTerms.find(c=>c.es==='y'),word('tú')],'known',now);
  const {inventory,items}=memorySnapshot(st,now);
  const row=listWords(inventory,'all','','',{view:'unseen',score:50}).find(r=>r.card===question);
  assert.equal(row.score,wordStrength(st,question));
  assert.ok(!row.sprint && !items.includes(question));
  assert.deepEqual(evidenceFor(st,question),{});
});

test('an unclassified addition stays filterable without a phantom theme or a second score',()=>{
  const st=load();
  const linked=createCard({es:machine.es,fr:machine.fr,pos:'Nom'},null,[],{allowCatalog:true});
  const own=createCard({es:'un okapi',fr:'un okapi',pos:'Nom'},null,[]);
  st.notebook.cards=[linked,own];
  const {inventory}=memorySnapshot(st,now);
  const rows=listWords(inventory,'personal');
  assert.equal(rows.length,2);
  assert.ok(rows.every(r=>!r.themes.has('À classer') && !r.themes.has('Mon carnet')));
  assert.equal(rows.find(row=>row.card===own).category,'');
  assert.deepEqual(listWords(rows,'personal','','',{theme:'Gym'}).map(r=>r.card),[linked]);
  assert.equal(listWords(rows,'personal','','',{exclude:{theme:'Gym'}})[0].card,own);
  assert.equal(keyFor(linked),keyFor(machine));
  assert.deepEqual(st.wordReview,{});
});
