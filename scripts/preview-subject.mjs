// Editor-only dry run. Joins the taxonomy report to the same bilingual planner
// used by the app. A match proposes a draft, never an automatic release.
import { parseArgs } from 'node:util';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { recommend } from './related.mjs';
import { matchRoles, socialLines, socialExchange } from '../js/social.js';
import { roles, diversions } from '../js/social-data.js';

function walk(recipe,level,sequence,random) {
  const scene=socialExchange([recipe],{level,sequence,random});
  const turns=[];
  while(scene.turn){
    if(turns.length>=12)throw Error('Conversation exceeded the turn limit');
    const {aim,prompt,options,target}=scene.turn;
    const index=target??(sequence%options.length);
    const result=scene.choose(index);
    const {es,fr}=options[index];
    turns.push({aim,prompt,learner:{es,fr},alternatives:options.filter((_,i)=>i!==index).map(o=>o.es),reply:result.reply});
  }
  return {level,tone:scene.tone,complication:scene.conflict,turns};
}

export function preview(input){
  const subject=recommend(input);
  const core=subject.senses.filter(c=>c.meta);
  const related=subject.groups.flatMap(g=>g.terms);
  // A title alone can seed a draft. Promoting support words from unrelated
  // categories into an existing core would defeat the learner's objective.
  const proposed=subject.sourceCount?core:related.filter(c=>c.confidence==='high');
  const matched=matchRoles(proposed);
  const recipes=matched.map(recipe=>{
    const tangent=diversions[recipe.side];
    const support=tangent.choices.map(([es,fr])=>({
      es,fr,matched:related.some(c=>c.es===es && c.fr===fr)
    }));
    return {
      role:recipe.key,primary:recipe.pool.map(c=>c.es),side:recipe.side,support,
      sentences:socialLines([recipe]),examples:[
        walk(recipe,1,0,()=>.85),walk(recipe,2,1,()=>.42),
        walk(recipe,3,2,()=>.18),walk(recipe,3,4,()=>.58),
      ]
    };
  });
  const covered=new Set(matched.flatMap(r=>r.pool));
  const unassigned=proposed.filter(c=>!covered.has(c)).map(c=>{
    const {family,category,pos}=c.meta || c;
    return {es:c.es,fr:c.fr,family,category,pos};
  });
  // Surface plausible reusable slots for manual review. Similarity is not
  // enough to infer that two nouns take the same preposition or action.
  const candidates=Object.entries(roles).map(([key,r])=>{
    const terms=[...core,...related].filter(c=>r.terms.some(([es,fr])=>es===c.es && fr===c.fr));
    return {key,terms:terms.map(c=>c.es)};
  }).filter(c=>c.terms.length && !matched.some(r=>r.key===c.key));
  return {title:subject.title,reviewRequired:true,source:subject.id,
    seed:subject.sourceCount?'supplied':'suggested',issues:subject.review,
    links:subject.groups,recipes,unassigned,candidates};
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const {values,positionals}=parseArgs({options:{input:{type:'string'},summary:{type:'boolean'}},allowPositionals:true});
  if(!!values.input===!!positionals.length)throw Error('Use a title and optional keywords, or --input file.json');
  const draft=preview(values.input?JSON.parse(readFileSync(values.input==='-'?0:values.input,'utf8')):
    {title:positionals[0],keywords:positionals.slice(1)});
  if(!values.summary)console.log(JSON.stringify(draft,null,2));
  else{
    console.log(draft.title,'· DRAFT ·',draft.seed,'·',draft.issues.length,'flags');
    for(const recipe of draft.recipes){
      console.log(' ',recipe.role,recipe.primary.join(', '),'→',recipe.side,'·',recipe.sentences.length,'sentences');
      console.log('  ',recipe.examples.map(e=>e.turns.length+' turns').join(' / '));
      console.log('   Check support:',recipe.support.map(s=>s.es+(s.matched?'':' (independent link)')).join(', '));
    }
    if(!draft.recipes.length)console.log('  No compatible role yet. Check supporting terms or supply new paired frames.');
    console.log(' ',draft.unassigned.length,'unassigned ·',draft.links.length,'related categories');
  }
}
