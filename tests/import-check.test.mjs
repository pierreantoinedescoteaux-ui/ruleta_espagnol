import test from 'node:test';
import assert from 'node:assert/strict';
import { inputs,uses,additions,inspectImport } from '../scripts/foundations.mjs';
import { uniqueCards,topics } from '../js/catalog.js';
import { load } from '../js/store.js';
import { evidenceFor } from '../js/review.js';
import { assessTurn,applyTurn } from '../js/flow-feedback.js';
import { sentenceCards,readings,wordReading } from '../js/sentence-memory.js';
import { matchIntent,replyEvidence } from '../js/exchange-ui.js';
import { scenariosFor,generateScenario } from '../js/scenario-engine.js';
import { practicePack } from '../js/group-practice.js';
import { progression } from '../js/levels.js';
import { resolveVerb } from '../js/verb-roster.js';
import { conjugate } from '../js/conjugate.js';
import { suggestions } from '../js/search-index.js';
import { keyFor } from '../js/stars.js';
import { senseOf,variants } from '../js/phrase-variants.js';
import { releaseIndex,withdraw } from '../scripts/import-trace.mjs';

const lookup=es=>uniqueCards.find(c=>c.es===es);
test('One failed import reports independent mistakes together. A new meaning is distinct from a duplicate.',()=>{
  const draft=inputs();
  const {errors,review}=inspectImport(draft);
  assert.deepEqual(errors,[]);
  assert.ok(review.some(r=>r.fr==='à une allure tranquille' && r.accepted));
  assert.ok(review.some(r=>r.fr==="l'école" && !r.accepted));
  const t=draft.at(-1);
  t.rows.push([...t.rows[0]],['otro','mot','word','Salgo.','Je sors.','?'],[],
    ['la copa','la coupe','cup','La copa está aquí.','Voilà la coupe.','Nom'],
    ['el corte','la coupe','cut','El corte es nuevo.','Voilà la coupe.','Nom']);
  t.tips={missing:'absent'};
  t.reuse=['xx'];
  const summary=inspectImport(draft).errors.join('\n');
  for(const issue of ['reuse existing','repeated Spanish','unknown word class','incomplete','missing target',
    'ambiguous French','unused tips','ambiguous reuse','shared sentence'])assert.ok(summary.includes(issue),issue);
  assert.throws(()=>inputs(uses,[[9999,34],[0,999]]),/9999.*\n.*999/);
  const refs=new Set(uses.map(r=>r[0]));
  for(const [ref,i,es,fr] of additions){
    assert.ok(!ref || refs.has(ref));
    assert.ok(topics[i].items.some(c=>c.es===es && c.fr===fr),es);
  }
});

test('A production variant earns credit for the chosen wording only. A different meaning never passes.',()=>{
  for(const [a,b] of [['a paso suave','a un ritmo suave'],['la plaza mayor','la plaza principal'],
    ['la parada de autobús','el paradero'],['la estación de autobuses','la terminal de transporte'],['el chico','el muchacho']]){
    for(const [source,said] of [[a,b],[b,a]]){
      const st=load(),card=lookup(source),task={type:'recall',card};
      const result=assessTurn(task,said);
      assert.ok(result.equivalent && result.right && !result.amber,source);
      assert.equal(applyTurn(st,task,result),'right');
      assert.ok(evidenceFor(st,lookup(said)).recalled);
      assert.ok(!evidenceFor(st,card).recalled);
      assert.equal(task.targetOutcome,'self');
    }
  }
  const card=lookup('a paso suave');
  for(const text of ['a paso rápido','a un ritmo fuerte','un ritmo suave','a paso suave mañana'])
    assert.ok(!assessTurn({type:'recall',card},text).right,text);
  assert.ok(!assessTurn({type:'recall',card:lookup('el paso básico')},'el ritmo básico').right);
  const row={es:'¿Corremos a un ritmo suave?',fr:'On court à une allure tranquille ?',answer:'a un ritmo suave'};
  const task={type:'full',row,card:lookup(row.answer)};
  const result=assessTurn(task,'Corremos a paso suave');
  assert.ok(result.right && result.comparison.exact);
  const st=load();
  applyTurn(st,task,result);
  assert.ok(!evidenceFor(st,task.card).recalled);
  assert.ok(!assessTurn(task,'Caminamos a paso suave').right);
  assert.ok(!assessTurn({...task,row:{...row,fr:'Un autre sens'}},'Corremos a paso suave').right);
  const turn={options:[{es:'Prefiero correr a un ritmo suave.',fr:'Je préfère courir à une allure tranquille.'},
    {es:'Prefiero correr un poco más rápido.',fr:'Je préfère courir un peu plus vite.'}]};
  assert.equal(matchIntent(turn,'Prefiero correr a paso suave.'),0);
  assert.equal(matchIntent(turn,'Prefiero correr a paso suave.',[turn.options[1].es]),-1);
  assert.equal(matchIntent(turn,'Prefiero correr a paso rápido.'),-1);
});

