// Print repeatable samples for review. The app stores no rendered lines.
// node scripts/scenario-demo.mjs [pack] [seed]
import { scenariosFor, generateScenario } from '../js/scenario-engine.js';

const [pack,seed='387']=process.argv.slice(2);
let n=Number(seed)>>>0;
const random=()=>((n=Math.imul(1664525,n)+1013904223>>>0)/2**32);
const definitions=(pack?[pack]:['run','coffee','feel','theme-18']).flatMap(scenariosFor);
if(!definitions.length)throw new Error('Try run, coffee or feel.');
for(const def of definitions) {
  let previous;
  console.log('\n## '+def.title+' · N'+def.level+' · '+def.id);
  // Same branch twice isolates variation from a different decision.
  // Third pass follows the second response to show a second path.
  for(const [i,index] of [0,0,1].entries()){
    const scene=generateScenario(def,{random,previous});
    previous=scene.indices;
    console.log('\n### Essai '+(i+1)+' · réponse '+(index+1)+'\n');
    while(scene.turn) {
      const {prompt,options}=scene.turn;
      console.log('- '+prompt.es+'  \n  *'+prompt.fr+'*');
      console.log('- **'+options[index].es+'**  \n  *'+options[index].fr+'*');
      const {reply}=scene.choose(index);
      if(reply)console.log('- '+reply.es+'  \n  *'+reply.fr+'*');
    }
  }
}
