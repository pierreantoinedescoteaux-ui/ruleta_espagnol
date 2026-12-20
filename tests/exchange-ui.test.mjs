import assert from 'node:assert/strict';
import test from 'node:test';
import { createExchange } from '../js/exchange.js';
import { matchIntent } from '../js/exchange-ui.js';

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
