import test from 'node:test';
import assert from 'node:assert/strict';
import { topics, uniqueCards } from '../js/catalog.js';
import { progression } from '../js/levels.js';
import { matchIntent } from '../js/exchange-ui.js';
import { matchRoles, socialRoles, socialExchange, socialLines, validRole } from '../js/social.js';
import { diversions, roles } from '../js/social-data.js';

const cases = [
  [18,'equipment','body'], [17,'drink','snack'], [24,'drink','snack'],
  [16,'steps','music'], [21,'wildlife','views'],
];
const id = i => topics[i].pack || 'theme-'+i;
const available = i => socialRoles(id(i),topics[i].items);
const calm = () => .99;
const scene = (i,options={}) => socialExchange(available(i),{random:calm,...options});
function seeded(seed) {
  let state=seed;
  return ()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
}

function bilingual(line) {
  for(const lang of ['es','fr']){
    assert.ok(line[lang]?.trim(),JSON.stringify(line));
    assert.doesNotMatch(line[lang],/undefined|null|@/);
  }
}

function play(game,choices={}) {
  const turns=[];
  let result;
  while(game.turn){
    const turn=game.turn;
    assert.ok(turns.length<12,turn.aim);
    turns.push(turn);
    if(turn.prompt)bilingual(turn.prompt);
    const index=turn.target ?? choices[turn.aim] ?? 0;
    const option=turn.options[index];
    result=game.choose(index);
    assert.ok(result,turn.aim);
    // A partner's mention, an unchosen option and a related sense never
    // constitute a successful production of the main word.
    assert.deepEqual(result.hits || [],option.word?[option.word]:[],turn.aim);
    if(game.turn)assert.equal(result.reply,undefined);
  }
  bilingual(result.reply);
  assert.equal(game.choose(0),null);
  return {turns,reply:result.reply,find:aim=>turns.find(t=>t.aim===aim)};
}

test('Gym, Café, Salsa and Animals have two reviewed starter choices and linked senses',()=>{
  for(const [n,key,side] of cases){
    const pack={...topics[n],id:id(n)};
    const {cards}=progression(pack,{}).scope();
    const role=available(n).find(r=>r.key===key);
    assert.equal(role.side,side);
    for(const [es,fr] of diversions[side].choices)
      assert.ok(uniqueCards.some(c=>c.es===es && c.fr===fr),es);
    const game=scene(n,{scope:cards});
    assert.equal(game.role,key);
    const choices=game.turn.options.map(o=>o.word);
    assert.equal(new Set(choices).size,2);
    assert.ok(choices.every(es=>cards.some(c=>c.es===es)));
  }
});

test('matched roles are data-driven and an unreviewed collection cannot publish itself',()=>{
  const draft=[...topics[18].items,...topics[21].items,...topics[17].items];
  const found=matchRoles(draft);
  assert.deepEqual(found.map(r=>r.key).sort(),['drink','equipment','wildlife']);
  assert.deepEqual(socialRoles('day-trip',draft),[]);
  for(const [focus,key] of [['la máquina','equipment'],['el tucán','wildlife'],['un tinto','drink']]){
    const game=socialExchange(found,{level:3,focus,random:seeded(603)});
    assert.equal(game.role,key);
    const pos=game.turn.options.findIndex(o=>o.word===focus);
    assert.ok(pos>=0);
    assert.deepEqual(game.choose(pos).hits,[focus]);
    assert.deepEqual(play(game).find('Corriger un détail').targets,[focus]);
  }
  const limited=socialExchange(found,{scope:topics[21].items,focus:'un tinto',random:calm});
  assert.equal(limited.role,'wildlife');
});

test('missing, ambiguous or insufficient senses never silently widen the practice scope',()=>{
  const [a,b]=available(18)[0].pool;
  assert.deepEqual(matchRoles([]),[]);
  assert.deepEqual(matchRoles([a,a,{...b,fr:'un autre sens'}]),[]);
  assert.throws(()=>socialExchange([]),RangeError);
  for(const scope of [[],[a]])assert.throws(()=>scene(18,{scope}),RangeError);
  assert.deepEqual(socialRoles('theme-18',topics[16].items),[]);
});

test('calm practice grows from 3 to 5 to 8–12 turns, with increasing chances to renegotiate',()=>{
  for(const [n] of cases){
    const length=level=>play(scene(n,{level})).turns.length;
    assert.equal(length(1),3);
    assert.equal(length(2),5);
    for(const level of [0,3])assert.ok(length(level)>=8 && length(level)<=12);
  }
  const counts=[1,2,3].map(level=>Array.from({length:100},(_,seed)=>
    scene(18,{random:seeded(seed),level}).conflict).filter(Boolean).length);
  assert.ok(0<counts[0] && counts[0]<counts[1] && counts[1]<counts[2] && counts[2]<100,counts);
});

