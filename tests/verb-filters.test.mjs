import test from 'node:test';
import assert from 'node:assert/strict';
import { VERBS, TENSES } from '../js/verbs.js';
import { verbPage } from '../js/verb-sheet.js';
import { mountVerbFilters } from '../js/verb-filters.js';
import { uniqueCards } from '../js/catalog.js';

const selectors = (items,initial) => mountVerbFilters(null,items,null,initial);
const filtered = (items,initial) => selectors(items,initial).filter().map(item=>item.es);
const cards = (...words)=>words.map(es=>({es}));

test('every pattern agrees with the table at that tense and across all conjugated tenses',()=>{
  const items = [...VERBS.map(v=>({es:v.inf})),{es:'entrenar'}];
  const tenses = Object.keys(TENSES).filter(t=>t!=='irA');
  for (const tense of ['',...tenses]) {
    const irregular = items.filter(({es})=>(tense?[tense]:tenses).some(t=>verbPage(es,t).pattern==='Irrégulier'));
    assert.deepEqual(selectors(items,{pattern:'irregular',tense}).filter(),irregular);
    assert.deepEqual(selectors(items,{pattern:'regular',tense}).filter(),items.filter(v=>!irregular.includes(v)));
  }
});

test('spelling changes stay regular and a present-tense pattern can change in the past',()=>{
  const items = cards('buscar','leer','llegar','pagar','entrenar');
  assert.deepEqual(filtered(items,{pattern:'regular',tense:'pret'}),['buscar','llegar','pagar','entrenar']);
  assert.deepEqual(filtered(items,{pattern:'irregular',tense:'pres'}),[]);
  assert.deepEqual(filtered(items,{pattern:'irregular'}),['leer']);
});

test('the -IR family includes ir and oír, never tests for the exact verb ir',()=>{
  const items = cards('ir','oír','tener','vivir','pedir','ser','hablar');
  assert.deepEqual(filtered(items,{ending:'-IR'}),['ir','oír','vivir','pedir']);
  assert.deepEqual(filtered(items,{ending:'-IR',pattern:'regular'}),['vivir']);
  assert.deepEqual(filtered(items,{ending:'-IR',pattern:'irregular',tense:'fut'}),[]);
  assert.deepEqual(filtered(items,{ending:'-ER',pattern:'irregular',tense:'fut'}),['tener']);
});

test('unknown tables never count as regular, yet explicit infinitives can match endings',()=>{
  const items = [...cards('organizar','asistir a','el taller','haría'),{es:'atreverse',pos:'Verbe'},
    {es:'cantar',pos:'Nom'},{es:'llegar a tiempo',pos:'Expression'}];
  assert.deepEqual(filtered(items,{ending:'-AR'}),['organizar']);
  assert.deepEqual(filtered(items,{ending:'-ER'}),['atreverse']);
  assert.deepEqual(filtered(items,{ending:'-IR'}),['asistir a']);
  assert.deepEqual(filtered(items,{pattern:'regular'}),['organizar']);
  assert.deepEqual(filtered(items,{tense:'pres'}),['organizar']);
  assert.deepEqual(filtered(items,{pattern:'irregular'}),[]);
  const unsupported=[{es:'zqzxar',pos:'Verbe'}];
  assert.deepEqual(filtered(unsupported,{ending:'-AR'}),['zqzxar']);
  assert.deepEqual(filtered(unsupported,{pattern:'regular'}),[]);
});

test('inactive filters preserve mixed lists and selection works on a second subset',()=>{
  const off = selectors(uniqueCards,{ending:'ir',tense:'irA',pattern:'bogus'});
  assert.equal(off.active(),false);
  assert.equal(off.filter(),uniqueCards);
  const ui = selectors(uniqueCards,{ending:'-AR'});
  assert.equal(ui.active(),true);
  const subset = cards('el café','hablar','ir');
  assert.deepEqual(ui.filter(subset),[subset[1]]);
  const copy = ui.state();
  copy.ending = '-ER';
  assert.equal(ui.state().ending,'-AR');
});

test('mounted controls reflect initial state and send snapshots only after changes',()=>{
  const doc={createElement:()=>({dataset:{},children:[],append(child){this.children.push(child)},setAttribute(){}})};
  const host = {...doc.createElement(),ownerDocument:doc};
  const events = [];
  mountVerbFilters(host,cards('la puerta'),()=>events.push('unexpected'));
  assert.equal(host.children.length,0);
  const filters = mountVerbFilters(host,cards('hablar','pagar','pensar'),s=>events.push(s),{ending:'-AR'});
  const [family,pattern,tense] = host.children[0].children;
  assert.equal(family.value,'-AR');
  assert.ok(!tense.children.some(c=>c.value==='irA'));
  assert.equal(events.length,0);
  pattern.value = 'irregular';
  pattern.onchange();
  pattern.onchange();
  assert.deepEqual(events,[{ending:'-AR',pattern:'irregular',tense:''}]);
  assert.deepEqual(filters.filter(),[{es:'pensar'}]);
  tense.value='fut';
  tense.onchange();
  assert.deepEqual(filters.filter(),[]);
  assert.equal(events[0].tense,'');
});
