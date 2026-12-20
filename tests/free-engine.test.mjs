import assert from 'node:assert/strict';
import test from 'node:test';
import { packs } from '../js/free-data.js';
import { makeRound, examples, sentenceTarget } from '../js/free-engine.js';
import { conjugate } from '../js/conjugate.js';
import { VERBS } from '../js/verbs.js';
import { keyFor } from '../js/stars.js';

function seeded(seed) {
  return () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
}

for (const {id,title,items,groups} of packs) {
  const all = examples(id);
  const byHeadword = new Map(items.map(item=>[item.es,item]));
  test(title+' · coverage, French prompts and contextual book examples', () => {
    assert.equal(byHeadword.size,items.length);
    assert.equal(new Set(items.map(keyFor)).size,items.length);
    assert.ok(items.length >= (id==='run' ? 30 : 20));
    assert.ok(groups.length >= 5);
    assert.ok(new Set(items.map(i=>i.pos)).size>=3);
    assert.equal(new Set(all.map(row=>row.es)).size,all.length);
    assert.equal(new Set(all.map(row=>row.fr)).size,all.length);
    assert.deepEqual(new Set(all.map(row=>row.headword)),new Set(byHeadword.keys()));
    for (const item of items) {
      assert.ok(item.fr && item.example && item.translation && item.tags.includes(title));
      assert.ok(all.some(row=>row.headword===item.es && row.es===item.example &&
        row.fr===item.translation),item.es);
    }
    for (const group of groups) {
      assert.equal(new Set(group.words.map(w=>w[0])).size,group.words.length);
      assert.equal(new Set(group.words.map(w=>w[1])).size,group.words.length);
      assert.ok(group.lines.length>=2);
      assert.ok(new Set(group.lines.map(line=>line.reply)).size>=2);
      assert.ok(group.lines.some(line=>!line.inf));
    }
  });

  test(title+' · every authored combination has one answer and a translated reply',()=>{
    for (const row of all) {
      assert.equal(row.es,row.before+row.answer+row.after);
      assert.ok(row.reply && row.replyFr && row.aim);
      assert.equal(row.options.length,4);
      assert.equal(new Set(row.options).size,4);
      assert.ok(row.options.includes(row.answer));
      for (const text of [row.fr,row.es,row.reply,row.replyFr]) {
        assert.doesNotMatch(text,/@|#|undefined|  /);
      }
      for (const text of [row.fr,row.replyFr]) {
        assert.doesNotMatch(text,/\bde [aeéèêiou]|\bde le |à le /i);
      }
      if (row.inf) {
        const forms = conjugate(VERBS.find(v=>v.inf===row.inf),row.tense);
        assert.equal(row.answer,forms[row.person]);
        assert.ok(row.options.every(option=>forms.includes(option)));
      } else {
        assert.ok(row.options.every(option=>groups.find(g=>g.aim===row.aim).words.some(w=>w[1]===option)));
      }
    }
  });

  test(title+' · five intentions, three words and two verb targets per repeatable round',()=>{
    assert.deepEqual(makeRound(id,seeded(900)),makeRound(id,seeded(900)));
    const random = seeded(75);
    const seen = new Set();
    const slots = new Set();
    for (let i=0;i<600;i++) {
      const round = makeRound(id,random);
      assert.equal(round.length,5);
      assert.equal(new Set(round.map(row=>row.aim)).size,5);
      assert.equal(new Set(round.map(row=>row.headword)).size,5);
      assert.deepEqual(round.map(row=>!!row.inf),[false,true,false,true,false]);
      for (const row of round) {
        seen.add(row.es);
        slots.add(row.options.indexOf(row.answer));
      }
    }
    assert.equal(slots.size,4);
    assert.equal(seen.size,all.length);
  });
}

test('Natural social turns, temporal cues, agreement and French elision',()=>{
  const all = packs.flatMap(p=>examples(p.id));
  const translation = es => all.find(r=>r.es===es)?.fr;
  assert.equal(translation('¿Cómo te encuentro en Strava?'),'Comment je te trouve sur Strava ?');
  assert.equal(translation('¿Corremos a un ritmo suave?'),'On court à une allure tranquille ?');
  assert.equal(translation('Hoy vamos a hacer dos kilómetros.'),'Aujourd’hui, on va faire deux kilomètres.');
  assert.equal(translation('Al escuchar la noticia, sentí miedo.'),'En apprenant la nouvelle, j’ai ressenti de la peur.');
  assert.equal(translation('Mi hermana se siente tranquila.'),'Ma sœur se sent calme.');
  assert.equal(translation('Solo necesito un abrazo.'),'J’ai juste besoin d’un câlin.');
  assert.equal(translation('¿Nos podríamos ver aquí el sábado?'),'On pourrait se retrouver ici samedi ?');
  assert.equal(translation('¿Hace mucho que vives en Montreal?'),'Ça fait longtemps que tu habites à Montréal ?');
  assert.deepEqual(new Set(all.filter(r=>r.inf).map(r=>r.tense)),new Set(['pres','pret','irA','cond','fut']));
  assert.throws(()=>makeRound('invalid'),RangeError);
});

test('allow a spoken subject or an omitted pronoun within an identified frame',()=>{
  const yo={inf:'preferir',person:0,es:'Yo prefiero el café sin azúcar.'};
  assert.equal(sentenceTarget(yo,'Prefiero el café sin azúcar'),'Prefiero el café sin azúcar.');
  assert.equal(sentenceTarget(yo,'Yo prefiero el café sin azúcar'),yo.es);
  const tu={inf:'poder',person:1,es:'¿Me puedes mostrar el ritmo?'};
  assert.equal(sentenceTarget(tu,'Tú me puedes mostrar el ritmo'),'¿Tú me puedes mostrar el ritmo?');
  assert.equal(sentenceTarget(tu,'Yo me puedes mostrar el ritmo'),tu.es);
  const ana={inf:'estar',person:2,es:'Hoy Ana está feliz.'};
  assert.equal(sentenceTarget(ana,'Hoy está feliz'),ana.es);
});