test('only completed, explicitly committed agreements carry into the next scene for that role',()=>{
  const memory={};
  const game=scene(18,{memory,focus:'las pesas'});
  const index=game.turn.options.findIndex(o=>o.word==='las pesas');
  assert.deepEqual(game.choose(index).hits,['las pesas']);
  game.commit();
  assert.deepEqual(memory,{});
  const {reply}=play(game);
  assert.deepEqual(memory,{});
  game.commit();
  assert.equal(memory.equipment.es,'las pesas');
  for(const value of ['es','day','hour','place'])assert.ok(reply.es.includes(memory.equipment[value]));
  const next=scene(18,{memory,sequence:2});
  assert.match(next.turn.prompt.es,/las pesas/);
  const time=play(next).find('Fixer une heure');
  assert.ok(time.prompt.es.includes(memory.equipment.hour));
  assert.doesNotMatch(scene(17,{memory}).turn.prompt.es,/las pesas|última vez/);
  assert.doesNotMatch(scene(18).turn.prompt.es,/las pesas|última vez/);
});

test('a correction credits the actual choice, even when it differs from the requested focus',()=>{
  const game=scene(16,{focus:'el ritmo',level:3});
  const alt=game.turn.options.findIndex(o=>o.word!=='el ritmo');
  const selected=game.turn.options[alt].word;
  assert.deepEqual(game.choose(alt).hits,[selected]);
  while(game.turn.target==null)assert.deepEqual(game.choose(0).hits||[],[]);
  const turn=game.turn;
  assert.deepEqual(turn.targets,[selected]);
  assert.equal(turn.options[turn.target].word,selected);
  for(const index of [1-turn.target,-1,2,.1,undefined]){
    assert.equal(game.choose(index),null);
    assert.equal(game.turn,turn);
  }
  const [a,b]=turn.options;
  assert.equal(matchIntent(turn,a.es,[b.es]),-1);
  assert.equal(game.turn,turn);
  assert.deepEqual(game.choose(turn.target).hits,[selected]);
  assert.ok(play(game).reply.es.includes(selected));
});

test('changing a place preserves the time and order, changing the time preserves the place',()=>{
  function plan(random,choices){
    const memory={};
    const game=scene(17,{memory,level:3,focus:'un tinto',random});
    const {reply}=play(game,choices);
    game.commit();
    const {day,hour,place}=memory.drink;
    for(const value of [day,hour,place])assert.ok(reply.es.includes(value),reply.es);
    return memory.drink;
  }
  const window=plan(()=>0,{});
  const entrance=plan(()=>0,{'Changer de lieu':1});
  assert.equal(window.place,'junto a la ventana');
  assert.equal(entrance.place,'en la entrada');
  assert.deepEqual({...entrance,place:window.place},window);
  const earlier=plan(()=>.55,{});
  const original=plan(()=>.55,{'Réagir à un imprévu':1});
  assert.notEqual(earlier.hour,original.hour);
  assert.deepEqual({...earlier,hour:original.hour},original);
});

test('a supporting body part changes the response without replacing the goal or awarding credit',()=>{
  const choose=index=>play(scene(18,{random:()=>0,level:3}),{'Faire une parenthèse':index});
  const left=choose(0),right=choose(1);
  assert.notEqual(left.find('Relancer').prompt.es,right.find('Relancer').prompt.es);
  assert.deepEqual(left.reply,right.reply);
  const side=left.find('Faire une parenthèse');
  assert.equal(side.targets,undefined);
  assert.ok(side.options.every(o=>!o.word));
});

test('tone, initiative and bilingual alternatives stay consistent across roles',()=>{
  for(const [n] of cases){
    for(let sequence=0;sequence<6;sequence++){
      const game=scene(n,{sequence,level:3,random:seeded(860+sequence)});
      const {turns,reply}=play(game);
      assert.equal(game.tone,['friendly','brief','polite'][sequence%3]);
      if(sequence===1)assert.equal(turns[0].prompt,undefined);
      if(sequence===0)assert.equal(turns[1].prompt.local?.region,'Colombie');
      if(sequence===2){
        assert.match(turns[0].prompt.fr,/vous/);
        assert.match(reply.es,/con sus amigos/);
      }
      for(const t of turns){
        t.options.forEach((o,i)=>{
          bilingual(o);
          for(const text of [o.es,...(o.alternatives || [])])assert.equal(matchIntent(t,text),i,text);
        });
        if(t.target!=null)assert.equal(t.options[t.target].word,turns[0].options[0].word);
      }
    }
  }
});

test('incomplete bilingual frames and ambiguous choices are skipped before any practice starts',()=>{
  const role=roles.equipment;
  const [[a],[b]]=role.terms;
  const invalid=[
    {side:'missing'},{actions:[]},{terms:[role.terms[0],role.terms[0]]},
    {question:['one','two']},{reason:[role.reason[0]]},{formal:['sí',' ']},
    {surface:{[a]:[b,'le même choix']}},{surface:{[b]:['incomplet']}},
  ];
  for(const patch of invalid){
    const draft={...role,...patch};
    assert.equal(validRole(draft),false,JSON.stringify(patch));
    const matches=matchRoles(topics[18].items,{draft,reviewed:role});
    assert.deepEqual(matches.map(r=>r.key),['reviewed']);
  }
});

