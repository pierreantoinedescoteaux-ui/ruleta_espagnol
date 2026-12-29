import test from 'node:test';
import assert from 'node:assert/strict';
import {repairVariants,repairFamily,repairContrasts} from '../js/repair-variants.js';
import {repairModel,validRepairs} from '../js/repairs.js';
import {uniqueCards} from '../js/catalog.js';

const normalize=s=>s.normalize().toLowerCase();
const letters=s=>normalize(s).match(/\p{L}+/gu) || [];
const example=es=>{
  const card=uniqueCards.find(c=>c.es===es);
  return {cue:card.example.replace(new RegExp('(?<!\\p{L})'+es+'(?!\\p{L})','iu'),'___'),
    target:es,fr:card.translation};
};
function verify(row,min=1){
  const original=structuredClone(row);
  const variants=repairVariants(row);
  assert.deepEqual(row,original);
  assert.ok(variants.length>=min,JSON.stringify(row));
  const seen=new Set([letters(repairModel(row)).join(' ')]);
  for(const item of variants){
    assert.deepEqual(Object.keys(item).sort(),['cue','fr','target']);
    assert.ok(validRepairs([item]) && item.fr);
    assert.equal(normalize(item.target),normalize(row.target));
    assert.ok(!letters(item.cue).includes(normalize(row.target)));
    const key=letters(repairModel(item)).join(' ');
    assert.ok(!seen.has(key),key);
    seen.add(key);
    assert.equal(repairFamily(item),repairFamily(row));
  }
  assert.deepEqual(variants,repairVariants(row));
  return variants;
}

test('clock repair transfers quarters across hours and direction, including one o’clock',()=>{
  const row={target:'cuarto',cue:'Son las tres y ___.',fr:'Il est trois heures et quart.'};
  const variants=verify(row,4);
  assert.deepEqual(variants[0],{target:'cuarto',cue:'Son las cinco y ___.',fr:'Il est cinq heures et quart.'});
  assert.ok(variants.some(c=>c.cue.includes('menos ___') && c.fr.endsWith('moins le quart.')));
  assert.ok(variants.some(c=>c.cue==='Es la una y ___.' && c.fr==='Il est une heure et quart.'));
  assert.ok(variants.every(c=>/^(?:Es la una|Son las \p{L}+) (?:menos|y) ___\.$/u.test(c.cue)));
  variants[0].fr='x';
  assert.notEqual(repairVariants(row)[0].fr,'x');
  for(const row of [{target:'media',cue:'Son las cinco y ___.'},{target:'punto',cue:'Es la una en ___.'},
    {target:'cuarto',cue:'Nos vemos a la una menos ___.'},{target:'tres',cue:'Son las ___.'}]){
    assert.equal(repairFamily(row),'clock');
    verify(row,2);
  }
});

test('hour articles and appointment articles stay in their own constructions',()=>{
  for(const [cue,target,cross] of [
    ['Son ___ cinco.','las','Es ___ una.'],['Nos vemos a ___ cinco.','las','Nos vemos a ___ una.'],
    ['Es ___ una menos cuarto.','la','Son ___ cinco y cuarto.']
  ]){
    const row={cue,target};
    const frame=cue.startsWith('Nos')?/a ___/u:target==='las'?/son ___/iu:/es ___ una/iu;
    assert.ok(verify(row,3).every(c=>frame.test(c.cue)));
    const contrasts=repairContrasts(row);
    assert.ok(contrasts.some(c=>c.cue===cross));
    assert.ok(contrasts.every(c=>c.target!==target && repairFamily(c)==='clock'));
  }
  assert.notEqual(repairFamily({cue:'Son ___ dos hermanas.',target:'las'}),'clock');
  const room={cue:'El ___ de Ana tiene dos ventanas.',target:'cuarto',fr:'La chambre d’Ana a deux fenêtres.'};
  assert.ok(verify(room).every(c=>c.fr.includes('chambre')));
});

test('keep the noun on gender recovery and use separate, properly agreed contrasts',()=>{
  for(const [target,noun,other] of [['la','bicicleta','las'],['las','pesas','la'],['el','parque','los'],
    ['los','zapatos','el'],['unas','galletas','una'],['unos','libros','un']]){
    const row={cue:'___ '+noun,target};
    assert.equal(repairFamily(row),'article');
    assert.ok(verify(row).every(v=>v.cue.includes('___ '+noun)));
    const contrasts=repairContrasts(row);
    assert.equal(contrasts[0].target.toLowerCase(),other);
    assert.ok(contrasts.every(c=>normalize(c.target)!==target && repairFamily(c)==='article'));
  }
  assert.ok(verify({cue:'___ entrada',target:'la',fr:'le billet d’entrée'}).every(c=>c.fr.includes('billet')));
  for(const row of [{cue:'Él ___ firma.',target:'la'},{cue:'Ella ___ ve.',target:'la'},{cue:'Se ___ doy.',target:'las'},
    {cue:'___ bicicleta',target:'el'},{cue:'___ nombreprivado',target:'la'}]){
    assert.deepEqual(repairContrasts(row),[]);
    assert.deepEqual(repairVariants(row),[]);
  }
});

