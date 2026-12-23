import test from 'node:test';
import assert from 'node:assert/strict';
import {uniqueCards} from '../js/catalog.js';
import {classify,usageNotes} from '../js/meaning-map.js';
import {conceptCards,senseFor,slotTerms} from '../js/connections.js';
import {wordLinks,synonymRound} from '../js/word-links.js';
import {choiceDeck} from '../js/target-kind.js';
import {scenariosFor,generateScenario} from '../js/scenario-engine.js';
import {dialoguePlan} from '../js/verb-prep.js';
import {matchIntent,replyEvidence} from '../js/exchange-ui.js';
import {load,exportData,importData} from '../js/store.js';
import {evidenceFor,recordWord} from '../js/review.js';
import {keyFor} from '../js/stars.js';

const get=(es,fr)=>uniqueCards.find(c=>c.es===es && (!fr || c.fr===fr));
const bag=get('el morral'),other=get('la mochila');

test('Secondary categories stay scoped to the meaning and never establish slot permission',()=>{
  for(const [es,a,field,b] of [
    ['la muñeca','le poignet','Anatomie','la poupée'],
    ['la entrada','le billet d’entrée','Billetterie','l’entrée (premier plat)'],
    ['la señal','le signal du réseau','Connexion','le panneau indicateur']
  ]){
    assert.equal(senseFor(get(es,a)).field,field);
    assert.notEqual(classify({es,fr:b},'Nom').field,field);
    assert.deepEqual(classify({es,fr:a},'Verbe'),{});
    assert.deepEqual(classify({es,fr:'?'},'Nom'),{});
  }
  assert.equal(classify({es:'un jugo de kiwi',fr:'un jus de kiwi'},'Nom').field,'Boissons');
  assert.deepEqual(classify({es:'un jugo de kiwi',fr:'un fruit'},'Nom'),{});
  assert.deepEqual(classify({es:'el archivo',fr:'le fichier'},'Nom'),{});
  const query={concept:'backpack',field:'Sacs',pos:'Nom',context:'theme-60',category:'Objets perdus et trouvés'};
  assert.deepEqual(slotTerms(query),[bag]);
  assert.deepEqual(slotTerms({...query,concept:'wallet'}),[]);
  assert.deepEqual(slotTerms({...query,field:''}),[]);
  assert.ok(!senseFor(other).contexts.includes('theme-60'));
  assert.deepEqual(conceptCards('backpack'),[other,bag]);
  assert.equal(wordLinks({...other,id:'mine-1',catalogKey:keyFor(other)},load()),undefined);
});

test('Every suggestion is a real course card with a peer in its own field or complete category path',()=>{
  const st=load(),before=structuredClone(st),keys=new Set(uniqueCards.map(keyFor));
  let count=0;
  for(const card of uniqueCards){
    const links=wordLinks(card,st);
    if(!links)continue;
    count++;
    const s=senseFor(card);
    const spellings=new Set([card.es,...links.synonyms.map(c=>c.es)]);
    for(const c of links.related){
      const t=senseFor(c);
      assert.ok(keys.has(t.id) && c.fr && !spellings.has(c.es));
      assert.ok(s.field && s.field===t.field || (s.pos===t.pos && JSON.stringify(s.paths[0])===JSON.stringify(t.paths[0])));
      spellings.add(c.es);
    }
  }
  assert.ok(count>2000);
  assert.deepEqual(st,before);
  const first=wordLinks(bag,st).related[0];
  recordWord(st,first,'recalled');
  assert.notEqual(wordLinks(bag,st).related[0],first);
});

