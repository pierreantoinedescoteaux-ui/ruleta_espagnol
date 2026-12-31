// Node 24. Run from a temporary npm project, pass Ruleta's root as argument.
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {getWordInfo} from 'spanish-words';
import {agreeAdjective} from 'spanish-adjectives';
import {getConjugation} from 'spanish-verbs';
const app = name => import(pathToFileURL(resolve(process.argv[2], 'js', name+'.js')));
const {genderFor,registerDictionary}=await app('word-hints');
registerDictionary((await app('dictionary-data')).entries);
const {VERBS}=await app('verbs'), {conjugate}=await app('conjugate'), {extraVerb}=await app('extra-verbs');
function test(label, examples, fn) {
  const misses=[];
  for (const [target,...args] of examples) {
    let got;
    try { got=fn(...args); } catch(e) { got=e.message; }
    if (got!==target) misses.push({args,target,got});
  }
  console.log(label, examples.length-misses.length+'/'+examples.length,JSON.stringify(misses.slice(0,12)));
}
// French prompts identify the sense, Spanish input has no article.
const nouns=[
 ['bota','botte','F','botas'],['vestido','robe','M','vestidos'],['zapato','chaussure','M','zapatos'],
 ['mano','main','F','manos'],['mapa','carte','M','mapas'],['agua','eau','F','aguas'],
 ['problema','problème','M','problemas'],['foto','photo','F','fotos'],['moto','moto','F','motos'],
 ['luz','lumière','F','luces'],['lápiz','crayon','M','lápices'],['régimen','régime','M','regímenes'],
 ['lunes','lundi','M','lunes'],['paraguas','parapluie','M','paraguas'],['canción','chanson','F','canciones'],
 ['arepa','arepa','F','arepas'],['bus','bus','M','buses'],['sofá','canapé','M','sofás'],
 ['cometa','comète','M','cometas'],['cometa','cerf-volant','F','cometas'],
 ['capital','capitale','F','capitales'],['capital','capital','M','capitales']
];
const gender=nouns.map(([es,fr,g])=>[g,es,fr]);
test('Package gender',gender,es=>getWordInfo(es).gender);
test('Ruleta gender',gender,(es,fr)=>genderFor({es,fr,pos:'Nom'}).toUpperCase());
test('Package plural',[...new Map(nouns.map(([es,,,p])=>[es,p]))].map(([es,p])=>[p,es]),es=>getWordInfo(es).plural);
const adjectives=[
 ['rojas','rojo','F','P'],['blanco','blanco','M','S'],['azules','azul','F','P'],
 ['grises','gris','M','P'],['verdes','verde','F','P'],['francesas','francés','F','P'],
 ['alemana','alemán','F','S'],['jóvenes','joven','F','P'],['felices','feliz','M','P'],
 ['fáciles','fácil','F','P'],['trabajadoras','trabajador','F','P'],['andaluzas','andaluz','F','P'],
 ['gran','grande','F','S',true],['grande','grande','F','S'],['buen','bueno','M','S',true],
 ['primera','primero','F','S',true],['primer','primero','M','S',true],['mala','malo','F','S',true]
];
test('Package adjectives',adjectives,agreeAdjective);
// Exact colorES heuristic from scripts/study-composition.mjs at 9761834, extended beyond intended domain.
test('Color-only heuristic',adjectives,(c,g,n)=>(g==='F'?c.replace(/o$/,'a'):c)+(n==='P'?(/[lzrs]$/.test(c)?'es':'s'):''));
const tenses={pres:'INDICATIVE_PRESENT',impf:'INDICATIVE_IMPERFECT',pret:'INDICATIVE_PRETERITE',fut:'INDICATIVE_FUTURE',cond:'CONDITIONAL_PRESENT'};
const form=(inf,t,i)=>getConjugation(inf,tenses[t]||t,[0,1,2,3,5][i]);
const verbs=[
 ['gustan','gustar','pres',4],['gusta','gustar','pres',2],['digo','decir','pres',0],
 ['pidieron','pedir','pret',4],['condujeron','conducir','pret',4],['hirvió','hervir','pret',2],
 ['sonrió','sonreír','pret',2],['sonreiría','sonreír','cond',0],['oigo','oír','pres',0],
 ['leímos','leer','pret',3],['fui','ir','pret',0],['veíamos','ver','impf',3],
 ['tendrás','tener','fut',1],['saldríamos','salir','cond',3],['busqué','buscar','pret',0],
 ['llegué','llegar','pret',0],['empecé','empezar','pret',0],['estuvieron','estar','pret',4]
];
test('Package verbs',verbs,form);
test('Ruleta verbs',verbs,(inf,t,i)=>conjugate(VERBS.find(v=>v.inf===inf)??extraVerb(inf),t)[i]);
test('Package extension',[
 ['me pongo','ponerse','pres',0],['se levantan','levantarse','pres',4],
 ['te vestiste','vestirse','pret',1],['se fue','irse','pret',2],
 ['tenga','tener','SUBJUNCTIVE_PRESENT',2],['sean','ser','SUBJUNCTIVE_PRESENT',4],
 ['he visto','ver','INDICATIVE_PERFECT',0],['hemos hecho','hacer','INDICATIVE_PERFECT',3]
],form);
// Comparisons with an implementation, not independent truth.
console.log('Course entries',VERBS.length);
for(const t of Object.keys(tenses)){
  test('Package agrees with Ruleta '+t,VERBS.flatMap(v=>conjugate(v,t).map((s,i)=>[s,v.inf,t,i])),form);
}
// Freeze the sentence shapes, then change only the noun, sense, number and adjective.
// Explicit French cues. This tests realization only.
const phrases=[
 ['las botas rojas','bota','botte','rojo','P'],
 ['el vestido blanco','vestido','robe','blanco','S'],
 ['las cometas blancas','cometa','cerf-volant','blanco','P'],
 ['los cometas blancos','cometa','comète','blanco','P'],
 ['los buses rojos','bus','bus','rojo','P'],
 ['las ciudades andaluzas','ciudad','ville','andaluz','P'],
 ['los mapas franceses','mapa','carte','francés','P'],
 ['las motos alemanas','moto','moto','alemán','P']
];
for(const useApp of [false,true]){
  const phrase=(es,fr,a,n)=>{
    const info=getWordInfo(es);
    const g=useApp?genderFor({es,fr,pos:'Nom'}).toUpperCase():info.gender;
    if (!['F','M'].includes(g)) return '[review]';
    // Articles only cover this restricted set, no stressed initial a.
    const det=({FS:'la',FP:'las',MS:'el',MP:'los'})[g+n];
    return [det,n==='P'?info.plural:es,agreeAdjective(a,g,n)].join(' ');
  };
  const label=useApp?'Ruleta gender + package inflection':'Package gender + inflection';
  test(label,phrases,phrase);
  test(label+' in preference',phrases.map(([s,...args])=>['Me '+(args[3]==='P'?'gustan ':'gusta ')+s,...args]),
    (es,fr,a,n)=>'Me '+form('gustar','pres',n==='P'?4:2)+' '+phrase(es,fr,a,n));
}
