// Editor-only audit. Read shipped lesson data, never a learner profile.
// node scripts/audit-generator.mjs [--details]
import { facets } from '../js/taxonomy.js';
import { practicePack } from '../js/group-practice.js';
import { packs } from '../js/free-data.js';
import { examples, variations } from '../js/free-engine.js';
import { createExchange, talkWords } from '../js/exchange.js';
import { flowChoices } from '../js/flow.js';
import { keyFor } from '../js/stars.js';
import { uniqueCards } from '../js/catalog.js';

// Replay every permitted learner choice at each of a few fixed slot draws.
// This samples sequences of goals. Distinct speakers, dates and endings can
// have the same goal sequence. Future random branches may add more paths.
function goalPaths(id) {
  const paths = new Set();
  for (const [level,sequence] of [[1,0],[1,2],[1,3],[3,0],[3,2],[3,3]])
  for (const initiator of [false,true]) for (const draw of [0,.3,.55,.8,.999]) {
    function visit(choices) {
      const scene = createExchange(id,{level,sequence,initiator,random:()=>draw});
      const goals = [];
      for (const i of choices) {
        goals.push(scene.turn.aim);
        if (!scene.choose(i)) throw Error('Invalid replay '+id);
      }
      if (!scene.turn) return paths.add(goals.join(' → '));
      if (choices.length>=16) throw Error('Check dialogue depth '+id);
      const {target,options} = scene.turn;
      for (const i of target==null ? options.keys() : [target]) visit([...choices,i]);
    }
    visit([]);
  }
  return [...paths];
}

const all = new Map();
const summary = [], details = {};
for (const p of packs) {
  const rows = [...examples(p.id), ...variations(p.id)];
  const eligible = new Set(talkWords(p.id));
  const single = [], uncovered = [], oneFrame = [];
  for (const card of p.items) {
    // The production scheduler indexes a target by Spanish label within a
    // topic. Count each ES/FR sense once across topics via the stable key.
    const prompts = rows.filter(r=>r.headword===card.es);
    const key = keyFor(card);
    if (!all.has(key)) all.set(key,{lines:new Set(), dialogue:false});
    const sense = all.get(key);
    sense.dialogue ||= eligible.has(card.es);
    for (const r of prompts) sense.lines.add(r.es);
    if (!prompts.length) uncovered.push(card.es);
    if (new Set(prompts.map(r=>r.es)).size===1) single.push(card.es);
    if (new Set(prompts.map(r=>r.frame)).size===1) oneFrame.push(card.es);
  }
  const paths = goalPaths(p.id);
  const filters = flowChoices(p.id);
  const narrow = filters.filter(({inf,tense}) =>
    new Set(rows.filter(r=>r.inf===inf && r.tense===tense).map(r=>r.frame)).size===1);

  summary.push({topic:p.id, cards:p.items.length, lines:new Set(rows.map(r=>r.es)).size,
    noLine:uncovered.length, oneLine:single.length, oneFrame:oneFrame.length,
    dialogueFocus:eligible.size, observedGoalPaths:paths.length, narrowFilters:narrow.length, filters:filters.length});
  details[p.id]={narrow,uncovered,single,oneFrame,dialogueFocus:[...eligible],paths};
}
console.table(summary);
console.log({catalog:uniqueCards.length, distinctSenses:all.size,
  oneLine:[...all.values()].filter(x=>x.lines.size===1).length,
  dialogueFocus:[...all.values()].filter(x=>x.dialogue).length});
// Search views overlap. Count only prompts the learner can actually get
// when that specific sense is the target, never incidental slot appearances.
const views = facets.map(facet => {
  const pack = practicePack(facet, 'facet-'+facet.id);
  const lines = new Map(pack.items.map(card=>[keyFor(card), new Set()]));
  for (const row of pack.rows) lines.get(row.sense).add(row.es);
  const counts = [...lines.values()].map(set=>set.size);
  return {id:facet.id, title:facet.title, items:counts.length,
    missing:counts.filter(n=>!n).length, single:counts.filter(n=>n===1).length,
    dialogue:Boolean(pack.social?.length)};
});
console.log({searchViews:views.length, missingTargets:views.filter(v=>v.missing).length,
  singleExampleOnly:views.filter(v=>v.items && v.items===v.single).length,
  withDialogue:views.filter(v=>v.dialogue).length});
details.views = views;
if (process.argv.includes('--details')) console.log(JSON.stringify(details,null,2));
