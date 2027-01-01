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

test('A reviewed neighbour keeps the sense, qualifiers, agreement, timing and speaker',()=>{
  for(const [es,answer,wrong] of [
    ['ir andando','ir a pie','ir en taxi'],
    ['navegar por la red','navegar por internet','conectar a internet'],
    ['el aguacate','la palta','el palta'],
    ['la tarjeta de estudiante','el carné de estudiante','el carné de identidad'],
    ['el pasaje de avión','el boleto de avión','el boleto de bus'],
    ['los ojos marrones','los ojos cafés','los ojos azules'],
    ['cansada','fatigada','fatigado'],
    ['ricos','deliciosos','delicioso'],
    ['los domingos','cada domingo','el domingo'],
    ['antes del almuerzo','antes de almorzar','después de almorzar'],
    ['todavía no','aún no','aún'],
    ['no te quiero preocupar','no quiero inquietarte','no quiero inquietarme'],
    ['la asistencia','el soporte técnico','la ayuda']
  ]){
    const c=card(es);
    assert.ok(recall(c,answer).equivalent,es);
    assert.ok(!recall(c,wrong).right,es+' → '+wrong);
  }
  // A neutral prompt can accept a regional expression without weakening
  // the corresponding request for a particular country or register.
  for(const [neutral,specific] of [
    ['el dinero','la plata'],['tomar el metro','coger el metro'],
    ['la lista de compras','la lista de la compra'],['los ojos marrones','los ojos cafés']
  ]){
    assert.ok(recall(card(neutral),specific).equivalent,neutral);
    assert.ok(!recall(card(specific),neutral).right,specific);
  }
  assert.deepEqual(variants('plata','Argent'),[]);
  assert.deepEqual(variants('encantado','Enchanté'),[]);
  assert.ok(!recall(card('aprender'),'enseñar').right);
});

test('Only the produced meaning receives recall after a reviewed replacement',()=>{
  for(const [es,said,transfer] of [
    ['ir a pie','ir andando',true],['ir andando','ir a pie',true],
    ['el sitio','el lugar',true],['la exmujer','la exesposa',true],
    ['la cuadra','la manzana',false],['el periódico','el diario',false],
    ['mostrar','enseñar',false],['la manera','la forma',false]
  ]){
    const c=card(es),other=card(said),st=load(),task={type:'recall',card:c};
    assert.equal(applyTurn(st,task,assessTurn(task,said)),'right',es);
    const restored=importData(exportData(st));
    assert.equal(evidenceFor(restored,c).synonym,said,es);
    assert.ok(!evidenceFor(restored,c).recalled,es);
    assert.equal(!!evidenceFor(restored,other).recalled,transfer,said);
    if(!transfer)assert.ok(!recall(other,es).right,said);
  }
});

test('A sentence preserves the speaker, object, gender and time even when a verb or noun changes',()=>{
  const c=card('mostrar'),row={es:c.example,fr:c.translation,answer:c.es},st=load();
  const task={type:'full',card:c,row};
  const answer='¿Me puedes enseñar la foto?';
  assert.equal(applyTurn(st,task,assessTurn(task,answer,st)),'right');
  assert.equal(evidenceFor(st,c).synonym,'enseñar');
  assert.deepEqual(evidenceFor(st,card('enseñar')),{});
  for(const wrong of ['¿Te puedo enseñar la foto?','¿Me puedes enseñar el ejemplo?','¿Me podías enseñar la foto?'])
    assert.ok(!assessTurn(task,wrong).right,wrong);
  assert.deepEqual(variants('Quiero enseñar español.','Je veux enseigner l’espagnol.'),[]);
  assert.deepEqual(variants('Voy a tomar el tren.','Je vais prendre le train en Espagne.'),[]);
  assert.deepEqual(variants('Quiero tomar el tren.','Je veux prendre le métro.'),[]);
  const options=[
    {es:'Estoy cansada después del viaje.',fr:'Je suis fatiguée après le voyage.'},
    {es:'Estoy cansada antes del viaje.',fr:'Je suis fatiguée avant le voyage.'}
  ];
  assert.equal(matchIntent({options},'Estoy fatigada después del viaje.'),0);
  assert.equal(matchIntent({options},'Estoy fatigada antes del viaje.'),1);
  assert.equal(matchIntent({options},'Estoy fatigado antes del viaje.'),-1);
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
  assert.ok(words>=390 && prompts.size>=350);
  for(const [es,fr] of entries)for(const answer of acceptedWords(es,fr)){
    assert.ok(recall({es,fr},answer).equivalent,es+' '+fr);
  }
});

