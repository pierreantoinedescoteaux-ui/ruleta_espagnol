import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {topics} from '../js/catalog.js';
import {allows,practicePack} from '../js/group-practice.js';
import {load,exportData,importData} from '../js/store.js';
import {keyFor} from '../js/stars.js';
import {progression} from '../js/levels.js';
import {scenariosFor,generateScenario} from '../js/scenario-engine.js';
import {createFlow} from '../js/flow.js';
import {openScenario,dialogueList} from '../js/topic-study.js';
import {matchIntent} from '../js/exchange-ui.js';
import {resolveVerb} from '../js/verb-roster.js';
import {conjugate} from '../js/conjugate.js';
import {sentenceCards} from '../js/sentence-memory.js';
import {senseFor} from '../js/connections.js';
import {dialoguePlan} from '../js/verb-prep.js';
import {readingGloss} from '../js/gloss.js';
import {choiceDeck} from '../js/target-kind.js';
import {suggestions} from '../js/search-index.js';
import {unitPath} from '../js/unit-path.js';
import {brief} from '../scripts/topic-brief.mjs';

const subjects=JSON.parse(readFileSync(new URL('../data/bronze-topics.json',import.meta.url)));
const goals={'theme-32':'directions','theme-33':'detour'};
for(const {unit,title,rows,reuse,intro} of subjects){
  const pack=practicePack(topics[Number(unit.split('-')[1])],unit);
  const def=scenariosFor(unit).find(d=>d.id===unit+'-'+goals[unit]);

  test(title+' · the catalogue, brief and Bronze conversation use the same meanings',()=>{
    const progress=progression(pack,load()),scope=progress.scope();
    const {production}=brief({title,kind:'situation',keywords:[],goal:intro});
    assert.equal(pack.title,title);
    const sameTitle=suggestions(title).filter(s=>s.title===title);
    assert.deepEqual(sameTitle.map(s=>'theme-'+s.group),[unit]);
    assert.equal(unitPath(load()).filter(n=>n.id===unit).length,1);
    assert.ok(pack.items.length>=20);
    assert.equal(production.cached,true);
    assert.deepEqual(production.uncovered,[]);
    assert.equal(def.level,1);
    assert.ok(dialogueList(pack,progress).some(d=>d.id===def.id));
    for(const es of reuse)assert.ok(pack.items.some(c=>c.es===es),es);
    for(const [es,fr] of rows){
      const card=pack.items.find(c=>c.es===es && c.fr===fr);
      assert.ok(card,es);
      const examples=[[card.example,card.translation],...(card.moreExamples || [])];
      assert.ok(new Set(examples.map(([s])=>s)).size>=2,es);
      for(const [line,translation] of examples){
        const hits=sentenceCards({},line,{translation});
        assert.ok(hits.some(c=>keyFor(c)===keyFor(card)),line+' → '+fr);
      }
    }
    for(const slot of Object.values(def.slots))for(const {source} of slot){
      assert.ok(scope.cards.some(c=>keyFor(c)===keyFor(source)),source.es);
      assert.ok(senseFor(source).contexts.includes(unit));
    }
  });

  test(title+' · before the dialogue show only the forms and terms from this draw',()=>{
    for(const draw of [0,0.999]){
      const scene=generateScenario(def,{random:()=>draw}),first=scene.turn;
      const st=load(),before=JSON.stringify(st);
      const {rows,terms}=dialoguePlan(st,scene);
      assert.equal(scene.turn,first);
      assert.equal(JSON.stringify(st),before);
      assert.deepEqual(rows.map(r=>r.inf),scene.forms.map(f=>f.inf));
      assert.ok(!terms.some(t=>t.es==='el pie'),'ask about walking without assigning a body part');
      const focus=def.focusSlot;
      for(const [index,item] of def.slots[focus].entries()){
        assert.equal(terms.some(t=>keyFor(t)===keyFor(item.source)),
          [scene.indices[focus],scene.indices[focus+'2']].includes(index),item.es);
      }
    }
  });

  test(title+' · recall of two meanings opens that pair and restores the chosen branch',()=>{
    const st=load(),progress=progression(pack,st),scope=progress.scope();
    const flow=createFlow(pack.id,st,{...scope,social:pack.social},pack);
    const targets=def.slots[def.focusSlot].map(({source})=>scope.cards.find(c=>keyFor(c)===keyFor(source)));
    assert.equal(allows(pack,[targets[0]],'talk'),false);
    assert.ok(allows(pack,scope.cards,'talk'));
    assert.equal(flow.next('talk').type,'talk');
    const pair=[targets.at(-1),targets[0]];
    const recall=flow.followUp('words',pair);
    assert.equal(recall.mode,'recall');
    const plan=flow.followUp(recall.mode,recall.cards);
    assert.equal(plan.scenario.id,def.id);
    const scene=openScenario(st,plan.scenario,0,false,()=>{});
    pair.forEach((c,i)=>assert.ok(scene.turn.options[i].es.includes(c.es)));
    assert.ok(scene.choose(1).hits.includes(pair[1].es));
    scene.checkpoint(1,{});
    const next=openScenario(importData(exportData(st)),def,0,true,()=>{});
    assert.deepEqual(next.turn,scene.turn);
    assert.deepEqual(next.indices,scene.indices);
    assert.equal(next.resume.index,1);
  });

  test(title+' · every decision, including clarification, agrees with both languages and the verb drill',()=>{
    const lead=def.focusSlot;
    // Rotate the lead independently of the sentence frames to cover every gender.
    for(const [index,first] of def.slots[lead].entries())for(const draw of [0,0.999]){
      const previous=generateScenario(def,{indices:{[lead]:index},random:()=>draw}).indices;
      const rotated=generateScenario(def,{previous,random:()=>draw});
      assert.notEqual(rotated.indices[lead],index);
      assert.notEqual(rotated.indices[lead],previous[lead+'2']);
      for(let mask=0;mask<8;mask++){
        const scene=generateScenario(def,{indices:previous});
        const pick=i=>mask>>i & 1;
        const fact=(slot,i)=>def.slots[slot][scene.indices[slot+(pick(i)?'2':'')]];
        assert.equal(scene.length,3);
        assert.ok(scene.turn.options[0].es.includes(first.es));
        for(let step=0;step<3;step++){
          const t=scene.turn;
          assert.equal(scene.choose(-1),null);
          assert.equal(scene.turn,t);
          const {inf,tense,person}=t.grammar;
          const form=conjugate(resolveVerb(inf),tense)[person];
          for(const [i,o] of t.options.entries()){
            assert.ok(o.es.toLowerCase().split(/[^\p{L}]+/u).includes(form),o.es+' / '+form);
            for(const line of [o.es,...(o.alternatives || [])])assert.equal(matchIntent(t,line),i,line);
          }
          assert.equal(matchIntent(t,t.options[0].es,[t.options[1].es]),-1);
          const {hits,reply}=scene.choose(pick(step));
          if(!step)assert.ok(hits.includes(fact(lead,0).source.es));
          if(lead==='part'){
            if(!step && draw===0)assert.ok(scene.turn.prompt.es.includes(fact('part',0).es));
            if(step===1){
              assert.ok(hits.includes(fact('since',1).es));
              assert.ok(hits.includes(def.slots.service[scene.indices.service].es));
            }
            if(step===2){
              assert.ok(reply.es.includes(pick(2)?'en la plaza':'cerca del parque'));
              assert.ok(reply.es.includes(pick(2)?'hasta las seis':'calle diez'));
              assert.ok(reply.fr.includes(pick(2)?'six heures':'rue 10'));
            }
          }else{
            const selected=fact(['closure','period','bypass'][step],step);
            const response=step<2?scene.turn.prompt:reply;
            assert.ok(hits.includes(selected.source.es));
            for(const lang of ['es','fr'])assert.ok(response[lang].includes(selected[lang]));
            if(step===2){
              assert.ok(t.options[pick(step)].es.includes('caminando'));
              assert.ok(t.options[pick(step)].alternatives.some(a=>a.includes('a pie')));
              assert.match(reply.es,/veinte minutos|Media hora/);
            }
          }
        }
        assert.ok(!scene.turn);
      }
    }
  });
}

