import test from 'node:test';
import assert from 'node:assert/strict';
import { createFlow, flowForms } from '../js/flow.js';
import { applyTurn, assessTurn } from '../js/flow-feedback.js';
import { dialogueParts } from '../js/answer-parts.js';
import { partialReply, replyEvidence } from '../js/exchange-ui.js';
import { dialogueOpening } from '../js/topic-study.js';
import { packs } from '../js/free-data.js';
import { topics } from '../js/catalog.js';
import { socialExchange, socialRoles } from '../js/social.js';
import { contextWeights, sentenceCards, observeSentence } from '../js/sentence-memory.js';
import { load, exportData, importData } from '../js/store.js';
import { evidenceFor, observe, recordWord } from '../js/review.js';
import { keyFor } from '../js/stars.js';

const rows=packs.flatMap(pack=>flowForms(pack.id).filter(r=>r.support?.length)
  .map(row=>({row,card:pack.items.find(c=>c.es===row.headword)})));
const shoes=rows.filter(({row})=>row.es.includes('los tenis de correr'));
const red=shoes.find(({row})=>row.es.endsWith(' rojos?'));
const blue=shoes.find(({row})=>row.es.endsWith(' azules?'));
const rojo=red.row.support[0].card;
const ask=(st,roll=.6)=>createFlow('trial',st,{random:()=>roll},{
  items:[red.card],rows:[red.row,blue.row]
});

test('a missed colour biases an otherwise equal real frame, without excluding another colour or steering visible gaps',()=>{
  const st=load();
  assert.equal(ask(st).next('full',red.card).row.es,blue.row.es);
  recordWord(st,rojo,'miss');
  const after=importData(exportData(st)), before=JSON.stringify(after);
  const flow=ask(after);
  assert.equal(flow.next('full',red.card).row.es,red.row.es);
  assert.equal(flow.next('full',red.card).row.es,blue.row.es);
  assert.equal(ask(after,.95).next('full',red.card).row.es,blue.row.es);
  assert.equal(ask(after).next('gap').row.es,blue.row.es);
  assert.equal(JSON.stringify(after),before);
  observe(after,rojo,'mastered');
  assert.equal(ask(after).next('full',red.card).row.es,blue.row.es);
});

test('all reviewed supporting slots survive a different target miss once, even when inflected',()=>{
  assert.ok(rows.length>=32);
  const st=load();
  for(const {row,card} of rows){
    const wrong=row.before+row.options.find(o=>o!==row.answer)+row.after;
    for(const text of [row.es,wrong]){
      st.evidence={};st.wordReview={};
      const task={type:'full',card,row};
      applyTurn(st,task,assessTurn(task,text,st));
      for(const slot of row.support){
        const e=evidenceFor(st,slot.card);
        assert.equal(e.context,1,text);
        assert.equal(e.sentenceRun,1,text);
        assert.ok(!e.recalled && !e.missed,text);
        assert.equal(st.wordReview[keyFor(slot.card)].level,1,text);
      }
      assert.equal(task.targetOutcome,text===row.es?'right':'miss',text);
    }
  }
});

test('only an independently supplied colour earns context and the bound sense wins over a private homonym',()=>{
  const st=load();
  const homonym={id:'mine-red',es:'rojos',fr:'un nom propre',pos:'Nom'};
  st.notebook={cards:[homonym]};
  for(const [text,props={},opts={}] of [
    [red.row.es,{}, {assisted:true}], [red.row.es,{helped:new Set([keyFor(rojo)])}],
    [red.row.answer,{type:'gap'}], [red.row.es.replace(' rojos','')],
    [blue.row.es], [red.row.es.replace('rojos','rojo')], [red.row.es,{}, {self:true}]
  ]){
    const task={...red,type:'full',...props};
    applyTurn(st,task,assessTurn(task,text,st),opts);
    assert.ok(!evidenceFor(st,rojo).context,text);
    assert.ok(!evidenceFor(st,homonym).context,text);
  }
  const task={...red,type:'full'};
  applyTurn(st,task,assessTurn(task,red.row.es,st));
  assert.equal(evidenceFor(st,rojo).context,1);
  assert.deepEqual(evidenceFor(st,homonym),{});
});

test('only differing meanings compete, a shared weak word cannot overwhelm the useful contrast',()=>{
  const st=load();
  const cards=['el puente','el parque','la rodilla'].map(es=>sentenceCards(st,es).find(c=>c.es===es));
  const [bridge,park,knee]=cards;
  recordWord(st,bridge,'miss');
  observe(st,park,'shown');
  recordWord(st,knee,'recalled');
  const [a,b,c]=contextWeights(st,[[bridge,park,park],[bridge,knee],[bridge]]);
  assert.ok(a>b && b>c && c===1);
});

