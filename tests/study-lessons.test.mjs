import test from 'node:test';
import assert from 'node:assert/strict';
import { studyRow } from '../scripts/lesson-source.mjs';
import { releaseIndex,withdraw } from '../scripts/import-trace.mjs';
import { uniqueCards,topics } from '../js/catalog.js';
import { subjectLinks } from '../js/connections.js';
import { keyFor } from '../js/stars.js';
import { load,exportData,importData } from '../js/store.js';
import { evidenceFor } from '../js/review.js';
import { assessTurn,applyTurn } from '../js/flow-feedback.js';
import { sentenceCards } from '../js/sentence-memory.js';
import { matchIntent,replyEvidence } from '../js/exchange-ui.js';
import { scenariosFor,generateScenario } from '../js/scenario-engine.js';
import { senseOf,synonymGroupOf,answerForms,variants } from '../js/phrase-variants.js';
import { choiceDeck } from '../js/target-kind.js';

const lookup=(es,fr)=>uniqueCards.find(c=>c.es===es && (!fr || fr===c.fr));
test('A study match needs a single confirmed reading, class and gender. Each lesson can be withdrawn independently.',()=>{
  const input=['fecha','date','la date','date','¿Qué fecha es?','Quelle est la date ?'];
  const source=['fecha','date','Nom','f'];
  assert.equal(studyRow(input,[source])[0],'la fecha');
  for(const pool of [[],[source,source],[['fecha','date','Nom','m']],[['fecha','date','Verbe','']]])
    assert.throws(()=>studyRow(input,pool),/Unverified study match/);
  const index=releaseIndex();
  for(const n of [61,62]){
    const batch='ritmo-153-theme-'+n;
    const added=topics[n].items.map(c=>index.get(keyFor(c))).filter(r=>r?.batch===batch);
    assert.equal(added.length,24);
    assert.equal(added.filter(r=>r.method==='study-dictionary-reviewed').length,16);
    const kept=withdraw(index,batch);
    assert.equal(kept.size,index.size-24);
    for(const [k,r] of index)if(r.batch!==batch)assert.deepEqual(kept.get(k),r);
    const old=topics[n].items.filter(c=>index.get(keyFor(c))?.batch!==batch);
    assert.equal(old.length,6);
    for(const card of old)assert.ok(topics.slice(0,61).some(t=>t.items.some(c=>keyFor(c)===keyFor(card))));
  }
});

test('Related categories lead back to each lesson without becoming part of the lesson',()=>{
  for(const [id,title] of [['theme-61','Culture et patrimoine'],['theme-62','Logement']]){
    const links=subjectLinks({id});
    const target=links.categories.find(c=>c.title===title);
    assert.ok(target);
    assert.ok(subjectLinks(target).contexts.some(link=>link.id===id));
    assert.equal(topics[Number(id.slice(6))].items.length,30);
  }
});

test('An overlapping Spanish term cannot join two groups or make an approved alternative a distractor',()=>{
  const ticket=lookup('la entrada','le billet d’entrée'),bus=lookup('el boleto');
  assert.equal(senseOf(ticket),'billet.admission');
  assert.equal(senseOf(bus),'billet.bus');
  assert.notEqual(synonymGroupOf(ticket),synonymGroupOf(bus));
  assert.deepEqual(variants(ticket.es,ticket.fr),['la boleta','el boleto']);
  assert.deepEqual(variants(bus.es,bus.fr),['el pasaje']);
  assert.deepEqual(variants('la entrada','l’entrée (premier plat)'),[]);
  assert.deepEqual(variants('reemplazar','remplacer'),['sustituir']);
  assert.ok(variants('Tengo que reemplazar el cable.','Je dois remplacer le câble.').includes('Tengo que cambiar el cable.'));
  for(const c of [ticket,bus,lookup('la clave'),lookup('el recorrido')]){
    const choices=choiceDeck(uniqueCards,load(),x=>x).alternatives(c);
    assert.ok(choices.length>=3);
    assert.ok(!choices.some(k=>answerForms(c).includes(k.es)));
  }
  const st=load(),task={type:'recall',card:ticket};
  assert.equal(applyTurn(st,task,assessTurn(task,bus.es)),'right');
  for(const card of [bus,ticket])assert.ok(!evidenceFor(st,card).recalled);
});

