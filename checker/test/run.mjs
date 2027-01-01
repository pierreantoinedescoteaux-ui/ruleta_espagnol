// node checker/test/run.mjs [cases-a.mjs]
import { read } from '../read.js';
const files = process.argv.slice(2).filter(x => x.endsWith('.mjs')); let ok = 0, n = 0, unread = 0, wrong = 0; // wrong: a correction nobody expects
for (const f of files.length ? files : ['cases-a.mjs', 'cases-b.mjs', 'cases-c.mjs', 'cases-d.mjs', 'cases-e.mjs', 'cases-f.mjs', 'cases-g.mjs', 'cases-h.mjs', 'cases-v.mjs', 'cases-l.mjs', 'cases-m.mjs']) {
  let sets; try { sets = (await import('./' + f)).default; } catch { continue; } let fok = 0, fn = 0;
  for (const { cases, ...turn } of sets) for (const [text, verdict, rights] of cases) {
    fn++; const r = read(turn, text, { strict: true }), got = r.message === 'met' ? 'met ' + Object.values(r.skills).join(',') : r.message;
    const safe = verdict === 'safe' && !r.errors.length && !r.notes.some(x => /^Accent/.test(x.why) || x.why === 'Orthographe.');
    const same = safe || (verdict === 'no' ? r.message !== 'met' : verdict === 'met *' ? r.message === 'met' : verdict === got), fixes = safe || r.message !== 'met' || rights.length === r.errors.length && rights.every(x => r.errors.some(e => e.right.toLowerCase().includes(x.toLowerCase())));
    const spans = r.errors.every(e => e.start === undefined || text.slice(e.start, e.end).toLowerCase() === e.said.toLowerCase() || !e.said);
    if (r.errors.some(e => verdict !== 'no' && !rights.some(x => e.right.toLowerCase().includes(x.toLowerCase()) || x === e.said)) || !spans) wrong++;
    if (same && fixes && spans) fok++; else if (r.message === 'unknown') unread++; else console.log(`${turn.model} | ${text}\n    want ${verdict} ${JSON.stringify(rights)}\n    got  ${got} ${r.errors.map(e => `[${e.skill}] ${e.said}>${e.right}`).join('; ')} ${r.facts.map(e => `F ${e.said}>${e.right}`).join('; ')}${spans ? '' : ' BAD OFFSET'}`);
  }
  console.log(`${f}: ${fok} of ${fn} replies read as expected`); ok += fok; n += fn;
}
console.log(`${ok} of ${n} as expected, ${unread} left unread, ${n - ok - unread} read differently, ${wrong} with an unexpected correction`);
process.exitCode = wrong ? 1 : 0;
