// node sample.mjs KB.json SPLIT N SEED [tau] [tauFr] -> JSON lines: constructions in rotation, each on a random word of that split
import { readFileSync } from 'node:fs'; import { Engine, CONSTRUCTIONS, make, rng } from './engine.mjs'
const [, , path, split, n = 40, seed = 1, tau = .8, tauFr = .5] = process.argv
const kb = JSON.parse(readFileSync(path)), e = new Engine(kb, { tau: +tau, tauFr: +tauFr }), r = rng(+seed)
const from = f => split === 'all' || [f.n, f.at].some(i => i !== undefined && kb.N[i].split === split) || (f.a !== undefined && kb.A[f.a].split === split) || (f.v !== undefined && kb.V[f.v].split === split)
const out = [], used = new Map()
for (let k = 0, guard = 0; out.length < +n && guard < 5000; guard++) {
  const c = CONSTRUCTIONS[k++ % CONSTRUCTIONS.length], pool = (e.ix[c.rel] ?? []).filter(f => from(f) && (!c.ok || c.ok(e, f))); if (!pool.length) continue
  const words = [...new Set(pool.map(f => f.n ?? 'a' + f.a))].sort((a, b) => (used.get(a) ?? 0) - (used.get(b) ?? 0) || r() - .5), w = words[0]   // words first, so frequent words do not dominate
  const s = make(e, c, pool.filter(f => (f.n ?? 'a' + f.a) === w)[Math.floor(r() * pool.filter(f => (f.n ?? 'a' + f.a) === w).length)], r, Math.floor(r() * 4)); used.set(w, (used.get(w) ?? 0) + 1)
  if (s) out.push(s)
}
for (const s of out) console.log(JSON.stringify(s))
