import assert from 'node:assert/strict';
import test from 'node:test';
import { createExchange } from '../js/exchange.js';
import { matchIntent, replyDelay, replyEvidence } from '../js/exchange-ui.js';
import { load } from '../js/store.js';
import { observeSentence } from '../js/sentence-memory.js';
import { evidenceFor, sprintReady } from '../js/review.js';

test('a tap is exposure only, repeating a shown reply is guided and only independent production proves the verb',()=>{
  const st=load(),turn={grammar:{inf:'poder',person:0,tense:'pres'}};
  const text='Sí, puedo a las seis.';
  const seen=observeSentence(st,text);
  const before=JSON.stringify(st);
  assert.equal(replyEvidence(st,turn,'',true),undefined);
  assert.equal(JSON.stringify(st),before);
  assert.ok(seen.length>1);
  for(const card of seen){
    assert.deepEqual(evidenceFor(st,card),{shown:true,incidental:true});
  }
  const used=replyEvidence(st,turn,text,true);
  for(const card of used){
    assert.equal(evidenceFor(st,card).assisted,true);
    assert.ok(!evidenceFor(st,card).context && !evidenceFor(st,card).recognized);
    assert.equal(sprintReady(st,card),false);
  }
  assert.deepEqual(st.items,{});
  assert.deepEqual(st.wordReview,{});
  replyEvidence(st,turn,'Sí.',false);
  assert.deepEqual(st.items,{});
  replyEvidence(st,turn,text,false);
  assert.equal(st.items['poder|pres|0'].g,3);
  // The short reply already produced « sí ». Nothing else was in it.
  for(const c of used)assert.equal(evidenceFor(st,c).context,c.es==='sí'?2:1,c.es);
});

test('a missing acute can pass but never overrides a different exact response or conflicting speech',()=>{
  const turn={options:[{es:'Él habló.'},{es:'Tú corrías.'}]};
  assert.equal(matchIntent(turn,'El hablo.'),0);
  assert.equal(matchIntent(turn,'Tu corrias.'),1);
  assert.equal(matchIntent(turn,'El hablo.',['Tú corrías.']),-1);
  assert.equal(matchIntent({options:[{es:'Habló.'},{es:'Hablo.'}]},'Hablo.'),1);
  assert.equal(matchIntent({options:[{es:'Habló.'}]},'Hábló.'),-1);
});

test('each approved line resolves to a single intent without changing the scene',()=>{
  for (const id of ['coffee','feel','run']) for (const initiator of [true,false]) {
    const scene=createExchange(id,{initiator,random:()=>0});
    while (scene.turn) {
      const turn=scene.turn;
      turn.options.forEach((option,index)=>{
        const variants=[option.es,...(option.alternatives || [])];
        for (const line of variants) {
          assert.equal(matchIntent(turn,line.toUpperCase().normalize('NFD'),variants),index,line);
        }
        if (variants.length>1) assert.equal(matchIntent(turn,variants.join(' ')),-1);
      });
      assert.equal(scene.turn,turn);
      scene.choose(turn.target??0);
    }
  }
});

test('unrecognized, ambiguous or conflicting transcripts stay editable',()=>{
  const turn={options:[{es:'Sí, mañana.',alternatives:['¡Listo!']},{es:'Hoy no puedo.'}]};
  assert.equal(matchIntent(turn,'si manana'),-1);
  assert.equal(matchIntent(turn,'sí manana'),-1);
  assert.equal(matchIntent(turn,'no sé',['Sí, mañana.']),-1);
  assert.equal(matchIntent(turn,'listo',['Sí, mañana.']),0);
  assert.equal(matchIntent(turn,'listo',['Hoy no puedo.']),-1);
  turn.options[1].alternatives=['Listo'];
  assert.equal(matchIntent(turn,'listo'),-1);
});