test('Each reviewed nonliteral component has a real tap destination and does not teach the wrong sense',()=>{
  for(const [word,...names] of readings)for(const name of names){
    const i=name.indexOf(word);
    assert.equal(wordReading({word,before:name.slice(0,i),after:name.slice(i+word.length)}).card.es,name);
  }
  for(const [target,avoid,keep] of [
    ['la receta de la sopa','la receta','la sopa'],['la salsa de tomate','la salsa','el tomate'],
    ['la tarjeta de estudiante','la tarjeta','el estudiante'],['el director de cine','el director','el cine'],
    ['el programa informático','el informático'],['el programa del concierto','el programa','el concierto'],
    ['el centro comercial','el centro'],['la hoja del árbol','la hoja','el árbol'],
    ['el billete de ida y vuelta','el billete de ida'],['el compañero de piso','el piso']
  ]){
    const cards=sentenceCards({},target).map(c=>c.es);
    assert.ok(cards.includes(target) && !cards.includes(avoid) && (!keep || cards.includes(keep)),cards.join(' / '));
  }
  assert.ok(sentenceCards({},'La casa es cara.').some(c=>c.es==='cara'));
  assert.ok(sentenceCards({},'Me lavo la cara.').some(c=>c.es==='la cara'));
});

test('The project conversation follows the actual task, time and delivery choice',()=>{
  const id='theme-56',def=scenariosFor(id)[0];
  const pack=practicePack(topics[56],id);
  const scope=progression(pack,load()).scope();
  for(const [i,doc] of def.slots.document.entries()){
    assert.ok(scope.cards.some(c=>keyFor(c)===keyFor(doc.source)),doc.es);
    for(let mask=0;mask<8;mask++){
      const scene=generateScenario(def,{indices:{document:i},random:()=>mask%2?0.99:0});
      let chosen,other,when;
      for(let j=0;j<3;j++){
        const pick=(mask>>j)&1,t=scene.turn;
        const {inf,tense,person}=t.grammar;
        t.options.forEach((o,k)=>{
          assert.equal(matchIntent(t,o.es),k);
          assert.ok(o.es.toLowerCase().split(' ').includes(conjugate(resolveVerb(inf),tense)[person]));
        });
        if(!j){
          const pair=t.options.map(o=>def.slots.document.find(v=>o.es.includes(v.es)));
          chosen=pair[pick];other=pair[1-pick];
          assert.notEqual(chosen,other);
        } else if(j===1){
          for(const lang of ['es','fr'])for(const item of [chosen,other])assert.ok(t.prompt[lang].includes(item[lang]));
          when=def.slots.period.find(v=>t.options[pick].es.includes(v.es));
        } else for(const lang of ['es','fr'])assert.ok(t.prompt[lang].includes(when[lang]));
        const {reply}=scene.choose(pick);
        if(j===2){
          for(const lang of ['es','fr'])assert.ok(reply[lang].includes(chosen[lang]));
          assert.match(reply.es,pick?/reunión/:/correo/);
        }
      }
      assert.ok(!scene.turn);
    }
  }
  for(let i=53;i<60;i++)assert.equal(suggestions(topics[i].title)[0].group,i);
});

