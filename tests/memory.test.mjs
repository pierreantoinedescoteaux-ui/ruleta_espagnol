import test from 'node:test';
import assert from 'node:assert/strict';
import {load,previewSeed,importData,exportData,makeSession,grade} from '../js/store.js';
import {keyFor} from '../js/stars.js';
import {observe,recordWord,memoryBand,reviewPriority,dueWords,sprintReady} from '../js/review.js';
import {createCard} from '../js/notebook.js';
import {memorySnapshot,memoryPack,listWords,sortDeck} from '../js/memory.js';
import {studyCards} from '../js/study-cards.js';
import {createFlow} from '../js/flow.js';
import {uniqueCards} from '../js/catalog.js';
import {metadata} from '../js/taxonomy.js';
import {targetLabel} from '../js/target-kind.js';
import {catalogVerbs,resolveVerb} from '../js/verb-roster.js';
import {suggestions} from '../js/search-index.js';
import {progression} from '../js/levels.js';
import {dialogueTargets} from '../js/dialogue.js';
import {mistakes} from '../js/mistakes.js';
import {applyTurn,assessTurn} from '../js/flow-feedback.js';
import {phrases,venueReview} from '../js/situations.js';

const word=es=>uniqueCards.find(c=>c.es===es);
const [machine,water,happy,foot,run,home]=['la máquina','el agua','feliz','el pie','correr','la casa'].map(word);
const now=new Date(2026,1,1,15).getTime(), day=86400000;
test('different entry points converge without awarding production or silently adding the whole catalog',()=>{
  const st=load();
  assert.equal(memorySnapshot(st).items.length,0);
  observe(st,machine,'shown');
  observe(st,happy,'known');
  recordWord(st,water,'guided');
  st.saved.push(keyFor(home));
  grade(st,'correr|pret|0',0);
  const personal=createCard({es:'la colchoneta',fr:'le tapis',pos:'Nom',category:'Gym'},null,[]);
  st.notebook.cards=[personal];
  observe(st,personal,'shown');
  const restored=importData(exportData(st));
  const m=memorySnapshot(restored);
  assert.deepEqual(new Set(m.items.map(keyFor)),new Set([machine,happy,water,run,personal].map(keyFor)));
  assert.deepEqual(m.verbs,['correr']);
  assert.ok(!sprintReady(st,run));
  assert.equal(targetLabel(machine),'Mot');
  assert.equal(m.groups[1].cards.length,5);
  restored.notebook.cards=[];
  assert.equal(memorySnapshot(restored).items.length,4);
  assert.equal(suggestions('mémoire')[0].kind,'memory');
});

test('the same due registry resolves errors including venue cues and authored replies',()=>{
  const st=load(),row=phrases('gym','pres')[0];
  const cards=[dialogueTargets[0],venueReview(row,false),venueReview(row,true),foot];
  cards.forEach(c=>recordWord(st,c,'miss',now));
  const due=dueWords(st,studyCards(st).values(),now);
  assert.deepEqual(new Set(due.map(keyFor)),new Set(cards.map(keyFor)));
  assert.deepEqual(new Set(mistakes(st).words.map(keyFor)),new Set(due.map(keyFor)));
  assert.deepEqual(memorySnapshot(st).items,[foot]);
});

test('multiple choice and same-day repetition never simulate delayed recall',()=>{
  const st=load();
  recordWord(st,foot,'seen',now);
  assert.equal(memoryBand(st,foot,now),1);
  recordWord(st,foot,'recalled',now+100);
  assert.equal(memoryBand(st,foot,now+101),2);
  for(let i=1;i<=2;i++){
    assert.equal(memoryBand(st,foot,now+i*day),0);
    recordWord(st,foot,'recalled',now+i*day);
    assert.equal(memoryBand(st,foot,now+i*day),i===2?3:2);
  }
  recordWord(st,foot,'miss',now+2*day+1);
  assert.equal(memoryBand(st,foot,now+2*day+2),0);
  assert.ok(!sprintReady(st,foot));
  const legacy=load();
  legacy.wordReview[keyFor(foot)]={level:2,due:now+day,missed:false};
  assert.equal(memoryBand(importData(exportData(legacy)),foot,now),3);
});

