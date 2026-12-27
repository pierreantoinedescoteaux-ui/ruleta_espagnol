import test from 'node:test';
import assert from 'node:assert/strict';
import { load, grade, exportData, importData } from '../js/store.js';
import { createExchange, exchangeSequence, grammar, line } from '../js/exchange.js';
import { socialExchange } from '../js/social.js';
import { topics } from '../js/catalog.js';
import { practicePack } from '../js/group-practice.js';
import { prepareExchange, topicForms, verbPlan, practiceOrder, dialoguePlan, dialogueReady, previewKeys } from '../js/verb-prep.js';
import { generateScenario, scenariosFor } from '../js/scenario-engine.js';
import { openScenario, openPass, sampleDialogue, dialogueList } from '../js/topic-study.js';
import { progression } from '../js/levels.js';
import { flowForms } from '../js/flow.js';
import { packs } from '../js/free-data.js';
import { createMeeting, meetingGrammar } from '../js/meeting-engine.js';
import { observe } from '../js/review.js';
import { verbReadiness } from '../js/verb-progress.js';
import { keyFor } from '../js/stars.js';

test('preparation follows the exact player forms and slot values without spending a turn or credit',()=>{
  const st=load(),def=scenariosFor('run').find(d=>d.id==='run-adjust');
  const before=JSON.stringify(st);
  for(const [number,meeting] of [[0,'quedar'],[.99,'ver']]){
    const scene=generateScenario(def,{random:()=>number});
    const first=scene.turn;
    const {rows,terms}=dialoguePlan(st,scene);
    assert.deepEqual(rows.map(r=>[r.inf,r.person,r.tense]),[
      ['poder',0,'pres'],[meeting,3,'pres'],['preferir',0,'pres'],['decir',3,'pret']
    ]);
    assert.ok(terms.length);
    assert.equal(dialogueReady(st,scene),false);
    assert.equal(scene.turn,first);
    const replies=[];
    while(scene.turn){
      replies.push(...scene.turn.options);
      scene.choose(0);
    }
    for(const {example} of rows){
      assert.ok(replies.some(o=>o.es===example.es && o.fr===example.fr));
      assert.ok(example.es.toLowerCase().includes(example.form));
    }
  }
  assert.equal(JSON.stringify(st),before);
});

test('exclude the partner, rejected answers and optional branch details from dialogue preparation',()=>{
  const st=load();
  function* story(){
    yield {prompt:line('¿Quieres un café?','Tu veux un café ?'),grammar:grammar('querer',0),
      target:1,options:[line('Quiero un café.','Je veux un café.'),line('El parque.','Le parc.')]};
    const pick=yield {grammar:grammar('poder',0),options:[
      line('Sí, puedo.','Oui, je peux.'),line('No puedo.','Je ne peux pas.')]};
    if(pick)yield {grammar:grammar('preferir',0),options:[line('Prefiero la leche.','Je préfère le lait.')]};
  }
  const {scene}=prepareExchange(()=>exchangeSequence(story()));
  const {rows,terms}=dialoguePlan(st,scene);
  assert.deepEqual(rows.map(r=>r.inf),['poder']);
  assert.deepEqual(terms.map(c=>c.es),['el parque']);
  for(const card of [rows[0].card,...terms])observe(st,card,'shown');
  grade(st,'poder|pres|0',3);
  assert.equal(dialogueReady(st,scene),true);
  grade(st,'poder|pres|0',0);
  assert.equal(dialogueReady(st,scene),false);
});

test('an unannotated verb needs a matching meaning in this sentence',()=>{
  function* story(){
    yield {options:[line('Me cuesta manejar el estrés.','J’ai du mal à gérer le stress.')]};
    yield {options:[line('Prefiero correr.','Je préfère courir.')]};
  }
  const {scene}=prepareExchange(()=>exchangeSequence(story()));
  const {terms,rows}=dialoguePlan(load(),scene);
  assert.ok(terms.some(c=>c.es==='correr'));
  assert.ok(!terms.some(c=>c.es==='manejar'));
  assert.deepEqual(rows,[]);
});

