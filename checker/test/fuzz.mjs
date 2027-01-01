// Scrambled replies: nothing may crash, every span must match the typed text,
// a changed or unknown reply must carry no score, and a miss needs an error.
import { read, boxes, readBoxes } from '../read.js';
let seed = +(process.argv[2] ?? 1); const rnd = n => (seed = (seed * 48271) % 2147483647) % n;
const sets = []; for (const f of ['a', 'b', 'c', 'd']) try { sets.push(...(await import(`./cases-${f}.mjs`)).default); } catch { /* not written yet */ }
const words = [...new Set(sets.flatMap(s => [s.model, ...s.cases.map(c => c[0])]).join(' ').split(/\s+/))], bad = new Map(); let n = 0, slow = 0;
for (let k = 0; k < 6000; k++) {
  const { cases, ...turn } = sets[rnd(sets.length)], w = (rnd(3) ? turn.model : cases[rnd(cases.length)][0]).split(/\s+/);
  for (let c = 1 + rnd(3); c--;) { const i = rnd(w.length + 1), op = rnd(5); if (op === 0) w.splice(i, 1); else if (op === 1) w.splice(i, 0, words[rnd(words.length)]); else if (op === 2) w[i] = words[rnd(words.length)]; else if (op === 3 && w[i]) w[i] = w[i].slice(0, rnd(w[i].length + 1)) + 'aeiourlsn'[rnd(9)] + w[i].slice(rnd(w[i].length + 1)); else if (w[i] && w[i + 1]) [w[i], w[i + 1]] = [w[i + 1], w[i]]; }
  const text = w.filter(Boolean).join(' '); let why; const t = performance.now(); n++;
  try {
    const r = read(turn, text, { strict: true });
    if (Object.keys(r.skills).join() !== turn.tests.join()) why = 'skill names';
    if (Object.values(r.skills).some(v => !['ok', 'miss', 'other', 'check'].includes(v))) why = 'verdict';
    if (r.message !== 'met' && (r.errors.length || Object.values(r.skills).some(v => v !== 'check'))) why = 'scored without a met message';
    for (const e of [...r.errors, ...r.notes]) if (e.start !== undefined && text.slice(e.start, e.end).toLowerCase() !== e.said.toLowerCase()) why = `span ${e.said} @ ${text.slice(e.start, e.end)}`;
    for (const [s, v] of Object.entries(r.skills)) if (v === 'miss' && !r.errors.some(e => e.skill === s)) why = `miss without an error: ${s}`;
    if (r.errors.some(e => e.skill && r.skills[e.skill] !== 'miss')) why = 'error without a miss';
    if (r.errors.some(e => e.said === e.right || /undefined|null/.test(e.said + e.right + e.why))) why = 'empty correction';
    if (k % 7 === 0) readBoxes(turn, boxes(turn).filter(b => b.skills).map(() => words[rnd(words.length)]), { strict: true });
  } catch (e) { why = 'crash ' + e.message + ' ' + e.stack.split('\n')[1].trim(); }
  if (k > 5) slow = Math.max(slow, performance.now() - t);
  if (why) { const key = why.replace(/span .*/, 'span'); bad.set(key, [...bad.get(key) ?? [], `${turn.model} | ${text} ${why}`]); }
}
for (const [k, l] of bad) console.log(l.length, k, '\n   ', l.slice(0, 3).join('\n    '));
console.log(`${n} scrambled replies, ${[...bad.values()].flat().length} broken, slowest ${slow.toFixed(0)} ms`); process.exitCode = bad.size ? 1 : 0;
