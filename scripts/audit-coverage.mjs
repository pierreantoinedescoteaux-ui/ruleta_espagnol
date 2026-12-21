// Offline editorial audit, never an import. See docs/COVERAGE.md.
import { readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { uniqueCards } from '../js/catalog.js';
import { entries } from '../js/dictionary-data.js';
import { keyFor } from '../js/stars.js';
import { metadata } from '../js/taxonomy.js';
import { catalogVerbs } from '../js/verb-roster.js';
import { verbPage } from '../js/verb-sheet.js';

const root = fileURLToPath(new URL('../',import.meta.url));
// Everyday prompts selected for this learner. No corpus order, no level labels.
const everyday = {
  Verbe: 'ser estar tener hacer ir venir querer poder saber decir hablar entender preguntar responder conocer llamarse gustar necesitar ayudar comprar beber comer pagar costar buscar encontrar cerrar abrir entrar salir quedar volver pasar vivir trabajar dormir despertar levantarse sentarse correr caminar bailar entrenar sentir doler jugar poner traer llevar dar tomar esperar cambiar probar terminar empezar perder ganar olvidar recordar escuchar mirar ver leer escribir aprender estudiar usar pedir viajar',
  Nom: 'persona gente hombre mujer niño niña amigo familia madre padre hermana hermano nombre país idioma ciudad barrio casa trabajo escuela tienda calle parque estación bus carro bicicleta baño llave mesa silla cama puerta teléfono dinero precio cuenta tarjeta agua café pan leche comida desayuno almuerzo cena día semana mes año hora minuto mañana tarde noche tiempo sol lluvia cuerpo cabeza mano pie espalda rodilla música canción',
  Adjectif: 'bueno malo grande pequeño nuevo viejo bonito feo fácil difícil barato caro rápido lento frío caliente feliz triste cansado ocupado libre abierto cerrado lleno vacío alto bajo importante diferente igual posible rico dulce fuerte'
};
const normalize = text=>text.normalize('NFC').trim().toLowerCase().replace(/\s+/gu,' ');
const head = (word,pos)=>pos==='Nom'?normalize(word).replace(/^(el|la|los|las|un|una|unos|unas) /,''):normalize(word);
const id = (word,pos)=>pos+'|'+head(word,pos);
const posByCode={v:'Verbe',n:'Nom',a:'Adjectif'};
const table = word=>{
  try { return !!verbPage(word); }
  catch(err) { if (err instanceof RangeError) return false; throw err; }
};

export function readingEvidence(rows, ambiguous) {
  const bands = new Set(rows.map(r=>r.first_band).filter(Boolean));
  if([...bands].some(b=>!['A1','A2','B1','B2','C1'].includes(b)))throw Error('Invalid ELELex band.');
  const status = !rows.length ? 'unknown' : !bands.size ? 'sparse'
    : ambiguous || bands.size>1 ? 'review' : 'candidate';
  return {status,readingBand:status==='candidate'?[...bands][0]:null,observations:rows};
}

export function audit({source, limit=10}={}) {
  if(!Number.isInteger(limit) || limit<1 || limit>100)throw Error('Use --limit 1 to 100 per class.');
  const cards=uniqueCards.map(c=>({id:keyFor(c),es:c.es,fr:c.fr,pos:metadata(c).pos}));
  const byLabel=new Map();
  for(const card of cards){
    const key=id(card.es,card.pos);
    if(!byLabel.has(key))byLabel.set(key,[]);
    byLabel.get(key).push(card.id);
  }
  const dictionary=new Set(entries.flatMap(([es,,code])=>posByCode[code]?[id(es,posByCode[code])]:[]));
  const roulette=new Set(catalogVerbs.map(v=>v.inf));
  function check({word,pos,...more}) {
    const key=id(word,pos);
    return {word,pos,...more,catalogIds:byLabel.get(key) || [],dictionary:dictionary.has(key),
      ...(pos==='Verbe'?{table:table(word),roulette:roulette.has(word)}:{})};
  }
  const sample=Object.entries(everyday).flatMap(([pos,words])=>words.split(' ').map(word=>check({word,pos})));
  const observed=new Map(source?.observed.map(r=>[r.card.id,r]));
  if(source && (observed.size!==cards.length || observed.size!==source.observed.length || !source.provenance?.sha256))
    throw Error('Regenerate the reading evidence for this catalog.');
  const senses=cards.map(card=>{
    const hit=observed.get(card.id);
    if(source && ['es','fr','pos'].some(k=>hit?.card[k]!==card[k]))
      throw Error('Stale reading evidence for '+card.es);
    return {...card,cefr:readingEvidence(hit?.rows||[],byLabel.get(id(card.es,card.pos)).length>1)};
  });
  const gaps=Object.keys(everyday).flatMap(pos=>(source?.leads || [])
    .filter(r=>r.pos===pos && !byLabel.has(id(r.word,pos)))
    .sort((a,b)=>b.documents-a.documents || (a.word===b.word?0:a.word<b.word?-1:1)).slice(0,limit).map(check));
  return {provenance:source?.provenance || null,sample,senses,gaps};
}

function summary({sample,senses,gaps,provenance}){
  console.log('Catalog ·',senses.length,'senses. Everyday checklist ·',sample.length,'forms and classes.');
  for(const pos of Object.keys(everyday)){
    const rows=sample.filter(r=>r.pos===pos);
    const absent=rows.filter(r=>!r.catalogIds.length);
    console.log(pos,'·',absent.length,'of',rows.length,'missing as standalone targets ·',
      absent.filter(r=>r.dictionary).length,'with dictionary leads');
    console.log(' ',absent.map(r=>r.word).join(', '));
    if(pos==='Verbe')console.log(' ',rows.filter(r=>r.table).length,'tables ·',rows.filter(r=>r.roulette).length,'built-in roulette verbs');
    if(provenance)console.log('  ELELex A1/A2 leads ·',gaps.filter(g=>g.pos===pos).map(r=>r.word).join(', '));
  }
  if(provenance){
    console.log('Reading evidence only ·',provenance.source,provenance.license);
    console.log(Object.fromEntries(['candidate','review','sparse','unknown'].map(k=>[k,senses.filter(c=>c.cefr.status===k).length])));
  }
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const {values}=parseArgs({options:{reading:{type:'boolean'},limit:{type:'string'},report:{type:'string'}}});
  const result=audit({source:values.reading?JSON.parse(readFileSync(0,'utf8')):null,limit:Number(values.limit??10)});
  if(values.report){
    const target=join(realpathSync(dirname(values.report)),basename(values.report));
    if(!relative(realpathSync(root),target).startsWith('..'+sep))throw Error('Keep private reports outside the repository.');
    writeFileSync(target,JSON.stringify(result,null,2)+'\n',{flag:'wx',mode:0o600});
  }
  summary(result);
}
