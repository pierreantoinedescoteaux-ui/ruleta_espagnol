import test from 'node:test';
import assert from 'node:assert/strict';
import {topics} from '../js/catalog.js';
import {socialRoles,socialExchange,validRole} from '../js/social.js';
import {roles} from '../js/social-data.js';
import {matchIntent,farewellIntent} from '../js/exchange-ui.js';
import {localGloss,dictionaryGloss,readingGloss} from '../js/gloss.js';
import {progression} from '../js/levels.js';

function scene(i,level=1,sequence=0,options={}){
  const group=topics[i],id=group.pack || 'theme-'+i;
  const p=progression({...group,id},{});
  p.choose(level);
  let seed=804;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  return socialExchange(socialRoles(id,group.items),{level,sequence,scope:p.scope().cards,random,...options});
}
function choose(game,text){
  const i=matchIntent(game.turn,text);
  assert.ok(i>=0,text+' · '+game.turn.options.map(o=>o.es));
  return game.choose(i);
}

test('a greeting needs no sets, but a named movement can license a follow-up',()=>{
  const gym=scene(18);
  assert.equal(gym.turn.prompt.es,'¿Qué vas a entrenar hoy?');
  choose(gym,'Hoy me toca pierna. ¿Y tú?');
  assert.equal(gym.turn.prompt.es,'Yo voy a hacer espalda.');
  assert.match(choose(gym,'¡Que te vaya bien!').reply.es,/igual/);
  assert.deepEqual(gym.state.agreed,[]);
  assert.equal(gym.turn,null);
  const specific=scene(18,2);
  choose(specific,'Voy a hacer press de banca.');
  assert.match(specific.turn.prompt.es,/Cuántas series/);
  assert.deepEqual(specific.state.mentioned,['press']);
});

test('permission follows the actual resource, occupation and reply',()=>{
  assert.equal(readingGloss({word:'banco',before:'¿Estás usando este '}).lines[0],'le banc de musculation');
  assert.equal(readingGloss({word:'gusto',before:'Mucho '}).lines[0],'enchanté');
  const free=scene(18,2,1);
  assert.ok(choose(free,'Ya terminé.').reply);
  assert.equal(free.turn,null);
  for(const response of ['Claro, dale.','Prefiero terminar primero.']){
    const bench=scene(18,2,1);
    choose(bench,'Me faltan dos series.');
    assert.equal(bench.turn.prompt.es,'¿Podemos alternar?');
    choose(bench,response);
    assert.deepEqual(bench.state.agreed,response.startsWith('Claro')?['alternate']:[]);
    assert.equal(bench.turn,null);
  }
  const bus=scene(15);
  assert.equal(bus.tone,'polite');
  choose(bus,'¿Está libre este asiento?');
  assert.ok(!JSON.stringify(bus.turn).includes('alternar'));
  assert.match(choose(bus,'¿Puedo sentarme aquí?').reply.fr,/allez-y/);
});

test('only a structured, deferred order offers one optional return and never credits a tangent',()=>{
  for(const i of [17,24])for(const level of [0,2,3]){
    const cafe=scene(i,level);
    const drinks=cafe.turn.options.slice(0,2).map(o=>o.word);
    assert.deepEqual(cafe.choose(2),{});
    assert.equal(cafe.turn.subject,'hiking');
    assert.equal(cafe.turn.options.some(o=>o.resume),level!==0);
    assert.deepEqual(choose(cafe,'¿Qué sendero vas a tomar?'),{});
    assert.ok(!cafe.turn.options.some(o=>o.resume));
    assert.ok(choose(cafe,'¡Que te vaya bien!').reply);
    assert.deepEqual(cafe.state.agreed,[]);
    assert.equal(cafe.state.subject,'hiking');
    if(level){
      const again=scene(i,level);
      again.choose(2);
      choose(again,'Y para tomar…');
      assert.deepEqual(again.turn.options.map(o=>o.word),drinks);
      assert.deepEqual(again.choose(0).hits,[drinks[0]]);
      assert.deepEqual(again.state.agreed,[drinks[0]]);
    }
  }
});

test('a shared hiking plan can be adjusted or give way to a story',()=>{
  const hike=scene(29,3,2);
  choose(hike,'Voy a hacer una caminata. ¿Y tú?');
  choose(hike,'¿Puedo unirme al grupo?');
  assert.deepEqual(hike.state.agreed,['group']);
  choose(hike,'¿Cómo es la subida?');
  assert.equal(hike.turn.id,'adjust');
  choose(hike,'La ruta corta.');
  assert.deepEqual(hike.state.agreed,['group','short']);
  const story=scene(29,3);
  choose(story,'¿Ya conoces el sendero?');
  choose(story,'¿Qué viste?');
  assert.deepEqual(choose(story,'Vi un colibrí.').hits,['vi un colibrí']);
  assert.deepEqual(story.state.agreed,[]);
});