test('each reviewed alternative retires just its prompt, leaves its form uncredited and reopens on a lapse',async()=>{
  const {formStrength,wordStrength,recordWord,reviewDate,availableWord,sprintReady,dueWords}=await import('../js/review.js');
  const {lessonStage}=await import('../js/word-lesson.js');
  const {reviewableWords}=await import('../js/adaptive-review.js');
  const shoes={es:'los tenis',fr:'les chaussures'};
  const st=load();
  for(const c of [shoes,...uniqueCards]){
    const answers=variants(c.es,c.fr);
    if(!answers.length)continue;
    for(const answer of answers){
      const user=load(),task={card:c,type:'recall'};
      const r=assessTurn(task,answer);
      assert.equal(applyTurn(user,task,r),'right',c.es);
      assert.equal(evidenceFor(user,c).synonym,answer,c.es);
      assert.equal(sprintReady(user,c),false,c.es);
      assert.equal(formStrength(user,c),0,c.es);
      assert.equal(wordStrength(user,c),0,c.es);
      assert.equal(availableWord(user,c),false,c.es);
    }
  }
  const bare={type:'recall',card:{es:'tenis',fr:'chaussures'}},dictionary=load();
  applyTurn(dictionary,bare,assessTurn(bare,'zapatos'));
  assert.ok(evidenceFor(dictionary,card('los zapatos')).recalled);
  recordWord(st,shoes,'miss');
  const task={type:'recall',card:shoes};
  applyTurn(st,task,assessTurn(task,'Zapatos!'));
  const copy=importData(exportData(st));
  assert.equal(evidenceFor(copy,shoes).synonym,'zapatos');
  assert.equal(reviewDate(copy,shoes),Infinity);
  assert.equal(lessonStage(copy,shoes),undefined);
  assert.deepEqual(reviewableWords(copy,[shoes,card('el tenis')]),[card('el tenis')]);
  assert.deepEqual(dueWords(copy,[shoes]),[]);
  assert.equal(evidenceFor(copy,card('los zapatos')).recalled,true);
  assert.deepEqual(evidenceFor(copy,card('el tenis')),{});
  recordWord(copy,shoes,'miss');
  assert.deepEqual(dueWords(copy,[shoes]),[shoes]);
  assert.equal(evidenceFor(copy,shoes).synonym,undefined);
  for(const assisted of [true,false]){
    const user=load(),t={type:'recall',card:shoes,retry:!assisted};
    applyTurn(user,t,assessTurn(t,'zapatos'),{assisted});
    assert.equal(evidenceFor(user,shoes).synonym,undefined);
    assert.ok(!sprintReady(user,card('los zapatos')));
  }
  st.evidence[keyFor(shoes)].synonym='el tenis';
  assert.equal(availableWord(st,shoes),true);
  st.evidence[keyFor(shoes)].synonym={};
  assert.throws(()=>importData(exportData(st)),/Historique/);
});

test('a reviewed replacement in a sentence and a dialogue cannot grant another homograph or a hinted word',async()=>{
  const {replyEvidence}=await import('../js/exchange-ui.js');
  const {promptHints}=await import('../js/prompt-gloss.js');
  const {promptHelp}=await import('../js/known.js');
  for(const dialogue of [false,true]){
    const st=load(),c=card('el apartamento');
    const row={es:'El apartamento está aquí.',fr:'L’appartement est ici.',answer:'El apartamento',before:'',after:' está aquí.'};
    const text='El piso está aquí.';
    const task={card:c,row,type:'full'};
    if(dialogue)replyEvidence(st,{options:[row]},text,false);
    else applyTurn(st,task,assessTurn(task,text,st));
    assert.equal(evidenceFor(st,c).synonym,'el piso');
    assert.ok(!evidenceFor(st,c).recalled);
    assert.equal(st.wordReview[keyFor(card('el piso'))],undefined);
    assert.equal(evidenceFor(st,card('aquí')).context,1);
  }
  for(const hint of [false,true]){
    const st=load(),c=card('rojo');
    const row={es:c.example,fr:c.translation,answer:'rojos',before:'Llevo los tenis ',after:'.'};
    const task={card:c,row,type:'full'};
    if(hint)promptHelp(st,()=>{},task,promptHints(row.fr,row.es,{card:c}).find(h=>h.es==='los tenis'));
    applyTurn(st,task,assessTurn(task,'Llevo los zapatos rojos.',st));
    assert.equal(evidenceFor(st,c).sentenceRun,1);
    assert.equal(evidenceFor(st,card('los zapatos')).context,hint?undefined:1);
    assert.equal(evidenceFor(st,{es:'los tenis',fr:'les chaussures'}).synonym,hint?undefined:'los zapatos');
    assert.deepEqual(evidenceFor(st,card('el tenis')),{});
  }
});
