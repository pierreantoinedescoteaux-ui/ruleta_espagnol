import test from 'node:test';
import assert from 'node:assert/strict';
import {topics,uniqueCards} from '../js/catalog.js';
import {wordLesson,wordContext,lessonStage} from '../js/word-lesson.js';
import {load,importData,exportData} from '../js/store.js';
import {keyFor} from '../js/stars.js';
import {placement} from '../js/word-start.js';
import {verbVocabulary} from '../js/memory.js';
import {observe,evidenceFor,recordWord} from '../js/review.js';
import {practicePack,scenes} from '../js/group-practice.js';
import {assessTurn,applyTurn} from '../js/flow-feedback.js';
import {choiceDeck} from '../js/target-kind.js';
import {resolveVerb,verbSense,formCue} from '../js/verb-roster.js';
import {conjugate} from '../js/conjugate.js';
import {TENSES,SUBJECTS} from '../js/verbs.js';
import {sentenceCards} from '../js/sentence-memory.js';
import {releaseIndex,withdraw} from '../scripts/import-trace.mjs';
import {genderFor} from '../js/word-hints.js';

const verbs=uniqueCards.filter(c=>[172,173].includes(c.wave)&&c.pos==='Verbe');
const find=es=>uniqueCards.find(c=>c.es===es);

for(const [wave,count,units] of [[172,104,22],[173,5,4]])
test('one independent choice, two unaided recalls and a context for every target in wave '+wave,()=>{
  const lifted=uniqueCards.filter(c=>c.wave===wave);
  const draft=placement(load());
  const batch='rumbo-'+wave+'-lexical';
  const index=releaseIndex();
  assert.equal(lifted.length,count);
  assert.equal(index.size-withdraw(index,batch).size,lifted.length);
  const route=new Set();
  for(const [i,t] of topics.entries()){
    const items=t.items.filter(c=>c.wave===wave);
    if(!items.length)continue;
    const unit='theme-'+i,pack=practicePack(t,unit,scenes[i]);
    route.add(unit);
    const deck=choiceDeck(t.items,load(),xs=>xs.slice());
    for(const card of items){
      const k=keyFor(card);
      assert.ok(draft.entries.has(k),card.es);
      assert.equal(index.get(k).unit,unit,card.es);
      assert.equal(index.get(k).batch,batch);
      if(card.pos==='Nom')assert.ok(genderFor(card),card.es);
      const choices=deck.options(card);
      assert.ok(choices.includes(card.es) && new Set(choices).size===4,card.es+' '+choices);
      const row=pack.rows.find(r=>r.sense===k && r.es===card.example && r.fr===card.translation);
      assert.ok(row && row.before+row.answer+row.after===card.example,card.es);
      assert.ok(assessTurn({type:'full',row},card.example).right,card.es);
      assert.ok(sentenceCards({},row.es,{translation:row.fr}).some(c=>keyFor(c)===k),row.es);
      const st=load(),lesson=wordLesson(st,[card]);
      assert.equal(lessonStage(st,card),'new',card.es);
      observe(st,card,'shown');
      for(const stage of ['quiz','recall','recall','context']){
        assert.equal(lesson.stage(card),stage,card.es);
        const task={card,type:stage==='quiz'?'words':'recall'};
        if(stage==='context'){
          task.context=wordContext(card);
          assert.ok(task.context?.gap?.includes('___'),card.es);
        }
        const result=assessTurn(task,card.es,st);
        assert.ok(result.right,card.es);
        const outcome=applyTurn(st,task,result);
        lesson.answer(card,task.targetOutcome || outcome);
        if(stage==='quiz')assert.ok(!evidenceFor(st,card).wordRun);
      }
      assert.equal(lessonStage(st,card),undefined,card.es);
      assert.deepEqual(st.items,{},card.es);
      assert.ok(evidenceFor(st,card).sentenceRun,card.es);
    }
  }
  assert.equal(route.size,units);
  assert.equal(genderFor(find('el hambre')),'f');
});

test('the verb vocabulary, form model and two bilingual contexts agree in every tense',()=>{
  assert.equal(verbs.length,69);
  const words=new Set(verbVocabulary(load(),Date.now(),true).map(keyFor));
  for(const card of verbs){
    assert.ok(words.has(keyFor(card)),card.es);
    const v=resolveVerb(card.es,card);
    assert.equal(verbSense({},v),card);
    for(const tense in TENSES){
      const forms=conjugate(v,tense);
      for(const subject of SUBJECTS){
        const examples=[0,1].map(variant=>formCue(v,tense,subject,forms[subject.f],variant));
        assert.notEqual(examples[0].es,examples[1].es,card.es);
        for(const row of examples){
          const [es,fr]=row.vocabulary.split(' = ');
          assert.ok(row.es.includes(es) && row.fr.includes(fr),row.es);
          assert.doesNotMatch(row.fr,/\bJe habille|undefined|null/);
        }
      }
    }
  }
  for(const [inf,tense,s,es,fr] of [
    ['vestir','pres','yo','Visto al bebé.','J’habille le bébé.'],
    ['caer','pret','ellas','Ellas cayeron al agua.','Elles sont tombées dans l’eau.'],
    ['conseguir','pres','yo','Consigo ayuda.','J’obtiens de l’aide.'],
    ['culpabilizar','pret','yo','Culpabilicé al equipo por el error.','J’ai blâmé l’équipe pour cette erreur.'],
    ['mantener','cond','yo','Mantendría el contacto.','Je maintiendrais le contact.'],
    ['reír','impf','nosotros','Reíamos con los amigos.','Nous riions avec les amis.'],
    ['proteger','pres','nosotros','Protegemos al grupo.','Nous protégeons le groupe.'],
    ['freír','pres','yo','Frío un huevo.','Je fais frire un œuf.']
  ]){
    const v=resolveVerb(inf),subject=SUBJECTS.find(p=>p.s===s);
    const row=formCue(v,tense,subject,conjugate(v,tense)[subject.f],0);
    assert.deepEqual([row.es,row.fr],[es,fr]);
  }
});

test('an idiom, a reflexive and a different verb meaning stay separate after backup and restore',()=>{
  for(const [es,other] of [['solo','vivir solo'],['la tarde','llegar tarde'],['el banco','el banco del parque'],
    ['contar','contar hasta diez'],['culpabilizar','la culpa'],['echar','echar de menos'],['sentar','sentarse'],['levantar','levantarse'],
    ['casar','casarse'],['contar','contar una historia'],['el sueño','tengo sueño']]){
    const a=find(es),b=find(other),st=load();
    assert.ok(a && b,es+' / '+other);
    recordWord(st,b,'recalled');
    const copy=importData(exportData(st));
    assert.ok(evidenceFor(copy,b).recalled);
    assert.ok(!evidenceFor(copy,a).recalled);
    assert.ok(!assessTurn({type:'recall',card:a},b.es,copy).right,es+' / '+other);
  }
});