test('Each reviewed pair works both ways, with no double credit or multiple-choice conflict',()=>{
  const st=load(),deck=choiceDeck(uniqueCards,st,x=>x);
  for(const key of Object.keys(usageNotes)){
    const cards=conceptCards(key);
    assert.equal(cards.length,2,key);
    for(const c of cards){
      const other=cards.find(x=>x!==c),trial=load();
      const attempt=synonymRound(trial,c);
      assert.equal(attempt(c.es).result,'miss');
      assert.equal(attempt(other.es).target,other);
      assert.equal(attempt(other.es),undefined);
      const saved=importData(exportData(trial));
      assert.equal(evidenceFor(saved,other).recalled,true,other.es);
      assert.deepEqual(evidenceFor(saved,c),{});
      assert.ok(!deck.alternatives(c).includes(other));
    }
  }
  const reveal=synonymRound(st,bag);
  assert.equal(reveal('',true).target,other);
  assert.equal(reveal(other.es),undefined);
  assert.deepEqual(evidenceFor(st,other),{shown:true});
  const cable=get('la clave');
  const attempt=synonymRound(st,cable);
  assert.equal(attempt('la llave').result,'miss');
  assert.equal(attempt('la contraseña').result,'exact');
  assert.deepEqual(evidenceFor(st,get('la llave')),{});
  assert.equal(synonymRound(st,get('la entrada','l’entrée (premier plat)')),undefined);
});

const generate=(def,indices)=>generateScenario(def,{indices,random:()=>0});
test('Replay rotates only reviewed forms. A pre-upgrade draw still restores exactly.',()=>{
  for(const id of ['theme-60','theme-62']){
    const [def]=scenariosFor(id);
    let previous;
    for(let i=0;i<def.wordings.length*2;i++){
      const scene=generateScenario(def,{previous,random:()=>0});
      assert.equal(scene.indices.wording,i%def.wordings.length);
      const saved={...scene.indices};
      if(!i)delete saved.wording;
      const copy=generateScenario(def,{indices:saved,random:()=>assert.fail('redraw')});
      assert.deepEqual(copy.requirements,scene.requirements);
      for(const p of [1,0,1,0]){
        assert.deepEqual(copy.turn,scene.turn);
        assert.deepEqual(copy.choose(p),scene.choose(p));
      }
      previous=scene.indices;
    }
  }
});

test('Both report branches preserve item, agreement, colour, place and evidence',()=>{
  const [def]=scenariosFor('theme-60');
  for(const theft of [0,1])for(const wording of [1,2])for(const end of [0,1]){
    const st=load(),scene=generate(def,{item:0,item2:1,wording,q0_0:0});
    const {terms}=dialoguePlan(st,scene);
    assert.ok(terms.includes(wording===1?other:bag));
    assert.ok(!terms.includes(wording===1?bag:other));
    assert.ok(terms.some(c=>c.es==='negro'));
    scene.choose(theft);
    const prefix=theft?'Me robaron ':'Perdí ';
    const preferred=wording===1?'la mochila negra':'el morral negro';
    const turn=scene.turn;
    assert.equal(turn.options[0].es,prefix+preferred+'.');
    assert.match(turn.options[1].es,/la (cartera|billetera) negra/);
    for(const option of ['el morral negro','la mochila negra'])assert.equal(matchIntent(turn,prefix+option),0);
    for(const wrong of ['la mochila roja','la mochila','la mochila negro','el morral negra','la bolsa negra'])
      assert.equal(matchIntent(turn,prefix+wrong),-1,wrong);
    const spoken=prefix+'la mochila negra';
    const used=replyEvidence(st,turn,spoken,false).map(c=>c.es);
    assert.ok(used.includes(other.es) && used.includes('negro') && !used.includes(bag.es));
    scene.choose(0,spoken);
    assert.ok(scene.turn.prompt.es.includes(preferred));
    scene.choose(1);
    assert.ok(scene.turn.prompt.es.includes('en la cafetería'));
    const {reply}=scene.choose(end);
    assert.ok(reply.es.includes(preferred));
    assert.ok(reply.fr.includes('le sac à dos noir'));
  }
});

test('Wi-Fi wording follows the selected sense, preserving a choice and its grammatical frame',()=>{
  const [def]=scenariosFor('theme-62');
  const scene=generate(def,{q0_0:0,wording:1});
  assert.ok(dialoguePlan(load(),scene).terms.some(t=>t.es==='la clave'));
  for(const noun of ['la contraseña','la clave'])assert.equal(matchIntent(scene.turn,'Quiero cambiar '+noun+' del wifi.'),0);
  assert.equal(matchIntent(scene.turn,'Quiero cambiar la llave del wifi.'),-1);
  assert.equal(matchIntent(scene.turn,'La conexión se corta cada cinco minutos.'),1);
  scene.choose(0);
  assert.match(scene.turn.prompt.es,/la clave/);
});
