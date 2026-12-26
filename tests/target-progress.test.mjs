import test from 'node:test';
import assert from 'node:assert/strict';
import {load,exportData,importData} from '../js/store.js';
import {uniqueCards} from '../js/catalog.js';
import {applyTurn,assessTurn,unknownAnswer} from '../js/flow-feedback.js';
import {evidenceFor,observe,recordWord,resting,dueWords,sprintReady,validEvidence} from '../js/review.js';
import {compareAnswer} from '../js/correction.js';
import {keyFor} from '../js/stars.js';
import {promptHelp} from '../js/known.js';
import {promptHints} from '../js/prompt-gloss.js';
import {progression} from '../js/levels.js';
import {selectBatch,makePass,skipKnown} from '../js/guided-pass.js';
import {pathProgress} from '../js/unit-path.js';
import {exampleLines} from '../js/group-practice.js';
import {reviewFirst} from '../js/flow.js';
const card=uniqueCards.find(c=>c.es==='cuándo' && c.example.includes('vuelves'));
const row=exampleLines([card]).find(r=>r.es===card.example);
const make=()=>({type:'full',card,row});
const day=86400000;
test('a word tap is a single localized hint, including after a duplicate tap',()=>{
  const task=make(),st=load();
  const hits=promptHints(row.fr,row.es,{card});
  const verb=hits.find(h=>h.es==='vuelves');
  assert.equal(verb.card.es,'volver');
  let writes=0;
  for(let i=0;i<2;i++)assert.equal(promptHelp(st,()=>writes++,task,verb),false);
  assert.equal(writes,1);
  applyTurn(st,task,assessTurn(task,row.es));
  assert.equal(task.targetOutcome,'right');
  assert.equal(st.wordReview[keyFor(verb.card)].missed,true);
  assert.equal(evidenceFor(st,verb.card).context,undefined);
  assert.equal(st.items['volver|pres|1'],undefined);
  assert.equal(promptHelp(st,()=>{},make(),hits.find(h=>h.word==='Quand')),true);
});
test('Cali preserves the question word when only the supporting verb needs practice',()=>{
  const lex=uniqueCards.find(c=>c.es==='volver' && c.fr==='revenir');
  for(const type of ['full','recall'])for(const answer of ['¿Cuándo volver a Cali?','Cuándo a Cali','¿Cuándo vienes a Cali?','¿Cuándo vuelvo a Cali?','¿Cuándo volviste a Cali?']){
    const task=type==='full'?make():{card,type};
    const st=load(),r=assessTurn(task,answer);
    if(r.uncertain)unknownAnswer(r);
    const outcome=applyTurn(st,task,r);
    if(answer.includes('vienes')){
      // R177 supersedes a form penalty here. Both verbs are tú in the present.
      assert.equal(outcome,'right');
      assert.equal(r.amber,true);
      assert.equal(r.parts.changes[0].swap.kind,'word');
      assert.match(r.note,/venir = venir · volver = revenir.*Conjugaison inchangée/);
      assert.deepEqual(st.items,{});
      assert.equal(evidenceFor(st,lex).missed,true);
      assert.equal(st.wordReview[keyFor(lex)].errors,1);
    }else{
      assert.equal(outcome,'miss');
      assert.equal(st.items['volver|pres|1'].g,0);
      assert.ok(!evidenceFor(st,lex).missed);
    }
    assert.equal(task.targetOutcome,'right');
    assert.equal(evidenceFor(st,card).sentenceRun,1);
    assert.equal(evidenceFor(st,card).missed,false);
  }
  const negated=assessTurn(make(),'¿Cuándo no vuelves a Cali?');
  assert.ok(!negated.parts?.clear && !negated.right);
  const t=make(),st=load(),r=assessTurn(t,'No tengo idea');
  unknownAnswer(r);
  assert.equal(applyTurn(st,t,r),'miss');
  assert.equal(st.wordReview[keyFor(card)].missed,true);
  assert.equal(Object.keys(st.items).length,0);
});
test('shoe wording accepts the same colour, never a different colour or the sport',()=>{
  for(const c of uniqueCards.filter(c=>c.example?.startsWith('Llevo los tenis '))){
    const row=exampleLines([c]).find(r=>r.es===c.example);
    assert.ok(row);
    for(const noun of ['los zapatos','zapatos']){
      const task={type:'full',row,card:c},st=load();
      const result=assessTurn(task,row.es.replace('los tenis',noun));
      assert.ok(result.right && result.note.includes('baskets'));
      applyTurn(st,task,result);
      assert.equal(task.targetOutcome,'right');
      assert.ok(!Object.keys(st.wordReview).some(k=>k.includes('tenis')));
      assert.deepEqual(st.repairs,[]);
    }
    assert.equal(assessTurn({type:'full',row,card:c},'Llevo los zapatos grises para correr').right,false);
  }
  const yellow=uniqueCards.find(c=>c.es==='amarillo');
  const yellowRow=exampleLines([yellow]).find(r=>r.es==='Llevo los tenis amarillos.');
  const changed=assessTurn({type:'full',row:yellowRow,card:yellow},'Llevo zapatos rojos');
  assert.ok(!changed.right && changed.expected.includes('zapatos amarillos'));
  assert.equal(changed.comparison.expectedWord,'amarillos');
  const sport={es:'Juego al tenis.',fr:'Je joue au tennis.',answer:'tenis',before:'Juego al ',after:'.'};
  assert.ok(!assessTurn({type:'full',row:sport,card:{es:'tenis',fr:'tennis'}},'Juego al zapatos').right);
  assert.match(compareAnswer('Llevo a Cali','Llego a Cali').message,/arriver/);
  assert.equal(compareAnswer('llevar','llegar').kind,'mismatch');
  assert.doesNotMatch(compareAnswer('llevo','llego tarde').message,/arriver/);
});
test('placement, cooldown, undo and a lapse survive backup without invented practice',()=>{
  const now=Date.now();
  let st=load();
  observe(st,card,'mastered',now);
  st=importData(exportData(st));
  assert.equal(sprintReady(st,card),false);
  assert.equal(resting(st,card,now+28*day),true);
  assert.deepEqual(dueWords(st,[card],now+31*day),[card]);
  const error=importData(exportData(st));
  recordWord(error,card,'miss',now);
  assert.ok(!evidenceFor(error,card).mastered && !resting(error,card,now));
  observe(error,card,'mastered',now);
  assert.ok(resting(error,card,now));
  observe(error,card,'mastered',now);
  assert.equal(error.wordReview[keyFor(card)].missed,true);
  observe(st,card,'known',now);
  assert.ok(!evidenceFor(st,card).mastered);
  assert.deepEqual(dueWords(st,[card],now+4*day),[card]);
  observe(st,card,'known',now);
  assert.ok(!resting(st,card,now));
  for(let i=0;i<3;i++)recordWord(st,card,'recalled',now);
  for(let i=0;i<3;i++)recordWord(st,card,'seen',now);
  assert.equal(evidenceFor(st,card).sentenceRun,undefined);
  for(let i=0;i<3;i++)applyTurn(st,make(),assessTurn(make(),row.es));
  st=importData(exportData(st));
  assert.ok(resting(st,card,now+5*day));
  assert.equal(st.wordReview[keyFor(card)].level,1);
  assert.deepEqual(selectBatch(st,{cards:[card]}),[]);
  recordWord(st,card,'miss');
  assert.ok(!resting(st,card));
  assert.deepEqual(selectBatch(st,{cards:[card]}),[card]);
  assert.ok(!validEvidence({a:{wordRun:4}}));
});
test('the path can show an attempt before Bronze. Only remaining words require turns',()=>{
  let st=load();
  const pack={id:'sample',items:uniqueCards.slice(0,10)};
  const p=progression(pack,st),[first,...others]=p.scope().cards;
  assert.equal(pathProgress(st,pack.id),null);
  p.record({type:'words',targets:[first],outcome:'miss'});
  assert.deepEqual(pathProgress(st,pack.id),{done:0,seen:1,total:8,level:1});
  for(const c of others.slice(0,-1))p.record({type:'recall',targets:[c],outcome:'right'});
  const bronze=p.scope();
  const pass=makePass('words',[first,others.at(-1)],1);
  observe(st,others.at(-1),'mastered');
  p.placement();
  skipKnown(pass,st);
  assert.equal(pass.cursor,0);
  assert.deepEqual(pass.cards,[first]);
  assert.deepEqual(selectBatch(st,bronze),[first]);
  assert.equal(p.info().stages[0].earned,true);
  st=importData(exportData(st));
  assert.equal(st.topicProgress.sample.earned,1);
  assert.equal(st.xp,0);
  assert.deepEqual(st.wordReview,{});
  assert.ok(reviewFirst(5,14));
  assert.ok(!reviewFirst(6,10));
});