test('preview, interrupted study and resumed answers keep one named scene without saving dialogue text',()=>{
  const st=load(),def=scenariosFor('run')[0],save=()=>{};
  assert.equal(def.title,'Prévoir une sortie de course');
  const before=JSON.stringify(st);
  dialogueReady(st,sampleDialogue(st,def));
  assert.equal(JSON.stringify(st),before);
  const open=restore=>openScenario(st,def,0,restore,save,true);
  let scene=open(false);
  const opening=scene.turn, requirements=scene.requirements;
  scene=open(true);
  assert.deepEqual(scene.turn,opening);
  assert.deepEqual(scene.requirements,requirements);
  assert.equal(scene.resume.prepared,false);
  scene.checkpoint(null,{reviewed:true,assisted:true,prepared:true,helped:true});
  scene=open(true);
  assert.equal(scene.resume.helped,true);
  assert.equal(scene.resume.reviewed,true);
  assert.equal(scene.resume.prepared,true);
  assert.equal(scene.resume.assisted,true);
  assert.deepEqual(scene.turn,opening);
  scene.choose(1);
  scene.checkpoint(1,{assisted:true});
  const second=scene.turn;
  scene=open(true);
  assert.deepEqual(scene.turn,second);
  assert.equal(scene.resume.helped,false);
  assert.equal(scene.resume.assisted,true);
  assert.equal(scene.resume.index,1);
  assert.equal(JSON.stringify(st.settings).includes(opening.options[0].es),false);
  assert.equal(scene.finish('help').mastered,false);
  assert.deepEqual(st.items,{});
});

test('the same automatic follow-up survives an interrupted first reply, including its revealed choices',()=>{
  const st=load(),pack=packs.find(p=>p.id==='run');
  const batch=pack.items.slice(0,3);
  const generate=random=>createExchange('run',{random,level:1,sequence:0,batch});
  const open=draft=>openPass(st,pack,{batch,cards:batch,draft},1,0,generate,()=>{}).scene;
  const first=open();
  first.checkpoint(null,{prepared:true,assisted:true,helped:true});
  const stored=structuredClone(st.settings.sceneBookmarks.run);
  const replay=open(stored);
  assert.deepEqual(replay.turn,first.turn);
  assert.deepEqual(replay.requirements,first.requirements);
  assert.ok(replay.resume.prepared && replay.resume.helped && replay.resume.assisted);
  assert.equal(replay.resume.index,0);
  assert.deepEqual(replay.unused(),batch);
  assert.equal(JSON.stringify(stored).includes(first.turn.options[0].es),false);
});

test('a new meaning uses the family score, even if another tense is irregular',()=>{
  const st=load();
  ['hablar|pret|0','tomar|pret|1','pasar|pret|2'].forEach(k=>grade(st,k,3));
  const forms=[{inf:'probar',tense:'pret',person:0}];
  const before=JSON.stringify(st);
  const {gaps,meanings}=verbPlan(st,forms);
  assert.equal(gaps.length,0);
  assert.equal(meanings.length,1);
  assert.equal(meanings[0].id,'-ar|pret');
  assert.equal(meanings[0].score,verbReadiness(st,'hablar','pret',0).score);
  assert.ok(meanings[0].fr);
  assert.equal(JSON.stringify(st),before);
  observe(st,meanings[0].card,'shown');
  assert.equal(verbPlan(st,forms).meanings.length,0);
  assert.equal(verbPlan(st,[{...forms[0],tense:'pres'}]).gaps[0].id,'probar|pres');
});

test('a weak required person stays the exact target of a grouped lesson',()=>{
  const st=load();
  ['comer|pres|0','beber|pres|1','volver|pres|3','comer|pres|4'].forEach(k=>grade(st,k,3));
  grade(st,'hacer|pres|3',0);
  const forms=['comer','hacer','hacer','hacer'].map((inf,i)=>({inf,tense:'pres',person:[0,0,3,3][i]}));
  const {gaps,rows}=verbPlan(st,forms);
  assert.equal(rows.length,3);
  assert.deepEqual(gaps.map(g=>g.id),['-er|pres','hacer|pres']);
  assert.equal(gaps[0].inf,'hacer');
  assert.equal(gaps[0].person,3);
  assert.equal(gaps[1].person,0);
  for(const g of gaps){
    assert.equal(practiceOrder(g)[0],g.person);
    assert.equal(new Set(practiceOrder(g)).size,3);
  }
});

