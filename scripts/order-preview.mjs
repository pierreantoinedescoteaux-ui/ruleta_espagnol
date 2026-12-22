// Offline editorial proof. Draw the same facts for every path through a tree.
// No learner profile, service worker or hosted app is needed.
import assert from 'node:assert/strict';
import {readFileSync, writeFileSync} from 'node:fs';
import {generateScenario, scenariosFor} from '../js/scenario-engine.js';
import {batches} from '../js/content-batches.js';
import {topicArt} from '../js/topic-art.js';

const [, ,out,...requested]=process.argv;
if(!out || !out.endsWith('.html'))throw Error('Supply a new HTML file and optionally one or more unit IDs.');
const orders=batches.filter(b=>b.pattern==='order');
const byId=new Map(orders.map(b=>[b.unit,b]));
const units=requested.length?[...new Set(requested)]:[...byId.keys()];
assert.ok(units.length && units.every(id=>byId.has(id)),'Expected reviewed ordering units');
const read=path=>readFileSync(new URL(path,import.meta.url));
function preview(id){
  // Keep draws reproducible when a different unit is added.
  let seed=218+Number(id.slice(6));
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
  const levels=scenariosFor(id).filter(d=>d.focusSlot==='item').sort((a,b)=>a.level-b.level);
  assert.deepEqual(levels.map(d=>d.level),[1,2,3]);
  const art='data:image/webp;base64,'+read('../'+topicArt(id)).toString('base64');
  const recipes=levels.map(def=>{
    let previous;
    const draws=Array.from({length:5},()=>{
      const indices=generateScenario(def,{random,previous}).indices;
      previous=indices;
      function walk(path){
        const scene=generateScenario(def,{indices});
        let reply;
        for(const choice of path)({reply}=scene.choose(choice));
        if(!scene.turn){
          assert.ok(reply.es && reply.fr);
          assert.equal(path.length,2*def.level);
          return {reply};
        }
        assert.ok(path.length<6);
        const {prompt,options}=scene.turn;
        assert.equal(options.length,2);
        return {prompt,options:options.map(({es,fr})=>({es,fr})),branches:[0,1].map(i=>walk([...path,i]))};
      }
      return walk([]);
    });
    return {title:def.title,level:def.level,draws};
  });
  return {title:byId.get(id).title,art,recipes};
}
const library=JSON.stringify(units.map(preview)).replaceAll('<','\\u003c');
const html=read('order-preview.html').toString().replace('INSERTJSON',()=>library);
writeFileSync(out,html,{flag:'wx'});
console.log(units.length+' settings · 3 levels · 5 draws per level · '+out);
