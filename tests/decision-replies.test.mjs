import test from 'node:test';
import assert from 'node:assert/strict';
import {generateScenario,scenariosFor,scopedTask} from '../js/scenario-engine.js';
import {load,exportData,importData} from '../js/store.js';
import {topicEntry} from '../js/topics.js';
import {progression} from '../js/levels.js';
import {dialogueList,openScenario} from '../js/topic-study.js';
import {createFlow} from '../js/flow.js';
import {matchIntent,replyEvidence,dialogueTargets} from '../js/exchange-ui.js';
import {replyForms} from '../js/phrase-variants.js';
import {keyFor} from '../js/stars.js';
import {localGloss,dictionaryGloss,readingGloss} from '../js/gloss.js';
import {sentenceCards} from '../js/sentence-memory.js';

const goal=(n,task)=>scenariosFor('theme-'+n).find(s=>s.task===task);
const start=(n,task,wording=0)=>generateScenario(goal(n,task),{indices:{x:0,x2:1,q0_0:0,a0_0:0,wording}});
const move=(scene,...choices)=>{for(const index of choices)scene.choose(index);return scene.turn};

// Frozen before writing the exercises. All are typed answers, without help.
// Two valid ways to act per prompt and two incompatible facts.
const contrasts=[
  [53,'arrival',[],['Sí, ya llegué','Todavía no'],['Ya me fui','No quiero ir']],
  [53,'distance',[],['Estoy aquí mismo','Todavía estoy lejos'],['Estoy ahí mañana','Nunca voy']],
  [58,'witness',[],['Veo a alguien','No veo a nadie'],['No veo nada','No sé']],
  [58,'owner',[],['Es mío','Es de Laura'],['Es tuyo','Es de Andrés']],
  [53,'meeting',[0,0,0],['No, a las seis','¿No era a las seis?'],['A las ocho','No, a las ocho']],
  [58,'return',[0,0,0],['Se la llevo mañana','¿Se la llevas tú?'],['Se la llevo hoy','Se lo llevo mañana']]
];
test('R234 · French cues accept a reply on the first try while excluding changed facts',()=>{
  for(const [n,task,path,yes,no] of contrasts){
    const turn=move(start(n,task),...path);
    for(const [i,text] of yes.entries())assert.equal(matchIntent(turn,text),i,text);
    for(const text of no)assert.equal(matchIntent(turn,text),-1,text);
  }
});


const subjects=[53,58];
test('R234 · each meaning is selectable at its own medal and survives the book → recall → dialogue handoff',()=>{
  const openings=new Set();
  for(const n of subjects){
    const st=load(),{topic}=topicEntry('theme-'+n,st),progress=progression(topic,st);
    const defs=dialogueList(topic,progress).filter(d=>d.boundFocus);
    assert.deepEqual(defs.map(d=>d.level),[1,1,2,2,3,3]);
    assert.equal(new Set(defs.map(d=>d.title)).size,6);
    for(const def of defs){
      progress.explore(def.level);
      const flow=createFlow(topic.id,st,{...progress.scope(),social:topic.social},topic);
      const pool=def.slots.x;
      assert.equal(scopedTask(def,c=>c.es===pool[0].es),null);
      for(const {source} of pool){
        const card=topic.items.find(c=>keyFor(c)===keyFor(source));
        const next=flow.followUp('recall',[card]);
        assert.equal(next?.mode,'talk',def.id+' / '+source.es);
        assert.equal(next.scenario.id,def.id);
        const first=openScenario(st,next.scenario,0,false,()=>{});
        assert.equal(keyFor(pool[first.indices.x].source),keyFor(card));
        assert.deepEqual(first.choose(0).hits,[source.es],def.id);
        if(def.level===1)openings.add(keyFor(card));
      }
    }
  }
  assert.equal(openings.size,8);
});

test('R234 · all role orders and wording draws have unambiguous spoken labels, complete lookups and a resolution',async()=>{
  const tokens=new Set(),checked=new Set();
  function collect({es,fr,alternatives=[]}){
    assert.ok(es && fr);
    assert.doesNotMatch(es+fr,/[{}]|undefined/);
    for(const line of [es,...alternatives])for(const word of line.toLowerCase().match(/\p{L}+/gu))tokens.add(word);
  }
  for(const n of subjects)for(const def of scenariosFor('theme-'+n).filter(d=>d.boundFocus)){
    for(let order=0;order<2;order++)for(let wording=0;wording<def.wordings.length;wording++)
      for(let q=0;q<def.steps[0].prompts.length;q++)for(let path=0;path<2**def.steps.length;path++){
        const scene=generateScenario(def,{indices:{x:order,x2:1-order,wording,q0_0:q}});
        for(let i=0;i<def.steps.length;i++){
          const t=scene.turn,key=JSON.stringify(t.options);
          assert.doesNotMatch(t.instruction,/[{}]|undefined/);
          collect(t.prompt);
          if(!checked.has(key)){
            checked.add(key);
            for(const [j,o] of t.options.entries()){
              collect(o);
              for(const form of replyForms(o))assert.equal(matchIntent(t,form),j,def.id+' / '+form);
              if(o.note)assert.doesNotMatch(o.note.join(''),/[{}]|undefined/);
            }
            assert.equal(matchIntent(t,t.options[0].es,[t.options[1].es]),-1);
          }
          const decision=(path>>i)&1;
          const res=scene.choose(decision,t.options[decision].es);
          if(i===0)assert.deepEqual(res.hits,[def.slots.x[decision?1-order:order].es]);
          if(i===def.steps.length-1)collect(res.reply);
        }
        assert.equal(scene.turn,null);
      }
  }
  const gaps=[];
  for(const word of tokens)if(!localGloss(word).length && !(await dictionaryGloss(word)))gaps.push(word);
  assert.deepEqual(gaps,[]);
});

