// Offline review sheet input. Compare two trusted local app checkouts.
// Use the published sense, never the question used to teach a rule.
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { audit } from './metadata.mjs';
import { keyFor } from '../js/stars.js';
import { topics, uniqueCards } from '../js/catalog.js';
import { allSituations } from '../js/independent-cases.js';
import { practicePack, scenes } from '../js/group-practice.js';
import { progression } from '../js/levels.js';
import { metadata } from '../js/taxonomy.js';

if(process.argv.length!==3)throw Error('Expected one trusted prior app directory');
const earlier=name=>import(pathToFileURL(resolve(process.argv[2],'js',name+'.js')));
const old=await earlier('catalog'), keys=await earlier('stars');
const previous=new Set(old.uniqueCards.map(keys.keyFor));
const labels=new Map(audit().active.map(c=>[c.id,c]));
if(labels.size!==uniqueCards.length || [...previous].some(k=>!labels.has(k)))
  throw Error('Check the prior card identities before comparing editions');
const added=new Set([...labels.keys()].filter(k=>!previous.has(k)));
const memberships=new Map(),starter=new Map();
const summary=topics.map((g,i)=>{
  const pack=practicePack(g,'theme-'+i,scenes[i]);
  const members=new Set(g.items.map(keyFor));
  const basic=new Set(progression(pack,{}).scope().cards.map(keyFor));
  for(const key of members)memberships.set(key,[...memberships.get(key)||[],g.title]);
  for(const key of basic)starter.set(key,[...starter.get(key)||[],g.title]);
  const count=[...members].filter(k=>added.has(k)).length;
  if(old.topics[i] && old.topics[i].title!==g.title)throw Error('Check topic migration at '+i);
  return [g.title,members.size,basic.size,count,!old.topics[i]?'Nouveau':count?'Enrichi':'Existant',g.intro||''];
});
const vocab=uniqueCards.map(c=>{
  const id=keyFor(c),row=labels.get(id);
  if(!row.fr || !row.example || !row.translation || !memberships.has(id))throw Error('Incomplete row '+id);
  return [row.es,row.fr,added.has(id)?'Ajout':'Existant',row.pos,metadata(c).category||'—',
    memberships.get(id).join(' · '),(starter.get(id)||[]).join(' · ')||'—',row.example,row.translation];
}).sort((a,b)=>a[0].localeCompare(b[0],'es'));
const skills={listen:'Écouter',read:'Lire',interact:'Échanger',speak:'Parler',write:'Écrire'};
const tasks=allSituations.filter(r=>['A1','A2'].includes(r.band) && !r.goal).map(goal=>{
  const next=allSituations.find(r=>r.goal===goal.id);
  if(!next)throw Error('Missing second situation for '+goal.id);
  return [goal.band,skills[goal.skill],goal.title,goal.task,next.title,next.task,goal.id];
});
console.log(JSON.stringify({summary,vocab,tasks}));
