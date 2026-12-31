// node count.mjs KB.json [tau] [tauFr] -> how many facts, words and distinct sentences the engine can reach
import { readFileSync } from 'node:fs'; import { Engine, CONSTRUCTIONS } from './engine.mjs'
const [, , path, tau = .8, tauFr = .5] = process.argv, kb = JSON.parse(readFileSync(path)), e = new Engine(kb, { tau: +tau, tauFr: +tauFr })
let tot = 0; const P = { want: 12, 'go-for': 4, 'went-closed': 4, 'need-for': 4, cannot: 4, 'if-had': 4, lost: 4, because: 4, mood: 2, 'when-mood': 2 }, row = {}
for (const c of CONSTRUCTIONS) { const pool = (e.ix[c.rel] ?? []).filter(f => !c.ok || c.ok(e, f)); let n = pool.length * (P[c.id] ?? 1)
  if (c.id === 'rather') n = 4 * pool.reduce((s, f) => s + e.objV.get(f.v + '|' + f.g).filter(h => h.n !== f.n && e.N[h.n].topic === e.N[f.n].topic).length, 0)
  if (c.id === 'errand') n = 4 * pool.reduce((s, f) => s + e.shopN.get(f.n).length, 0)
  row[c.id] = n; tot += n }
const words = new Set(); for (const rel in e.ix) for (const f of e.ix[rel]) { if (f.n !== undefined) words.add(f.n) }
console.log({ facts: Object.fromEntries(Object.entries(e.ix).map(([k, v]) => [k, v.length])), nouns: kb.N.length, nounsCovered: words.size, distinctSentences: tot, row })
