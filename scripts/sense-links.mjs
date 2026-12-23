// Offline pilot. A word can link to several meanings. An answer is licensed by
// the task's intended meaning and, where needed, an explicit usage constraint.
import assert from 'node:assert/strict';
import {inputs,inspectImport} from './foundations.mjs';
import {pathToFileURL} from 'node:url';
import {uniqueCards} from '../js/catalog.js';
import {variants,synonymGroupOf} from '../js/phrase-variants.js';
import {load,exportData,importData} from '../js/store.js';
import {assessTurn,applyTurn} from '../js/flow-feedback.js';
import {evidenceFor} from '../js/review.js';

const links=[
  ['flight','voler',['volar']],
  ['theft','voler',['robar','hurtar']],
  ['steal-base','voler',['robar']],
  ['bank-seat','banc',['banco']],
  ['bank-fish','banc',['banco','cardumen']],
  ['go-on-foot','marcher',['caminar','andar']],
  ['function','marcher',['funcionar']],
  ['understand','comprendre',['comprender','entender']],
  ['include','comprendre',['comprender','incluir']],
  ['reply','répondre',['responder','contestar']],
  ['pretty','joli',['bonito','lindo']],
  ['school-generic',"l'école",['la escuela','el colegio']],
  ['school-primary',"l'école",['la escuela']],
  ['power','pouvoir',['poder']],
  ['capacity','pouvoir',['poder','ser capaz de']]
];
const forms=new Map(links.map(([id,fr,answers])=>[id,{fr,answers}]));
function eligible(id,usage){
  // The neutral ownership-loss prompt permits either. A force-specific task does not.
  if(id==='theft' && usage!=='without-force')return ['robar'];
  return forms.get(id)?.answers??[];
}
export function accepts({id,fr,target,usage},said){
  const sense=forms.get(id);
  if(!sense || sense.fr!==fr)return false;
  const allowed=eligible(id,usage);
  return allowed.includes(target) && allowed.includes(said);
}
const sameFrench=(fr,answer)=>links.some(([,label,a])=>fr===label && a.includes(answer));
const examples=[
  ['flight','voler','volar','robar',false],
  ['theft','voler','robar','volar',false],
  ['theft','voler','robar','hurtar',true,'without-force'],
  ['theft','voler','robar','hurtar',false,'armed'],
  ['steal-base','voler','robar','hurtar',false],
  ['bank-seat','banc','banco','cardumen',false],
  ['bank-fish','banc','banco','cardumen',true],
  ['understand','comprendre','entender','incluir',false],
  ['include','comprendre','comprender','entender',false],
  ['include','comprendre','comprender','incluir',true],
  ['go-on-foot','marcher','andar','funcionar',false],
  ['function','marcher','funcionar','caminar',false],
  ['school-primary',"l'école",'la escuela','el colegio',false],
  ['capacity','pouvoir','poder','ser capaz de',true],
  ['power','pouvoir','poder','ser capaz de',false],
];
const wrong={broad:0,scoped:0};
for(const [id,fr,target,said,yes,usage] of examples){
  if(sameFrench(fr,said)!==yes)wrong.broad++;
  if(accepts({id,fr,target,usage},said)!==yes)wrong.scoped++;
}
assert.equal(wrong.scoped,0);
assert.ok(!accepts({fr:'voler',target:'volar'},'robar'));
assert.ok(!accepts({id:'theft',fr:'voler',target:'robar'},'hurtar'));
assert.ok(!accepts({id:'flight',fr:'voler',target:'robar'},'volar'));
assert.ok(!accepts({id:'flight',fr:'voler',target:'volar'},'vuelo'));
const prompts=inspectImport(inputs()).review;
// These four existing isolated prompts can be linked after editorial selection.
// Hold the ambiguous school item until its intended sense is specified.
const simple={marcher:'go-on-foot',comprendre:'understand',répondre:'reply',joli:'pretty'};
const promoted=prompts.filter(({fr,answers,accepted})=>accepted && simple[fr] &&
  answers.every(target=>answers.every(said=>accepts({id:simple[fr],fr,target},said))));
assert.equal(promoted.length,4);
assert.ok(variants('a paso suave','à une allure tranquille').includes('a un ritmo suave'));
assert.deepEqual(variants('el paso básico','le pas de base'),[]);
console.log(JSON.stringify({counterexamples:examples.length,wrong,shared:prompts.length,
  live:prompts.filter(p=>p.accepted).length,promoted:promoted.map(p=>p.fr)}));

// Apply both rule sets to the same catalog, including the new lesson prompts.
// Only load a trusted local copy of the earlier module.
if(process.argv[2]==='--compare'){
  const {variants:previous}=await import(pathToFileURL(process.argv[3]));
  const counts={cards:uniqueCards.length,changed:0,added:0,removed:0,checked:0};
  for(const card of uniqueCards){
    const {es,fr}=card;
    const before=previous(es,fr),after=variants(es,fr);
    const added=after.filter(v=>!before.includes(v)),removed=before.filter(v=>!after.includes(v));
    if(added.length || removed.length){
      console.log(JSON.stringify({es,fr,added,removed}));
      counts.changed++;
      counts.added+=added.length;
      counts.removed+=removed.length;
    }
    for(const answer of after){
      const st=load(),task={type:'recall',card},group=synonymGroupOf(card);
      assert.equal(applyTurn(st,task,assessTurn(task,answer)),'right',es+' → '+answer);
      const saved=importData(exportData(st));
      const expected=uniqueCards.filter(c=>c.es===answer && (group?synonymGroupOf(c)===group:c.fr===fr));
      assert.deepEqual(uniqueCards.filter(c=>evidenceFor(saved,c).recalled),
        expected.length===1?expected:[],es+' → '+answer);
      counts.checked++;
    }
  }
  console.log(JSON.stringify(counts));
}
