import test from 'node:test';
import assert from 'node:assert/strict';
import {load,exportData,importData} from '../js/store.js';
import {keyFor} from '../js/stars.js';
import {uniqueCards} from '../js/catalog.js';
import {entries} from '../js/dictionary-data.js';
import {acceptedWords,sentenceAlternatives} from '../js/accepted-answers.js';
import {variants,answerForms} from '../js/phrase-variants.js';
import {applyTurn,assessTurn} from '../js/flow-feedback.js';
import {checkRecall,evidenceFor} from '../js/review.js';
import {choiceDeck} from '../js/target-kind.js';
import {matchIntent} from '../js/exchange-ui.js';
import {placementPlan} from '../js/placement-plan.js';

const card=es=>uniqueCards.find(c=>c.es===es);
const recall=(item,said)=>assessTurn({type:'recall',card:item},said);

test('General shoes allow zapatos. Preserve the sport, qualifiers, articles, colour and ownership.',()=>{
  for(const es of ['tenis','los tenis'])for(const said of ['zapatos','los zapatos']){
    const r=recall({es,fr:'les chaussures'},said);
    assert.ok(r.right && r.equivalent && r.note.includes('baskets'));
  }
  for(const fr of ['les baskets','les chaussures de course','le tennis','le tennis de table'])
    assert.ok(!recall({es:'los tenis',fr},'los zapatos').right);
  assert.ok(!recall(card('el tenis'),'los zapatos').right);
  assert.ok(!recall(card('los tenis de correr'),'zapatos').right);
  assert.ok(recall(card('los tenis de correr'),'los zapatos para correr').right);
  const row={es:'¿Dónde están mis tenis?',fr:'Où sont mes chaussures ?',answer:'mis tenis'};
  const task={type:'full',row};
  assert.ok(assessTurn(task,'Dónde están mis zapatos').right);
  assert.ok(!assessTurn(task,'Dónde están tus zapatos').right);
  assert.ok(!assessTurn({...task,row:{...row,fr:'Où sont mes chaussures de course ?'}},'Dónde están mis zapatos').right);
  assert.ok(!recall({es:'los tenis',fr:'les chaussures'},'las zapatos').right);
});

test('Neutral prompts admit variants. Regional, register, grammar and alternate senses stay distinct.',()=>{
  for(const [es,answer] of [['el carro','el coche'],['el celular','el móvil'],['el computador','la computadora'],
    ['la foto','la fotografía'],['el sueldo','salario'],['empezar','comenzar'],['usar','utilizar']]){
    const c=card(es);
    assert.equal(checkRecall(answer,c),'exact',es);
    assert.ok(recall(c,answer).equivalent,es);
    assert.ok(assessTurn({type:'gap',card:c,produced:true,row:{answer:c.es}},answer).right);
    assert.ok(!recall({...c,contextOnly:true},answer).right);
  }
  for(const [es,answer] of [['el coche','el carro'],['el ordenador','el computador'],['el autobús','el bus'],
    ['el piso','el apartamento'],['ser','estar'],['el pez','el pescado'],['la llave','la clave'],
    ['el archivo','el archivador'],['el portátil','el móvil'],['el computador','el computadora']]){
    assert.ok(!recall(card(es),answer).right,es);
  }
  for(const [es,fr,wrong] of [['lengua','Langue','idioma'],['rosa','Rose','rosado'],['diario','Journal','periódico'],
    ['el descanso','le repos','la pausa'],['el piso','l’étage','el departamento']]){
    assert.ok(!variants(es,fr).includes(wrong));
  }
});