test('an invitation, acceptance or alternative date can be phrased naturally',()=>{
  const start=createExchange('run',{level:2,random:()=>0});
  assert.equal(matchIntent(start.turn,'¿Quieres salir a correr el sábado?'),0);
  const partner=createExchange('run',{level:2,initiator:false,random:()=>0});
  assert.equal(matchIntent(partner.turn,'Sí, puedo.'),0);
  partner.choose(1);
  assert.equal(matchIntent(partner.turn,'¿Qué tal el lunes?'),1);
  assert.equal(matchIntent(partner.turn,'¿Nos vemos el lunes?'),1);
  assert.equal(matchIntent(partner.turn,'¿Nos vemos el sábado?'),-1);
});

import { exchangeHint } from '../js/exchange-ui.js';

test('requesting an opinion differs from asking for advice, even with a spelling error',()=>{
  const scene=createExchange('feel',{focus:'tus consejos',random:()=>0,level:2});
  scene.choose(0);
  scene.choose(0);
  const turn=scene.turn;
  assert.deepEqual(turn.targets,['tus consejos']);
  for(const phrase of ['Necessito tu opinión','Necesito tu opinion']) {
    assert.equal(matchIntent(turn,phrase),-1);
    const note=exchangeHint(turn,phrase);
    assert.equal(note.kind,'meaning');
    assert.match(note.message,/ton avis/);
    assert.match(note.message,/tus consejos/);
  }
  assert.match(exchangeHint(turn,'necessito tu opinión').message,/un seul s/);
  assert.equal(exchangeHint(turn,'necessito tus consejos').kind,'typo');
  for(const phrase of ['Necesito tu consejo','¿Me das tus consejos?', 'Lo que necesito son tus consejos']) {
    assert.equal(matchIntent(turn,phrase),turn.target,phrase);
  }
  assert.ok(scene.choose(turn.target).focusHit);
});

test('all reviewed alternatives remain unambiguous across the new scenes',()=>{
  for(const id of ['coffee','feel']) for(const sequence of [0,1,2,3,4,5]) {
    const scene=createExchange(id,{sequence,level:3,initiator:sequence%2===0,random:()=>0});
    while(scene.turn) {
      const turn=scene.turn;
      turn.options.forEach((option,i)=>{
        for (const text of [option.es,...option.alternatives || []]) assert.equal(matchIntent(turn,text),i,text);
      });
      scene.choose(turn.target??0);
    }
  }
});

test('use a medium pause for an understood reply but keep the full pause for fragments and long sentences',()=>{
  const turn={options:[{es:'Sí, por favor.',alternatives:['Sí']},{es:'No, gracias.'},{es:'Quiero caminar media hora en el parque.'}]};
  assert.equal(replyDelay(turn,['Sí, por favor.']),800);
  assert.equal(replyDelay(turn,['Sí']),undefined);
  assert.equal(replyDelay(turn,['No, gracias.','Sí']),undefined);
  assert.equal(replyDelay(turn,['Quiero caminar']),undefined);
  assert.equal(replyDelay(turn,['Quiero caminar media hora en el parque.']),undefined);
});

test('a dialogue hint marks one meaning while independent words and verb forms retain evidence',async()=>{
  const {promptHints}=await import('../js/prompt-gloss.js');
  const {promptHelp}=await import('../js/known.js');
  const {keyFor}=await import('../js/stars.js');
  const turn={grammar:{inf:'volver',tense:'pres',person:1}};
  const text='¿Cuándo vuelves a Cali?';
  const [when,verb]=promptHints('Quand reviens-tu à Cali ?',text);
  for(const [shown,other] of [[when,verb],[verb,when]]){
    const st=load(),task={};
    promptHelp(st,()=>{},task,shown);
    replyEvidence(st,turn,text,false,task.helped,new Set([shown.inf || shown.card.es]));
    assert.ok(evidenceFor(st,shown.card).assisted);
    assert.equal(evidenceFor(st,shown.card).context,undefined);
    assert.equal(evidenceFor(st,other.card).context,1);
    assert.equal(st.wordReview[keyFor(other.card)].level,1);
    assert.equal(st.wordReview[keyFor(shown.card)].level,0);
    assert.equal(st.items['volver|pres|1']?.g,shown===verb?undefined:3);
  }
});
