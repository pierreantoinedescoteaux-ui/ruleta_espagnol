import test from 'node:test';
import assert from 'node:assert/strict';
import { matchTask, passed, results } from '../js/independent.js';
import { openObjectives } from '../js/independent-ui.js';
import { competencies } from '../js/competencies.js';
import { uses } from '../js/verb-uses.js';
import { verbProgress } from '../js/verb-progress.js';
import { verbPlan } from '../js/verb-prep.js';
import { verbPage } from '../js/verb-sheet.js';
import { grade, load } from '../js/store.js';

const forms=uses.flatMap(u=>u.tasks);
const use=id=>forms.find(t=>t.id==='uso-'+id);

test('Spanish objectives forgive omitted acute accents only, even with punctuation or decomposed letters',()=>{
  const past=use('pret-hablar');
  assert.equal(matchTask(past,'  ¡HABLE\u0301! '),'exact');
  assert.equal(matchTask(past,'hable.'),'accent');
  for(const wrong of ['háble','hablè','hablë','habló','hablé yo','...']){
    assert.equal(matchTask(past,wrong),'compare',wrong);
  }
  assert.equal(matchTask(use('pres-vivir'),'vivés'),'compare');
  const writing=competencies.find(t=>t.id==='a1-inscription');
  assert.equal(matchTask(writing,writing.model.normalize('NFD')),'exact');
  assert.equal(matchTask(writing,writing.model.replace('años','anos')),'compare');
  assert.equal(matchTask(writing,writing.model.replace('natación','natacíon')),'compare');
  assert.equal(matchTask(writing,writing.model.replace('natación','natacion')),'accent');
  assert.equal(matchTask(competencies[0],'Sa soeur !'),'exact');
});

test('each contextual gap accepts its complete sentence, including reviewed alternatives',()=>{
  for(const t of forms)for(const answer of [t.model,...t.alternatives]){
    const line=t.input.replace('___',answer);
    assert.equal(matchTask(t,line.toUpperCase().normalize('NFD')),'exact',line);
  }
  const task=use('impf-ir');
  assert.equal(matchTask(task,'¡Nosotros ibamos a pie!'),'accent');
  for(const wrong of ['Ellos íbamos a pie','Nosotros íbamos','Nosotros ibámos a pie','Nosotros vamos a pie']){
    assert.equal(matchTask(task,wrong),'compare',wrong);
  }
});

// Exercise the same button callbacks as the dialog without a browser or a learner save.
function objectives(t,st){
  const createElement=tag=>({
    tag,children:[],dataset:{},value:'',
    append(...children){this.children.push(...children)},
    replaceChildren(...children){this.children=children},
    remove(){},setAttribute(){},showModal(){},scrollIntoView(){},addEventListener(){},
    click(){if(!this.disabled)this.onclick()}
  });
  const body=createElement('body');
  const updates=[];
  globalThis.document=Object.assign(new EventTarget(),{body,createElement});
  document.addEventListener('wordschange',()=>updates.push(st.streak));
  t.after(()=>{delete globalThis.document});
  openObjectives(st);
  const nodes=n=>[n,...n.children.flatMap(nodes)];
  return {
    updates,
    find:fn=>nodes(body).find(fn),
    press:label=>nodes(body).find(n=>n.textContent===label).click(),
    type(text){
      const input=nodes(body).find(n=>n.tag==='input'||n.tag==='textarea');
      input.value=text;
      input.oninput();
    }
  };
}

test('punctuation cannot enable a written self-award, but numbers are valid responses',t=>{
  const ui=objectives(t,load());
  ui.find(n=>n.className==='start').click();
  for(const answer of ['  ', '¿?!', '…', '😀']){
    ui.type(answer);
    assert.ok(ui.find(n=>n.textContent==='Vérifier').disabled,answer);
  }
  ui.type('3');
  assert.ok(!ui.find(n=>n.textContent==='Vérifier').disabled);
});

test('copying a revealed objective on immediate retry gives neither solo nor context credit',t=>{
  const st=load(),ui=objectives(t,st);
  st.settings.learningGoal={type:'level',band:'A1',by:'2099-12-31'};
  const task=competencies.find(t=>t.id==='a1-eau');
  ui.find(n=>n.children.some(c=>c.textContent==='Échanger')).click();
  ui.find(n=>n.dataset.item===task.id).click();
  ui.press('Voir un exemple');
  ui.press('Réessayer');
  ui.type(task.model);
  ui.press('Vérifier');
  const row=results(st,task.id);
  assert.equal(row.solo,0);
  assert.equal(row.help,2);
  assert.deepEqual(ui.updates,[0,0]);
  assert.equal(st.settings.objectives[task.id].firstPass,undefined);
  assert.ok(!passed(st,task.id));
  assert.deepEqual(st.evidence,{});
  assert.ok(!JSON.stringify(st).includes(task.model));
});

test('feedback preserves the chosen subjunctive variant when correcting an omitted acute',t=>{
  const st=load(),ui=objectives(t,st);
  ui.press('Verbes en contexte  ›');
  ui.find(n=>n.dataset.use==='hypothesis').click();
  ui.find(n=>n.className==='start').click();
  for(const answer of ['tuviese','pudieses','viviesemos']){
    ui.type(answer);
    ui.press('Vérifier');
    const expected=answer==='viviesemos'?'viviésemos':answer;
    const result=ui.find(n=>n.className==='comparison');
    assert.ok(result.children.some(c=>c.lang==='es' && c.textContent.includes(expected)),answer);
    if(answer!=='viviesemos')ui.press('Suivant  ›');
  }
});

test('private imperfect endings transfer by family while a ver derivative keeps its own five forms',()=>{
  const st=load();
  st.notebook.cards=[{pos:'Verbe',es:'prever',fr:'prévoir'},{pos:'Verbe',es:'sonreír',fr:'sourire'}];
  const forms=inf=>verbPage(inf,'impf').rows.map(r=>r.prefix+r.mark+r.suffix);
  assert.deepEqual(forms('prever'),['preveía','preveías','preveía','preveíamos','preveían']);
  assert.deepEqual(forms('sonreír'),['sonreía','sonreías','sonreía','sonreíamos','sonreían']);
  grade(st,'prever|impf|3',3);
  grade(st,'sonreír|impf|3',3);
  grade(st,'vivir|impf|3',2,{assisted:true});
  const read=verbProgress(st);
  assert.equal(read('vivir','impf',3).people[3].state,'recalled');
  assert.equal(read('correr','impf',3).seen,false);
  assert.equal(read('ver','impf',3).seen,false);
  assert.equal(read('sonreír','pret',3).seen,false);
  const formsInTopic=st.notebook.cards.map(card=>({card,inf:card.es,tense:'impf',person:3}));
  const rows=verbPlan(st,formsInTopic).rows;
  assert.deepEqual(rows.map(r=>r.id),['-ir|impf','prever|impf']);
  assert.ok(rows.every(r=>r.state==='recalled'));
});
