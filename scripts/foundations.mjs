// Compile only editor-reviewed tuples. Search suggestions never become cards.
import { readFileSync,writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { baseTopics } from '../js/catalog.js';
import { batches as first } from '../js/content-batches.js';
import { foundations as installed } from '../js/foundation-batches.js';
import { appendBatches, placementHints } from '../js/batch-registry.js';
import { variants } from '../js/phrase-variants.js';
import { slot } from '../js/word-cue.js';
import { exactSenses } from '../js/dictionary.js';
import { keyFor } from '../js/stars.js';
import { genderFor } from '../js/word-hints.js';
import { addCategoryWave } from './category-wave.mjs';
import { studyGroups } from './lesson-source.mjs';
const url=p=>new URL(p,import.meta.url);
const read=p=>readFileSync(url(p),'utf8');
const clean=s=>s.normalize().toLowerCase().trim().replace(/\s+/gu,' ');
const plain=s=>clean(s).replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const bare=s=>clean(s).replace(/^(?:el|la|los|las|un|una|unos|unas) /,'');
const french=s=>clean(s).replace(/^(?:(?:le|la|les|un|une|des) |l[’'])/,'');
const valid=s=>typeof s==='string' && s.trim() && s.trim().normalize()===s && !/[<>{}\n]/.test(s);
const check=(ok,message)=>{if(!ok)throw new Error(message)};
const classes=new Set(['Nom','Adjectif','Adverbe','Expression','Verbe','Pronom','Préposition','Conjonction']);
const files=['bronze-topics','everyday-topics','practical-topics','shared-topics','extra-topics','spoken-topics','lost-property'];
// Source numbers are locators in the reference snapshot, never ratings or card IDs.
// Each line maps to one editorial choice. No source text is distributed.
export const uses=JSON.parse(read('../data/practical-uses.json'));
export const additions=JSON.parse(read('../data/spoken-additions.json'));
export function inputs(lines=uses,expansion=additions){
  const groups=files.flatMap(name=>JSON.parse(read('../data/'+name+'.json')));
  groups.push(...studyGroups());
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
  // A positive reference attaches another useful variant to an existing
  // practice example. Zero means independent editorial vocabulary.
  const unbound=[];
  for(const [ref,index,...row] of expansion){
    const unit='theme-'+index;
    const group=groups.find(g=>g.unit===unit);
    if(!Number.isInteger(ref) || ref!==0 && !seen.has(ref) || !Number.isInteger(index) ||
      !group?.path || group.kind==='extend')unbound.push('Unbound expansion '+ref+' in '+unit);
    else group.rows.push(row);
  }
  check(!unbound.length,unbound.join('\n'));
  const byName=new Map();
  for(const group of groups)for(const [es] of group.rows){
    byName.set(es,byName.has(es)?null:group);
  }
  for(const [ref,,,es,text,fr,unit] of lines){
    const group=byName.get(es);
    check(group,'Choose an unambiguous meaning for example '+ref);
    if(!unit)(group.uses??=[]).push({es,text,fr,ref});
  }
  addCategoryWave(groups);
  // The original time, quantity and pronoun cards must resolve before reuse.
  for(const group of JSON.parse(read('../data/questions-pronouns.json'))){
    groups.push({...group,wave:new Map(group.rows.map(([es])=>[es,157]))});
  }
  // Append only after earlier waves so previous card ordering survives.
  for(const {unit,rows,examples,tips} of JSON.parse(read('../data/conversation-bridge.json'))){
    const group=groups.find(g=>g.unit===unit);
    check(group?.path && rows.length,'Missing conversation destination '+unit);
    group.rows.push(...rows);
    Object.assign(group.examples??={},examples);
    Object.assign(group.tips??={},tips);
    for(const [es,,,,,pos] of rows){
      (group.wave??=new Map()).set(es,170);
      if(pos==='Expression')(group.frames??=new Set()).add(es);
    }
  }
  for(const [slug,wave] of [['lexical-lift',172],['lexical-reuse',173]]){
    for(const {unit,rows,tips,examples} of JSON.parse(read('../data/'+slug+'.json'))){
      const group=groups.find(g=>g.unit===unit);
      check(group?.path && rows.length,'Missing lexical destination '+unit);
      group.rows.push(...rows);
      Object.assign(group.tips??={},tips);
      Object.assign(group.examples??={},examples);
      for(const [es,,,,,pos] of rows){
        (group.wave??=new Map()).set(es,wave);
        if(pos==='Expression')(group.frames??=new Set()).add(es);
      }
    }
  }
  return groups;
}
const extra={
  'theme-56':{context:true,pattern:'project'},
  'theme-32':{context:true,pattern:'pharmacy',art:'body',related:['theme-18']},
  'theme-33':{context:true,pattern:'detour',art:'hike',related:['theme-29','theme-15']},
  'theme-34':{art:'colombia'},'theme-35':{art:'landscape'}
};
// Cheap first pass before dictionary enrichment and app tests. Index by
// complete bilingual ID, not accent-folded spelling. Report conflicts
// together so the editor can repair a batch in one pass.
export function inspectImport(groups){
  const prior=appendBatches(baseTopics,first);
  const errors=[],pairs=new Map(),prompts=new Map(),examples=new Map();
  const frenchKey=text=>clean(text).replaceAll('’',"'");
  function remember(es,fr){
    if(!pairs.has(es))pairs.set(es,new Set());
    pairs.get(es).add(fr);
    const cue=frenchKey(fr);
    if(!prompts.has(cue))prompts.set(cue,new Set());
    prompts.get(cue).add(es);
  }
  for(const t of prior)for(const c of t.items)remember(c.es,c.fr);
  function example(where,es,fr){
    const key=frenchKey(fr),old=examples.get(key);
    if(old && plain(old)!==plain(es) && !variants(old,fr).some(v=>plain(v)===plain(es)))
      errors.push(where+' · shared sentence prompt · '+old+' / '+es);
    else examples.set(key,es);
  }
  for(const b of groups){
    const local=new Set(),cues=new Map(),labels=new Set();
    function prompt(es,fr){
      const key=frenchKey(fr);
      if(local.has(es))errors.push(b.unit+' · repeated Spanish cue · '+es);
      if(cues.has(key) && cues.get(key)!==es)errors.push(b.unit+' · ambiguous French cue · '+fr);
      local.add(es);cues.set(key,es);
    }
    for(const c of prior[Number(b.unit.slice(6))]?.items || [])prompt(c.es,c.fr);
    for(const term of b.reuse || []){
      const [es,fr]=Array.isArray(term)?term:[term];
      const choices=pairs.get(es);
      if(!choices || (fr?!choices.has(fr):choices.size!==1))errors.push(b.unit+' · unknown or ambiguous reuse · '+es);
      else prompt(es,fr || [...choices][0]);
    }
    for(const [i,row] of b.rows.entries()){
      const where=b.unit+' #'+(i+1);
      if(!Array.isArray(row) || row.length<6 || row.length>8 || !row.slice(0,6).every(valid)){
        errors.push(where+' · incomplete bilingual data');continue;
      }
      const [es,fr,en,line,translation,pos]=row;
      if(!classes.has(pos))errors.push(where+' · unknown word class · '+pos);
      if(!(' '+plain(line)+' ').includes(' '+plain(es)+' '))errors.push(where+' · missing target · '+es);
      if(pairs.get(es)?.has(fr))errors.push(where+' · reuse existing meaning · '+es);
      prompt(es,fr);remember(es,fr);labels.add(es);
      example(where,line,translation);
      const second=b.examples?.[es];
      if(second?.length===2 && second.every(valid))example(where,...second);
    }
    for(const {text,fr,ref} of b.uses || [])example('ref '+ref,text,fr);
    for(const field of ['domains','tips','examples'])for(const es of Object.keys(b[field] || {})){
      if(!labels.has(es))errors.push(b.unit+' · unused '+field+' · '+es);
    }
  }
  // A shared gloss across units is a review lead. It is never permission
  // to mark the words interchangeable.
  const review=[...prompts].filter(([,answers])=>answers.size>1)
    .map(([fr,answers])=>{
      const forms=[...answers];
      const accepted=forms.every(es=>forms.every(other=>other===es || variants(es,fr).includes(other)));
      return {fr,answers:forms,accepted};
    });
  return {errors,review};
}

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
      if(group.frames?.has(es))card.frame=true;
      if(group.wave?.has(es))card.wave=group.wave.get(es);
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
    // A link to an existing book category must not change card membership.
    for(const name of options.relatedCategories || []){
      if(!batch.categories.includes(name))batch.categories.push(name);
    }
    if(starters){
      check(kind==='new' && Array.isArray(starters) && starters.every(valid),'Invalid starters '+unit);
      batch.starters=starters;
    }
    if(options.art)batch.art=options.art;
    if(options.pattern)batch.pattern=options.pattern;
    out.push(placementHints(batch,options));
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
    for(const name of b.categories)check(paths.has(name) || first.some(t=>t.categories.includes(name)),'Unknown book category '+name);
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
  const groups=inputs();
  const {errors,review}=inspectImport(groups);
  if(process.argv.includes('--review'))for(const row of review)console.log(JSON.stringify(row));
  if(errors.length){
    console.error(errors.join('\n'));
    process.exit(1);
  }
  const next=compile(groups),data=render(next);
  preserve(next);
  if(process.argv.includes('--write'))writeFileSync(url('../js/foundation-batches.js'),data);
  if(process.argv.includes('--check'))check(data===read('../js/foundation-batches.js'),'Refresh foundation-batches.js');
  console.log('Foundations',next.length,'batches',next.flatMap(b=>b.cards).length,'new meanings',next.flatMap(b=>b.reuse).length,'reused placements');
}