test('only mutual interest permits a date, and declining ends it without a commitment',()=>{
  for(const answer of ['No, gracias.','Prefiero que seamos amigos.','Sí, claro.']){
    const memory={},game=scene(30,3,0,{memory});
    choose(game,'¿De dónde eres?');
    choose(game,'Me encanta bailar salsa.');
    assert.ok(game.turn.options.some(o=>o.next==='friends'));
    choose(game,'Me gustaría conocerte mejor.');
    assert.deepEqual(game.state.agreed,[]);
    game.commit();
    assert.deepEqual(memory,{});
    choose(game,answer);
    if(answer.startsWith('Sí')){
      assert.equal(game.turn.id,'when');
      assert.match(choose(game,'El sábado.').reply.es,/sábado/);
    }
    assert.equal(game.turn,null);
    game.commit();
    assert.deepEqual(memory.meeting.agreed,answer.startsWith('Sí')?['date','el sábado']:[]);
    assert.ok(!JSON.stringify(memory).includes('Dani'));
    assert.notEqual(scene(30,3,0,{memory}).state.opening,game.state.opening);
  }
});

test('invalid bindings, unsupported senses and ambiguous responses cannot produce a commitment',()=>{
  assert.equal(validRole({...roles.hiking,openings:['missing']}),false);
  assert.deepEqual(socialRoles('theme-30',[{es:'mucho gusto',fr:'un autre sens'},topics[30].items[1]]),[]);
  const game=scene(30,2);
  const turn=game.turn;
  assert.equal(matchIntent(turn,turn.options[0].es,[turn.options[1].es]),-1);
  for(const i of [2,-1,undefined,.2])assert.equal(game.choose(i),null);
  assert.equal(game.turn,turn);
  assert.deepEqual(game.state.agreed,[]);
});

test('all reachable moves replay, preserve scope and finish without dangling questions',async()=>{
  const tokens=new Set(),seen=new Set();
  const collect=text=>text.toLowerCase().match(/\p{L}+/gu).forEach(w=>tokens.add(w));
  for(const i of [15,17,18,24,29,30])for(const level of [1,2,3,0]){
    const group=topics[i],id=group.pack || 'theme-'+i;
    const [role]=socialRoles(id,group.items);
    const p=progression({...group,id},{});
    p.choose(level);
    const scope=p.scope().cards.map(c=>c.es);
    for(const sequence of role.openings.keys()){
      const paths=[[]];
      while(paths.length){
        const path=paths.pop(),game=scene(i,level,sequence);
        let result;
        for(const index of path)result=game.choose(index);
        assert.ok(path.length<10 && (level!==1 || path.length<=2));
        const t=game.turn;
        if(!t){
          assert.ok(result.reply.fr && result.reply.es);
          assert.doesNotMatch(result.reply.es,/\?/);
          collect(result.reply.es);
          continue;
        }
        seen.add(t.id);
        assert.ok(t.prompt.es && t.prompt.fr && t.instruction);
        assert.ok(t.options.length>=2,t.id);
        collect(t.prompt.es);
        assert.ok(farewellIntent(t,'Me tengo que ir, ¡nos vemos!'));
        t.options.forEach((o,index)=>{
          assert.ok(o.es && o.fr);
          if(o.word)assert.ok(scope.includes(o.word),o.word);
          for(const text of [o.es,...o.alternatives]){
            assert.equal(matchIntent(t,text),index,text);
            collect(text);
          }
          paths.push(path.concat(index));
        });
      }
    }
  }
  assert.ok(seen.size>=20);
  const missing=[];
  for(const word of tokens)if(!localGloss(word).length && !await dictionaryGloss(word))missing.push(word);
  assert.deepEqual(missing,[]);
});

test('the dedicated invitation subset starts with a cue and keeps out-of-scope words ungraded',async()=>{
  const {relatedLists,practicePack}=await import('../js/group-practice.js');
  const group=relatedLists(topics[30]).find(g=>g.title==='Premier rendez-vous');
  const pack=practicePack(group,'facet-'+group.id);
  for(const level of [1,2,3,0]){
    const p=progression(pack,{});
    p.choose(level);
    const {cards}=p.scope();
    const game=socialExchange(pack.social,{level,scope:cards});
    assert.equal(game.turn.id,'offer');
    assert.match(game.turn.prompt.es,/Me gustas/);
    assert.ok(game.turn.options.filter(o=>o.word).length>=2);
    assert.ok(game.turn.options.every(o=>!o.word || cards.some(c=>c.es===o.word)));
    assert.ok(choose(game,'No, gracias.').reply);
    assert.deepEqual(game.state.agreed,[]);
  }
});
