import test from 'node:test';
import assert from 'node:assert/strict';
import { places } from '../js/catalog.js';
import { application, guidance, readPlace, slugs } from '../js/lesson.js';
import { units } from '../js/course.js';

test('each application reuses a target and distractors from this goal', () => {
  assert.equal(places.length,slugs.length);
  for (const [i,place] of places.entries()) {
    for (const [j,set] of place.rounds.entries()) {
      const task = application(i,j);
      assert.notEqual(application(i,j,1).es,task.es,set.title);
      for(let n=1;n<=5;n++) {
        const next = application(i,j,n);
        assert.ok(next.options.includes(next.es));
        assert.equal(next.example.toLowerCase(),next.cue.replace('___',next.es).toLowerCase());
      }
      assert.deepEqual(task.options, set.items.map(item => item.es));
      assert.equal(task.options.filter(option=>option===task.es).length,1);
      assert.equal(task.cue.split('___').length,2);
      assert.ok(task.fr && task.example);
      assert.equal(task.example.toLowerCase(),task.cue.replace('___',task.es).toLowerCase());
    }
  }
  assert.equal(application(0,0).example,'Un tinto sin azúcar, por favor.');
  assert.equal(application(1,0).example,'¿Dónde está el paradero?');
});

test('the shortcut resumes the goal within the right venue and handles old backups', () => {
  const settings={'round.cafe':2,'round.gym':1,'round.salsa':-1,'round.bus':99};
  assert.equal(readPlace(settings,'cafe').round,2);
  assert.equal(readPlace(settings,'gym').round,1);
  assert.equal(readPlace(settings,'salsa').round,0);
  assert.equal(readPlace(settings,'bus').round,0);
  assert.equal(readPlace({},'unknown').slug,'cafe');
  assert.equal(readPlace({}).round,0);
});

test('regular guidance fades by family and tense after the matching lesson', () => {
  const st = {items:{}, course:0};
  for (const i of [0,3]) {
    const {tense} = units[i];
    for (const [j,inf] of ['tomar','comer','vivir'].entries()) {
      st.course = i*4+j;
      assert.equal(guidance(st,inf,tense,0),'new');
      st.course++;
      assert.equal(guidance(st,inf,tense,0),'known');
    }
  }
  st.course=1;
  assert.equal(guidance(st,'entrenar','pres',0),'known');
  assert.equal(guidance(st,'tomar','pret',0),'new');
  st.course=24;
  assert.equal(guidance(st,'hacer','pres',0),'exception');
  assert.equal(guidance(st,'hacer','pres',3),'known');
  assert.equal(guidance(st,'llegar','pret',0),'exception');
  assert.equal(guidance(st,'llegar','pret',3),'known');
  assert.equal(guidance(st,'hacer','fut',3),'exception');
  assert.equal(guidance(st,'tomar','cond',0),'new');
});

test('independent practice needs three different person forms across multiple verbs', () => {
  const st={course:0,items:{'hablar|pres|0':{g:3},'hablar|pres|1':{g:3},'hablar|pres|3':{g:3}}};
  const check=()=>guidance(st,'tomar','pres',2);
  assert.equal(check(),'new');
  st.items['bailar|pres|0']={g:2};
  st.items['estar|pres|0']={g:3};
  assert.equal(check(),'new');
  st.items['bailar|pres|0'].g=3;
  assert.equal(check(),'known');
  delete st.items['hablar|pres|3'];
  assert.equal(check(),'new');
  st.items['bailar|pret|3']={g:3};
  st.items['vivir|pres|3']={g:3};
  assert.equal(check(),'new');
});

test('jumping to a past tense family fades help only for that family', () => {
  const st={course:0,coursePassed:[13,23],items:{}};
  assert.equal(guidance(st,'comer','pret',0),'known');
  assert.equal(guidance(st,'comer','pres',0),'new');
  assert.equal(guidance(st,'tomar','pret',0),'new');
  assert.equal(guidance(st,'tomar','fut',0),'new');
});
