// A draft can propose links. Publishing requires an explicit complete recipe,
// including the fixed-phrase decision, for every bilingual expression.
import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';
import { uniqueCards } from '../js/catalog.js';
import { supplemental } from '../js/rule-words.js';
import { sentenceTerms } from '../js/sentence-terms.js';
import { catalogSenses, addedSenses, supportingSenses, reviewedForms } from '../js/word-sense-data.js';
import { decomposition, wordTokens, isExpression, lemmaFor } from '../js/word-senses.js';

const forms=new Set(reviewedForms);
const pair=(es,fr)=>JSON.stringify([es,fr]);
const valid=value=>typeof value==='string' && value.trim() && value.trim()===value;
export function validateSenses(cards=uniqueCards,base=catalogSenses,extra=addedSenses,{partial=false}={}){
  const registry=new Map(), seen=new Map(), pending=[];
  let fixed=0,expressions=0,links=0,frames=0,frameLinks=0;
  for(const [rows,prefix] of [[base,'w'],[extra,'s'],[supportingSenses,'t']]){
    for(const row of rows){
      const [id,es,fr]=row;
      if(!valid(id) || id[0]!==prefix || !/^[wst]\d{4,}$/.test(id) || !valid(es) || !valid(fr) ||
          registry.has(id) || seen.has(pair(es,fr)))throw Error('Invalid or duplicate meaning '+id+' '+es);
      registry.set(id,row);
      seen.set(pair(es,fr),id);
      if(prefix==='s' && (row.length!==4 || !valid(row[3]) || isExpression(es)))
        throw Error('Expected a single supporting word '+id+' '+es);
    }
  }
  for(const [id,es,fr,recipe,opaque,...rest] of [...base,...supportingSenses]){
    if(!isExpression(es)){
      if(registry.get(id).length!==3)throw Error('Unexpected recipe for a word '+id);
      continue;
    }
    if(!valid(recipe) || typeof opaque!=='boolean' || rest.length)throw Error('Missing expression review '+id+' '+es);
    const ids=recipe.split(' ');
    const tokens=wordTokens(es);
    if(ids.length!==tokens.length)throw Error('Incomplete word spans '+id+' '+es);
    for(const [i,target] of ids.entries()){
      const match=registry.get(target);
      if(!match || isExpression(match[1]))throw Error('Unresolved or non-word link '+id+' → '+target);
      const surface=tokens[i].word.normalize().toLowerCase(),lemma=lemmaFor({es:match[1]});
      if(surface!==lemma && !forms.has(surface+'='+lemma))
        throw Error('Wrong surface or unreviewed inflection '+id+' '+surface+' → '+target+' '+lemma);
    }
    if(id.startsWith('t')){frames++;frameLinks+=ids.length;continue;}
    expressions++;
    links+=ids.length;
    if(opaque)fixed++;
  }
  const required=new Set(cards.map(c=>pair(c.es,c.fr)));
  for(const key of required)if(!seen.get(key)?.startsWith('w'))pending.push(key);
  if(pending.length){
    const drafts=draftSenses(pending.map(key=>{
      const [es,fr]=JSON.parse(key);
      return {es,fr};
    }),base);
    const rows=drafts.map(row=>JSON.stringify(row)+',');
    const unresolved=new Set();
    for(const [,es,,recipe] of drafts){
      if(!recipe)continue;
      const tokens=wordTokens(es);
      recipe.split(' ').forEach((id,i)=>{
        if(id==='?')unresolved.add(tokens[i].word.normalize().toLowerCase());
      });
    }
    // Show every plausible reading without choosing the first homograph.
    // Restrict the candidate list to shipped or concurrently reviewed words.
    const choices=[];
    for(const surface of unresolved){
      const options=[];
      for(const [id,es,fr] of registry.values()){
        const lemma=lemmaFor({es});
        if(lemma && (surface===lemma || forms.has(surface+'='+lemma)))
          options.push(id+' '+es+' · '+fr);
      }
      choices.push(surface+' → '+(options.join(' | ') || 'no existing meaning for this surface'));
    }
    throw Error(['Unprocessed vocabulary. Review the French and the draft links in js/word-sense-data.js.',
      'Replace ? with a reviewed ID and null with a fixed-phrase decision. See docs/WORD-SENSES.md.',
      ...rows,...choices].join('\n'));
  }
  if(!partial)for(const [id,es,fr] of base)if(!required.has(pair(es,fr)))throw Error('Stale meaning. Retain its ID when editing '+id+' '+es);
  const terms=new Set([...sentenceTerms,...supplemental].map(c=>pair(c.es,c.fr)));
  for(const key of terms)if(!seen.has(key))throw Error('Unprocessed supporting term '+key);
  for(const [id,es,fr] of supportingSenses)if(!terms.has(pair(es,fr)))throw Error('Stale supporting ID '+id);
  return {cards:required.size,expressions,links,fixed,added:extra.length,frames,frameLinks};
}

export function draftSenses(cards,base=catalogSenses){
  const prior=new Map(base.map(([id,es,fr])=>[pair(es,fr),id]));
  let next=Math.max(0,...base.map(([id])=>Number(id.slice(1))))+1;
  const rows=[];
  for(const {es,fr} of cards){
    if(!valid(es) || !valid(fr))throw Error('Missing bilingual label');
    const k=pair(es,fr);
    if(prior.has(k))continue;
    const id='w'+String(next++).padStart(4,'0');
    prior.set(k,id);
    const row=[id,es,fr];
    if(isExpression(es)){
      const d=decomposition({es,fr,id:'mine-preview'});
      row.push(d.parts.map(p=>p.senseId || '?').join(' '),null);
    }
    rows.push(row);
  }
  return rows;
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const [, ,mode,path]=process.argv;
  if(mode==='--draft'){
    const input=path?JSON.parse(readFileSync(path,'utf8')):uniqueCards;
    for(const row of draftSenses(input))console.log(JSON.stringify(row)+',');
  }else if(!mode || mode==='--check')console.log(validateSenses());
  else throw Error('Use --check or --draft [cards.json]');
}
