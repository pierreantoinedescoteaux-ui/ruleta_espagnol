// Report separate denominators for study-card coverage and language in actual turns.
// Run from the repository with node scripts/audit-replay.mjs [--queue].
import { topics } from '../js/catalog.js';
import { packs } from '../js/free-data.js';
import { practicePack,scenes } from '../js/group-practice.js';
import { progression } from '../js/levels.js';
import { createFlow } from '../js/flow.js';
import { socialRoles } from '../js/social.js';
import { dialogueList,topicGroups,openScenario } from '../js/topic-study.js';
import { localGloss,dictionaryGloss } from '../js/gloss.js';
import { load } from '../js/store.js';
import { keyFor } from '../js/stars.js';
import { createMeeting } from '../js/meeting-engine.js';
import { generateScenario } from '../js/scenario-engine.js';

const missing=new Map(),lookup=new Set(),words=new Set(),cards=new Set(),ids=new Set();
const report={positions:0,direct:0,sentence:0,unsupported:0,withFrench:0,topics:0};
const summary={definitions:0,generated:0,turns:0};
const queue=[];
function sample(scene,branch){
  while(scene.turn){
    summary.turns++;
    const {prompt,options,target}=scene.turn;
    const index=target ?? (branch%2 ? options.length-1 : 0);
    const {reply}=scene.choose(index);
    for(const line of [prompt,...options,reply]){
      if(!line?.es)continue;
      for(const es of [line.es,...(line.alternatives || [])]){
        for(const token of es.toLowerCase().match(/\p{L}+/gu)||[]){
          if(words.has(token))continue;
          words.add(token);
          if(!localGloss(token).length)missing.set(token,es);
        }
      }
    }
  }
}
let salt=314;
const random=()=>((salt=(Math.imul(salt,1664525)+1013904223)>>>0)/2**32);
const originalRandom=Math.random;
try{
  Math.random=random;
  for(const [i,group] of topics.entries()){
    const st=load(),base=packs.find(p=>p.id===group.pack);
    const pack=base || practicePack(group,'theme-'+i,scenes[i]);
    const p=progression(pack,st);
    const scope=p.scope();
    const defs=dialogueList(pack,p);
    const tiers=topicGroups(pack,st,p,defs);
    const offered=tiers.flatMap(g=>g.words.concat(g.verbs));
    const social=pack.social || socialRoles(pack.id,pack.items);
    const flow=createFlow(pack.id,st,{...scope,social},base?null:pack);
    let found=false;
    for(const card of scope.cards){
      const plan=flow.followUp('recall',[card]);
      report.positions++;
      const k=keyFor(card);
      if(card.fr?.trim())report.withFrench++;
      if(!offered.some(o=>o.card===card))throw Error('Missing in book '+k);
      cards.add(k);
      if(plan?.mode==='talk'){
        report.direct++;
        found=true;
      }else{
        if(plan)report.sentence++;
        else report.unsupported++;
        queue.push({topic:pack.title,id:k,es:card.es,fr:card.fr,next:plan?.mode || null});
      }
    }
    if(found)report.topics++;
    for(const def of defs){
      if(ids.has(def.id))throw Error('Repeated dialogue ID '+def.id);
      ids.add(def.id);
      summary.definitions++;
      if(def.steps)summary.generated++;
      for(let n=0;n<24;n++){
        const scene=def.steps?generateScenario(def,{random}):openScenario(st,def,n,false,()=>{});
        sample(scene,n);
      }
    }
  }
  for(let level=0;level<=2;level++)for(let n=0;n<24;n++)sample(createMeeting({level,length:8,random}),n);
}finally{Math.random=originalRandom}
for(const [word] of missing)if(await dictionaryGloss(word)){
  lookup.add(word);missing.delete(word);
}
if(process.argv.includes('--queue')){
  for(const row of queue)console.log(JSON.stringify(row));
}else{
  console.log('Fresh level 1', {...report,distinct:cards.size});
  console.log('Dialogue sample', {...summary,tokens:words.size,dictionary:lookup.size,gaps:missing.size});
  for(const [word,es] of missing)console.log(word,'·',es);
}
if(missing.size || report.unsupported || report.positions!==report.withFrench)process.exitCode=1;
