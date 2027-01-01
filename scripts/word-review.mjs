// Offline editorial queue. The editing agent makes sense decisions with
// both languages in view. Only a validated, complete queue can be applied.
import { readFileSync, writeFileSync, renameSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { uniqueCards } from '../js/catalog.js';
import { addedSenses, catalogSenses, supportingSenses, reviewedForms } from '../js/word-sense-data.js';
import { isExpression, lemmaFor, wordTokens } from '../js/word-senses.js';
import { draftSenses, validateSenses } from './word-senses.mjs';

const pair=(es,fr)=>JSON.stringify([es,fr]);
const lower=s=>s.normalize().toLowerCase();
const registry=new URL('../js/word-sense-data.js',import.meta.url);
const read=file=>JSON.parse(readFileSync(file,'utf8'));
const fail=message=>{throw Error(message)};
const clean=text=>typeof text==='string' && text.trim()===text && text && !/[\n\r<>]/u.test(text);
const registered=[...catalogSenses,...addedSenses,...supportingSenses];

export function prepareReview(cards){
  const rows=draftSenses(cards);
  const inputs=new Map(cards.map(c=>[pair(c.es,c.fr),c]));
  const byForm=new Map(),alternates=new Map();
  for(const form of reviewedForms){
    const [word,lemma]=form.split('=');
    if(!alternates.has(lemma))alternates.set(lemma,[]);
    alternates.get(lemma).push(word);
  }
  // Let two entries from the same new batch reference each other.
  for(const [id,es,fr] of [...registered,...rows]){
    const lemma=lemmaFor({es});
    if(!lemma)continue;
    for(const word of [lemma,...(alternates.get(lemma)||[])]){
      if(!byForm.has(word))byForm.set(word,[]);
      byForm.get(word).push({id,es,fr});
    }
  }
  return rows.map(([id,es,fr,links])=>{
    const {example,translation}=inputs.get(pair(es,fr));
    const row={id,es,fr,example,translation};
    if(links){
      row.fixed=null;
      const ids=links.split(' ');
      row.words=wordTokens(es).map(({word},i)=>{
        const options=byForm.get(lower(word)) || [];
        return {word,id:ids[i]==='?' || options.length!==1?null:ids[i],options};
      });
    }
    return row;
  });
}

function append(text,section,rows){
  if(!rows.length)return text;
  const mark='export const '+section+' = [\n';
  const start=text.indexOf(mark),end=text.indexOf('\n];',start);
  if(start<0 || end<0)fail('Missing registry section '+section);
  return text.slice(0,end)+'\n'+rows.map(r=>JSON.stringify(r)+',').join('\n')+text.slice(end);
}

export function applyReview(cards,review){
  const source=readFileSync(registry,'utf8');
  const planned=prepareReview(cards);
  if(!Array.isArray(review) || review.length!==planned.length)fail('Stale or incomplete queue. Prepare it again.');
  const known=new Map(registered.map(([id,es,fr])=>[pair(es,fr),id]));
  const rows=[],extra=[],newForms=new Set();
  const byId=new Map([...registered.map(([id,es])=>[id,es]),...planned.map(r=>[r.id,r.es])]);
  const created=new Map();
  let next=Math.max(...addedSenses.map(([id])=>Number(id.slice(1))))+1;
  for(const [i,plan] of planned.entries()){
    const r=review[i];
    if(!r || ['id','es','fr','example','translation'].some(k=>r[k]!==plan[k]))
      fail('Changed source or review order at '+plan.es);
    const key=pair(r.es,r.fr);
    if(known.has(key))fail('Preserve existing supporting identity '+known.get(key)+' before promoting '+r.es);
    const row=[r.id,r.es,r.fr];
    rows.push(row);
    if(!plan.words)continue;
    if(typeof r.fixed!=='boolean' || !Array.isArray(r.words) || r.words.length!==plan.words.length)
      fail('Missing phrase decision or slots for '+r.es);
    const ids=r.words.map((slot,index)=>{
      const {word}=plan.words[index];
      if(slot?.word!==word)fail('Missing or reordered word '+word);
      let id=slot.id;
      if(slot.create!=null){
        const {es,fr,pos}=slot.create;
        if(id || ![es,fr,pos].every(clean) || isExpression(es))fail('Expected a new word, French and class for '+word);
        const k=pair(es,fr);
        if(known.has(k))fail('Reuse '+known.get(k)+' for '+es);
        if(!created.has(k)){
          const fresh=['s'+String(next++).padStart(4,'0'),es,fr,pos];
          created.set(k,fresh);
          extra.push(fresh);
          byId.set(fresh[0],es);
        }
        const fresh=created.get(k);
        if(fresh[3]!==pos)fail('Conflicting word classes for '+es);
        id=fresh[0];
      }
      const lemma=lemmaFor({es:byId.get(id)});
      if(!lemma)fail('Unresolved word '+word+' in '+r.es);
      const surface=lower(word);
      if(surface!==lemma && !reviewedForms.includes(surface+'='+lemma)){
        if(slot.reviewedForm!==true || !/^[\p{L}\p{N}]+$/u.test(lemma))
          fail('Check inflection '+word+' → '+lemma);
        newForms.add(surface+'='+lemma);
      }
      return id;
    });
    row.push(ids.join(' '),r.fixed);
  }
  const stats=validateSenses(cards,[...catalogSenses,...rows],[...addedSenses,...extra],
    {forms:new Set([...reviewedForms,...newForms])});
  if(rows.length){
    let result=append(append(source,'catalogSenses',rows),'addedSenses',extra);
    if(newForms.size){
      const end=result.indexOf('\n`.trim().split(');
      if(end<0)fail('Missing reviewed inflections');
      result=result.slice(0,end)+'\n'+[...newForms].join(' ')+result.slice(end);
    }
    const temporary=new URL('word-sense-data.js.'+process.pid+'.tmp',registry);
    if(readFileSync(registry,'utf8')!==source)fail('Registry changed during review');
    writeFileSync(temporary,result,{flag:'wx'});
    renameSync(temporary,registry);
  }
  return {reviewed:rows.length,created:extra.length,newForms:newForms.size,stats};
}

async function main(){
  const [mode,...args]=process.argv.slice(2);
  if(!['--prepare','--apply'].includes(mode) || args.length>(mode==='--apply'?2:1) ||
      mode==='--apply' && !args.length)
    fail('Use --prepare [cards.json] or --apply review.json [cards.json]');
  const queue=mode==='--apply'?args.shift():null;
  const pending=args.length?read(args[0]):(await import('./content-batch.mjs')).vocabularyForReview();
  const cards=[...uniqueCards,...pending];
  const result=queue?applyReview(cards,read(queue)):prepareReview(cards);
  console.log(JSON.stringify(result,null,2));
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href)
  main().catch(error=>{console.error(error.message);process.exitCode=1});