test('a narrow inventory retains only its own meanings and reviewed people',()=>{
  const st=load();
  const run=packs.find(p=>p.id==='run');
  const rows=flowForms('run');
  const all=topicForms(rows,run.items,'pres',true);
  const narrow=topicForms(rows,run.items.filter(c=>c.es==='salir'));
  assert.ok(all.length>narrow.length && narrow.length>0);
  assert.deepEqual(verbPlan(st,narrow).gaps.map(g=>g.id),['-ir|pres']);
  assert.ok(narrow.every(f=>f.inf==='salir' && f.person!==0));
  const card={es:'hervir',fr:'bouillir',pos:'Verbe',id:'mine-boil'};
  st.notebook.cards=[card];
  const form={inf:card.es,tense:'pres',person:0,sense:keyFor(card)};
  assert.equal(topicForms([form],run.items).length,0);
  const result=verbPlan(st,topicForms([], [card],'pres',true));
  assert.deepEqual(result.gaps.map(g=>g.id),['-ir|pres','hervir|pres']);
  assert.equal(result.gaps[1].fr,card.fr);
  assert.equal(topicForms([], [card]).length,0);
});

test('meeting requirements adapt to the chosen level and length without writing grades',()=>{
  const st=load();
  const first=verbPlan(st,meetingGrammar(0,3));
  const longer=verbPlan(st,meetingGrammar(2,8));
  assert.equal(first.gaps.length,2);
  assert.equal(longer.gaps[0].id,'-ar|pres');
  assert.ok(longer.gaps.some(g=>g.inf==='decir' && g.tense==='pret' && g.person===3));
  assert.deepEqual(st.items,{});
  ['poder|pres|0','poder|pres|1','poder|pres|2'].forEach(k=>grade(st,k,3));
  assert.deepEqual(verbPlan(st,meetingGrammar(0,3)).gaps.map(r=>r.id),['preferir|pres']);
});

test('Se revoir prepares only the forms in this draw at this length',()=>{
  const plan=(level,length)=>{
    const {scene}=prepareExchange(random=>createMeeting({level,length,random}),()=>0);
    return dialoguePlan(load(),scene).rows.map(r=>r.inf);
  };
  assert.deepEqual(plan(0,3),['poder','preferir']);
  assert.deepEqual(plan(1,3),['poder','quedar']);
  assert.deepEqual(plan(3,8),['poder','preferir','quedar','ir','salir','decir']);
});

test('preparation follows the actual generated branch without playing it or changing the random facts',()=>{
  function source(){
    let n=0;
    return ()=>((++n*37)%100)/100;
  }
  const gym=practicePack(topics[18],'theme-18','gym');
  const memory={};
  const begins=[];
  for(const level of [0,1,2,3])for(const sequence of [0,1,2,3]){
    for(const id of ['run','feel','coffee'])begins.push(random=>createExchange(id,{level,sequence,random}));
    begins.push(random=>socialExchange(gym.social,{level,sequence,random,memory}));
  }
  for(const make of begins){
    const expected=make(source());
    const {scene,forms}=prepareExchange(make,source());
    const encountered=[];
    for(let i=0;expected.turn && i<15;i++){
      assert.deepEqual(scene.turn,expected.turn);
      if(scene.turn.grammar)encountered.push(scene.turn.grammar);
      const pick=scene.turn.target ?? 0;
      assert.deepEqual(scene.choose(pick),expected.choose(pick));
    }
    assert.equal(scene.turn,null);
    for(const form of forms)assert.ok(encountered.some(f=>f.inf===form.inf && f.tense===form.tense && f.person===form.person));
    assert.deepEqual(memory,{});
  }
  const run=level=>prepareExchange(random=>createExchange('run',{random,level,sequence:2}));
  assert.equal(run(1).forms.some(g=>g.tense==='pret'),false);
  assert.ok(run(3).forms.some(g=>g.tense==='pret' && g.inf==='decir'));
});

