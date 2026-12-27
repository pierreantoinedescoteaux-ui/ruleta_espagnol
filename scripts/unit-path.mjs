// Check the actual runtime projections, including hidden or supplementary stops.
import assert from 'node:assert/strict';
import {unitPath,routeView,chapters} from '../js/unit-path.js';
import {load} from '../js/store.js';
import {topicEntry} from '../js/topics.js';
import {topics} from '../js/catalog.js';
import {subjectId} from '../js/goal-words.js';
import {skillBoard} from '../js/drill.js';
import {lessons} from '../js/rule-data.js';
import {grammarPath} from '../js/grammar-order.js';
import {progression,levelSizes} from '../js/levels.js';
import {keyFor} from '../js/stars.js';
import {wordShelves} from '../js/word-home.js';

const st=load(),before=structuredClone(st),rows=unitPath(st);
const byId=new Map(rows.map(r=>[r.id,r]));
const check=process.argv.includes('--check');
const arg=process.argv.indexOf('--unit');
const selected=arg<0?null:process.argv[arg+1];
if(arg>=0)assert.ok(byId.has(selected),'Unknown unit '+selected);
const totals=[0,0,0];
const names=['Bronze','Argent','Or'];
assert.equal(rows.length,byId.size,'Duplicate map unit');
for(const id of [...topics.map(subjectId),...skillBoard(st).keys(),...lessons.map(l=>'rule-'+l.id)])
  assert.ok(byId.has(id),'Missing stop '+id);
assert.deepEqual(rows.filter(r=>r.kind==='grammar').map(r=>r.lesson),grammarPath.map(l=>l.id));
const shelves=wordShelves(st);
assert.deepEqual(shelves.map(s=>[s.id,s.city]),rows.filter(r=>r.kind==='topic').map(r=>[r.id,r.city]));
for(const r of rows){
  assert.ok(Number.isFinite(r.order) && chapters[r.city],'Unplaced stop '+r.id);
  for(const id of r.after)assert.ok(byId.get(id)?.order<r.order,'Invalid preparation '+id+' for '+r.id);
  if(selected===r.id){
    console.log(r.title+' · '+chapters[r.city]+' · '+r.order+' · '+(r.base==null?'reviewed or tense':'estimate '+r.base));
    if(r.after.length)console.log('After '+r.after.join(', '));
  }
  if(r.kind!=='topic')continue;
  const {topic}=topicEntry(r.id,st);
  const p=progression(topic,st);
  const cards=new Map(topic.items.map(c=>[keyFor(c),c]));
  const limits=levelSizes(cards.size);
  assert.ok(cards.size,'Empty topic '+r.id);
  const tiers=[[],[],[]];
  for(const c of cards.values()){
    const level=p.rankOf(c);
    assert.ok(tiers[level-1],'Unplaced card in '+r.id+' / '+c.es);
    tiers[level-1].push(c);
  }
  for(const [i,tier] of tiers.entries()){
    totals[i]+=tier.length;
    p.explore(i+1);
    const pool=p.scope().cards;
    assert.equal(pool.length,limits[i],r.id+' / '+names[i]);
    assert.deepEqual(new Set(pool.map(keyFor)),new Set(tiers.slice(0,i+1).flat().map(keyFor)));
    if(selected===r.id)console.log(names[i]+' · '+tier.length+' · '+pool.filter(c=>p.rankOf(c)===i+1).map(c=>c.es).join(', '));
  }
}
assert.deepEqual(st,before,'Reading the map changed the profile');
if(check)console.log(rows.length+' stops · '+shelves.length+' topics · first appearance by tier '+totals.join(' / ')+' OK');
if(!check && !selected)for(const group of routeView(rows).groups){
  const grammar=group.units.filter(r=>r.kind==='grammar').length;
  console.log(group.title+' · '+group.units.length+' unités dont '+grammar+' de grammaire');
  for(const r of group.units)if(!r.extra || process.argv.includes('--all'))
    console.log('  '+r.order+'  '+r.id+'  '+r.title);
  if(group.extra.length)console.log('  + '+group.extra.length+' autres formes irrégulières');
}
