// Prepare reviewed cards offline. Candidate lists are never runnable imports.
import { validateSenses } from './word-senses.mjs';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {entries} from '../js/dictionary-data.js';
import {genders} from '../js/dictionary-gender.js';
import {appendBatches,placementHints} from '../js/batch-registry.js';
import {paths as knownPaths} from '../js/connections.js';
import {batches as prior} from '../js/content-batches.js';
import {baseTopics} from '../js/catalog.js';
import {levelSizes} from '../js/levels.js';
const file=p=>new URL(p,import.meta.url);
const dictionary=new Map(entries.map((s,i)=>[JSON.stringify(s),genders[i]]));
const string=x=>typeof x==='string' && x.trim()===x && !!x && x.normalize()===x && !/[{}<>\n]/.test(x);
const strings=x=>Array.isArray(x) && x.every(string);
const fail=m=>{throw Error(m)};
const label=s=>s.toLowerCase().replace(/^(un|une|una) /,'');
export const source=()=>JSON.parse(readFileSync(file('../data/content-batches.json')));
export const trial=()=>JSON.parse(readFileSync(file('../data/foundation-trial.json')));

// Only the exact pairs listed in the reviewed manifest may become exercises.
// The language draft supplies the examples and grouping, never a dialogue role.
const contains=(text,term)=>(' '+text.toLowerCase().replace(/[^\p{L}’]+/gu,' ')+' ').includes(' '+term+' ');
function foundationCards(batch,drafts,translated){
  const {foundation,unit,title,cards}=batch;
  const draft=drafts.find(d=>d.queue===foundation);
  if(!draft || draft.unit!==unit || draft.title!==title || !strings(draft.parent) || !draft.parent.length ||
      batch.kind!=='extend' || batch.context || batch.pattern || batch.reuse.length || batch.path)
    fail('Check foundation topic '+unit);
  const choices=new Map();
  const paths=new Map();
  for(const {category,rows} of draft.sections){
    if(!string(category) || !rows.length)fail('Missing category or senses');
    for(const fields of rows){
      if(!strings(fields) || fields.length!==5)fail('Missing example or gloss '+unit);
      const [lemma,gloss,fr,example,translation]=fields;
      const id=JSON.stringify([lemma,gloss,'n']);
      if(choices.has(id))fail('Repeated meaning '+lemma);
      choices.set(id,{fr,example,translation,category});
    }
  }
  const reviewed=cards.map(row=>{
    if(!strings(row) || row.length!==4)fail('Missing reviewed pair, English cue or tip '+unit);
    const [lemma,gloss,en,tip]=row;
    const id=JSON.stringify([lemma,gloss,'n']);
    const gender=dictionary.get(id), choice=choices.get(id);
    if(!choice || !['m','f'].includes(gender))fail('Check exact noun meaning '+id);
    if(translated.has(id))fail('Repeated meaning '+lemma);
    translated.set(id,choice.category);
    paths.set(choice.category,[...draft.parent,choice.category]);
    if(gender==='f' && /^h?[aá]/u.test(lemma))fail('Review stressed initial a '+lemma);
    const {fr,example,translation,category}=choice;
    const article=gender==='f'?'la':'el',es=article+' '+lemma;
    const noun=fr.replace(/^(?:le |la |l’)/,'');
    const adapted=noun!==gloss.toLowerCase();
    // Preserve a natural article inside a compound (sommet de la montagne).
    if(noun===fr || adapted && noun.replace(' de la ',' de ')!==gloss.toLowerCase())fail('Wrong French meaning '+es);
    const determiners=gender==='f'?['la','esa','qué']:['el','al','del','ese','qué'];
    const french=[fr];
    if(fr.startsWith('le '))french.push('au '+noun,'du '+noun,'quel '+noun,'ce '+noun);
    if(fr.startsWith('la '))french.push('quelle '+noun,'cette '+noun);
    if(!determiners.some(det=>contains(example,det+' '+lemma)) || !french.some(form=>contains(translation,form)))
      fail('Check bilingual example '+lemma);
    return {es,fr,en,example,translation,tip,pos:'Nom',domain:category,...(adapted?{sourceGloss:gloss}:{})};
  });
  for(const field of ['es','fr','en'])if(new Set(reviewed.map(c=>c[field])).size!==cards.length)
    fail('Ambiguous choice in '+unit);
  return {paths:[...paths.values()],reviewed};
}
function prepare(input,drafts=trial()){
  const seen=new Set(), paths=new Map([...knownPaths].map(([name,path])=>[name,JSON.stringify(path)])), translated=new Map();
  if(!Array.isArray(input))fail('Expected reviewed batches');
  const batches=input.map(batch=>{
    const {unit,title,kind,intro,context,path,related,categories,reuse,art,reward,pattern,purpose,cards}=batch;
    if(!/^theme-(0|[1-9]\d*)$/.test(unit) || seen.has(unit) || !string(title) || !['new','extend'].includes(kind)
        || typeof context!=='boolean' || !strings(related) || !strings(categories) || (!batch.foundation && (!strings(path) || path.length<2)) ||
        !Array.isArray(reuse) || !reuse.every(v=>strings(v)&&v.length===2) || !Array.isArray(cards) || !cards.length)
      fail('Invalid batch '+unit);
    seen.add(unit);
    if(kind==='new' && (!string(intro) || !/^[a-z0-9-]+$/.test(art||'') ||
        !existsSync(file('../assets/topics/'+art+'.webp'))))fail('Missing intro or art '+unit);
    if(art && !/^[a-z0-9-]+$/.test(art))fail('Invalid art '+unit);
    if(reward && !art)fail('Missing reward art '+unit);
    if(pattern!==undefined && (pattern!=='order' || !context || !['fruit','boisson'].includes(purpose) ||
        cards.length<4 || !['el efectivo','la tarjeta'].every(es=>reuse.some(r=>r[0]===es))))
      fail('Unsupported pattern or incomplete pool '+unit);
    const foundation=batch.foundation && foundationCards(batch,drafts,translated);
    for(const route of foundation?.paths || [path]){
      const name=route.at(-1);
      if(paths.has(name) && paths.get(name)!==JSON.stringify(route))fail('Conflicting path '+name);
      paths.set(name,JSON.stringify(route));
    }
    if(foundation)return placementHints({unit,title,kind,context,paths:foundation.paths,related,categories,reuse,cards:foundation.reviewed},batch);
    const leaf=path.at(-1);
    const answers=new Set();
    const reviewed=cards.map(row=>{
      if(!Array.isArray(row) || ![4,5].includes(row.length) || !strings(row.slice(0,4)))fail('Missing example or gloss '+unit);
      const [es,fr,example,translation,sense]=row;
      const article=/^(un|una) (.+)$/.exec(es);
      if(!article || !/^une? /.test(fr) || !example.toLowerCase().includes(es) || !translation.toLowerCase().includes(fr))
        fail('Check article or example '+es);
      if(answers.has(label(fr)))fail('Ambiguous choice '+fr);
      answers.add(label(fr));
      if(sense){
        const id=JSON.stringify(sense);
        if(!dictionary.has(id) || sense[2]!=='n' || sense[0]!==label(es) || sense[1].toLowerCase()!==label(fr))
          fail('Wrong dictionary meaning '+es);
        const gender=dictionary.get(id);
        if(gender!==(article[1]==='una'?'f':'m'))fail('Review source gender '+es);
        if(translated.has(id))fail('Repeated meaning '+es);
        translated.set(id,leaf);
      }
      return {es,fr,example,translation,pos:'Nom',domain:leaf};
    });
    return placementHints({unit,title,kind,intro,context,path,related,categories,reuse,art,reward,pattern,purpose,cards:reviewed},batch);
  });
  const merged=appendBatches(baseTopics,batches);
  for(const b of batches){
    if(b.paths){
      const all=merged[Number(b.unit.slice(6))].items;
      if(all.some(c=>!c.en || !c.tip) || ['en','es','fr'].some(k=>new Set(all.map(c=>c[k])).size!==all.length))
        fail('Preserve translation choices for '+b.unit);
    }
    if(b.pattern){
      // Order slots are cumulative. No scenario may require words from a later tier.
      const count=merged[Number(b.unit.slice(6))].items.length;
      if(levelSizes(count).some((limit,i)=>count-2+i>limit))
        fail('Split this order pool or author level-specific roles for '+b.unit);
    }
    for(const link of b.related)if(link===b.unit || !/^theme-\d+$/.test(link) || !merged[Number(link.slice(6))])fail('Unknown related unit '+link);
  }
  return {batches,cards:merged.flatMap(group=>group.items)};
}
// An editor can see the pending vocabulary before generated files exist.
// Only compile() can return runnable batches.
export function vocabularyForReview(){
  return prepare(source()).cards;
}
export function compile(input,drafts){
  const {batches,cards}=prepare(input,drafts);
  validateSenses(cards,undefined,undefined,{partial:true});
  return batches;
}
// A saved draw stores option indices. The append-only import path must not
// silently reinterpret a saved order or move a learner's bilingual key.
// Deliberate replacements require a separate migration with its own tests.
export function checkContinuity(next,previous=prior){
  const byUnit=new Map(next.map(b=>[b.unit,b]));
  for(const old of previous){
    const current=byUnit.get(old.unit);
    const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
    const retained=(items,after)=>same(items,after.slice(0,items.length));
    const keys=group=>group.cards.map(({es,fr,domain,sourceGloss})=>[es,fr,domain,sourceGloss]);
    if(!current || !['title','kind','pattern','purpose','path'].every(k=>same(old[k],current[k])) ||
       old.paths && (!current.paths || !retained(old.paths,current.paths)) ||
       !retained(old.reuse,current.reuse) || !retained(keys(old),keys(current)))
      fail('Preserve existing entries and slot order or plan a migration for '+old.unit);
  }
}
export function render(batches){
  return '// Generated by scripts/content-batch.mjs from reviewed bilingual material. See docs/EXPANSION.md.\nexport const batches=[\n'+batches.map(b=>JSON.stringify(b)).join(',\n')+'\n];\n';
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const args=process.argv.slice(2);
  if(args.length>1 || ![undefined,'--write','--check'].includes(args[0]))fail('Use --check, --write or no arguments for a dry run');
  const rows=compile(source()),data=render(rows),output=file('../js/content-batches.js');
  checkContinuity(rows);
  if(args.includes("--check"))validateSenses();
  if(args.includes('--write'))writeFileSync(output,data);
  if(args.includes('--check') && readFileSync(output,'utf8')!==data)fail('Stale content. Run node scripts/content-batch.mjs --write');
  console.log(rows.map(b=>[b.unit,b.title,b.cards.length+' new',b.reuse.length+' shared'].join(' · ')).join('\n'));
}
