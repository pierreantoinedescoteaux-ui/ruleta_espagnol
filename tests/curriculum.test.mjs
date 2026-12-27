import test from 'node:test';
import assert from 'node:assert/strict';
import {cardScore,topicScore} from '../js/curriculum.js';
import {orderUnits,unitPath} from '../js/unit-path.js';
import {placeGrammar} from '../js/grammar-order.js';
import {progression} from '../js/levels.js';
import {keyFor} from '../js/stars.js';
import {load,exportData,importData} from '../js/store.js';
import {compile,source} from '../scripts/content-batch.mjs';
import {compile as foundations,inputs} from '../scripts/foundations.mjs';
import {topicEntry} from '../js/topics.js';

const card=(es,cefr,fr=es)=>({es,fr,cefr});
const set=(cefr,n)=>Array.from({length:n},(_,i)=>card(cefr+i,cefr));

test('a new topic without starters gets a cumulative, stable syllabus independent of source order across bands',()=>{
  const pack={id:'theme-999',items:[...set('B1',12),...set('A2',8),...set('A1',20)]};
  const st=load(),before=structuredClone(pack);
  const p=progression(pack,st);
  assert.deepEqual(p.scope().cards,set('A1',20));
  p.explore(2);
  assert.deepEqual(p.scope().cards,[...set('A1',20),...set('A2',8)]);
  p.explore(3);
  assert.equal(p.scope().cards.length,40);
  assert.deepEqual(pack,before);
  assert.deepEqual(st.topicProgress,{});
  assert.equal(progression({...pack,starters:['B11']},load()).scope().cards[0].es,'B11');
});

test('subtitle rank, form length and bilingual identities when there is no curated order',()=>{
  assert.ok(cardScore(card('la casa'))<cardScore(card('la casa al final de la calle')));
  assert.ok(cardScore(card('yo'))<cardScore(card('sinrango')));
  const bank=card('el banco','B1','le banc'),money=card('el banco','A1','la banque');
  const p=progression({id:'theme-999',items:[bank,money,bank,...set('A1',24)]},load());
  assert.ok(p.rankOf(money)<p.rankOf(bank));
  p.explore(3);
  assert.equal(p.scope().cards.length,26);
});

test('a new wave keeps saved Bronze and sorts only new slots, including a reload and a finished topic',()=>{
  const st=load(),old=topicEntry('theme-25',st).topic;
  progression(old,st).startConversation();
  const saved=st.topicProgress[old.id];
  saved.earned=1;
  const bronze=saved.tiers[0].slice();
  const hard=card('interpretación','B1'),easy=card('básico','A1');
  const pack={...old,items:[...old.items,hard,...set('A2',27),easy]};
  const q=progression(pack,st);
  assert.equal(q.rankOf(easy),2);
  assert.equal(q.rankOf(hard),3);
  assert.deepEqual(saved.tiers[0],bronze);
  saved.earned=3;
  const profile=importData(exportData(st));
  const later=card('plus','A1');
  const r=progression({...pack,items:[...pack.items,later]},profile);
  assert.equal(r.rankOf(later),0);
  assert.ok(r.scope().cards.includes(later));
  assert.equal(profile.topicProgress[old.id].earned,3);
});

test('domain, CEFR and actual prerequisites set the chapter independently from medals or list size',()=>{
  const a={id:'fresh',kind:'topic',path:['Conversation'],count:300,medal:3};
  const b={id:'prior',kind:'topic',cefr:'B1',count:3};
  assert.ok(topicScore(a)<100);
  assert.ok(topicScore(b)>=400);
  const rows=orderUnits([{...a,after:['prior']},b]);
  assert.equal(rows[1].id,'fresh');
  assert.equal(rows[1].city,4);
  assert.equal(rows[1].medal,3);
  const path=unitPath(load());
  const order=id=>path.find(r=>r.id===id).order;
  assert.ok(order('theme-12')<order('rule-objets'));
  assert.ok(order('theme-43')<order('theme-51') && order('theme-51')<order('theme-14'));
  assert.ok(order('theme-55')>order('-ar|impf'));
  assert.ok(order('theme-32')>order('theme-19'));
  assert.ok(order('theme-42')<order('theme-15'));
  assert.ok(order('theme-33')>order('theme-29'));
});

test('an unlisted grammar lesson participates in ordering even without editing the hand-picked sequence',()=>{
  const fresh=[{id:'late',cefr:'B1'},{id:'simple',cefr:'A1'},{id:'middle'},{id:'override',anchor:'theme-12'}];
  const {path,after}=placeGrammar(fresh);
  assert.deepEqual(path.map(l=>l.id),['simple','middle','override','late']);
  assert.ok(after.find(a=>a[0]==='theme-12').includes('override'));
  assert.throws(()=>placeGrammar([{id:'error',anchor:'nowhere'}]),/anchor/);
  assert.throws(()=>placeGrammar([...fresh,fresh[0]]),/Duplicate/);
});

test('optional levels and preparation IDs pass through both compilers without changing the card key',()=>{
  for(const [input,build,id] of [[source(),compile,'theme-31'],[inputs(),foundations,'theme-34']]){
    const group=input.find(g=>g.unit===id);
    const find=()=>build(input).find(g=>g.unit===id);
    const initial=find().cards[0];
    Object.assign(group,{cefr:'A2',after:['theme-11'],bands:{[initial.es]:'A1'}});
    const revised=find();
    assert.equal(revised.cefr,'A2');
    assert.deepEqual(revised.after,['theme-11']);
    assert.equal(revised.cards[0].cefr,'A1');
    assert.equal(keyFor(revised.cards[0]),keyFor(initial));
    group.bands={typo:'A2'};
    assert.throws(find,/level/);
    delete group.bands;
    group.after=[id];
    assert.throws(find,/preparation/);
  }
});

test('a borrowed dialogue subset keeps the reviewed order while a full unit ranks the same items',()=>{
  const items=[...set('B1',2),...set('A1',2)];
  for(const id of ['facet-category-Oiseaux','mine:','session']){
    assert.deepEqual(progression({id,items},load()).scope().cards,items.slice(0,2));
  }
  for(const id of ['theme-999','collection-new']){
    assert.deepEqual(progression({id,items},load()).scope().cards,items.slice(2));
  }
});