test('New verbs use verified present or preterite forms in the shared roster',()=>{
  for(const [inf,want] of Object.entries({desaparecer:'desaparecí',descubrir:'descubrí',imaginar:'imaginé',
    aceptar:'acepté',decidir:'decidí',funcionar:'funcioné',acompañar:'acompañé',cuidar:'cuidé',
    gritar:'grité',explicar:'expliqué',perdonar:'perdoné'}))assert.equal(conjugate(resolveVerb(inf),'pret')[0],want);
  assert.equal(conjugate(resolveVerb('desaparecer'),'pres')[0],'desaparezco');
});

test('Generated pace variants preserve conjugation and only the spoken phrase proves a dialogue hit',async()=>{
  const {examples,variations}=await import('../js/free-engine.js');
  const {variants}=await import('../js/phrase-variants.js');
  const {exchangeSequence}=await import('../js/exchange.js');
  let withVerb=false;
  for(const row of [...examples('run'),...variations('run')])for(const answer of variants(row.es,row.fr)){
    const r=assessTurn({type:'full',row},answer);
    assert.ok(r.right && !r.amber && !r.uncertain,answer);
    if(row.inf){
      withVerb=true;
      assert.ok(!assessTurn({type:'full',row},answer.replace(row.answer,'preferimos')).right);
    }
  }
  assert.ok(withVerb);
  function* prompt(){
    yield {options:[{es:'Prefiero correr a un ritmo suave.',fr:'Je préfère courir à une allure tranquille.'}]};
  }
  const pack={items:[lookup('a un ritmo suave'),lookup('a paso suave')]};
  const scene=exchangeSequence(prompt(),{pack,level:1});
  assert.deepEqual(scene.choose(0,'Prefiero correr a paso suave').hits,['a paso suave']);
});

test('A French heading can have several senses. Only the reviewed child accepts alternatives.',()=>{
  assert.equal(senseOf(lookup('volar')),'voler.flight');
  assert.equal(senseOf(lookup('robar')),'voler.theft');
  for(const [es,other] of [['robar','volar'],['volar','robar'],['robar','hurtar'],['andar','funcionar'],['comprender','incluir']]){
    assert.equal(assessTurn({type:'recall',card:lookup(es)},other).right,false,other);
  }
  assert.deepEqual(variants('comprender','comprendre (inclure)'),['incluir']);
  assert.deepEqual(variants('comprender','comprendre un texte'),[]);
  assert.deepEqual(variants('robar','voler'),[]);
  assert.deepEqual(variants('la escuela',"l'école"),[]);
  const c=lookup('sin que me diera cuenta');
  const row={es:c.example,fr:c.translation,answer:c.es};
  const alt=row.es.replace('robaron','hurtaron');
  assert.ok(assessTurn({type:'full',card:c,row},alt).comparison.exact);
  assert.deepEqual(variants('Me robaron la billetera a mano armada.','On m’a volé mon portefeuille à main armée.'),[]);
  assert.deepEqual(variants(row.es,'On m’a volé mon portefeuille à main armée.'),[]);
});

test('A valid alternative gives only the spoken card recall, across regions and in either direction',()=>{
  for(const [a,b] of [['caminar','andar'],['entender','comprender'],['responder','contestar'],['bonito','lindo'],
    ['la mochila','el morral'],['la cartera','la billetera']]){
    for(const [es,said] of [[a,b],[b,a]]){
      const card=lookup(es),st=load(),task={type:'recall',card};
      const response=assessTurn(task,said);
      assert.ok(response.right && response.equivalent,es);
      assert.equal(applyTurn(st,task,response),'right');
      assert.ok(evidenceFor(st,lookup(said)).recalled,said);
      assert.ok(!evidenceFor(st,card).recalled,es);
    }
  }
  assert.deepEqual(variants('la cartera','la sacoche'),[]);
  const task={type:'recall',card:lookup('poner una denuncia')},st=load();
  assert.equal(applyTurn(st,task,assessTurn(task,'presentar una denuncia')),'right');
  assert.ok(!evidenceFor(st,task.card).recalled);
});

