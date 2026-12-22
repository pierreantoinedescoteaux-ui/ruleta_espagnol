import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFlow, flowChoices, activeFilters, validSkills } from '../js/flow.js';
import { packs } from '../js/free-data.js';
import { examples, variations } from '../js/free-engine.js';
import { talkWords } from '../js/exchange.js';
import { keyFor } from '../js/stars.js';
import { load } from '../js/store.js';
import { progression } from '../js/levels.js';
import { assessTurn, applyTurn } from '../js/flow-feedback.js';
import { needsIntro, observe } from '../js/review.js';

const seeded = seed => () => (seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
function checkOptions(list,answer) {
  assert.equal(list.length,4);
  assert.equal(new Set(list).size,4);
  assert.ok(list.includes(answer));
}

for (const {id,items} of packs) {
  const rows=[...examples(id),...variations(id)];
  test(id+' · continuous modes stay inside the catalog with reviewed prompts and four choices',()=>{
    const st=load();
    const flow=createFlow(id,st,{random:seeded(11)});
    for (const mode of ['words','recall','gap','full','talk']) {
      const prompts=new Set(), targets=new Set();
      let previous;
      for (let i=0;i<120;i++) {
        const task=flow.next(mode);
        assert.equal(task.type,mode);
        const {card,row}=task;
        if (mode==='talk') {
          assert.ok(talkWords(id).includes(task.focus));
          targets.add(task.focus);
        } else {
          assert.ok(items.includes(card));
          targets.add(card.es);
          if (mode==='words') checkOptions(task.options,card.es);
          if (mode==='full'||mode==='gap') {
            assert.equal(card.es,row.headword);
            assert.ok(rows.some(r=>r.es===row.es && r.fr===row.fr));
            checkOptions(row.options,row.answer);
            assert.notEqual(row.es,previous);
            previous=row.es;
            prompts.add(row.es);
          }
        }
        assert.ok(flow.record(task,'right'));
      }
      assert.ok(targets.size>=(mode==='talk' ? 4 : 20));
      if (prompts.size) assert.ok(prompts.size>45);
    }
    assert.deepEqual(st.evidence,{});
    assert.deepEqual(st.wordReview,{});
    assert.equal(st.course,0);
    assert.ok(validSkills(st.flowSkills));
    assert.equal(st.flowSkills['talk|'+id].right,120);
  });

  test(id+' · Mix carries early words through recall, sentences and an exchange across intake windows',()=>{
    const st=load();
    const progress=progression(packs.find(p=>p.id===id),st);
    const flow=createFlow(id,st,{...progress.scope(),random:seeded(20)});
    const tasks=[];
    while (tasks.length<60 && tasks.at(-1)?.type!=='talk') {
      const task=flow.next('mix');
      flow.record(task,'right');
      tasks.push(task);
      if(tasks.length===10) flow.configure(progress.scope());
    }
    const cards=tasks.slice(0,4).map(t=>t.card);
    assert.equal(new Set(cards).size,4);
    for(const [start,type] of [[0,'words'],[4,'recall'],[8,'gap']]){
      const block=tasks.filter(t=>cards.includes(t.card)).slice(start,start+4);
      assert.ok(block.every(t=>t.type===type));
      assert.deepEqual(block.map(t=>t.card),cards);
    }
    const full=tasks.filter(t=>t.type==='full');
    assert.ok(full.length);
    for(const t of full) {
      assert.equal(t.type,'full');
      const gap=tasks.find(g=>g.type==='gap' && g.card===t.card);
      assert.notEqual(t.row.es,gap.row.es);
    }
    const talk=tasks.at(-1);
    assert.equal(talk.type,'talk');
    const possible=talkWords(id);
    assert.ok(possible.includes(talk.focus));
    if (cards.some(c=>possible.includes(c.es))) assert.ok(cards.some(c=>c.es===talk.focus));
  });

  test(id+' · recalled vocabulary skips recognition in Mix, and exchanges continue indefinitely',()=>{
    const st=load();
    for (const card of items) st.evidence[keyFor(card)]={recalled:true};
    const flow=createFlow(id,st,{random:seeded(18)});
    const modes=new Set();
    for(let i=0;i<80;i++) {
      const task=flow.next();
      modes.add(task.type);
      flow.record(task,'right');
    }
    assert.deepEqual(modes,new Set(['gap','full','talk']));
  });

  test(id+' · solving a filtered sentence changes the structure on the next turn',()=>{
    for (const filter of flowChoices(id)) {
      const flow=createFlow(id,load(),{...filter, random:seeded(20)});
      const first=flow.next('gap');
      flow.record(first,'right');
      const second=flow.next('full');
      assert.notEqual(second.row.frame,first.row.frame,filter.inf+' '+filter.tense);
    }
  });

  test(id+' · each exposed filter is playable and restrictive, including changes mid-chain',()=>{
    const flow=createFlow(id,load(),{random:seeded(19)});
    flow.next('mix');
    for (const {inf,tense} of flowChoices(id)) {
      assert.deepEqual(activeFilters(id,{flowInf:inf,flowTense:tense}),{inf,tense});
      flow.configure({inf,tense});
      const word=flow.next('mix');
      assert.equal(word.card.es,inf);
      let previous;
      for (let i=0;i<15;i++) {
        const task=flow.next(i%2 ? 'gap' : 'full');
        assert.equal(task.row.inf,inf);
        assert.equal(task.row.tense,tense);
        assert.notEqual(task.row.es,previous);
        assert.ok(!task.fallback);
        previous=task.row.es;
        flow.record(task,'right');
      }
    }
    flow.configure({inf:'inconnu',tense:'inconnu'});
    assert.ok(flow.next('gap').fallback);
    assert.deepEqual(activeFilters(id,{flowInf:'inconnu',flowTense:'inconnu'}),{inf:'',tense:''});
  });
}

test('several infinitives and tenses include each available pair, even across levels',()=>{
  const st=load();
  const settings={flowInf:'buscar+salir+buscar+absent',flowTense:'pres+pret+fut'};
  const selected=activeFilters('run',settings);
  assert.deepEqual(selected,{inf:'buscar+salir',tense:'pres+pret'});
  const cards=packs[0].items.filter(c=>c.es==='buscar');
  const flow=createFlow('run',st,{...selected,cards,level:1,random:seeded(17)});
  for(const mode of ['gap','full']){
    const used=new Set();
    for(let i=0;i<12;i++){
      const turn=flow.next(mode);
      assert.ok(!turn.fallback);
      used.add(turn.row.inf+'|'+turn.row.tense);
      flow.record(turn,'right');
    }
    assert.deepEqual(used,new Set(['buscar|pret','salir|pres']));
  }
  assert.equal(flow.next('recall').card.es,'buscar');
  assert.deepEqual(activeFilters('run',{...settings,flowTense:'pret'}),{inf:'buscar',tense:'pret'});
  assert.deepEqual(activeFilters('run',{flowInf:'salir',flowTense:'fut'}),{inf:'salir',tense:''});
});

test('revisit a missed or assisted prompt after two other tasks in a different sentence',()=>{
  for(const outcome of ['miss','help']) {
    const flow=createFlow('run',load(),{random:seeded(32),inf:'hacer'});
    const first=flow.next('gap');
    assert.ok(flow.record(first,outcome));
    for(let i=0;i<2;i++) flow.record(flow.next('gap'),'right');
    const repeat=flow.next('gap');
    assert.equal(repeat.card,first.card);
    assert.notEqual(repeat.row.es,first.row.es);
  }
  const flow=createFlow('coffee',load(),{random:seeded(4)});
  const word=flow.next();
  flow.record(word,'miss');
  for(let i=0;i<2;i++) {
    const task=flow.next();
    assert.notEqual(task.card,word.card);
    flow.record(task,'right');
  }
  assert.equal(flow.next().card,word.card);
});

test('explicit recall, same-sentence switches, isolated errors and self-assessment keep independent evidence',()=>{
  const st=load();
  const flow=createFlow('run',st,{random:seeded(32),inf:'hacer',tense:'pret'});
  const task=flow.next('gap');
  task.type='full';
  task.skipForm=true;
  assert.ok(flow.record(task,'miss'));
  assert.equal(flow.record(task,'right'),false);
  assert.deepEqual(Object.keys(st.flowSkills),['full|'+keyFor(task.card)]);
  const recall=flow.next('recall',task.card);
  assert.equal(recall.card,task.card);
  flow.record(recall,'self');
  assert.deepEqual(st.flowSkills['recall|'+keyFor(task.card)],{self:1,right:0,miss:0,help:0});
  const grammar=flow.next('gap');
  flow.record(grammar,'help');
  assert.equal(st.flowSkills['form|hacer|pret|0'].help,1);
  assert.deepEqual(st.items,{});
});

test('unknown modes, topics and malformed skills are rejected',()=>{
  assert.throws(()=>createFlow('xyz',{}),RangeError);
  assert.throws(()=>createFlow('feel',{}).next('xyz'),RangeError);
  for (const x of [null,[],true,{'form|x':[]},{'talk|run':{right:1}}, {invalid:{right:1,miss:0,help:0,self:0}},
    {'words|test':{right:-1,miss:0,help:0,self:0}}]) assert.equal(validSkills(x),false);
  assert.equal(validSkills({}),true);
});

test('50 consecutive misses cannot trap the learner in a retry cycle',()=>{
  for (const {id} of packs) for(const mode of ['words','recall','gap','full','mix']) {
    const flow=createFlow(id,load(),{random:seeded(77)});
    const targets=[];
    for(let i=0;i<50;i++) {
      const task=flow.next(mode);
      targets.push(task.focus || task.card.es);
      flow.record(task,'miss');
    }
    assert.ok(new Set(targets).size>=10,id+' '+mode);
    assert.ok(new Set(targets.slice(-12)).size>=5,id+' '+mode);
  }
});

test('generated frames and grammar remain in rotation, repeated help eases the grammar load',()=>{
  for(const {id} of packs) {
    function practice(outcome) {
      const flow=createFlow(id,load(),{random:seeded(60)});
      let generated=0,forms=0;
      for(let i=0;i<200;i++) {
        const task=flow.next('gap');
        if (task.row.frameId) generated++;
        if (task.row.inf) forms++;
        flow.record(task,outcome);
      }
      return {generated,forms};
    }
    const {generated,forms}=practice('right');
    assert.ok(generated>15 && generated<170,id+' generated '+generated);
    assert.ok(forms>50 && forms<120,id+' grammar '+forms);
    assert.ok(practice('help').forms<forms,id);
  }
});

test('changes to filters during a live exercise preserve credit without leaking a stale retry',()=>{
  const st=load(),flow=createFlow('run',st,{inf:'hacer',random:seeded(0)});
  const old=flow.next('gap');
  flow.configure({inf:'esperar',tense:'fut'});
  flow.record(old,'miss');
  assert.equal(st.flowSkills['gap|'+keyFor(old.card)].miss,1);
  for(let i=0;i<10;i++) assert.equal(flow.next('gap').row.inf,'esperar');
});

test('guided introductions do not trigger extra retries or count toward production',()=>{
  const st=load();
  const flow=createFlow('coffee',st,{random:seeded(53)});
  const words=[];
  for(let i=0;i<4;i++){
    const word=flow.next();
    assert.equal(word.type,'words');
    flow.record(word,'help');
    words.push(word.card);
  }
  for(const card of words){
    const task=flow.next();
    assert.equal(task.type,'recall');
    assert.equal(task.card,card);
    assert.equal(task.retry,false);
    flow.record(task,'right');
    assert.equal(st.flowSkills['words|'+keyFor(card)].right,0);
  }
  assert.equal(flow.next().type,'gap');
  assert.equal(flow.suggestPace(),undefined);
});

for (const {id,items} of packs) {
  test(id+' · every cumulative target is reachable in scoped modes, including a long run of misses',()=>{
    const flow=createFlow(id,load(),{random:()=>0});
    for(const level of [1,2,3]){
      const cards=level===3 ? items : items.slice(0,level*10);
      for(const mode of ['words','recall','gap','full','mix']) {
        flow.configure({level,cards,priority:c=>cards.indexOf(c)%4});
        const seen=new Set();
        for(let i=0;i<cards.length*10 && seen.size<cards.length;i++) {
          const task=flow.next(mode);
          if(task.type==='talk') assert.ok(talkWords(id).includes(task.focus));
          else {
            assert.ok(cards.includes(task.card));
            seen.add(task.card);
            if(task.type==='words') checkOptions(task.options,task.card.es);
            if(task.row) assert.equal(task.row.headword,task.card.es);
          }
          flow.record(task,'miss');
        }
        assert.equal(seen.size,cards.length,mode+' level '+level);
      }
    }
  });
}

test('a live priority update preserves the first answer and adjusts the next available introduction',()=>{
  const cards=packs[0].items.slice(0,10);
  const state=load();
  let urgent=cards[6];
  const config=()=>({cards:[...cards],level:1,priority:c=>c===urgent?3:1});
  const flow=createFlow('run',state,{...config(),random:seeded(11)});
  const first=flow.next();
  assert.equal(first.card,urgent);
  flow.record(first,'right');
  urgent=cards[9];
  flow.configure(config());
  const seen=new Set([first.card]);
  for(let i=0;i<24 && seen.size<5;i++) {
    const task=flow.next();
    if(task.card) seen.add(task.card);
    flow.record(task,'right');
  }
  assert.deepEqual([...seen],[cards[6],urgent,...cards.slice(0,3)]);
  assert.ok(state.flowSkills['recall|'+keyFor(first.card)].right);
});

test('a new level clears pending prompts and retries, then level zero restores unrestricted practice',()=>{
  const {id,items}=packs[0];
  const cards=items.slice(0,5);
  const flow=createFlow(id,load(),{level:1,cards,random:seeded(22)});
  flow.record(flow.next('words'),'miss');
  const pending=flow.next('mix');
  const next=items.slice(7,14);
  flow.configure({level:2,cards:next});
  flow.record(pending,'miss');
  for(const mode of ['mix','words','recall','gap','full']){
    for(let i=0;i<12;i++) {
      const task=flow.next(mode,cards[0]);
      if(task.card) assert.ok(next.includes(task.card));
      flow.record(task,'right');
    }
  }
  for(const change of [{level:0,cards},{level:1}]) {
    flow.configure({...change,priority:()=>assert.fail('unrestricted practice must ignore the priority callback')});
    assert.ok(Array.from({length:20},()=>flow.next('words')).some(t=>!cards.includes(t.card)));
  }
});

test('explicit grammar outside the stage is usable without leaking into the word list or talk',()=>{
  const {id,items}=packs[0];
  const cards=items.filter(card=>!talkWords(id).includes(card.es) && card.es!=='esperar').slice(0,4);
  const flow=createFlow(id,load(),{level:1,cards,inf:'esperar',tense:'fut',priority:card=>{
    assert.ok(cards.includes(card));
    return 0;
  }});
  for (const mode of ['gap','full','mix']) assert.equal(flow.next(mode).card.es,'esperar');
  for (const mode of ['words','recall']) assert.ok(cards.includes(flow.next(mode).card));
  assert.ok(talkWords(id).includes(flow.next('talk').focus));
  flow.configure({level:1,cards:[items[0]]});
  checkOptions(flow.next('words').options,items[0].es);
});

test('short reviewed models introduce new words before multi-slot production',()=>{
  const {id,items}=packs[0];
  const card=items.find(c=>c.es==='a un ritmo suave');
  const st=load();
  const flow=createFlow(id,st,{cards:[card],level:1,random:()=>0.99});
  const first=flow.next('full');
  assert.ok(!first.row.frameId);
  flow.record(first,'right');
  st.evidence[keyFor(card)]={recalled:true};
  flow.configure({cards:[card],level:3});
  const advanced=flow.next('full');
  assert.ok(advanced.row.frameId);
  assert.ok(advanced.row.es.length>first.row.es.length);
});

test('an isolated supporting mistake preserves target credit without queuing a second word attempt',()=>{
  const {id,items}=packs[0];
  const st=load();
  const flow=createFlow(id,st,{level:1,cards:items.slice(0,8)});
  const first=flow.next('full');
  first.targetOutcome='right';
  first.skipForm=true;
  flow.record(first,'miss');
  assert.deepEqual(st.flowSkills['full|'+keyFor(first.card)],{right:1,miss:0,help:0,self:0});
  for(let i=0;i<4;i++) assert.notEqual(flow.next('full').card,first.card);
  const weak=flow.next('full');
  weak.targetOutcome='miss';
  flow.record(weak,'self');
  flow.next('full');
  flow.next('full');
  assert.equal(flow.next('full').card,weak.card);
});

test('only the scheduled repair is tagged as a retry',()=>{
  const flow=createFlow('run',load(),{random:seeded(3)});
  const first=flow.next('words');
  assert.equal(first.retry,false);
  flow.record(first,'miss');
  for(let i=0;i<2;i++) assert.equal(flow.next('words').retry,false);
  const retry=flow.next('words');
  assert.equal(retry.card,first.card);
  assert.equal(retry.retry,true);
  assert.equal(flow.next('words').retry,false);
});

test('a successful Mix learner can complete all stages across three days without bonus dialogue credit',()=>{
  for(const pack of packs) {
    const st=load();
    const progress=progression(pack,st);
    const flow=createFlow(pack.id,st,{...progress.scope(),random:seeded(14)});
    const advances=[];
    for(let i=0;i<pack.items.length*10 && progress.info().level;i++) {
      const task=flow.next('mix');
      if (task.type==='talk') {
        flow.record(task,'right');
        continue;
      }
      const {card,row,type,retry}=task;
      const scope=progress.scope();
      if(!scope.cards.includes(card)) {
        assert.ok(scope.later.includes(card));
        assert.ok(scope.cards.every(c=>!needsIntro(st,c)));
        assert.ok(['words','recall'].includes(type));
      }
      const assisted=needsIntro(st,card);
      if (assisted) observe(st,card,'shown');
      const text=type==='full' ? row.es : row?.answer || card.es;
      const result=assessTurn(task,text);
      assert.ok(result.right);
      const outcome=applyTurn(st,task,result,{assisted});
      flow.record(task,outcome);
      const changed=progress.record({type,targets:[card],outcome:task.targetOutcome || outcome,
        day:'2026-01-0'+(i%3+1),retry});
      if (changed) {
        advances.push(progress.info().level);
        flow.configure(progress.scope());
      }
    }
    assert.deepEqual(advances,[2,3,0],pack.id);
    assert.ok(progress.info().stages.every(s=>s.earned && s.covered===s.total));
  }
});

test('repeated misses in Mix slow intake only on a failed retry and only once',()=>{
  const flow=createFlow('run',load(),{pace:4,random:seeded(7)});
  function answer(outcome,targetOutcome,mode='mix'){
    const task=flow.next(mode);
    task.targetOutcome=targetOutcome;
    flow.record(task,outcome);
    return flow.suggestPace();
  }
  for(let i=0;i<5;i++)assert.equal(answer('miss',null,'words'),undefined);
  for(const value of ['right','self','help']) assert.equal(answer('miss',value),undefined);
  for(const value of ['miss','right','miss','right']) assert.equal(answer(value),undefined);
  assert.equal(answer('miss'),undefined);
  const retry=flow.next();
  assert.ok(retry.retry);
  flow.record(retry,'miss');
  assert.equal(flow.suggestPace(),2);
  for(let i=0;i<15;i++)assert.equal(answer('miss'),undefined);
  const slow=createFlow('coffee',load(),{pace:2});
  for(let i=0;i<20;i++){
    slow.record(slow.next(),'miss');
    assert.equal(slow.suggestPace(),undefined);
  }
});

test('vocabulary-only Mix honours topic pace, weak targets, review and all three stages',()=>{
  const topic={id:'my-topic',title:'Mon thème',items:packs[1].items.slice(0,16)};
  const st=load(), progress=progression(topic,st);
  const weak=topic.items[6];
  progress.setPace(2);
  progress.record({type:'words',targets:[weak],outcome:'miss'});
  const flow=createFlow(topic.id,st,{...progress.scope(),random:seeded(15)},topic);
  const first=[];
  const levels=[];
  for(let i=0;i<150 && progress.info().level;i++){
    const task=flow.next();
    assert.ok(['words','recall'].includes(task.type));
    assert.ok(!task.row && !task.focus);
    assert.ok(progress.scope().cards.includes(task.card));
    if(task.type==='words') checkOptions(task.options,task.card.es);
    if(i<4) first.push(task);
    const assisted=needsIntro(st,task.card);
    if(assisted) observe(st,task.card,'shown');
    const outcome=applyTurn(st,task,assessTurn(task,task.card.es),{assisted});
    flow.record(task,outcome);
    if(progress.record({type:task.type,targets:[task.card],outcome,day:'2026-01-0'+(i%3+1)})){
      levels.push(progress.info().level);
      flow.configure(progress.scope());
    }
  }
  assert.deepEqual(first.map(t=>t.type),['words','words','recall','recall']);
  assert.equal(first[0].card,weak);
  assert.equal(first[2].card,weak);
  assert.deepEqual(levels,[2,3,0]);
  for(const mode of ['talk','gap','full']) assert.throws(()=>flow.next(mode),RangeError);
});

test('tiny topics use real alternatives, retain retries and work with every card already recalled',()=>{
  for(const n of [1,2,3,4,6]) {
    const topic={id:'tiny',title:'Petit groupe',items:packs[2].items.slice(0,n)};
    const st=load();
    const flow=createFlow(topic.id,st,{random:seeded(9)},topic);
    const first=flow.next('words');
    assert.equal(first.type,n===1?'recall':'words');
    if(n>1) {
      assert.equal(first.options.length,Math.min(n,4));
      assert.ok(first.options.every(es=>topic.items.some(c=>c.es===es)));
      assert.ok(first.options.includes(first.card.es));
      flow.record(first,'miss');
      for(let i=0;i<2;i++) flow.record(flow.next('words'),'right');
      const retry=flow.next('words');
      assert.ok(retry.retry);
      assert.equal(retry.card,first.card);
    }
    for(const card of topic.items) observe(st,card,'recalled');
    for(let i=0;i<24;i++) {
      const task=flow.next();
      assert.equal(task.type,'recall');
      assert.ok(topic.items.includes(task.card));
      flow.record(task,'right');
    }
  }
  assert.throws(()=>createFlow('empty',load(),{},{items:[]}),RangeError);
});

test('generic topics never offer duplicate responses or ambiguous French cues',()=>{
  const cards=[
    {es:'la casa',fr:'la maison'}, {es:'La casa!',fr:'le logement'},
    {es:'el hogar',fr:'La maison'}, {es:'el jardín',fr:'le jardin'}
  ];
  const flow=createFlow('test',load(),{cards,level:1,random:()=>0},{items:cards});
  const first=flow.next('words');
  assert.deepEqual(first.options.sort(),['el jardín','la casa']);
});

test('all vocabulary shelf topics can practise Mix, Mots and De mémoire with their actual card identities',async()=>{
  const {topics}=await import('../js/catalog.js');
  const {collections}=await import('../js/taxonomy.js');
  for (const group of [...topics,...collections].filter(g=>!g.pack)){
    const topic={...group,id:'shelf-'+group.title};
    const st=load(),progress=progression(topic,st);
    const flow=createFlow(topic.id,st,{...progress.scope(),random:seeded(14)},topic);
    for(const mode of ['mix','words','recall']) for(let i=0;i<12;i++) {
      const task=flow.next(mode);
      const {cards,later}=progress.scope();
      assert.ok(cards.includes(task.card) || mode==='mix' && later.includes(task.card),group.title);
      assert.ok(['words','recall'].includes(task.type));
      if(task.type==='words') {
        assert.ok(task.options.length>=2 && task.options.length<=4);
        assert.equal(new Set(task.options).size,task.options.length);
        assert.ok(task.options.includes(task.card.es));
        assert.ok(task.options.every(o=>typeof o==='string' && o.length>0));
      }
      flow.record(task,'right');
    }
  }
});

test('a missed short sentence keeps the easier repair available',()=>{
  const flow=createFlow('coffee',load(),{inf:'preferir',tense:'pres',random:seeded(6)});
  const first=flow.next('gap');
  flow.record(first,'miss');
  const second=flow.next('gap');
  assert.equal(second.row.frame,first.row.frame);
  assert.notEqual(second.row.es,first.row.es);
});
