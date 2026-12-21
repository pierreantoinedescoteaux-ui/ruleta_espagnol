// Editor-only. See docs/VERB-DATA.md for the pinned source install and checks.
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { readFileSync, writeFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { conjugate } from '../js/conjugate.js';

const dir=process.argv[2];
if (!dir) throw Error('Supply the temporary npm install directory. See docs/VERB-DATA.md.');
const require=createRequire(resolve(dir,'package.json'));
const source='@jirimracek/conjugate-esp';
const {version}=require(source+'/package.json');
assert.equal(version,'2.3.6');
const license=readFileSync(require.resolve(source+'/LICENSE'),'utf8').trim();
const {Conjugator}=require(source);
const bank=new Conjugator('2010');
// The package sorts its complete vocabulary for each membership check.
const lemmas=bank.getVerbListSync().sort();
bank.getVerbListSync=()=>lemmas;
const fields={pres:'Presente',pret:'PreteritoIndefinido',fut:'FuturoImperfecto',cond:'CondicionalSimple'};
const same=(a,b)=>a.every((form,i)=>form===b[i]);
const five=forms=>[0,1,2,3,5].map(i=>forms[i]);
const supported=({info})=>!info.defective;
const irregular=(inf,forms,tense)=>!same(conjugate({inf},tense),forms);

function encode(inf,{pres,pret,fut}){
  const v={inf};
  // Keep a shared spelling/stem rule only if it reproduces the whole row.
  if (irregular(inf,pres,'pres')) {
    for (const sc of [undefined,'ie','ue','i']) {
      const attempt=sc?{inf,sc}:{inf};
      const row=conjugate(attempt,'pres');
      if (!same(row.slice(1),pres.slice(1))) continue;
      if (sc) v.sc=sc;
      if (row[0]!==pres[0]) v.yo=pres[0];
      break;
    }
    if (!same(conjugate(v,'pres'),pres)) v.pres=pres;
  }
  if (irregular(inf,pret,'pret')) {
    const strong=pret[0].endsWith('e')?pret[0].slice(0,-1):null;
    if (strong && same(conjugate({inf,pretS:strong},'pret'),pret)) v.pretS=strong;
    else if (inf.endsWith('ir') && same(conjugate({inf,sc3:'i'},'pret'),pret)) v.sc3='i';
    else if (inf.endsWith('ir') && same(conjugate({inf,sc3:'u'},'pret'),pret)) v.sc3='u';
    else v.pret=pret;
  }
  if (irregular(inf,fut,'fut')) v.fut=fut[0].slice(0,-1);
  return v;
}

// Keep auxiliary, weather and habit uses for separately reviewed contexts.
const reserved=new Set(['haber','llover','nevar','soler','granizar','lloviznar','diluviar','relampaguear']);
const batches=new Map();
let skipped=0, included=0;
for (const inf of lemmas) {
  if (!inf.endsWith('r')) continue;
  const variants=bank.conjugateSync(inf);
  assert.ok(Array.isArray(variants),inf);
  const rows=variants.filter(supported).map(({conjugation:{Indicativo:table}})=>
    Object.fromEntries(Object.entries(fields).map(([key,title])=>[key,five(table[title])])));
  const forms=rows[0];
  if (reserved.has(inf) || !forms || rows.some(row=>Object.keys(fields).some(t=>!same(row[t],forms[t])))) {
    skipped++;
    continue;
  }
  assert.match(inf,/^[a-zñü]*[aeií]r$/u);
  const v=encode(inf,forms);
  for (const [tense,expected] of Object.entries(forms)) {
    for (const form of expected) assert.match(form,/^[a-záéíóúñü]+$/u,inf);
    assert.deepEqual(conjugate(v,tense),expected,inf+' '+tense);
  }
  const {inf:_,...rules}=v;
  const key=JSON.stringify(rules);
  if (!batches.has(key)) batches.set(key,[]);
  batches.get(key).push(inf);
  included++;
}
const lines=[];
for (const [rules,words] of batches) {
  for (let i=0;i<words.length;i+=16) {
    const list=words.slice(i,i+16).join(' ');
    lines.push('  ["'+list+'",'+rules+'],');
  }
}
const text='/* Generated from '+source+' '+version+' by scripts/import-verbs.mjs.\n'+license+'\n*/\n'+
  'export const verbBatches = [\n'+lines.join('\n')+'\n];\n';
const out=new URL('../js/extra-verb-data.js',import.meta.url);
if (process.argv.includes('--check')) assert.ok(readFileSync(out,'utf8')===text,'Regenerate extra-verb-data.js');
else writeFileSync(out,text);
console.log({included,skipped,bytes:Buffer.byteLength(text)});