test('Heure et durée skips a known no and a marked quiero without changing the grade or the infinitive',()=>{
  const st=load(),pack=practicePack(topics[26],'theme-26');
  const [def]=dialogueList(pack,progression(pack,st));
  const scene=sampleDialogue(st,def);
  const {rows:[{placement,card}],terms}=dialoguePlan(st,scene);
  const no=terms.find(c=>c.es==='no');
  assert.ok(no);
  assert.equal(placement.es,'quiero');
  assert.ok(terms.some(c=>c.es==='quince minutos'));
  assert.ok(!terms.some(c=>c.es==='el minuto'),'keep the complete duration');
  for(const word of terms)observe(st,word,'known');
  assert.equal(dialogueReady(st,scene),false);
  for(const mark of ['known','mastered','retired']){
    observe(st,placement,mark);
    const next=importData(exportData(st));
    assert.equal(dialogueReady(next,scene),true);
    assert.equal(next.evidence[keyFor(card)],undefined);
    assert.deepEqual(next.items,{});
    assert.deepEqual(next.wordReview,{});
  }
  observe(st,placement,'mastered'); // remove ∞
  assert.equal(dialogueReady(st,scene),false);
  observe(st,card,'mastered');
  assert.equal(dialogueReady(st,scene),false);
  observe(st,placement,'known',1); // an expired estimate can be checked again
  assert.equal(dialogueReady(st,scene),false);
  grade(st,'querer|pres|0',3);
  assert.equal(dialogueReady(st,scene),true);
  grade(st,'querer|pres|0',0);
  st.settings.familiarSkills=['querer|pres'];
  assert.equal(dialogueReady(st,scene),false,'an actual miss beats a general declaration');
});

test('one exact form estimate leaves the other subjects and tenses available',()=>{
  function* story(){
    yield {grammar:grammar('querer',0),options:[line('Quiero.','Je veux.')]};
    yield {grammar:grammar('querer',1),options:[line('¿Quieres?','Tu veux ?')]};
    yield {grammar:grammar('querer',0,'pret'),options:[line('Quise.','J’ai voulu.')]};
  }
  const st=load(),{scene}=prepareExchange(()=>exchangeSequence(story()));
  const forms=()=>dialoguePlan(st,scene).rows.map(r=>r.placement);
  assert.deepEqual(forms().map(r=>r.es),['quiero','quieres','quise']);
  observe(st,forms()[0],'retired');
  assert.deepEqual(forms().map(r=>r.es),['quieres','quise']);
  grade(st,'querer|pres|1',3);
  assert.deepEqual(forms().map(r=>r.es),['quise']);
  assert.deepEqual(Object.keys(st.items),['querer|pres|1']);
});

test('an interrupted preview keeps the exposed form and word keys but never the generated reply',()=>{
  const st=load(),pack=practicePack(topics[26],'theme-26');
  const [def]=dialogueList(pack,progression(pack,st));
  const sample=sampleDialogue(st,def);
  const live=openScenario(st,{...def,preview:{sequence:0,indices:sample.indices}},0,false,()=>{},true);
  const preview=previewKeys(dialoguePlan(st,live));
  assert.ok(preview.includes('form:querer|pres|0'));
  assert.ok(!preview.includes('form:querer|pres|1'));
  assert.ok(preview.includes(keyFor({es:'el minuto',fr:'la minute'})));
  live.checkpoint(null,{prepared:true,preview});
  const restored=importData(exportData(st));
  const replay=openScenario(restored,def,1,true,()=>{},true);
  assert.deepEqual(replay.resume.preview,preview);
  assert.equal(replay.resume.reviewed,false);
  assert.equal(replay.resume.index,0);
  assert.ok(!JSON.stringify(restored.settings).includes(live.turn.options[0].es));
});