test('global rotation gives a missed gym word the first turn, with no duplicate before full coverage or topic awards',()=>{
  const st=load();
  const items=[machine,water,happy,foot,run,home];
  items.forEach(c=>observe(st,c,'shown'));
  recordWord(st,machine,'miss',Date.now()-day);
  recordWord(st,water,'seen',Date.now()-3600000);
  assert.ok(reviewPriority(st,water)>reviewPriority(st,home));
  const pack=memoryPack(st,items);
  const progress=progression(pack,st);
  for(const mode of ['words','recall','gap','full']){
    const flow=createFlow(pack.id,st,{},pack);
    const draws=items.map(()=>flow.next(mode));
    assert.equal(draws[0].card,machine);
    assert.equal(new Set(draws.map(t=>t.card)).size,items.length);
    if(mode==='full')assert.ok(draws.every(t=>t.row.sense===keyFor(t.card)));
  }
  const task=createFlow(pack.id,st,{},pack).next('recall');
  assert.equal(applyTurn(st,task,assessTurn(task,task.card.es)),'right');
  assert.equal(progress.record({targets:[task.card],outcome:'right',type:'recall'}),false);
  assert.equal(sprintReady(st,machine),true);
  assert.equal(mistakes(st).words.length,0);
  assert.deepEqual(st.topicProgress,{});
  assert.ok(reviewPriority(st,machine)<reviewPriority(st,water));
});

test('a one-word band keeps the chosen target and still supports choice and recall',()=>{
  const st=load();
  observe(st,foot,'shown');
  const pack=memoryPack(st,[foot]);
  const flow=createFlow(pack.id,st,{},pack);
  const ask=flow.next('words');
  assert.equal(ask.type,'words');
  assert.equal(ask.options.length,4);
  assert.equal(flow.next('recall').card,foot);
  assert.deepEqual(memorySnapshot(st).items,[foot]);
});

test('all supported standalone verbs reach search, the open roster and memory conjugation',()=>{
  const st=load();
  const supported=uniqueCards.filter(c=>metadata(c).pos==='Verbe' && resolveVerb(c.es,c));
  // New standalone verbs must enter the shared tools. Reflexive forms,
  // impersonal weather verbs and multiword cues need their own paradigms.
  const unsupported=uniqueCards.filter(c=>metadata(c).pos==='Verbe' && !resolveVerb(c.es,c));
  for(const {es} of unsupported)assert.ok(/^[\p{L}]+[aeií]rse$/u.test(es) ||
    ['asistir a','llover','nevar'].includes(es),es);
  assert.ok(supported.length>=129);
  assert.deepEqual(new Set(catalogVerbs.map(v=>v.inf)),new Set(supported.map(c=>c.es)));
  for(const card of supported)assert.ok(suggestions(card.es).some(h=>h.inf===card.es),card.es);
  const imported=createCard({es:'hervir',fr:'bouillir',pos:'Verbe'},null,[]);
  st.notebook.cards=[imported];
  assert.equal(suggestions('hirvió',st.notebook.cards)[0].card,imported);
  assert.ok(!suggestions('hirvió').some(h=>h.inf==='hervir'));
  observe(st,run,'shown');
  observe(st,imported,'known');
  const infinitives=memorySnapshot(st).verbs;
  assert.deepEqual(new Set(infinitives),new Set(['correr','hervir']));
  grade(st,'hervir|pret|2',0);
  st.items['hervir|pret|2'].d=1;
  const session=makeSession(st,{infinitives});
  assert.equal(session.next().key,'hervir|pret|2');
  for(let n=0;n<30;n++)assert.ok(infinitives.includes(session.next().v.inf));
  assert.throws(()=>makeSession(st,{infinitives:[]}),RangeError);
});

