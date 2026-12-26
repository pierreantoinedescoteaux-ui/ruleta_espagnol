import test from 'node:test';
import assert from 'node:assert/strict';
import { similarGroup, contrastNote, distance } from '../js/similar.js';
import { shelfPlan, shelfCounts, wordShelves } from '../js/word-home.js';
import { load } from '../js/store.js';
import { keyFor } from '../js/stars.js';
import { memorySnapshot } from '../js/memory.js';
import { observe, recordWord } from '../js/review.js';

const word=(es,fr,seen=true,extra={})=>({kind:'word',seen,card:{es,fr},...extra});
const common=[word('llegar','arriver'),word('llevar','emporter',false)];
test('A short spelling has a tighter budget. Count inserts, deletions and substitutions.',()=>{
  for(const [a,b,d] of [['sol','son',1],['pero','perro',1],['llegar','llevar',1],['llegar','llamar',2],
    ['caminando','cocinando',2],['abcdefghi','xbcxefxhi',3],['sol','mar',Infinity],['el','la',Infinity]]){
    assert.equal(distance(a,b),d);
    assert.equal(distance(b,a),d);
  }
});
test('Only meaningful contrasts survive. Avoid synonymous prompts, accents and inflections.',()=>{
  for(const [a,b] of [
    [word('papa','pomme de terre'),word('papá','papa')], [word('la casa','la maison'),word('las casas','les maisons')],
    [word('rojo','rouge'),word('roja','rouge (f.)')], [word('el piso','le sol'),word('el peso','le sol')],
    [word('viajar','voyager'),word('viajaré','je voyagerai',true,{pos:'Verbe conjugué'})],
    [word('la gripa','la grippe'),word('la gripe','la grippe (Espagne)')]]){
    assert.equal(similarGroup(load(),[a,b]),undefined,a.card.es);
  }
  assert.equal(contrastNote('esta','está'),undefined);
  assert.match(contrastNote('llevar','llegar'),/llevar = .+llegar = arriver/);
  assert.match(contrastNote('la casa','la cara'),/maison.+visage/);
  assert.equal(contrastNote('casa','cara'),undefined); // face or expensive?
  assert.equal(contrastNote('xasa','casa'),undefined);
});
test('Familiar groups first. An unseen neighbour is teachable, never auto-marked. Resting anchors are context only.',()=>{
  const st=load(),before=structuredClone(st);
  const pool=[...common,word('la casa','maison'),word('la cara','visage'),word('la cama','lit')];
  const g=similarGroup(st,pool);
  assert.equal(g.seen,3);
  const pair=similarGroup(st,pool,new Set(g.cards.map(keyFor)));
  assert.deepEqual(pair.targets,common.map(r=>r.card));
  assert.deepEqual(st,before);
  observe(st,common[0].card,'mastered');
  assert.deepEqual(similarGroup(st,common).targets,[common[1].card]);
  observe(st,common[1].card,'mastered');
  assert.equal(similarGroup(st,common),undefined);
  assert.equal(similarGroup(st,pool.slice(2).map(r=>({...r,seen:false}))),undefined);
});
test('Seen inventory comes from the real lexicon. No dangling private entries, no forced early repeat.',()=>{
  const st=load();
  const rows=memorySnapshot(st).inventory;
  const g=similarGroup(st,rows);
  assert.equal(g.demo,true);
  assert.deepEqual(g.cards.map(c=>c.es),['llegar','llevar']);
  recordWord(st,g.cards[0],'seen');
  const h=similarGroup(st,memorySnapshot(st).inventory);
  assert.equal(h.seen,1);
  assert.ok(h.cards.includes(g.cards[1]));
  const custom=word('el pago','le paiement');
  custom.card.id='mine-pago';
  assert.ok(similarGroup(st,[custom,word('el lago','le lac',false)]).targets.includes(custom.card));
  assert.equal(similarGroup(st,[custom]),undefined);
});
test('The path stays within checked themes and moves on when a shelf is empty. Shared meanings count once.',()=>{
  const st=load(),rows=wordShelves(st);
  const first=rows.find(r=>r.id==='theme-25'),second=rows.find(r=>r.id==='run');
  const settings={wordThemes:[first.id,second.id],wordTheme:first.id};
  assert.equal(shelfPlan(rows,settings).pick,first);
  first.fresh=[];
  assert.equal(shelfPlan(rows,settings).pick,second);
  assert.equal(shelfPlan(rows,{...settings,wordOmit:[second.id]}).pick,first);
  const inventory=memorySnapshot(st).inventory;
  assert.deepEqual(shelfCounts([first,first],inventory),shelfCounts([first],inventory));
  assert.ok(shelfCounts([first],inventory).total);
  assert.ok(rows.every(r=>r.fresh.every(c=>r.words.includes(c))));
});