test('a wrist, a doll and a bend in the road do not become interchangeable nouns',()=>{
  const {part}=scenariosFor('theme-32')[0].slots;
  const {closure}=scenariosFor('theme-33')[0].slots;
  assert.deepEqual(part.filter(v=>v.es==='la muñeca').map(v=>v.fr),['le poignet']);
  assert.ok(!closure.some(v=>v.source.es==='la curva'));
  for(const c of closure){
    const feminine=['la subida','la bajada'].includes(c.source.es);
    assert.equal(c.es,c.source.es+(feminine?' está cerrada':' está cerrado'));
    assert.equal(c.fr,c.source.fr+(feminine?' est fermée':' est fermé'));
  }
});

test('pharmacy meanings survive dictionary ambiguity and synonyms never compete in a quiz',()=>{
  for(const [before,word,after,gloss] of [
    ['Me duele la ','muñeca','.','le poignet'],
    ['Aquí tiene la ','receta',' del médico.','l’ordonnance médicale'],
    ['¿Puedo cambiar la ','cita','?','le rendez-vous'],
    ['En Colombia compré el medicamento en la ','droguería','.','la pharmacie (en Colombie)'],
  ])assert.equal(readingGloss({word,before,after}).lines[0],gloss);
  const items=topics[32].items,deck=choiceDeck(items,load(),x=>x);
  const pair=items.filter(c=>['la farmacia','la droguería'].includes(c.es));
  assert.equal(pair.length,2);
  for(const card of pair)assert.ok(!deck.alternatives(card).some(other=>pair.includes(other)));
});

