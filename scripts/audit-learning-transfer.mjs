// Read-only diagnostic for the two baseline cases in docs/LINGUISTICS.md.
// Use actual selectors with isolated synthetic profiles. No UI or network.
// Draws measure opportunities. They do not establish retention or approval.
import {load} from '../js/store.js';
import {families} from '../js/grammar-context.js';
import {verbTransfer} from '../js/transfer.js';
import {memoryPack} from '../js/memory.js';
import {createFlow} from '../js/flow.js';
import {ruleRound} from '../js/rule-engine.js';
import {lessons} from '../js/rule-data.js';
import {inventory, skillKeys} from '../js/grammar-drills.js';

function generator(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}

function contrastSample() {
  const lesson = lessons.find(l => l.id === 'gustar');
  if (!lesson) throw new Error('Check the named gustar lesson route before sampling');
  const random = generator(93448);
  const byVerbsRequested = new Map();
  const draws = 10000;
  let both = 0;
  for (let n = 0; n < draws; n++) {
    const answers = ruleRound(load(), lesson, random).map(t => t.item.answer.toLowerCase());
    if (answers.includes('gusta') && answers.includes('gustó')) both++;
    const key = answers.filter(a => a.startsWith('gust')).sort().join(' + ') || '(none)';
    byVerbsRequested.set(key, (byVerbsRequested.get(key) || 0) + 1);
  }
  return {lesson: lesson.title, draws, both, byVerbsRequested: Object.fromEntries(byVerbsRequested)};
}

function sampleTransfer(attempts) {
  const st = load();
  st.settings.spins = 10;
  const {items, rows, missed} = verbTransfer(st, attempts);
  if (missed.length || !rows.length) return {rows: rows.length, missed: missed.length, draws: 0};
  const pack = {...memoryPack(st, items, 'Verbes en phrases'), rows, social: []};
  const flow = createFlow(pack.id, st, {random: generator(221), resuming: true}, pack);
  // Deliberately request two rounds of draws. Only a UI replay determines
  // whether the app actually offers that many turns or exits the activity.
  const lines = [];
  for (let n = 0; n < 2 * st.settings.spins; n++) {
    const task = flow.next('full');
    if (!task) break;
    lines.push(task.row.es);
    flow.record(task, 'right', true);
  }
  const first = new Set(lines.slice(0, st.settings.spins));
  const all = new Set(lines);
  return {rows: rows.length, draws: lines.length, distinct: all.size,
    newInSecondTen: all.size - first.size, examples: [...all].slice(0, 6)};
}

// A single correct response can be appropriate for a narrowly defined use.
// Count exact sentence and response diversity for editorial review only. A different
// string need not be a new scenario and open-ended alternatives are excluded.
const byDecision = skillKeys.map(key => {
  const rows = inventory.filter(t => t.key === key);
  const responses = new Set(rows.map(t => t.item.answer.trim().normalize().toLowerCase()));
  return {key, family: families[key], rows: rows.length, responses: responses.size,
    sentences: new Set(rows.map(t => t.item.es.trim().normalize().toLowerCase())).size};
});

const attempts = [
  {key: 'comer|pret|3', grade: 3},
  {key: 'hablar|pret|1', grade: 2, support: 'table'},
  {key: 'vivir|pret|2', grade: 3, hinted: true}
];
console.log(JSON.stringify({
  inventory: {decisionIds: skillKeys.length, rows: inventory.length,
    atMostTwoRows: byDecision.filter(d => d.rows <= 2).length,
    singleExpectedString: byDecision.filter(d => d.responses === 1).length,
    multipleSentencesOneString: byDecision.filter(d => d.sentences > 1 && d.responses === 1).length,
    decisions: process.argv.includes('--details') ? byDecision : undefined},
  namedLesson: contrastSample(),
  singleUnaidedForm: sampleTransfer(attempts),
  threeUnaidedForms: sampleTransfer(attempts.map(({key}) => ({key, grade: 3})))
}, null, 2));