test('an omitted verb still preserves the correct park, without paying for a hint, a guided retry or an ambiguous answer',()=>{
  const turn={target:0,options:[{es:'Camino por el parque.',fr:'Je marche dans le parc.'}]};
  const st=load(),text='Por el parque.';
  const park=sentenceCards(st,text).find(c=>c.es==='el parque');
  const plan=dialogueParts(turn,text,st);
  assert.ok(plan.aligned && !plan.clear);
  partialReply(st,turn,plan,text,true);
  partialReply(st,turn,plan,text,false,new Set([keyFor(park)]));
  partialReply(st,turn,plan,'',false);
  assert.ok(!evidenceFor(st,park).context);
  partialReply(st,turn,plan,text,false);
  replyEvidence(st,turn,turn.options[0].es,true);
  assert.equal(evidenceFor(st,park).context,1);
  assert.deepEqual(st.items,{});
  assert.equal(st.wordReview[keyFor(park)].level,1);
  assert.ok(Object.values(st.wordReview).every(r=>!r.missed));
  const open={options:[...turn.options,{es:'Corro por el parque.',fr:'Je cours dans le parc.'}]};
  assert.equal(dialogueParts(open,text,st),undefined);
});

test('a seeded dialogue favours a weak learner line only among equally ready openings, preserving the pending choice',()=>{
  const st=load();
  const park={es:'El parque.',fr:'Le parc.'},bridge={es:'El puente.',fr:'Le pont.'};
  const [a,b]=[park,bridge].map(line=>sentenceCards(st,line.es)[0]);
  const make=random=>{
    const options=random()<.5?[park,bridge]:[bridge,park];
    return {turn:{options,target:0},choose(){this.turn=null;return true}};
  };
  function draw(previous){
    const seeds=[0,1000,1];
    return dialogueOpening(st,make,previous,()=>seeds.shift()/4294967296);
  }
  observe(st,a,'shown');
  assert.equal(draw().scene.turn.options[0],park);
  recordWord(st,b,'miss');
  const prepared=draw();
  assert.equal(prepared.scene.turn.options[0],bridge);
  observe(st,b,'mastered');
  assert.equal(draw().scene.turn.options[0],park);
  assert.equal(draw(prepared.seed).scene.turn.options[0],bridge);
});

test('unnamed Mix fallbacks keep the chosen focus and scope across roles, without committing a preview',()=>{
  for(const [i,key] of [[18,'equipment'],[17,'drink'],[16,'steps'],[21,'wildlife']]){
    const pack=topics[i],role=socialRoles(pack.pack || 'theme-'+i,pack.items).find(r=>r.key===key);
    const scope=role.pool.slice(0,3),focus=scope[0].es;
    const st=load(),memory={};
    recordWord(st,scope[1],'miss');
    if(role.pool[3])recordWord(st,role.pool[3],'miss');
    const before=JSON.stringify(st);
    const generate=random=>socialExchange([role],{scope,focus,random,level:1,memory});
    let iSeed=0;
    const {scene,seed}=dialogueOpening(st,generate,null,()=>iSeed++*.33);
    const actual=scene.turn.options.map(o=>o.word);
    assert.ok(actual.includes(focus),key);
    assert.ok(actual.every(es=>scope.some(c=>c.es===es)),key);
    assert.deepEqual(dialogueOpening(st,generate,seed).scene.turn,scene.turn);
    assert.deepEqual(memory,{});
    assert.equal(JSON.stringify(st),before);
  }
});

test('every authored topic has genuine supporting contrasts beyond the main headword',()=>{
  for(const pack of packs){
    const groups=new Map(),st=load();
    for(const row of flowForms(pack.id)){
      const {headword,es,support}=row;
      if(!groups.has(headword))groups.set(headword,[]);
      const words=sentenceCards(st,es,{support}).filter(c=>c.es!==headword);
      groups.get(headword).push(words);
      for(const word of words)observe(st,word,'shown');
    }
    const groupsWithAlternatives=[...groups.values()].filter(group=>group.length>1);
    assert.ok(groupsWithAlternatives.length>0,pack.id);
    for(const group of groupsWithAlternatives){
      const weights=contextWeights(st,group);
      assert.ok(weights.every(n=>n>=1 && n<=5),pack.id);
    }
    assert.ok(groupsWithAlternatives.some(group=>contextWeights(st,group).some(w=>w>1)),pack.id);
  }
});

