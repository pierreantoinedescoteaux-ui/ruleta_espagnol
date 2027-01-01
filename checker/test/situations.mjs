// Every line listed in the situations must read as listed.
// node checker/test/situations.mjs [path to situations.json]
import fs from 'node:fs';
import { read, VERSION } from '../read.js';
const path = process.argv[2] ?? new URL('../../content/stage-1a/situations.json', import.meta.url);
const empty = { alternatives: [], mistakes: [], notes: [], uncertain: [], changed: [], target: [], verbs: [], focus: '', modelAvoids: [] };
const bad = []; let n = 0, slow = 0;
const check = (turn, es, kind, fine) => { const t = performance.now(), r = read(turn, es); if (n) slow = Math.max(slow, performance.now() - t); n++; if (!fine(r)) bad.push(`${turn.id} | ${kind} | ${es} | ${r.message} ${JSON.stringify(r.skills)} ${r.errors.map(e => `${e.said} > ${e.right}`).join(', ')}`); };
for (const { turns } of JSON.parse(fs.readFileSync(path)).situations) for (const base of turns) {
  if (base.task === 'understand') continue;
  for (const turn of [base, ...(base.variants ?? []).filter(v => !v.choices).map(v => ({ ...base, ...empty, ...v }))]) {
    const shown = avoids => r => r.message === 'met' && !r.errors.length && turn.tests.every(k => r.skills[k] === (avoids.includes(k) ? 'other' : 'ok'));
    check(turn, turn.model, 'model', shown(turn.modelAvoids ?? []));
    for (const a of turn.alternatives ?? []) check(turn, a.es, a.partial ? 'partial' : 'alternative', a.partial ? r => r.message === 'changed' : shown(a.avoids ?? []));
    for (const c of turn.changed ?? []) check(turn, c.es ?? c, 'changed', r => r.message === 'changed');
    for (const m of turn.mistakes ?? []) check(turn, m.es, 'mistake', r => r.message === 'met' && r.errors.length > 0);
  }
}
bad.forEach(x => console.log(x));
console.log(`${VERSION}: ${n - bad.length} of ${n} listed lines read as listed, slowest after the first ${slow.toFixed(0)} ms`);
process.exitCode = bad.length ? 1 : 0;