test('Mes mots shows favorites and imports before practice without granting credit',()=>{
  const st=load();
  const mine=createCard({es:'el girasol',fr:'le tournesol',pos:'Nom'},null,[]);
  st.notebook.cards.push(mine);
  st.saved.push(keyFor(machine));
  observe(st,water,'known');
  recordWord(st,foot,'miss',now);
  const before=JSON.stringify(st);
  const {inventory,items}=memorySnapshot(st,now);
  assert.deepEqual(listWords(inventory).map(r=>r.card),[water,mine,machine,foot]);
  assert.deepEqual(listWords(inventory,'favorite','maquina','4').map(r=>r.card),[machine]);
  assert.deepEqual(listWords(inventory,'personal','tournesol').map(r=>r.card),[mine]);
  assert.equal(listWords(inventory,'owned','','0')[0].card,foot);
  assert.ok(listWords(inventory,'all').length>500);
  assert.deepEqual(new Set(items),new Set([water,foot]));
  assert.equal(JSON.stringify(st),before);
  assert.equal(suggestions('mes mots')[0].kind,'mywords');
  assert.equal(suggestions('favoris')[0].group,'saved');
});

test('older topic and flow activity recover exposure only, ignoring enrollment and edited personal IDs',()=>{
  const st=load();
  const mine=createCard({es:'el girasol',fr:'le tournesol',pos:'Nom'},null,[]);
  st.notebook.cards.push(mine);
  st.topicProgress.gym={records:{[keyFor(machine)]:'active',[keyFor(mine)]:'seen'},tiers:[[keyFor(foot)]]};
  const counts={right:1,self:0,miss:0,help:0};
  st.flowSkills['words|'+keyFor(water)]=counts;
  st.flowSkills['talk|'+keyFor(happy)]=counts;
  st.flowSkills['recall|'+keyFor(home)]={...counts,right:0};
  const {items,groups}=memorySnapshot(st);
  assert.deepEqual(new Set(items),new Set([machine,water]));
  assert.deepEqual(groups[1].cards,items);
  assert.ok(items.every(c=>!sprintReady(st,c)));
});

test('a blank preview cannot mask the first earlier active profile',()=>{
  const storage=new Map([['broken','{'],['settings','{"settings":{"sound":false}}'],
    ['first','{"evidence":{"x":{"shown":true}}}'],['older','{"xp":100}']]);
  const read={getItem:key=>storage.get(key)};
  assert.equal(previewSeed([...storage.keys()],read),storage.get('first'));
  assert.equal(previewSeed(['settings'],read),storage.get('settings'));
  assert.equal(previewSeed([],read),null);
});

test('cross-topic conversations use approved senses only, with no topic progress or grants',()=>{
  const st=load();
  const sister=word('la hermana'), mother=word('la madre');
  for(const item of [sister,mother,home])observe(st,item,'shown');
  const {items}=memorySnapshot(st);
  const pack=memoryPack(st,items);
  assert.equal(pack.social.length,1);
  assert.deepEqual(new Set(pack.social[0].pool),new Set([sister,mother]));
  const flow=createFlow(pack.id,st,{},pack);
  assert.equal(flow.next('talk').type,'talk');
  assert.equal(progression(pack,st).startConversation(),0);
  assert.equal(progression(pack,st).startConversation(),1);
  assert.deepEqual(st.topicProgress,{});
  assert.equal(memoryPack(st,[sister,home]).social.length,0);
  const other=createCard({es:'la madre',fr:'la mère supérieure',pos:'Nom'},null,[]);
  assert.equal(memoryPack(st,[sister,mother,other]).social.length,0);
  for(const term of ['conversation famille','conversation quartier']){
    assert.equal(suggestions(term)[0].mode,'talk');
  }
});

