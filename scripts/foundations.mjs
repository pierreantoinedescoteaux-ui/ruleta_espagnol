// Compile only editor-reviewed tuples. Search suggestions never become cards.
import { readFileSync,writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { baseTopics } from '../js/catalog.js';
import { batches as first } from '../js/content-batches.js';
import { foundations as installed } from '../js/foundation-batches.js';
import { appendBatches } from '../js/batch-registry.js';
import { slot } from '../js/word-cue.js';
import { exactSenses } from '../js/dictionary.js';
import { keyFor } from '../js/stars.js';
import { genderFor } from '../js/word-hints.js';
const url=p=>new URL(p,import.meta.url);
const read=p=>readFileSync(url(p),'utf8');
const clean=s=>s.normalize().toLowerCase().trim().replace(/\s+/gu,' ');
const plain=s=>clean(s).replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const bare=s=>clean(s).replace(/^(?:el|la|los|las|un|una|unos|unas) /,'');
const french=s=>clean(s).replace(/^(?:(?:le|la|les|un|une|des) |l[’'])/,'');
const valid=s=>typeof s==='string' && s.trim() && s.trim().normalize()===s && !/[<>{}\n]/.test(s);
const check=(ok,message)=>{if(!ok)throw new Error(message)};
const classes=new Set(['Nom','Adjectif','Adverbe','Expression','Verbe','Pronom','Préposition','Conjonction']);
const files=['bronze-topics','everyday-topics','practical-topics','shared-topics','extra-topics'];
// Source numbers are locators in the reference snapshot, never ratings or card IDs.
// Each line maps to one editorial choice. No source text is distributed.
export const uses=JSON.parse(read('../data/practical-uses.json'));
export function inputs(lines=uses){
  const groups=files.flatMap(name=>JSON.parse(read('../data/'+name+'.json')));
  const seen=new Set();
  for(const row of lines){
    const [ref,area,band,es,text,fr,unit,label,en,pos]=row;
    check(Number.isInteger(ref) && ref>0 && !seen.has(ref) && Number.isInteger(area) &&
      area>=1 && area<=20 && ['A1','A2'].includes(band) && [6,10].includes(row.length) &&
      [es,text,fr].every(valid),'Invalid or repeated example reference '+ref);
    seen.add(ref);
    if(!unit)continue;
    const group=groups.find(b=>b.unit===unit);
    check(group && group.path && group.kind!=='extend','Unknown example destination '+unit);
    group.rows.push([es,label,en,text,fr,pos]);
  }
  // Append later rounds after both original and reference-sourced cards.
  for (const [unit,rows] of Object.entries(JSON.parse(read('../data/everyday-variants.json')))) {
    const group=groups.find(b=>b.unit===unit);
    check(group?.path && rows.length,'Unknown or empty expansion '+unit);
    group.rows.push(...rows);
  }
  const byName=new Map();
  for(const group of groups)for(const [es] of group.rows){
    byName.set(es,byName.has(es)?null:group);
  }
  for(const [ref,,,es,text,fr,unit] of lines){
    const group=byName.get(es);
    check(group,'Choose an unambiguous meaning for example '+ref);
    if(!unit)(group.uses??=[]).push({es,text,fr,ref});
  }
  return groups;
}
const extra={
  'theme-32':{context:true,pattern:'pharmacy',art:'body',related:['theme-18']},
  'theme-33':{context:true,pattern:'detour',art:'hike',related:['theme-29','theme-15']},
  'theme-34':{art:'colombia'},'theme-35':{art:'landscape'}
};
export function compile(groups){
  const prior=appendBatches(baseTopics,first);
  const out=[],units=new Set(),paths=new Map();
  const index=new Map();
  function add(c){
    if(!index.has(c.es))index.set(c.es,new Map());
    index.get(c.es).set(keyFor(c),c);
  }
  for(const t of prior)for(const c of t.items)add(c);
  for(const group of groups){
    const {unit,title,intro,aliases,path,rows,domains={},examples={},tips={},starters}=group;
    const kind=group.kind || 'new';
    const options={...group,...extra[unit]};
    check(/^theme-\d+$/.test(unit) && !units.has(unit) && valid(title) && ['new','extend'].includes(kind),'Invalid group '+unit);
    check(kind!=='new' || valid(intro) && valid(aliases) && valid(options.art),'Missing topic metadata '+unit);
    units.add(unit);
    const routes=new Map();
    function register(route){
      check(Array.isArray(route) && route.length>=2 && route.every(valid),'Invalid path '+unit);
      const leaf=route.at(-1);
      if(paths.has(leaf))check(paths.get(leaf)===JSON.stringify(route),'Conflicting category '+leaf);
      paths.set(leaf,JSON.stringify(route));
      routes.set(leaf,route);
      return leaf;
    }
    if(rows.length)register(path);
    else check(kind==='extend' && group.reuse?.length,'No vocabulary '+unit);
    const reuse=(group.reuse||[]).map(term=>{
      const es=Array.isArray(term)?term[0]:term;
      const matches=[...(index.get(es)?.values() || [])].filter(c=>typeof term==='string'||term[1]===c.fr);
      check(matches.length===1,'Select one existing bilingual pair '+es+' in '+title);
      return [es,matches[0].fr];
    });
    const cards=rows.map(row=>{
      const [es,fr,en,example,translation,pos,source,gender]=row;
      check(row.length>=6 && row.length<=8 && row.slice(0,6).every(valid) && classes.has(pos),'Malformed row '+JSON.stringify(row));
      check((' '+plain(example)+' ').includes(' '+plain(es)+' '),'Target missing from '+es+' in '+example);
      const noun=pos==='Nom';
      const spelling=noun?bare(es):clean(es);
      const candidates=exactSenses(spelling).filter(c=>c.pos===pos);
      const linked=candidates.find(c=>source ? c.fr===source : clean(c.fr)===(noun?french(fr):clean(fr)));
      check(!source || linked,'Dictionary mismatch '+es+' '+source);
      check(!gender || noun && ['m','f'].includes(gender),'Gender '+es);
      const card={es,fr,en,example,translation,pos,domain:register(domains[es] || path)};
      if(linked && clean(linked.fr)!==(noun?french(fr):clean(fr)))card.sourceGloss=linked.fr;
      if(gender)card.gender=gender;
      if(noun && linked && genderFor(linked) && genderFor(card))check(genderFor(linked)===genderFor(card),'Check gender '+es);
      if(tips[es]){
        check(valid(tips[es]),'Invalid tip '+es);
        card.tip=tips[es];
      }
      if(examples[es]){
        const pair=examples[es];
        check(pair.length===2 && pair.every(valid) && (' '+plain(pair[0])+' ').includes(' '+plain(es)+' ') && plain(example)!==plain(pair[0]),'Second example '+es);
        card.moreExamples=[pair];
      }
      return card;
    });
    for(const {es,text,fr,ref} of group.uses || []){
      const card=cards.find(c=>c.es===es);
      check(card && slot({...card,example:text,translation:fr},1)?.answer,'No practice target in example '+ref);
      check(![card.example,...(card.moreExamples || []).map(([line])=>line)].some(line=>plain(line)===plain(text)),
        'Repeated example '+ref);
      (card.moreExamples??=[]).push([text,fr]);
    }
    for(const es of [...Object.keys(examples),...Object.keys(domains),...Object.keys(tips)])check(cards.some(c=>c.es===es),'Unused annotation '+es);
    const batch={unit,title,kind,intro,aliases,paths:[...routes.values()],context:!!options.context,related:options.related || [],categories:[...routes.keys()],reuse,cards};
    if(starters){
      check(kind==='new' && Array.isArray(starters) && starters.every(valid),'Invalid starters '+unit);
      batch.starters=starters;
    }
    if(options.art)batch.art=options.art;
    if(options.pattern)batch.pattern=options.pattern;
    out.push(batch);
    cards.forEach(add);
  }
  const merged=appendBatches(prior,out);
  for(const b of out){
    const unit=merged[Number(b.unit.slice(6))];
    check(new Set(unit.items.map(keyFor)).size===unit.items.length,'Duplicate key '+b.unit);
    // Each French cue in a lesson must identify a single Spanish answer.
    const prompts=new Map();
    for(const {es,fr} of unit.items){
      const cue=clean(fr).replaceAll('’',"'");
      check(!prompts.has(cue)||prompts.get(cue)===es,'Ambiguous French prompt '+fr+' in '+b.unit);
      prompts.set(cue,es);
    }
    for(const other of b.related)check(merged.some((t,i)=>(t.pack||'theme-'+i)===other),'Unknown relation '+other);
  }
  return out;
}
export function preserve(next,previous=installed){
  for(const old of previous){
    const fresh=next.find(b=>b.unit===old.unit);
    const ids=b=>[...b.reuse,...b.cards.map(c=>[c.es,c.fr,c.pos,c.domain])];
    check(fresh && fresh.title===old.title && JSON.stringify(ids(fresh).slice(0,ids(old).length))===JSON.stringify(ids(old)),'Migrate changed meanings before replacing '+old.unit);
  }
}
export const render=batches=>'// Generated by scripts/foundations.mjs. See docs/A1-A2.md.\nexport const foundations=[\n'+batches.map(b=>JSON.stringify(b)).join(',\n')+'\n];\n';
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const next=compile(inputs()),data=render(next);
  preserve(next);
  if(process.argv.includes('--write'))writeFileSync(url('../js/foundation-batches.js'),data);
  if(process.argv.includes('--check'))check(data===read('../js/foundation-batches.js'),'Refresh foundation-batches.js');
  console.log('Foundations',next.length,'batches',next.flatMap(b=>b.cards).length,'new meanings',next.flatMap(b=>b.reuse).length,'reused placements');
}