test('R234 · blind learner replies, changed meeting facts, pronoun agreement and owner',()=>{
  const cases=[
    [53,'arrival',[],0,['Sí, acabo de llegar.','Todavía no, ya casi llego.'],['Llegué hace dos horas y ya me fui.']],
    [53,'distance',[],0,['Sí, aquí mismito.','No, todavía estoy lejos.'],['Estoy cerquita, a una cuadra.']],
    [58,'witness',[],0,['Sí, veo a alguien.','No veo a nadie.'],['No sé, no alcanzo a ver.']],
    [58,'owner',[],0,['Ese es mío.','Es de Laura.'],['Es de mi hermano.']],
    [53,'meeting',[0,1,1],0,['No, quedamos a las seis.','¿No habíamos quedado a las seis?'],['Listo, a las ocho entonces.','No quedamos a las seis.']],
    [58,'return',[1,0,1],0,['Yo se la llevo mañana.','¿Se la puedes llevar tú?'],['Yo se la llevo hoy.','Mañana se lo llevo yo.']],
    [58,'return',[0,1,1],1,['Mañana se lo llevo yo.','¿Puedes llevárselo tú?'],['Mañana se lo llevo a Andrés.','Se la llevo mañana.']],
  ];
  for(const [n,task,path,setting,yes,no] of cases){
    const turn=move(start(n,task,setting),...path);
    for(const [i,text] of yes.entries())assert.equal(matchIntent(turn,text),i,text);
    for(const text of no)assert.equal(matchIntent(turn,text),-1,text);
  }
  assert.equal(matchIntent(move(start(53,'meeting',1),0,0,0),'No, a las seis.'),-1);
  assert.equal(matchIntent(move(start(53,'meeting',1),0,0,0),'No, a las ocho.'),0);
  assert.equal(matchIntent(move(start(53,'arrival',0),0),'En la entrada del estadio.'),-1);
  assert.equal(matchIntent(move(start(53,'arrival',1),0),'En la entrada del estadio.'),0);
});

test('R234 · an accepted paraphrase cannot claim a contrasting or unsaid sense',()=>{
  for(const [n,task,answer,expected,exclude,meaning] of [
    [53,'arrival','Todavía no, ya casi llego.',['todavía no'],'ya'],
    [53,'arrival','Ya casi llego.',[],'ya'],
    [53,'arrival','Acabo de llegar.',[],'acabar'],
    [53,'distance','Estoy aquí mismo.',['aquí mismo'],'mismo','même (pour insister)'],
    [58,'owner','Es de Laura.',[],'es suyo'],
    [58,'witness','No veo a nadie.',['nadie'],'alguien']
  ]){
    const st=load(),{topic}=topicEntry('theme-'+n,st);
    const scene=start(n,task),turn=scene.turn;
    const result=scene.choose(matchIntent(turn,answer),answer);
    assert.deepEqual(result.hits||[],expected,answer);
    const targets=dialogueTargets(topic.items,result.hits);
    const cards=replyEvidence(st,turn,answer,false,new Set(),new Set(),targets);
    // The emphatic mismo is distinct from mismo meaning identical.
    assert.deepEqual(cards.filter(c=>c.es===exclude).map(c=>c.fr),meaning?[meaning]:[],answer);
    for(const es of expected)assert.ok(cards.some(c=>c.es===es),answer);
  }
  assert.ok(sentenceCards({},'Ya llegué.').some(c=>c.es==='ya'));
  assert.match(readingGloss({word:'ya',after:' casi llego'}).lines[0],/presque/);
  assert.equal(readingGloss({word:'mismo',before:'aquí '}).lines[0],'ici même');
  assert.deepEqual(start(58,'witness').turn.options[1].note[0],'Pourquoi « no » et « nadie » ?');
});

test('R234 · save and recover a partially negotiated fact across explicit restoration',()=>{
  for(const [n,task] of [[53,'meeting'],[58,'return']]){
    const st=load(),def=goal(n,task);
    const scene=openScenario(st,def,0,false,()=>{},true);
    for(const i of [1,0,1]){scene.choose(i);scene.checkpoint(i,{})}
    const resume=openScenario(importData(exportData(st)),def,0,true,()=>{},true);
    assert.equal(resume.earlier.length,3);
    assert.ok(resume.earlier.every(({prompt,model})=>prompt.es && model.fr));
    if(task==='meeting')assert.match(resume.earlier[1].prompt.es,/a las seis/);
    assert.deepEqual(resume.turn,scene.turn);
    assert.deepEqual(resume.indices,scene.indices);
    resume.choose(0);
    scene.choose(0);
    assert.equal(resume.earlier.length,3);
    assert.ok(resume.earlier.every(({prompt,model})=>prompt.es && model.fr));
    if(task==='meeting')assert.match(resume.earlier[1].prompt.es,/a las seis/);
    assert.deepEqual(resume.turn,scene.turn);
  }
});