test('Mes mots intersects personal category links, grammatical class, progress and bilingual labels',()=>{
  const st=load();
  const giraffe=createCard({es:'la jirafa',fr:'la girafe',en:'giraffe',pos:'Nom',category:'Mammifères'},null,[]);
  st.notebook.cards.push(giraffe);
  observe(st,giraffe,'known');
  observe(st,machine,'known');
  recordWord(st,water,'miss',now);
  const {inventory}=memorySnapshot(st,now);
  assert.deepEqual(listWords(inventory,'owned','','known',{pos:'Nom',theme:'Gym'}).map(r=>r.card),[machine]);
  assert.ok(listWords(inventory,'all','feet').some(r=>r.card===foot));
  assert.deepEqual(listWords(inventory,'personal','giraffe','known',{theme:'Animaux de Colombie'}).map(r=>r.card),[giraffe]);
  assert.deepEqual(listWords(inventory,'owned','','0',{theme:'Gym'}).map(r=>r.card),[water]);
  assert.equal(listWords(inventory,'all','','',{theme:'Musculation',pos:'Nom'}).length,5);
  assert.equal(listWords(inventory,'owned','','known',{pos:'Adjectif'}).length,0);
});
test('Tri express adds existing senses to memory without scores, repeated copies or unlocked Sprint',()=>{
  const st=load();
  recordWord(st,foot,'miss',now);
  observe(st,water,'known');
  const prior=structuredClone(st);
  const rows=memorySnapshot(st,now).inventory;
  const deck=sortDeck(st,rows,()=>0.5);
  const first=deck.current;
  deck.choose('known');
  assert.ok(memorySnapshot(st).items.includes(first));
  deck.undo();
  assert.deepEqual(st,prior);
  deck.choose('known');
  const second=deck.current;
  deck.choose('shown');
  const skipped=deck.current;
  deck.choose('skip');
  assert.deepEqual(deck.added,[first,second]);
  const saved=importData(exportData(st));
  const {items,inventory}=memorySnapshot(saved,now);
  assert.deepEqual(new Set(items),new Set([foot,water,first,second]));
  assert.deepEqual(saved.wordReview,prior.wordReview);
  for(const card of [first,second])assert.equal(sprintReady(saved,card),false);
  assert.deepEqual(new Set(listWords(inventory,'owned','','known').map(r=>r.card)),new Set([water,first]));
  assert.equal(sortDeck(saved,inventory).size,deck.size-2);
  assert.ok(inventory.find(r=>r.card===skipped).sortable);
  assert.ok(inventory.filter(r=>r.sortable).every(r=>!r.card.base && targetLabel(r.card)!=='Phrase'));
  assert.ok(memoryPack(saved,items).practiceItems.includes(first));
});

test('a verb found by its French or Spanish name ranks before partial matches, without gaining credit',()=>{
  const st=load();
  const {inventory}=memorySnapshot(st);
  assert.deepEqual(listWords(inventory,'all','nager').map(r=>r.card.es),['nadar']);
  for(const q of ['nager','nadar','swim','to swim']){
    const match=listWords(inventory,'all',q,'',{kind:'word'})[0];
    assert.equal(match.card.es,'nadar',q);
    assert.equal(match.seen,false);
    assert.equal(match.score,null);
  }
});

test('a transparent phrase inherits the weakest part without granting the reverse or a related verb',async()=>{
  const {wordParts}=await import('../js/word-parts.js');
  const {knownCombination,wordStrength}=await import('../js/review.js');
  const st=load();
  const {inventory}=memorySnapshot(st);
  const card=es=>inventory.find(row=>row.card.es===es).card;
  const sea=card('bañarse en el mar'), photo=card('aparecer en la foto');
  assert.deepEqual(wordParts(photo).map(c=>c.es),['aparecer','en','la foto']);
  assert.deepEqual(wordParts(sea).map(c=>c.es),['bañarse','en','el mar']);
  observe(st,card('nadar'),'known');
  for(const c of wordParts(sea).slice(1))observe(st,c,'known');
  assert.equal(knownCombination(st,sea),false);
  observe(st,card('bañarse'),'known');
  assert.equal(knownCombination(st,sea),false,'a bath at home is not a swim in the sea');
  observe(st,wordParts(sea)[0],'known');
  assert.equal(knownCombination(st,sea),true);
  assert.equal(wordStrength(st,sea),60);
  const estimate=()=>memorySnapshot(st).inventory.find(row=>row.card.es===sea.es).estimated;
  assert.equal(estimate(),true);
  observe(st,sea,'shown');
  assert.equal(estimate(),true);
  recordWord(st,sea,'recalled');
  assert.equal(estimate(),false);
  assert.equal(knownCombination(st,photo),false);
  const second=load();
  observe(second,sea,'known');
  for(const c of wordParts(sea))assert.equal(wordStrength(second,c),0);
  assert.equal(wordStrength(second,card('nadar')),0);
});