test('Credit follows the actual word even when another French prompt taught it',()=>{
  assert.ok(!answerForms(lookup('la clave')).includes('la llave'));
  for(const [a,b] of [['la contraseña','la clave'],['el itinerario','el recorrido'],['el boleto','el pasaje']]){
    for(const [es,said] of [[a,b],[b,a]]){
      const st=load(),task={type:'recall',card:lookup(es)};
      assert.equal(applyTurn(st,task,assessTurn(task,said)),'right');
      const saved=importData(exportData(st));
      assert.ok(evidenceFor(saved,lookup(said)).recalled,said);
      assert.ok(!evidenceFor(saved,task.card).recalled,es);
    }
  }
});

test('The evidence in a sentence distinguishes food, admission, travel, signals and signs',()=>{
  for(const [text,form,fr] of [
    ['El boleto para el museo.','el boleto'],['El boleto del bus.','el boleto','le billet de bus'],
    ['La entrada.','la entrada'],['De entrada, quiero una sopa.','la entrada','l’entrée (premier plat)'],
    ['Quiero comprar la entrada para el museo.','la entrada','le billet d’entrée'],
    ['La señal del wifi.','la señal','le signal du réseau'],['La señal de tráfico.','la señal','le panneau indicateur']
  ])assert.deepEqual(sentenceCards({},text).filter(c=>c.es===form).map(c=>c.fr),fr?[fr]:[],text);
});

test('Both openings recognize full replies, keep the intent and reject an adjacent sense',()=>{
  for(const n of [61,62])for(const seed of [0,0.94]){
    const scene=generateScenario(scenariosFor('theme-'+n)[0],{random:()=>seed});
    for(const v of ['Quiero','Necesito']){
      const line=form=>v+(n===61?' comprar '+form+' para el museo.':' cambiar '+form+' del wifi.');
      for(const good of n===61?['la boleta','el boleto']:['la clave']){
        const said=line(good);
        assert.equal(matchIntent(scene.turn,said),0,said);
        const used=replyEvidence(load(),scene.turn,said,false).map(c=>c.es);
        assert.ok(!used.includes(n===61?'el boleto':'la contraseña'));
        if(n===62)assert.ok(used.includes(good));
      }
      for(const bad of n===61?['el pasaje','el billete']:['la llave'])
        assert.equal(matchIntent(scene.turn,line(bad)),-1,line(bad));
    }
  }
});

test('All 32 decisions preserve the chosen time or device and follow through in both languages',()=>{
  for(const n of [61,62])for(let mask=0;mask<16;mask++){
    const def=scenariosFor('theme-'+n)[0],visit=n===61;
    const s=generateScenario(def,{random:()=>mask%2?0.94:0});
    const pick=i=>(mask>>i)&1;
    s.choose(pick(0));
    const slot=def.slots[visit?'time':'device'];
    const chosen=slot.find(v=>s.turn.options[pick(1)].es.includes(v.es));
    s.choose(pick(1));
    for(const lang of ['es','fr'])assert.ok(s.turn.prompt[lang].includes(chosen[lang]));
    s.choose(pick(2));
    if(visit){
      const offered=slot.find(v=>s.turn.prompt.es.includes(v.es));
      assert.equal(offered===chosen,!pick(2));
      const {reply}=s.choose(pick(3));
      for(const lang of ['es','fr'])assert.equal(reply[lang].includes(offered[lang]),!pick(3));
    }else{
      assert.match(s.turn.prompt.es,pick(2)?/técnico/:/resumen/);
      const {reply}=s.choose(pick(3));
      assert.match(reply.es,pick(2)?(pick(3)?/técnico/:/llam/):(pick(3)?/correo/:/mensaje/));
    }
    assert.ok(!s.turn);
  }
});
