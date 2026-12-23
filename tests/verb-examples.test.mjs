import test from 'node:test';
import assert from 'node:assert/strict';
import { SUBJECTS, TENSES } from '../js/verbs.js';
import { conjugate } from '../js/conjugate.js';
import { catalogVerbs, formCue, verbSense, resolveVerb } from '../js/verb-roster.js';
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

test('new everyday entries use reviewed forms, French agreements and meaningful word cues',()=>{
  for(const [inf,tense,s,variant,es,fr,gloss] of [
    ['cruzar','pret','yo',0,'Crucé la calle.','J’ai traversé la rue.'],
    ['practicar','pret','yo',0,'Practiqué español.','J’ai pratiqué l’espagnol.'],
    ['regalar','pret','ella',1,'Ella regaló flores.','Elle a offert des fleurs.'],
    ['nacer','pret','ellas',0,'Ellas nacieron en Bogotá.','Elles sont nées à Bogotá.'],
    ['repetir','pret','él',1,'Él repitió el número.','Il a répété le numéro.'],
    ['aprobar','pres','tú',0,'¿Apruebas el examen?','Tu réussis l’examen ?'],
    ['morir','pret','ella',1,'Ella murió en la última escena.','Elle est morte dans la dernière scène.'],
    ['morir','cond','yo',0,'Moriría al final del juego.','Je mourrais à la fin du jeu.'],
    ['desayunar','pret','yo',0,'Desayuné en casa.','J’ai pris le petit-déjeuner à la maison.','en casa = à la maison'],
    ['merendar','pres','yo',1,'Meriendo a las cuatro.','Je prends un goûter à quatre heures.','a las cuatro = à quatre heures'],
    ['pesar','fut','tú',1,'¿Pesarás la maleta?','Tu pèseras la valise ?'],
    ['andar','pret','él',0,'Él anduvo por la ciudad.','Il a marché en ville.'],
    ['coger','pres','yo',0,'Cojo el metro en Madrid.','Je prends le métro à Madrid.'],
    ['pasear','pret','ellas',1,'Ellas pasearon por la playa.','Elles se sont promenées sur la plage.'],
    ['esquiar','pres','yo',1,'Esquío con amigos.','Je skie avec des amis.'],
    ['pintar','impf','nosotros',0,'Pintábamos la pared.','Nous peignions le mur.'],
    ['encantar','pres','él',0,'Me encanta el chocolate.','J’adore le chocolat.'],
    ['encantar','irA','ellas',1,'Me van a encantar los gatos.','Je vais adorer les chats.'],
    ['encantar','irA','yo',0,'Le voy a encantar al público.','Le public va m’adorer.'],
    ['encantar','pres','tú',1,'Les encantas a los niños.','Les enfants t’adorent.'],
    ['encantar','pret','nosotros',0,'Le encantamos al público.','Le public nous a adorés.'],
  ]){
    const v=catalogVerbs.find(v=>v.inf===inf);
    const subject=SUBJECTS.find(p=>p.s===s);
    const cue=formCue(v,tense,subject,conjugate(v,tense)[subject.f],variant);
    assert.equal(cue.es,es);
    assert.equal(cue.fr,fr);
    if(gloss)assert.equal(cue.vocabulary,gloss);
  }
});

test('reviewed additions keep their own credit when matching private cards exist',()=>{
  const v=catalogVerbs.find(v=>v.inf==='pesar');
  const canonical=verbSense({},v);
  const copy={pos:'Verbe',es:'pesar',fr:v.fr,id:'mine-123456'};
  const st={notebook:{cards:[copy]}};
  assert.equal(verbSense(st,v),canonical);
  assert.equal(verbSense(st,resolveVerb('pesar',canonical)),canonical);
  assert.equal(verbSense(st,resolveVerb('pesar',copy)),copy);
  const different={...copy,fr:'être lourd à supporter'};
  assert.equal(tableExample('pesar','pres',0,different).es,'yo peso');
  assert.deepEqual(filteredLines(null,[different],tenses),[]);
});

test('growth and messages keep French and Spanish tense cues together',()=>{
  for(const [inf,t,p,es,fr] of [
    ['crecer','pres',0,'Crezco en Colombia.','Je grandis en Colombie.'],
    ['crecer','impf',3,'Crecíamos en Colombia.','Nous grandissions en Colombie.'],
    ['chatear','pret',0,'Chateé con amigos.','J’ai discuté en ligne avec des amis.'],
    ['chatear','irA',3,'Vamos a chatear con amigos.','Nous allons discuter en ligne avec des amis.'],
  ])assert.deepEqual(tableExample(inf,t,p),{es,fr});
});
