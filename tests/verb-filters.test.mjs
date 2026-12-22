import test from 'node:test';
import assert from 'node:assert/strict';
import { VERBS, TENSES } from '../js/verbs.js';
import { verbPage } from '../js/verb-sheet.js';
import { mountVerbFilters, multiSelect } from '../js/verb-filters.js';
import { places, uniqueCards } from '../js/catalog.js';
import { goalCards } from '../js/contexts.js';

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

function documentStub(){
  const doc={createElement:tag=>({
    tag,dataset:{},children:[],attributes:{},ownerDocument:doc,
    append(...nodes){
      for(const child of nodes)if(typeof child==='object'){
        child.parent=this;
        if(!this.children.includes(child))this.children.push(child);
      }
    },
    after(node){this.parent.append(node)},
    setAttribute(key,value){this.attributes[key]=value},
    getAttribute(key){return this.attributes[key]},
    showModal(){this.open=true},close(){this.open=false},
  })};
  doc.body=doc.createElement('body');
  return doc;
}

test('mounted controls reflect initial state and send snapshots only after changes',()=>{
  const doc=documentStub();
  const host = {...doc.createElement(),ownerDocument:doc};
  const events = [];
  mountVerbFilters(host,cards('la puerta'),()=>events.push('unexpected'));
  assert.equal(host.children.length,0);
  const filters = mountVerbFilters(host,cards('hablar','pagar','pensar'),s=>events.push(s),{ending:'-AR'});
  const [family,open,pattern,,tense] = host.children[0].children;
  assert.ok(family.hidden && pattern.hidden && tense.hidden);
  assert.equal(open.textContent,'-AR');
  assert.equal(open.dataset.for,'ending');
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

test('one tap opens real checkboxes, cancellation discards edits and required filters cannot become empty',()=>{
  const doc=documentStub(),field=doc.createElement('select'), events=[];
  doc.body.append(field);
  field.setAttribute('aria-label','Objectifs');
  for(const value of ['0','1','2'])field.append({value,textContent:'Série '+value});
  const choice=multiSelect(field,['0'],next=>events.push(next),doc,{direct:true,required:true});
  const button=doc.body.children[1];
  button.onclick();
  const panel=doc.body.children.at(-1);
  assert.ok(panel.open);
  const [cancel,,options,actions]=panel.children;
  const [clear,apply]=actions.children;
  clear.onclick();
  assert.ok(apply.disabled);
  cancel.onclick();
  assert.deepEqual(choice.values(),['0']);
  assert.deepEqual(events,[]);
  button.onclick();
  const again=doc.body.children.at(-1);
  const box=again.children[2].children[2].children[0];
  assert.equal(box.type,'checkbox');
  box.checked=true;
  box.onchange();
  again.children[3].children[1].onclick();
  assert.deepEqual(events,[['0','2']]);
  assert.equal(button.textContent,'2 choix');
  choice.refresh(['1','invalid']);
  assert.equal(field.value,'1');
  assert.equal(events.length,1);
  field.value='2';
  field.onchange();
  assert.deepEqual(events[1],['2']);
});

test('mixed venue rounds draw from every selected goal and keep one copy of a shared word',()=>{
  for(const place of places)for(let mask=1;mask<2**place.rounds.length;mask++){
    const selected=place.rounds.map((_,i)=>i).filter(i=>mask & (1<<i));
    const cards=goalCards(place,selected);
    assert.equal(cards.length,5);
    assert.equal(new Set(cards.map(c=>c.es)).size,5);
    for(const i of selected)assert.ok(cards.some(c=>place.rounds[i].items.includes(c)));
    assert.ok(cards.every(c=>selected.some(i=>place.rounds[i].items.includes(c))));
  }
});