test('destination, future, location and transport do not share a recovery pool',()=>{
  const destination={cue:'Yo voy ___ la escuela.',target:'a'};
  assert.equal(repairFamily(destination),'preposition');
  const routes=verify(destination,3);
  assert.ok(routes[0].cue.length<26);
  assert.ok(routes.every(c=>!c.cue.includes('___ correr')));
  assert.ok(repairContrasts(destination).some(c=>c.target==='al'));
  assert.ok(repairContrasts(destination).some(c=>c.target==='en'));
  const plans=verify({cue:'Voy ___ correr.',target:'a'},3);
  assert.ok(plans.every(c=>!routes.some(r=>r.cue===c.cue)));
  const location=verify({cue:'Estoy ___ Cali.',target:'en'},3);
  const transport=verify({cue:'Voy ___ bicicleta.',target:'en'},2);
  assert.ok(transport.every(c=>!location.some(r=>r.cue===c.cue)));
  assert.deepEqual(repairVariants({cue:'Veo ___ María.',target:'a'}),[]);
});

test('por as a cause contrasts with purpose, never with thanks or the route',()=>{
  const row=example('por');
  const cause=verify(row,2);
  assert.ok(cause.every(c=>c.fr.includes('à cause d')));
  const purpose=example('para');
  verify(purpose,2);
  assert.ok(repairContrasts(row).every(c=>c.target==='para'));
  assert.ok(repairContrasts(purpose).every(c=>c.target==='por' && c.fr.includes('à cause d')));
  assert.ok(repairContrasts(row).length && repairContrasts(purpose).length);
  assert.ok(verify({cue:'Corro ___ el parque.',target:'por'}).every(c=>!c.fr.includes('à cause d')));
  assert.ok(verify({cue:'Gracias ___ tu ayuda.',target:'por'}).every(c=>/merci/iu.test(c.fr)));
  assert.ok(verify({cue:'Tomo café ___ leche.',target:'con'}).every(c=>!c.cue.includes('amigos')));
  for(const prep of ['desde','hasta','entre','hacia','con','sin','a','en'])verify(example(prep));
});

test('French and the local sense bind content words across topics',()=>{
  for(const [cue,target,fr,expected] of [
    ['¿Está libre esta ___?','máquina','Cette machine est libre ?',/machine(?! à laver)/u],
    ['Me gusta el ___.','café','J’aime le café.',/café/u],
    ['Te espero en el ___ del parque.','banco','Je t’attends sur le banc du parc.',/banc/u],
    ['Me duele la ___.','rodilla','J’ai mal au genou.',/genou/u],
    ['Voy a entrenar ___.','hoy','Je vais m’entraîner aujourd’hui.',/aujourd’hui/iu],
    ['Corro con el ___ de Cali.','club','Je cours avec le club de Cali.',/club/u]
  ]){
    const rows=verify({cue,target,fr});
    assert.ok(rows.every(c=>expected.test(c.fr)),target);
    if(target==='café')assert.ok(rows.every(c=>!/(?:en un|en el|ir a un) ___|___ sigue abierto/u.test(c.cue)));
  }
  const venue={cue:'Trabajo en un ___.',target:'café',fr:'Je travaille dans un café.'};
  assert.ok(verify(venue).every(c=>!c.cue.includes('vainilla')));
  assert.deepEqual(repairVariants({cue:'Necesito un ___.',target:'mango',fr:'Il me faut un manche.'}),[]);
  assert.deepEqual(repairVariants({cue:'Veo la ___.',target:'muñeca',fr:'Je vois la poupée.'}),[]);
});

test('malformed or unsupported sources never acquire an invented answer',()=>{
  for(const row of [null,{}, {cue:'___',target:'___'}, {cue:'Voy ___ ___',target:'a'},
    {cue:'Son las tres y ___s',target:'cuarto'}, {cue:'___',target:'café'},
    {cue:'___ palabra',target:'la',fr:{}}, {cue:'Voy ___',target:'CASA'}]){
    assert.deepEqual(repairVariants(row),[]);
    assert.deepEqual(repairContrasts(row),[]);
  }
});
