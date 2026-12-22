import test from 'node:test';
import assert from 'node:assert/strict';
import { competencies } from '../js/competencies.js';
import { uses } from '../js/verb-uses.js';
import { matchTask,recordTask,passed,nextTask,results } from '../js/independent.js';
import { catalogVerbs,resolveVerb } from '../js/verb-roster.js';
import { regularColumns,tableExample,verbPage } from '../js/verb-sheet.js';
import { conjugate,explain,hint } from '../js/conjugate.js';
import { readingGloss } from '../js/gloss.js';
import { load,grade } from '../js/store.js';
import { skillBoard } from '../js/drill.js';
import { verbProgress } from '../js/verb-progress.js';

test('all catalog verbs teach all five imperfect forms, including exceptional models',()=>{
  for(const [inf,forms] of Object.entries({
    hablar:'hablaba hablabas hablaba hablábamos hablaban',
    comer:'comía comías comía comíamos comían',
    vivir:'vivía vivías vivía vivíamos vivían',
    ser:'era eras era éramos eran',
    ir:'iba ibas iba íbamos iban',
    ver:'veía veías veía veíamos veían',
    prever:'preveía preveías preveía preveíamos preveían'
  }))assert.deepEqual(conjugate(resolveVerb(inf),'impf'),forms.split(' '));
  for(const v of catalogVerbs){
    const forms=conjugate(v,'impf');
    assert.equal(forms.length,5);
    assert.equal(verbPage(v.inf,'impf').rows.length,5);
    forms.forEach((form,i)=>{
      assert.ok(explain(v,'impf',i).rule && hint(v,'impf',i));
      const {es,fr}=tableExample(v.inf,'impf',i);
      assert.ok(es.toLowerCase().includes(form) && fr && !fr.includes('undefined'),v.inf+' '+i);
    });
  }
  assert.deepEqual(regularColumns('impf').map(c=>c.groups),[['-AR'],['-ER','-IR']]);
  for(const [v,i,fr] of [['comer',0,'Je mangeais'],['comer',3,'Nous mangions'],['ir',0,'J’allais'],['correr',0,'Je courais'],['ver',0,'Je voyais']]){
    assert.ok(tableExample(v,'impf',i).fr.startsWith(fr));
  }
});
test('imperfect has its own grades, cells and three exceptions',()=>{
  const st=load(),board=skillBoard(st);
  assert.deepEqual([...board.keys()].filter(id=>id.endsWith('|impf')).sort(),
    ['-ar|impf','-er|impf','-ir|impf','ir|impf','ser|impf','ver|impf']);
  grade(st,'hablar|pret|1',3);
  assert.equal(verbProgress(st)('hablar','impf',1).seen,false);
  grade(st,'hablar|impf|1',3);
  assert.ok(verbProgress(st)('hablar','impf',1).seen);
});
test('French translations distinguish a gerund in context from a present form',()=>{
  const gloss=(word,before)=>readingGloss({word,before}).lines.join(' ');
  assert.match(gloss('estudiando','Estoy'),/train d’étudier/);
  assert.match(gloss('estudiando','Llevo dos horas'),/depuis/);
  assert.match(gloss('enviando','Estoy'),/envoyer.*gérondif/);
  assert.match(gloss('entiendo','Yo'),/comprends.*présent/);
  assert.match(gloss('muñeca','Me duele la'),/poignet/);
  assert.match(gloss('seca','Tengo la garganta'),/sèche/);
});
test('each band has five activities, eight areas, bilingual examples and stable IDs',()=>{
  const forms=uses.flatMap(u=>u.tasks),all=[...forms,...competencies];
  assert.equal(new Set(all.map(t=>t.id)).size,all.length);
  for(const [band,size] of [['A1',26],['A2',25],['B1',10]]){
    const tasks=competencies.filter(t=>t.band===band);
    assert.equal(tasks.length,size);
    assert.equal(new Set(tasks.map(t=>t.area)).size,8);
    for(const skill of ['listen','read','interact','speak','write']){
      assert.ok(tasks.filter(t=>t.skill===skill).length>=2);
    }
    for(const t of tasks){
      assert.ok(t.task && t.check && t.title && t.model && t.solution);
      if(t.input || ['listen','read','interact'].includes(t.skill))assert.ok(t.input && t.translation);
    }
  }
  assert.deepEqual([...new Set(uses.map(u=>u.level))],[1,2,3]);
  for(const u of uses){
    assert.ok(u.fr && u.es && u.name && u.title && u.rule && u.tasks.length>=4);
    for(const t of u.tasks)assert.equal(t.input.replace('___',t.model),t.solution);
  }
  for(const t of all)for(const answer of [t.model,...t.alternatives])assert.equal(matchTask(t,answer),'exact',t.id);
  assert.equal(matchTask(competencies[0],'Sa soeur !'),'exact');
  assert.equal(matchTask({model:'íbamos',alternatives:[]},'ibamos'),'accent');
  assert.equal(matchTask({model:'año',alternatives:[]},'ano'),'compare');
});
test('assistance and self checks remain separate from solo corrections and grades',()=>{
  const st=load(),[a,b]=competencies;
  recordTask(st,a.id,'help',1);
  assert.equal(passed(st,a.id),false);
  assert.equal(nextTask(st,[a,b]),b);
  recordTask(st,b.id,'self',2);
  assert.equal(nextTask(st,[a,b]),a);
  assert.equal(results(st,b.id).solo,0);
  recordTask(st,a.id,'solo',3);
  assert.ok(passed(st,a.id));
  recordTask(st,a.id,'again',4);
  assert.ok(!passed(st,a.id));
  assert.equal(results(st,a.id).solo,1);
  assert.deepEqual(st.items,{});
});
test('objectives identify Colombian names without crediting unrelated words',()=>{
  assert.match(readingGloss({word:'Pasto',before:'Vivo en '}).lines[0],/Colombie/);
  assert.equal(readingGloss({word:'Pasto',before:'Vivo en '}).card,undefined);
  assert.match(readingGloss({word:'envíenle'}).lines.join(),/envoyez-lui/);
  assert.match(readingGloss({word:'cambiarlo'}).lines.join(),/changer/);
  assert.match(readingGloss({word:'tengan'}).lines.join(),/avoir|aient/);
});