// A context-specific card can include another Spanish word that means
// something quite different on its own. Exercise taps and grades together.
test('wine, pork, water and coffee keep the meaning used at the table',()=>{
  const cases=[
    ['¿El ','vino',' tinto se vende por copa?','el vino tinto','le vin rouge','un tinto'],
    ['¿El vino ','tinto',' se vende por copa?','el vino tinto','le vin rouge','un tinto'],
    ['Con el pescado prefiero el ','vino',' blanco.','el vino blanco','le vin blanc','venir'],
    ['No me gusta la carne de ','cerdo','.','la carne de cerdo','la viande de porc','el cerdo'],
    ['Para mí, agua con ','gas','.','con gas','gazeux, avec des bulles','el gas'],
    ['¿Tiene agua sin ','gas','?','sin gas','sans bulles','el gas'],
    ['Quiero un café ','solo',' después de comer.','un café solo','un café sans lait','solo'],
    ['¿Me trae la ','cuenta',', por favor?','la cuenta','l’addition','contar']
  ];
  for(const [before,word,after,es,fr,unrelated] of cases){
    const result=readingGloss({before,word,after});
    assert.equal(result.lines[0],fr,before+word+after);
    assert.equal(result.card?.es,es);
    const hits=sentenceCards({},before+word+after).map(c=>c.es);
    assert.ok(hits.includes(es),es);
    assert.ok(!hits.includes(unrelated),unrelated);
  }
  for(const [text,target] of [
    ['Un tinto, por favor.','un tinto'],['El alquiler incluye el gas.','el gas'],
    ['El cerdo está en la granja.','el cerdo'],['¿El helado es de chocolate?','el helado']
  ])assert.ok(sentenceCards({},text).some(c=>c.es===target),text);
  assert.match(readingGloss({word:'vino',before:'Mi hermano ',after:' a verme.'}).lines[0],/venir/);
  assert.ok(!sentenceCards({},'La cuenta del banco.').some(c=>c.es==='la cuenta'));
  const both=sentenceCards({},'Prefiero un tinto al vino tinto.').map(c=>c.es);
  assert.ok(both.includes('un tinto') && both.includes('el vino tinto'));
});

test('physical descriptions never credit the height of a building, or vice versa',()=>{
  for(const [adj,person,object,fr] of [
    ['alto','Mi hermano','El edificio','il est grand de taille'],
    ['bajo','Mi padre','El techo','il est petit de taille']
  ]){
    assert.equal(readingGloss({word:adj,before:person+' es ',after:'.'}).lines[0],fr);
    const human=sentenceCards({},person+' es '+adj+'.').map(c=>c.es);
    const building=sentenceCards({},object+' es '+adj+'.').map(c=>c.es);
    assert.ok(human.includes('es '+adj) && !human.includes(adj));
    assert.ok(building.includes(adj) && !building.includes('es '+adj));
  }
  assert.equal(readingGloss({word:'bajo',before:'Está ',after:' la mesa.'}).lines[0],'sous');
});

test('walking time, closures and an outing use their own vocabulary',()=>{
  assert.equal(readingGloss({word:'pie',before:'Veinte minutos a ',after:'.'}).lines[0],'à pied');
  assert.ok(!sentenceCards({},'¿Cuánto tiempo se tarda a pie?').some(c=>c.es==='el pie'));
  for(const [sentence,es] of [
    ['Me duele el pie.','el pie'],['La subida está cerrada.','cerrado'],
    ['¿La farmacia está abierta todavía?','abierto'],['¿A qué hora salimos para el paseo?','el paseo'],
    ['Juego fútbol.','jugar'],['El juego de mesa es divertido.','el juego']
  ])assert.ok(sentenceCards({},sentence).some(c=>c.es===es),sentence);
  assert.ok(!sentenceCards({},'El juego de mesa es divertido.').some(c=>c.es==='jugar'));
  assert.ok(!sentenceCards({},'Yo paseo por el parque.').some(c=>c.es==='el paseo'));
});

test('each new appearance, dining and leisure example leads back to its own meaning',()=>{
  for(const i of [50,51,52]){
    const topic=topics[i],pack=practicePack(topic,'theme-'+i);
    const scope=progression(pack,load()).scope();
    assert.ok(scope.cards.length>=20,topic.title);
    assert.equal(suggestions(topic.title)[0].group,i);
    assert.equal(new Set(topic.items.map(keyFor)).size,topic.items.length);
    for(const c of topic.items){
      const senses=sentenceCards({},c.example,{translation:c.translation}).map(keyFor);
      assert.ok(senses.includes(keyFor(c)),topic.title+' · '+c.es+' · '+c.example);
    }
  }
});