test('supporting subjects count once and do not turn a determiner or a different action into a success',()=>{
  const st=load();
  const cards=topics.find(t=>t.title==='Les pronoms sujets').items;
  assert.equal(cards.length,10);
  for(const c of cards)assert(sentenceCards(st,c.example).some(t=>keyFor(t)===keyFor(c)),c.es);
  const she=cards.find(c=>c.es==='ella'),he=cards.find(c=>c.es==='él');
  observeSentence(st,'Ella se levanta temprano. Ella corre.',{kind:'context',matched:'Ella se levanta tarde. Ella corre.'});
  assert.equal(evidenceFor(st,she).context,1);
  observeSentence(st,'El café está aquí. Tu hermana viene.',{kind:'context'});
  assert(!evidenceFor(st,he).context);
  assert(!evidenceFor(st,cards.find(c=>c.es==='tú')).context);
  observeSentence(st,'Él llega tarde.',{kind:'context',matched:'Llega tarde.'});
  assert(!evidenceFor(st,he).context);
  observeSentence(st,'Él llega tarde.',{kind:'context'});
  assert.equal(evidenceFor(st,he).context,1);
  const restored=importData(exportData(st));
  assert.equal(evidenceFor(restored,she).context,1);
  assert(!evidenceFor(restored,she).recalled);
  assert.deepEqual(restored.items,{});
});

test('reviewed reflexive uses stay separate from transitive actions and unsupported cases',()=>{
  for(const [es,inf] of [
    ['Ella se levanta temprano.','levantar'], ['Me lavo las manos.','lavar'],
    ['Nos sentamos en el parque.','sentar'],['Ellos se casan en junio.','casar'],
    ['Me pruebo una camisa.','probar'], ['Te pones la chaqueta.','poner']
  ]){
    const seen=sentenceCards({},es).map(c=>c.es);
    assert(seen.includes(inf+'se') && !seen.includes(inf),es);
  }
  for(const [es,wrong] of [['Se levanta la sesión.','levantarse'],['Me siento bien.','sentarse'],
    ['Él levanta la mano.','levantarse'],['Ella se pone triste.','ponerse']]){
    assert(!sentenceCards({},es).some(c=>c.es===wrong),es);
  }
});

test('the watch transfers from a mixed sentence to dialogue, with a single clock and localized help',async()=>{
  const {promptHints}=await import('../js/prompt-gloss.js');
  const {promptHelp}=await import('../js/known.js');
  const {reviewFormat}=await import('../js/adaptive-review.js');
  const {sprintReady,wordStrength}=await import('../js/review.js');
  const row={es:'¿Dónde dejaste el reloj?',fr:'Où as-tu laissé la montre ?',answer:'Dónde',before:'¿',after:' dejaste el reloj?'};
  const cards=sentenceCards({},row.es),watch=cards.find(c=>c.es==='el reloj'),card=cards.find(c=>c.es==='dónde');
  const text='¿Dónde dejé el reloj?';
  const task={type:'full',row,card},st=load();
  applyTurn(st,task,assessTurn(task,text,st));
  assert.equal(reviewFormat(st,watch),'recall');
  assert.equal(wordStrength(st,watch),70);
  assert.equal(sprintReady(st,watch),false);
  assert.ok(evidenceFor(st,watch).firstWin);
  const copy=importData(exportData(st)),due=copy.wordReview[keyFor(watch)].due;
  const turn={target:0,options:[row]};
  partialReply(copy,turn,dialogueParts(turn,text,copy),text,false);
  assert.equal(wordStrength(copy,watch),80);
  assert.equal(copy.wordReview[keyFor(watch)].due,due);
  assert.equal(copy.wordReview[keyFor(watch)].level,1);
  for(const mode of ['montre','Où','retry','guided']){
    const user=load(),t={type:'full',row,card,retry:mode==='retry'};
    const hint=promptHints(row.fr,row.es,{card}).find(h=>h.word===mode);
    if(hint)t.targetHelp=promptHelp(user,()=>{},t,hint);
    applyTurn(user,t,assessTurn(t,row.es,user),{assisted:mode==='guided'});
    assert.equal(evidenceFor(user,watch).context,mode==='Où'?1:undefined,mode);
    assert.equal(!!evidenceFor(user,card).recalled,mode==='montre',mode);
  }
});
