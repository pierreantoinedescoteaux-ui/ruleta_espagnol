import test from 'node:test';
import assert from 'node:assert/strict';
import { SUBJECTS, TENSES } from '../js/verbs.js';
import { conjugate } from '../js/conjugate.js';
import { catalogVerbs, formCue, verbSense } from '../js/verb-roster.js';
import { tableExample } from '../js/verb-sheet.js';
import { filteredLines } from '../js/group-practice.js';
import { matchesSpeech } from '../js/spoken.js';
import { keyFor } from '../js/stars.js';

const tenses=Object.keys(TENSES);
const nounVerbs=['costar','doler'];

test('every catalog prompt has bilingual context or an explicit rare-form note',()=>{
  for(const v of catalogVerbs)for(const tense of tenses){
    const forms=conjugate(v,tense);
    for(const subject of SUBJECTS)for(const variant of [0,1]){
      const form=forms[subject.f];
      const cue=formCue(v,tense,subject,form,variant);
      assert.equal(cue.es.toLowerCase(),(cue.before+form+cue.after).toLowerCase());
      assert.ok(matchesSpeech(cue.es,{subject,form,cue},true),cue.es);
      assert.doesNotMatch(cue.es+cue.fr,/undefined|null/);
      if(nounVerbs.includes(v.inf) && ![2,4].includes(subject.f)){
        assert.equal(cue.after,'');
        assert.match(cue.fr,/Forme rare/);
        assert.match(cue.fr,v.inf==='costar'?/¿Cuánto cuesta\?/:/Me duele la cabeza/);
      }else{
        assert.ok(cue.after && cue.fr, v.inf+' '+tense+' '+subject.s);
        const [es,fr]=cue.vocabulary.split(' = ');
        assert.ok(cue.es.includes(es) && cue.fr.includes(fr),cue.es);
      }
    }
  }
});

test('only noun-governed forms enter sentence practice, two situations per number and tense',()=>{
  for(const inf of nounVerbs){
    const card=verbSense({},catalogVerbs.find(v=>v.inf===inf));
    const rows=filteredLines(null,[card],tenses);
    assert.equal(new Set(rows.map(r=>r.es)).size,tenses.length*4);
    for(const row of rows){
      assert.equal(row.sense,keyFor(card));
      assert.ok([2,4].includes(row.person));
      assert.equal(row.before+row.answer+row.after,row.es);
    }
    for(const tense of tenses)for(const person of [2,4]){
      const pair=rows.filter(r=>r.tense===tense && r.person===person);
      assert.equal(pair.length,2);
      const {es,fr}=pair[0];
      assert.deepEqual(tableExample(inf,tense,person===2?'usted':'ustedes'),{es,fr});
    }
  }
});

test('prices agree with purchases and French pain expressions keep the experiencer',()=>{
  for(const [inf,tense,person,es,fr] of [
    ['costar','pres',2,'¿Cuánto cuesta el desayuno?','Combien coûte le petit-déjeuner ?'],
    ['costar','pret',4,'¿Cuánto costaron dos cafés?','Combien ont coûté deux cafés ?'],
    ['costar','cond',4,'¿Cuánto costarían dos cafés?','Combien coûteraient deux cafés ?'],
    ['doler','pres',2,'Me duele la cabeza.','J’ai mal à la tête.'],
    ['doler','irA',4,'Me van a doler las piernas.','Je vais avoir mal aux jambes.'],
    ['doler','fut',4,'Me dolerán las piernas.','J’aurai mal aux jambes.'],
  ])assert.deepEqual(tableExample(inf,tense,person),{es,fr});
});

test('a different private meaning does not borrow the price example',()=>{
  const card={id:'mine-123456',es:'costar',pos:'Verbe',fr:'demander un effort'};
  const cue=tableExample('costar','pres',2,card);
  assert.equal(cue.es,'él cuesta');
  assert.match(cue.fr,/demander un effort/);
  assert.deepEqual(filteredLines(null,[card],tenses),[]);
});

test('a bare form or usage note never becomes an invented yesterday sentence',()=>{
  const rare=tableExample('costar','pret',3);
  assert.equal(rare.es,'nosotros costamos');
  assert.match(rare.fr,/^Forme rare/);
  const bare=tableExample('hervir','pret',3,{pos:'Verbe',fr:'bouillir'});
  assert.equal(bare.es,'nosotros hervimos');
  assert.doesNotMatch(bare.fr,/Hier/);
  assert.equal(tableExample('hablar','pret',3).es,'Ayer hablamos español.');
});