test('Lost property remembers the learner’s report, item, place and next step in both languages',()=>{
  const [def]=scenariosFor('theme-60');
  assert.equal(suggestions('Objets perdus')[0].group,60);
  for(let mask=0;mask<16;mask++){
    const scene=generateScenario(def,{random:()=>mask%2?0.95:0});
    const choice=(turn)=>(mask>>turn)&1;
    assert.equal(matchIntent(scene.turn,'Quiero presentar una denuncia por robo.'),1);
    assert.equal(matchIntent(scene.turn,'Quiero reportar una pérdida.'),0);
    scene.choose(choice(0));
    assert.equal(scene.turn.grammar.inf,choice(0)?'robar':'perder');
    const chosen=(slot,i)=>def.slots[slot].find(v=>scene.turn.options[choice(i)].es.includes(v.es));
    const item=chosen('item',1);
    scene.choose(choice(1));
    for(const lang of ['es','fr'])assert.ok(scene.turn.prompt[lang].includes(item[lang]));
    const place=chosen('place',2);
    scene.choose(choice(2));
    for(const lang of ['es','fr'])assert.ok(scene.turn.prompt[lang].includes(place[lang]));
    const {reply}=scene.choose(choice(3));
    for(const lang of ['es','fr'])assert.ok(reply[lang].includes(item[lang]));
    assert.match(reply.es,choice(3)?/Vuelva mañana/:/llamamos/);
    assert.ok(!scene.turn);
  }
});

test('Added meanings have their own batch. Reusing a card does not claim its history.',()=>{
  const index=releaseIndex(),batch='ritmo-152-lost-property';
  const added=topics[60].items.filter(c=>index.get(keyFor(c))?.batch===batch);
  assert.equal(added.length,23);
  assert.equal(index.get(keyFor(lookup('robar'))).batch,batch);
  const kept=withdraw(index,batch);
  assert.equal(kept.size,index.size-23);
  const original=[...kept.values()].filter(v=>v.batch.startsWith('ritmo-151-'));
  assert.equal(original.length,573);
  for(const [id,v] of index)if(v.batch!==batch)assert.deepEqual(kept.get(id),v);
  for(const card of topics[60].items.filter(c=>!added.includes(c))){
    assert.ok(topics.slice(0,60).some(t=>t.items.some(old=>keyFor(old)===keyFor(card))),card.es);
  }
});

test('Saying mochila for morral works in a complete report and does not credit morral',()=>{
  for(const theft of [0,1])for(const phrasing of [0,0.9]){
    for(const [i,word,alt] of [[0,'el morral','la mochila'],[1,'la billetera','la cartera']]){
      const scene=generateScenario(scenariosFor('theme-60')[0],{random:()=>phrasing,indices:{item:i,item2:2}});
      scene.choose(theft);
      const turn=scene.turn,spoken=turn.options[0].es.replace(word,alt);
      assert.equal(matchIntent(turn,spoken),0,spoken);
      assert.equal(matchIntent(turn,alt),0);
      assert.equal(matchIntent(turn,(theft?'Perdí ':'Me robaron ')+alt),-1);
      assert.equal(matchIntent(turn,spoken.replace(alt,'el llavero')),-1);
      const st=load(),result=scene.choose(0,spoken);
      assert.ok(!result.hits?.includes(word));
      const used=replyEvidence(st,turn,spoken,false).map(c=>c.es);
      assert.ok(used.includes(alt) && !used.includes(word));
      assert.ok(scene.turn.prompt.es.includes(word));
    }
  }
  assert.deepEqual(variants('El morral es mío.','Le sac à dos est à moi.'),[]);
});
