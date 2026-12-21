import test from 'node:test';
import assert from 'node:assert/strict';
import { VERBS, SUBJECTS } from '../js/verbs.js';
import { conjugate } from '../js/conjugate.js';
import { example } from '../js/sentences.js';
import { topics } from '../js/catalog.js';
import { metadata, collections } from '../js/taxonomy.js';

const added = 'terminar cambiar lavar limpiar vender recibir subir bajar cerrar entrar responder ganar gastar arreglar olvidar enseñar enviar compartir regresar devolver'.split(' ');
const byName = new Map(VERBS.map(v=>[v.inf,v]));

test('day-to-day verbs are searchable as verbs with a topic, preserving earlier roulette order',()=>{
  assert.deepEqual(VERBS.slice(68,68+added.length).map(v=>v.inf),added);
  for (const inf of added) {
    const card=topics[7].items.find(c=>c.es===inf);
    assert.equal(metadata(card).pos,'Verbe',inf);
    assert.notEqual(metadata(card).category,'Autres mots',inf);
  }
  const movement=collections.find(g=>g.id==='mouvement');
  for(const inf of ['subir','bajar','entrar','regresar'])assert.ok(movement.items.some(c=>c.es===inf));
});

test('stem changes and stressed í stay specific to the person and tense',()=>{
  for (const [inf,pres,pret] of [
    ['cerrar','cierro cierras cierra cerramos cierran','cerré cerraste cerró cerramos cerraron'],
    ['devolver','devuelvo devuelves devuelve devolvemos devuelven','devolví devolviste devolvió devolvimos devolvieron'],
    ['enviar','envío envías envía enviamos envían','envié enviaste envió enviamos enviaron'],
  ]) {
    assert.equal(conjugate(byName.get(inf),'pres').join(' '),pres);
    assert.equal(conjugate(byName.get(inf),'pret').join(' '),pret);
  }
});

test('French examples preserve movement agreement, elision, spelling and irregular stems',()=>{
  for(const [inf,tense,s,variant,expected] of [
    ['subir','pret','ellas',0,'Elles sont montées dans le bus.'],
    ['bajar','pret','ella',0,'Elle est descendue du bus.'],
    ['entrar','pret','ellos',0,'Ils sont entrés dans la salle de sport.'],
    ['regresar','pret','ustedes',1,'Vous êtes rentrés à l’hôtel ?'],
    ['cambiar','pres','nosotros',1,'Nous changeons de table.'],
    ['compartir','pres','nosotros',1,'Nous partageons une arepa.'],
    ['enseñar','pres','yo',0,'J’enseigne l’espagnol.'],
    ['enviar','fut','yo',0,'J’enverrai une photo.'],
    ['limpiar','cond','tú',0,'Tu nettoierais la cuisine ?'],
    ['recibir','cond','usted',0,'Vous recevriez un message ?'],
    ['responder','irA','nosotros',1,'Nous allons répondre à la question.'],
  ]){
    const v=byName.get(inf);
    const subject=SUBJECTS.find(p=>p.s===s);
    assert.equal(example(v,tense,subject,conjugate(v,tense)[subject.f],variant).fr,expected);
  }
});
