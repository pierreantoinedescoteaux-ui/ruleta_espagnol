import assert from 'node:assert/strict';
import test from 'node:test';
import { packs } from '../js/free-data.js';
import { makeRound, examples, variations, sentenceTarget } from '../js/free-engine.js';
import { assessTurn, applyTurn } from '../js/flow-feedback.js';
import { practicePack } from '../js/group-practice.js';
import { newJourney, sessionPlan } from '../js/journey.js';
import { sprintReady } from '../js/review.js';
import { load, itemKey } from '../js/store.js';
import { conjugate } from '../js/conjugate.js';
import { VERBS } from '../js/verbs.js';
import { keyFor } from '../js/stars.js';

function seeded(seed) {
  return () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
}

for (const {id,title,items,groups} of packs) {
  const all = examples(id);
  const byHeadword = new Map(items.map(item=>[item.es,item]));
  test(title+' · coverage, French prompts and contextual book examples', () => {
    assert.equal(byHeadword.size,items.length);
    assert.equal(new Set(items.map(keyFor)).size,items.length);
    assert.ok(items.length >= (id==='run' ? 30 : 20));
    assert.ok(groups.length >= 5);
    assert.ok(new Set(items.map(i=>i.pos)).size>=3);
    assert.equal(new Set(all.map(row=>row.es)).size,all.length);
    assert.equal(new Set(all.map(row=>row.fr)).size,all.length);
    assert.deepEqual(new Set(all.map(row=>row.headword)),new Set(byHeadword.keys()));
    for (const item of items) {
      assert.ok(item.fr && item.example && item.translation && item.tags.includes(title));
      assert.ok(all.some(row=>row.headword===item.es && row.es===item.example &&
        row.fr===item.translation),item.es);
    }
    for (const group of groups) {
      assert.equal(new Set(group.words.map(w=>w[0])).size,group.words.length);
      assert.equal(new Set(group.words.map(w=>w[1])).size,group.words.length);
      assert.ok(group.lines.length>=2);
      assert.ok(new Set(group.lines.map(line=>line.reply)).size>=2);
      assert.ok(group.lines.some(line=>!line.inf));
    }
  });

  test(title+' · every authored combination has one answer and a translated reply',()=>{
    for (const row of all) {
      assert.equal(row.es,row.before+row.answer+row.after);
      assert.ok(row.reply && row.replyFr && row.aim);
      assert.equal(row.options.length,4);
      assert.equal(new Set(row.options).size,4);
      assert.ok(row.options.includes(row.answer));
      for (const text of [row.fr,row.es,row.reply,row.replyFr]) {
        assert.doesNotMatch(text,/@|#|undefined|  /);
      }
      for (const text of [row.fr,row.replyFr]) {
        assert.doesNotMatch(text,/\bde [aeéèêiou]|\bde le |à le /i);
      }
      if (row.inf) {
        const forms = conjugate(VERBS.find(v=>v.inf===row.inf),row.tense);
        assert.equal(row.answer,forms[row.person]);
        assert.ok(row.options.every(option=>forms.includes(option)));
      } else {
        assert.ok(row.options.every(option=>groups.find(g=>g.aim===row.aim).words.some(w=>w[1]===option)));
      }
    }
  });

  test(title+' · five intentions, three words and two verb targets per repeatable round',()=>{
    assert.deepEqual(makeRound(id,seeded(900)),makeRound(id,seeded(900)));
    const random = seeded(75);
    const seen = new Set();
    const slots = new Set();
    for (let i=0;i<600;i++) {
      const round = makeRound(id,random);
      assert.equal(round.length,5);
      assert.equal(new Set(round.map(row=>row.aim)).size,5);
      assert.equal(new Set(round.map(row=>row.headword)).size,5);
      assert.deepEqual(round.map(row=>!!row.inf),[false,true,false,true,false]);
      for (const row of round) {
        seen.add(row.es);
        slots.add(row.options.indexOf(row.answer));
      }
    }
    assert.equal(slots.size,4);
    assert.equal(seen.size,all.length);
  });
}

test('Natural social turns, temporal cues, agreement and French elision',()=>{
  const all = packs.flatMap(p=>examples(p.id));
  const translation = es => all.find(r=>r.es===es)?.fr;
  assert.equal(translation('¿Cómo te encuentro en Strava?'),'Comment je te trouve sur Strava ?');
  assert.equal(translation('¿Corremos a un ritmo suave?'),'On court à une allure tranquille ?');
  assert.equal(translation('Hoy vamos a hacer dos kilómetros.'),'Aujourd’hui, on va faire deux kilomètres.');
  assert.equal(translation('Al escuchar la noticia, sentí miedo.'),'En apprenant la nouvelle, j’ai ressenti de la peur.');
  assert.equal(translation('Mi hermana se siente tranquila.'),'Ma sœur se sent calme.');
  assert.equal(translation('Solo necesito un abrazo.'),'J’ai juste besoin d’un câlin.');
  assert.equal(translation('¿Nos podríamos ver aquí el sábado?'),'On pourrait se retrouver ici samedi ?');
  assert.equal(translation('¿Hace mucho que vives en Montreal?'),'Ça fait longtemps que tu habites à Montréal ?');
  assert.deepEqual(new Set(all.filter(r=>r.inf).map(r=>r.tense)),new Set(['pres','pret','irA','cond','fut']));
  assert.throws(()=>makeRound('invalid'),RangeError);
});

test('allow a spoken subject or an omitted pronoun within an identified frame',()=>{
  const yo={inf:'preferir',person:0,es:'Yo prefiero el café sin azúcar.'};
  assert.equal(sentenceTarget(yo,'Prefiero el café sin azúcar'),'Prefiero el café sin azúcar.');
  assert.equal(sentenceTarget(yo,'Yo prefiero el café sin azúcar'),yo.es);
  const tu={inf:'poder',person:1,es:'¿Me puedes mostrar el ritmo?'};
  assert.equal(sentenceTarget(tu,'Tú me puedes mostrar el ritmo'),'¿Tú me puedes mostrar el ritmo?');
  assert.equal(sentenceTarget(tu,'Yo me puedes mostrar el ritmo'),tu.es);
  const ana={inf:'estar',person:2,es:'Hoy Ana está feliz.'};
  assert.equal(sentenceTarget(ana,'Hoy está feliz'),ana.es);
});

const prompts = new Map(packs.flatMap(pack=>[...examples(pack.id),...variations(pack.id)].map(row=>
  [row.es,{type:'full',row,card:pack.items.find(card=>card.es===row.headword)}])));

function responses(task,accepted,rejected) {
  assert.ok(task?.row);
  for (const es of accepted) {
    const result=assessTurn(task,es);
    assert.ok(result.right,es+' · '+task.row.es);
    assert.equal(result.expected,es);
  }
  for (const es of rejected) assert.ok(!assessTurn(task,es).right,es);
}

test('invitations keep the activity, companion, time and tested form',()=>{
  responses(prompts.get('¿Quieres correr conmigo?'),
    ['¿Quieres ir a correr conmigo?','¿Quieres salir a correr conmigo?','¿Tú quieres salir a correr conmigo?'],
    ['¿Quieres correr?','¿Quieres ir a trotar conmigo?','¿Yo quieres correr conmigo?','¿No quieres correr conmigo?']);
  const task=prompts.get('¿Hoy quieres trotar en el parque?');
  const answer='¿Quieres trotar en el parque hoy?';
  responses(task,[answer,'¿Hoy quieres salir a trotar en el parque?','¿Tú quieres ir a trotar en el parque hoy?'],
    ['¿Quieres trotar en el parque mañana?','¿Quiero trotar en el parque hoy?','¿Quieres correr en el parque hoy?']);
  const st=load();
  assert.equal(applyTurn(st,task,assessTurn(task,answer)),'right');
  assert.equal(st.items[itemKey('querer','pres',1)].n,1);
  responses(prompts.get('¿Mañana podrías correr en el parque?'),
    ['¿Podrías salir a correr en el parque mañana?'],
    ['¿Puedes salir a correr en el parque mañana?','¿Podrias salir a correr en el parque mañana?']);
  responses(prompts.get('¿Tú también prefieres correr a tu ritmo?'),[],
    ['¿También prefieres correr a tu ritmo?','¿Tú prefieres correr a tu ritmo?']);
});

test('a meeting point can be paraphrased in a full sentence without earning the unused expression',()=>{
  const task=prompts.get('¿Nos vemos frente al estadio?');
  const narrow=practicePack({items:[task.card],field:'memory'},'review').rows.find(r=>r.es===task.row.es);
  for(const row of [task.row,narrow]){
    const full={...task,row},st=load();
    const answer='¿Nos vemos delante del estadio?';
    responses(full,[answer,'¿Nos encontramos delante del estadio?'],
      ['¿Nos vemos dentro del estadio?','¿Nos encontramos cerca del puente?','¿Nos vemos delante de estadio?']);
    assert.equal(applyTurn(st,full,assessTurn(full,answer)),'right');
    assert.equal(sprintReady(st,full.card),false);
    assert.ok(!assessTurn({...full,type:'gap'},'delante del estadio').right);
    assert.equal(sentenceTarget({...row,alternatives:[]},answer),row.es);
    assert.equal(sentenceTarget({...row,reply:undefined},answer),row.es);
  }
  responses(prompts.get('¿Te gusta correr por el parque?'),['¿Te gusta correr en el parque?'],
    ['¿Tú te gusta correr en el parque?','¿Te gusta correr en el barrio?']);
  responses(prompts.get('¿Pasamos por el parque?'),[],['¿Pasamos en el parque?']);
  responses(prompts.get('¿Corremos mañana por el parque a tu ritmo?'),
    ['¿Corremos en el parque mañana a tu ritmo?'],
    ['¿Corremos en el parque mañana a mi ritmo?','¿Corremos en el parque el domingo a tu ritmo?']);
  responses(prompts.get('¿Nos sentamos junto a la ventana?'),
    ['¿Nos sentamos cerca de la ventana?','¿Nos sentamos al lado de la ventana?'],
    ['¿Nos sentamos cerca la ventana?','¿Nos sentamos en la terraza?']);
});

test('offers, clitics and feelings respect the person and the complete requested meaning',()=>{
  const order=prompts.get('¿Te pido un chocolate caliente?');
  const offer='¿Quieres que te pida un chocolate caliente?';
  responses(order,[offer],['¿Quieres que te pido un chocolate caliente?','¿Quieres que me pida un chocolate caliente?']);
  const st=load();
  assert.equal(applyTurn(st,order,assessTurn(order,offer)),'right');
  assert.equal(sprintReady(st,order.card),true);
  responses(prompts.get('Para mí, un chocolate caliente y una galleta, por favor.'),
    ['Quisiera una galleta y un chocolate caliente, por favor.'],
    ['Quisiera una galleta y un café con leche, por favor.']);
  responses(prompts.get('¿Me puedes mostrar la distancia?'),['¿Tú puedes mostrarme la distancia?'],
    ['¿Puedes mostrar la distancia?','¿Puedes mostrarte la distancia?','¿Me puedes mostrarme la distancia?']);
  responses(prompts.get('¿Nos podríamos ver aquí el sábado?'),['¿Podríamos vernos aquí el sábado?'],
    ['¿Podemos vernos aquí el sábado?','¿Podríamos vernos aquí el sabado?']);
  responses(prompts.get('Antes me daba miedo hablar en público.'),['Antes tenía miedo de hablar en público.'],
    ['Antes tengo miedo de hablar en público.','Antes tenía miedo de viajar en avión.']);
  responses(prompts.get('Me ayuda respirar hondo.'),['Respirar hondo me ayuda.','A mí me ayuda respirar hondo.'],
    ['Yo me ayuda respirar hondo.','Respirar hondo te ayuda.']);
  responses(prompts.get('Solo necesito un abrazo.'),['Yo solamente necesito un abrazo.'],
    ['Necesito un abrazo.','Solo necesito tu apoyo.']);
});

test('both parts of a session answer can vary together, with no missing or swapped details',()=>{
  function pair(id,stage,chosen) {
    const st=load(),state=newJourney(st,id);
    state.chosen[stage]=chosen;
    return sessionPlan(st,state).stages[stage].tasks.find(t=>t.row?.cue);
  }
  responses(pair('run',0,['correr','trotar','cerca del puente','frente al estadio']),
    ['¿Quieres salir a correr conmigo? Nos encontramos delante del estadio.'],
    ['¿Quieres salir a correr conmigo?','¿Quieres salir a trotar conmigo? Nos encontramos delante del estadio.']);
  responses(pair('coffee',0,['junto a la ventana','en la terraza','un café con leche','un chocolate caliente']),
    ['¿Nos sentamos cerca de la ventana? ¿Quieres que te pida un chocolate caliente?'],
    ['¿Nos sentamos en la terraza? ¿Quieres que te pida un chocolate caliente?',
     '¿Nos sentamos cerca de la ventana? ¿Quieres que te pida un café con leche?']);
  responses(pair('feel',2,['un abrazo','tu apoyo','escuchar música','respirar hondo']),
    ['Yo necesito un abrazo. Respirar hondo me ayuda.'],
    ['Yo necesito un abrazo. Escuchar música me ayuda.','Respirar hondo me ayuda.']);
});