test('A correct alternative counts once, transfers to the produced sense only and survives export',()=>{
  for(const assisted of [false,true]){
    const st=load(),c=card('el carro'),other=card('el coche'),t={type:'recall',card:c};
    assert.equal(applyTurn(st,t,assessTurn(t,'coche'),{assisted}),assisted?'help':'right');
    const saved=importData(exportData(st));
    assert.equal(t.targetOutcome,'self');
    assert.ok(!saved.wordReview[keyFor(c)] && !evidenceFor(saved,c).missed);
    assert.equal(!!evidenceFor(saved,other).recalled,!assisted);
    assert.equal(saved.dayCount,1);
  }
  const st=load(),c=card('el apartamento'),t={type:'recall',card:c};
  assert.equal(applyTurn(st,t,assessTurn(t,'el piso')),'right');
  assert.ok(!evidenceFor(st,card('el piso')).recalled);
  assert.ok(!evidenceFor(st,c).recalled);
  const full={...card('el carro'),example:'El carro está aquí.',translation:'La voiture est ici.'};
  const task={type:'recall',card:full},answer=assessTurn(task,'El coche está aquí.');
  assert.ok(answer.example && answer.right);
  assert.equal(applyTurn(st,task,answer),'right');
  assert.ok(!evidenceFor(st,full).recalled && !st.wordReview[keyFor(full)]);
});

test('Choice sets, placement and dialogues use the production rules without joining two intents',()=>{
  const st=load(),c=card('el celular'),alt=card('el móvil');
  const deck=choiceDeck([c,alt,card('la mesa'),card('el avión'),card('el bus')],st,items=>items);
  assert.ok(!deck.alternatives(c).includes(alt));
  const plan=placementPlan({items:[c]},st,{});
  assert.equal(plan.answer(c,'el móvil'),'right');
  assert.ok(!evidenceFor(st,c).recalled && evidenceFor(st,alt).recalled);
  const first={es:'Voy en bus a Cali.',fr:'Je vais à Cali en bus.'};
  const other={es:'Voy en bus a Bogotá.',fr:'Je vais à Bogotá en bus.'};
  const options=[first,other];
  assert.equal(matchIntent({options},'Voy en autobús a Cali'),0);
  assert.equal(matchIntent({options},'Voy en autobús a Bogotá'),1);
  assert.equal(matchIntent({options},'Voy en autobús a Medellín'),-1);
  assert.equal(matchIntent({options:[first,{es:'Voy en autobús a Cali.',fr:'Un autre projet.'}]},'Voy en autobús a Cali'),-1);
  const cali={es:'¿Cuándo vuelves a Cali?',fr:'Quand reviens-tu à Cali ?',answer:'Cuándo'};
  assert.ok(assessTurn({type:'full',row:cali},'Cuándo regresas a Cali').right);
  assert.ok(!assessTurn({type:'full',row:cali},'Cuándo regreso a Cali').right);
  assert.deepEqual(variants('El diario de mi abuela está lleno de recuerdos.','Le journal intime de ma grand-mère est plein de souvenirs.'),[]);
  assert.deepEqual(variants('Estudio la fotografía como forma de arte.','J’étudie la photographie comme forme d’art.'),[]);
  assert.deepEqual(variants('En Colombia, el móvil también se llama celular.','En Colombie, le portable se dit aussi celular.'),[]);
});

test('Every licensed vocabulary card and example works through the real grader, without accepting additional words',()=>{
  let words=0;
  const prompts=new Set();
  for(const c of uniqueCards){
    const accepted=[...acceptedWords(c.es,c.fr),...sentenceAlternatives(c.es,c.fr)];
    if(accepted.length)words++;
    for(const other of accepted){
      assert.ok(answerForms(c).includes(other),c.es);
      const r=recall(c,other);
      assert.ok(r.equivalent && r.right,c.es+' → '+other);
      assert.ok(!recall(c,other+' mañana').right,c.es);
    }
    for(const [es,fr] of [[c.example,c.translation],...(c.moreExamples || [])]){
      if(!es || !fr)continue;
      for(const value of sentenceAlternatives(es,fr)){
        prompts.add(es);
        const t={type:'full',row:{es,fr,answer:c.es},card:c};
        assert.ok(assessTurn(t,value).right,value);
        assert.ok(!assessTurn(t,value+' mañana').right,value);
      }
    }
  }
  assert.ok(words>=128 && prompts.size>=200);
  for(const [es,fr] of entries)for(const answer of acceptedWords(es,fr)){
    assert.ok(recall({es,fr},answer).equivalent,es+' '+fr);
  }
});