test('a natural serving phrase still points to the same water card in every mode',()=>{
  const recipes=available(17);
  const rows=socialLines(recipes);
  const water=rows.filter(row=>row.headword==='el agua');
  assert.ok(water.length>=2);
  for(const row of water){
    assert.equal(row.answer,'un vaso de agua');
    assert.equal(row.es,row.before+row.answer+row.after);
    assert.match(row.fr,/un verre d’eau/);
    assert.ok(row.options.includes(row.answer));
    assert.equal(row.options.length,new Set(row.options).size);
  }
  const game=scene(17,{focus:'el agua',level:3});
  const index=game.turn.options.findIndex(o=>o.word==='el agua');
  assert.match(game.turn.options[index].es,/un vaso de agua/);
  assert.deepEqual(game.choose(index).hits,['el agua']);
  const {find,reply}=play(game);
  assert.deepEqual(find('Corriger un détail').targets,['el agua']);
  assert.match(reply.es,/un vaso de agua/);
});

test('a counterproposal changes the recap and memory across every shared role without credit for the partner’s words',()=>{
  for (const n of [...cases.map(([i])=>i),26,27]) {
    for(const change of [0,1]){
      const memory={};
      const game=scene(n,{level:3,sequence:1,memory});
      const choices=game.turn.options.map(o=>o.word);
      const result=play(game,{'Comparer les options':change});
      assert.ok(result.find('Comparer les options'));
      game.commit();
      const agreed=choices[change];
      assert.equal(memory[game.role].es,agreed);
      const surface=roles[game.role].surface?.[agreed]?.[0] || agreed;
      assert.ok(result.reply.es.includes(surface),result.reply.es);
    }
    assert.ok(!play(scene(n,{level:1,sequence:1})).find('Comparer les options'));
  }
});

test('introductions carry the chosen person and changed meeting through both neighborhood and family practice',async()=>{
  const {practicePack,relatedLists,allows}=await import('../js/group-practice.js');
  const neighborhood=topics[28];
  const family=relatedLists(neighborhood).find(group=>group.title==='Famille et amis');
  for(const group of [neighborhood,family]){
    const pack=practicePack(group,group===family?'facet-'+group.id:'theme-28');
    const {cards}=progression(pack,{}).scope();
    assert.ok(allows(pack,cards,'talk'));
    assert.equal(pack.social[0].key,'introductions');
    const starter=socialExchange(pack.social,{scope:cards,focus:'la hermana',random:calm});
    assert.ok(starter.turn.options.every(o=>cards.some(c=>c.es===o.word)));
    const first=starter.turn.options.findIndex(o=>o.word==='la hermana');
    assert.equal(starter.turn.options[first].es,'Te quiero presentar a mi hermana.');
    assert.equal(matchIntent(starter.turn,'Quiero presentarte a mi hermana.'),first);
    assert.deepEqual(starter.choose(first).hits,['la hermana']);
    assert.match(starter.turn.prompt.es,/conocer a tu hermana/);
    assert.equal(play(starter).turns.length,2);
    const memory={};
    const game=socialExchange(pack.social,{level:3,sequence:2,memory,focus:'la amiga',random:()=>.1});
    const index=game.turn.options.findIndex(o=>o.word==='la amiga');
    assert.equal(game.turn.options[index].es,'Le quiero presentar a mi amiga.');
    assert.match(game.turn.options[index].fr,/mon amie/);
    const result=play(game,{'Présenter un proche':index,'Inviter des amis':1});
    assert.ok(result.find('Changer de lieu'));
    assert.deepEqual(result.find('Corriger un détail').targets,['la amiga']);
    assert.ok(result.find('Faire une parenthèse').options.every(o=>!o.word));
    assert.match(result.reply.es,/en la cafetería del barrio.*conocer a su amiga/);
    assert.match(result.reply.fr,/rencontrer votre amie/);
    assert.doesNotMatch(result.reply.es,/solo los dos/);
    game.commit();
    assert.equal(memory.introductions.es,'la amiga');
  }
});

test('new introductions require both partner registers and never grade a neighborhood detour',()=>{
  const role=roles.introductions;
  assert.ok(validRole(role));
  assert.equal(validRole({...role,introduce:{}}),false);
  for(const [es,fr] of diversions[role.side].choices)
    assert.ok(uniqueCards.some(c=>c.es===es && c.fr===fr));
  for(const [es] of role.terms){
    const game=scene(28,{focus:es,level:3,random:seeded(538)});
    const i=game.turn.options.findIndex(o=>o.word===es);
    const {reply}=play(game,{'Présenter un proche':i});
    assert.ok(reply.es.includes(role.introduce[es][0]));
    assert.ok(reply.fr.includes(role.introduce[es][1]));
  }
});
