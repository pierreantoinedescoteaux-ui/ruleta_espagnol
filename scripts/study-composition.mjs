// Research fixture. Constrained variation, not an open translator or a learner score.
// node scripts/study-composition.mjs [--json]
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {uniqueCards} from '../js/catalog.js';
import {decisions} from '../js/grammar-context.js';

const entry=es=>{
  const matches=uniqueCards.filter(c=>c.es===es);
  assert.equal(matches.length,1,es);
  return matches[0].fr;
};
// Only reviewed senses. French plural articles hide gender. Check the borrowed
// noun and the garment separately in each language.
const items=[
  ['las botas','f'],['el abrigo'],['los guantes','m'],['la chaqueta'],
  ['el vestido'],['la falda'],['la camiseta'],['los zapatos','f'],
  ['la manzana'],['el pimiento'],['la mochila'],['el cuaderno']
].map(([es,gender])=>{
  const fr=entry(es);
  const [det,noun]=es.split(' ');
  const article=fr.split(' ')[0];
  assert(['le','la','les'].includes(article));
  assert.equal(article==='les',det.endsWith('s'));
  if(article==='les')assert(['f','m'].includes(gender));
  return {es,fr,det,noun,f:det.startsWith('la'),pl:det.endsWith('s'),
    ff:article==='les'?gender==='f':article==='la'};
});
const colors={rojo:'rouge',azul:'bleue',negro:'noire',verde:'verte',blanco:'blanche',gris:'grise',amarillo:'jaune'};
const colorES=(c,x)=>(x.f?c.replace(/o$/,'a'):c)+(x.pl?(/[lzrs]$/.test(c)?'es':'s'):'');
const colorFR=(c,x)=>{
  const base=x.ff?colors[c]:entry(c);
  return base+(x.pl&&!base.endsWith('s')?'s':'');
};
const all=Object.keys(colors);
const scenes=[
  {q:'¿Qué vas a ponerte si llueve mañana?',es:'Si mañana llueve',fr:'Si demain il pleut',
    wear:true,items:[0,1,3],colors:all},
  {q:'¿Qué vas a ponerte si hace frío mañana?',es:'Si mañana hace frío',fr:'Si demain il fait froid',
    wear:true,items:[1,2,3],colors:all},
  {q:'¿Qué vas a ponerte si salimos a bailar mañana?',es:'Si mañana salimos a bailar',fr:'Si demain on va danser',
    wear:true,items:[4,5,6,7],colors:all},
  {q:'¿Qué vas a comprar si está abierta la papelería?',es:'Si la papelería está abierta',fr:'Si la papeterie est ouverte',
    items:[10,11],colors:all},
  {q:'¿Qué vas a comprar si pasamos por el mercado?',es:'Si pasamos por el mercado',fr:'Si on passe au marché',
    items:[8,9],colors:['rojo','verde','amarillo']}
];
function build(scene,i,c,d){
  if(!scene.items.includes(i)||!scene.colors.includes(c)||!scene.colors.includes(d)||c===d)return;
  const x=items[i];
  const frObj=x.pl?(x.ff?'elles':'ils'):(x.ff?'elle':'il');
  const que=scene.wear?'acheté':'vu';
  const frPart=que+(x.ff?'e':'')+(x.pl?'s':'');
  const frOther=x.ff?'la':'le';
  const frRef=x.pl?'les':frOther;
  const fr=scene.fr+', je vais '+(scene.wear?'mettre':'acheter')+' '+x.fr+' '+colorFR(c,x)+
    ' que j’ai '+frPart+' hier parce qu’'+frObj+' me '+(x.pl?'plaisent':'plaît')+' plus que '+frRef+' '+colorFR(d,x)+'.';
  // Keep dependencies so a controlled near miss can be linked to the right decision.
  const parts={
    condition:scene.es+',',action:scene.wear?'voy a ponerme':'voy a comprar',
    article:x.det,noun:x.noun,color:colorES(c,x),relative:'que',past:scene.wear?'compré':'vi',
    reason:'ayer porque me',agreement:x.pl?'gustan':'gusta',comparison:'más que',
    repeatArticle:x.det,otherColor:colorES(d,x)+'.'
  };
  const say=changes=>Object.values({...parts,...changes}).join(' ');
  const answers=[say({})];
  if(scene.wear)answers.push(say({action:'me voy a poner'}));
  // Compare one tightly controlled edit against every supported answer. No
  // penalty for an unmodelled paraphrase. Only a proposed follow-up, no diagnosis.
  const fixes=new Map();
  for(const action of scene.wear?[parts.action,'me voy a poner']:[parts.action]){
    fixes.set(say({action,agreement:x.pl?'gusta':'gustan'}),'agreement');
    for(const f of [false,true])for(const pl of [false,true]){
      const wrong=colorES(c,{f,pl});
      if(wrong!==parts.color)fixes.set(say({action,color:wrong}),'color');
    }
  }
  if(scene.wear)fixes.set(say({action:'voy a poner'}),'pronoun');
  const probe=text=>answers.includes(text)?'match':fixes.get(text)||'unknown';
  return {q:scene.q,fr,answers,probe,say,i,c,d,pl:x.pl,f:x.f};
}
const examples=[];
let matches=0,negatives=0,abstain=0,blocked=0;
for(const s of scenes)for(const i of items.keys())for(const c of all)for(const d of all){
  const row=build(s,i,c,d);
  if(!row){blocked++;continue}
  examples.push(row);
  for(const answer of row.answers){assert.equal(row.probe(answer),'match');matches++}
  // Independent expectations from surface forms, including irregular French.
  const canonical=row.answers[0];
  const plural=/ (las|los) [^ ]+ [^ ]+ que /.test(canonical);
  assert.equal(canonical.includes(' me gustan '),plural);
  assert.equal(row.fr.includes(' me plaisent '),plural);
  const badVerb=plural?'gusta':'gustan';
  assert.equal(row.probe(canonical.replace(/me gustan? /,'me '+badVerb+' ')),'agreement');
  const badColor=row.say({color:row.pl?c:({gris:'grises',azul:'azules'}[c]||c+'s')});
  assert.equal(row.probe(badColor),'color');
  negatives+=2;
  if(s.wear){
    assert.equal(row.probe(canonical.replace('ponerme','poner')),'pronoun');negatives++;
    assert.equal(row.probe(canonical.replace('ponerme','poner').replace('ayer','antes')),'unknown');
    abstain++;
  }
  assert.equal(row.probe(canonical.replace('porque me','porque a mí me')),'unknown');abstain++;
}
// Independent snapshots catch common errors a round-trip test would miss.
const boots=build(scenes[0],0,'rojo','negro');
assert.equal(boots.fr,'Si demain il pleut, je vais mettre les bottes rouges que j’ai achetées hier parce qu’elles me plaisent plus que les noires.');
assert.equal(boots.answers[0],'Si mañana llueve, voy a ponerme las botas rojas que compré ayer porque me gustan más que las negras.');
assert.equal(build(scenes[0],1,'rojo','negro').answers[1],'Si mañana llueve, me voy a poner el abrigo rojo que compré ayer porque me gusta más que el negro.');
const shoes=build(scenes[2],7,'azul','gris');
assert(shoes.fr.includes('les chaussures bleues que j’ai achetées hier parce qu’elles me plaisent plus que les grises'));
assert(shoes.answers[0].includes('los zapatos azules que compré ayer porque me gustan más que los grises'));
assert(build(scenes[2],4,'blanco','verde').fr.includes('la robe blanche que j’ai achetée'));
assert(build(scenes[3],11,'negro','azul').fr.endsWith('il me plaît plus que le bleu.'));
assert(!build(scenes[4],8,'azul','rojo'));
// This is a limitation of the original hand-picked lists. A plausible outfit
// is a preference. Never enshrine rejection of a dress in rain as a requirement.
const rainDress=build(scenes[0],4,'rojo','verde');
assert(!build(scenes[0],1,'rojo','rojo'));
assert.equal(new Set(examples.map(r=>r.fr)).size,examples.length);
// R276. Exercise the same comparison across two actions. Color swaps or
// repeated prompts alone cannot satisfy this check. This is authored reuse,
// not evidence that the fixture inferred compatibility or taught a learner.
function hasContrast(rows){
  const has=(fr,es)=>rows.some(r=>r.fr.includes(fr)&&r.answers.some(a=>a.includes(es)));
  return has('mettre les bottes rouges','ponerme las botas rojas que compré ayer porque me gustan más que las negras')
    && has('mettre le manteau rouge','ponerme el abrigo rojo que compré ayer porque me gusta más que el negro')
    && has('acheter la pomme rouge','comprar la manzana roja que vi ayer porque me gusta más que la verde');
}
assert(hasContrast(examples),'Lost number contrast or reuse in a different situation');
assert(!hasContrast(examples.filter(r=>r.i===0)),'Color substitutions alone should fail');
if(process.argv.includes('--demo')){
  const page=readFileSync(new URL('./study-composition.html',import.meta.url),'utf8');
  process.stdout.write(page.replace('/*DATA*/[]',()=>JSON.stringify(examples).replaceAll('<','\\u003c')));
}else if(process.argv.includes('--json'))console.log(JSON.stringify(examples));
else console.log({authoredContrast:hasContrast(examples),
  dressInRain:rainDress?'generated':'absent from prototype',prompts:examples.length,blocked, matches,negatives,abstain,
  currentDetector:boots.answers.map(es=>decisions(es).map(h=>h.key))});
