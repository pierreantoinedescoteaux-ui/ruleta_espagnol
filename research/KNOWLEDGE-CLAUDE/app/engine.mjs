// Offline sentence engine. No model, no network, no dependency: facts from kb.json + constructions written once.
const V = /^(?!h(?:aut|éros|aricot|andi|ockey|asard|amac|ibou))[aeiouyhéèêâîôûœ]/i
const el = (w, x) => V.test(x) ? w.slice(0, -1) + '’' + x : w + ' ' + x                 // je/ne/de/la + vowel
const contract = s => s.replace(/\bde el\b/g, 'del').replace(/\ba el\b/g, 'al')
const cap = s => s.replace(/^[¿«]?./, c => c.toUpperCase())
export function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
const pick = (r, a) => a[Math.floor(r() * a.length)]

// person: 0 yo, 1 tú, 2 ella, 3 nosotros
const REFL = [['me', 'me'], ['te', 'te'], ['se', 'se'], ['nos', 'nous']]
const ES = { quiero: ['quiero', 'quieres', 'ella quiere', 'queremos'], voy: ['voy a', 'vas a', 'ella va a', 'vamos a'], tengo: ['tengo que', 'tienes que', 'ella tiene que', 'tenemos que'],
  puedo: ['puedo', 'puedes', 'ella puede', 'podemos'], necesito: ['necesito', 'necesitas', 'ella necesita', 'necesitamos'], fui: ['fui', 'fuiste', 'ella fue', 'fuimos'], prefiero: ['prefiero', 'prefieres', 'ella prefiere', 'preferimos'],
  queria: ['quería', 'querías', 'ella quería', 'queríamos'], tenia: ['tenía', 'tenías', 'tenía', 'teníamos'], fui2: ['fui', 'fuiste', 'fue', 'fuimos'], perdi: ['perdí', 'perdiste', 'ella perdió', 'perdimos'], puedo2: ['puedo', 'puedes', 'puede', 'podemos'], tuviera: ['tuviera', 'tuvieras', 'ella tuviera', 'tuviéramos'], podria: ['podría', 'podrías', 'podría', 'podríamos'] }
const FR = { quiero: ['je veux', 'tu veux', 'elle veut', 'nous voulons'], voy: ['je vais', 'tu vas', 'elle va', 'nous allons'], tengo: ['je dois', 'tu dois', 'elle doit', 'nous devons'],
  puedo: ['je peux', 'tu peux', 'elle peut', 'nous pouvons'], necesito: ['j’ai besoin', 'tu as besoin', 'elle a besoin', 'nous avons besoin'], fui: ['je suis allé', 'tu es allé', 'elle est allée', 'nous sommes allés'], prefiero: ['je préfère', 'tu préfères', 'elle préfère', 'nous préférons'],
  queria: ['je voulais', 'tu voulais', 'elle voulait', 'nous voulions'], tenia: ['je n’avais pas', 'tu n’avais pas', 'elle n’avait pas', 'nous n’avions pas'], perdi: ['j’ai perdu', 'tu as perdu', 'elle a perdu', 'nous avons perdu'], nopuedo: ['je ne peux pas', 'tu ne peux pas', 'elle ne peut pas', 'nous ne pouvons pas'], notengo: ['je n’ai pas', 'tu n’as pas', 'elle n’a pas', 'nous n’avons pas'], si: ['si j’avais', 'si tu avais', 'si elle avait', 'si nous avions'], podria: ['je pourrais', 'tu pourrais', 'elle pourrait', 'nous pourrions'] }

export class Engine {
  constructor(kb, { tau = .8, tauFr = .5, only = null } = {}) {
    Object.assign(this, kb); this.ix = {}
    const good = f => f.p >= tau && f.q !== undefined && f.q >= tauFr && (!only || only(f))
    for (const f of kb.facts) if (good(f)) (this.ix[f.rel] ??= []).push(f)
    const by = (rel, k) => { const m = new Map(); for (const f of this.ix[rel] ?? []) { const v = k(f); m.has(v) ? m.get(v).push(f) : m.set(v, [f]) } return m }
    this.objN = by('link', f => f.l === 'OBJ' ? f.n : -1); this.objV = by('link', f => f.l === 'OBJ' ? f.v + '|' + f.g : -1)
    this.placeN = by('place', f => f.n); this.shopN = by('shop', f => f.n); this.causeN = by('cause', f => f.n)
    this.has = new Set((this.ix.link ?? []).filter(f => f.l === 'OBJ').map(f => this.V[f.v].es + '|' + f.n))
    this.closed = new Set((this.ix.estar ?? []).filter(f => this.A[f.a].es === 'cerrado').map(f => f.n))
  }
  es(n) { return this.N[n].def } fr(n) { return this.N[n].F }
  proEs(n) { const r = this.N[n]; return (r.fem ? 'la' : 'lo') + (r.pl ? 's' : '') }
  proFr(n) { const F = this.fr(n); return F.pl ? 'les' : F.g === 'f' ? 'la' : 'le' }
  sub(n) { const F = this.fr(n); return (F.g === 'f' ? 'elle' : 'il') + (F.pl ? 's' : '') }
  inf(s, p) { const [w, ...t] = s.split(' '); return [/(ar|er|ir|ír)se$/.test(w) ? w.slice(0, -2) + REFL[p][0] : w, ...t].join(' ') }      // ponerse -> ponerme
  infFr(s, p) { return s.replace(/^se /, () => REFL[p][1] + ' ').replace(/^s’/, () => [ 'm’', 't’', 's’', 'nous '][p]) }
  adj(a, n) { const r = this.N[n], F = this.fr(n); return [this.A[a].E[(r.fem ? 1 : 0) + (r.pl ? 2 : 0)], this.A[a].F[(F.g === 'f' ? 1 : 0) + (F.pl ? 2 : 0)]] }
  link(f) { return [f.s.slice(7, -1), f.F] }                                                // "Quiero comer el pan." -> comer el pan
  act(k) { return [this.acts[k].es, this.acts[k].fr] }
}

// Every construction: which facts it needs (from) and how to say it. `g` names the grammar it practises.
const have = (e, v, n) => e.has.has(v + '|' + n)
const o = (pr, x) => pr === 'les' ? 'les ' + x : el(pr, x)
const GET = ['comprar', 'buscar'], AFTER = new Set(['comprar', 'buscar', 'encontrar', 'ver', 'tener', 'pedir', 'mirar', 'vender', 'perder', 'elegir', 'traer', 'necesitar', 'olvidar', 'preferir', 'recordar', 'conocer', 'devolver', 'recibir', 'conseguir'])
const cause = f => ({ rel: 'cause', pool: f })
export const CONSTRUCTIONS = [
  { id: 'want', g: 'querer/ir a/tener que + infinitivo', rel: 'link', say(e, f, r, p) { const [a, b] = e.link(f), k = pick(r, ['quiero', 'voy', 'tengo']); return [`${ES[k][p]} ${e.inf(a, p)}`, `${FR[k][p]} ${e.infFr(b, p)}`] } },
  { id: 'can?', g: 'pregunta con poder', rel: 'link', say(e, f) { const [a, b] = e.link(f); return [`¿Puedes ${e.inf(a, 1)}?`, `Tu peux ${e.infFr(b, 1)} ?`] } },
  { id: 'state', g: 'estar + estado, concordancia', rel: 'estar', say(e, f) { const [x, y] = e.adj(f.a, f.n), F = e.fr(f.n); return [f.s.slice(0, -1), `${F.d} ${F.pl ? 'sont' : 'est'} ${y}`] } },
  { id: 'quality', g: 'ser + cualidad, concordancia', rel: 'ser', say(e, f) { const [x, y] = e.adj(f.a, f.n), F = e.fr(f.n); return [f.s.slice(0, -1), `${F.d} ${F.pl ? 'sont' : 'est'} ${y}`] } },
  { id: 'so', g: 'así que + pronombre', rel: 'cause', say(e, f) { return [f.s.slice(0, -1), f.f.slice(0, -1)] } },
  { id: 'because', g: 'porque', rel: 'cause', say(e, f, r, p) { const [x, y] = e.adj(f.a, f.n), F = e.fr(f.n), N = e.N[f.n]; return [`${ES.voy[p]} ${e.V[f.v].es} ${N.def} porque ${N.pl ? 'están' : 'está'} ${x}`, `${FR.voy[p]} ${f.g} ${F.d} parce qu’${e.sub(f.n)} ${F.pl ? 'sont' : 'est'} ${y}`] } },
  { id: 'although', g: 'aunque', rel: 'cause', say(e, f) { const [x, y] = e.adj(f.a, f.n), F = e.fr(f.n), N = e.N[f.n]; return [`aunque ${N.def} ${N.pl ? 'están' : 'está'} ${x}, no ${e.proEs(f.n)} voy a ${e.V[f.v].es}`, `même si ${F.d} ${F.pl ? 'sont' : 'est'} ${y}, je ne vais pas ${o(e.proFr(f.n), f.g)}`] } },
  { id: 'if-state', g: 'si + imperfecto de subjuntivo', rel: 'cause', say(e, f) { const [x, y] = e.adj(f.a, f.n), F = e.fr(f.n), N = e.N[f.n]; return [`si ${N.def} no ${N.pl ? 'estuvieran' : 'estuviera'} ${x}, no tendría que ${e.V[f.v].es}${e.proEs(f.n)}`, `si ${F.d} ${F.pl ? 'n’étaient' : 'n’était'} pas ${y}, je ne devrais pas ${o(e.proFr(f.n), f.g)}`] } },
  { id: 'go-for', g: 'ir a + lugar, para + infinitivo', rel: 'place', say(e, f, r, p) { const [a, b] = e.act(f.act); return [`${ES.voy[p]} ${e.es(f.n)} para ${e.inf(a, p)}`, `${FR.voy[p]} ${e.fr(f.n).a} pour ${e.infFr(b, p)}`] } },
  { id: 'went-closed', g: 'pretérito + imperfecto', rel: 'place', ok: (e, f) => e.closed.has(f.n), say(e, f, r, p) { const [a, b] = e.act(f.act); return [`${ES.fui[p]} a ${e.es(f.n)} para ${e.inf(a, p)}, pero ${e.N[f.n].pl ? 'estaban' : 'estaba'} ${e.adj(e.A.findIndex(z => z.es === 'cerrado'), f.n)[0]}`, `${FR.fui[p]} ${e.fr(f.n).a} pour ${e.infFr(b, p)}, mais c’était fermé`] } },
  { id: 'need-for', g: 'necesitar … para', rel: 'need', say(e, f, r, p) { const [a, b] = e.act(f.act); return [`${ES.necesito[p]} ${e.es(f.n)} para ${e.inf(a, p)}`, `${FR.necesito[p]} ${e.fr(f.n).de} pour ${e.infFr(b, p)}`] } },
  { id: 'cannot', g: 'no poder … porque no', rel: 'need', say(e, f, r, p) { const [a, b] = e.act(f.act); return [`no ${ES.puedo2[p]} ${e.inf(a, p)} porque no ${['tengo', 'tienes', 'tiene', 'tenemos'][p]} ${e.es(f.n)}`, `${FR.nopuedo[p]} ${e.infFr(b, p)} parce que ${FR.notengo[p]} ${e.fr(f.n).d}`.replace('que elle', 'qu’elle')] } },
  { id: 'if-had', g: 'si tuviera … podría', rel: 'need', say(e, f, r, p) { const [a, b] = e.act(f.act); return [`si ${ES.tuviera[p]} ${e.es(f.n)}, ${ES.podria[p]} ${e.inf(a, p)}`, `${FR.si[p]} ${e.fr(f.n).d}, ${FR.podria[p]} ${e.infFr(b, p)}`] } },
  { id: 'this-is', g: 'relativo que / dont', rel: 'need', say(e, f) { const [a, b] = e.act(f.act), N = e.N[f.n], F = e.fr(f.n); return [`${N.pl ? (N.fem ? 'estas son' : 'estos son') : N.fem ? 'esta es' : 'este es'} ${N.def} que necesito para ${e.inf(a, 0)}`, `${F.pl ? 'ce sont' : 'c’est'} ${F.d} dont j’ai besoin pour ${e.infFr(b, 0)}`] } },
  { id: 'lost', g: 'pretérito, consecuencia', rel: 'need', ok: (e, f) => have(e, 'perder', f.n), say(e, f, r, p) { const [a, b] = e.act(f.act); return [`${ES.perdi[p]} ${e.es(f.n)}, así que no ${ES.puedo2[p]} ${e.inf(a, p)}`, `${FR.perdi[p]} ${e.fr(f.n).d}, alors ${FR.nopuedo[p]} ${e.infFr(b, p)}`] } },
  { id: 'mood', g: 'estar + ánimo, así que', rel: 'mood', say(e, f, r) { const [a, b] = e.act(f.act), A = e.A[f.a], s = r() < .5 ? 1 : 0; return [`estoy ${A.E[s]}, así que voy a ${e.inf(a, 0)}`, `je suis ${A.F[s]}, alors je vais ${e.infFr(b, 0)}`] } },
  { id: 'when-mood', g: 'cuando + presente', rel: 'mood', say(e, f, r) { const [a, b] = e.act(f.act), A = e.A[f.a], s = r() < .5 ? 1 : 0; return [`cuando estoy ${A.E[s]}, prefiero ${e.inf(a, 0)}`, `quand je suis ${A.F[s]}, je préfère ${e.infFr(b, 0)}`] } },
  { id: 'rather', g: 'preferir … en vez de', rel: 'link', ok: (e, f) => f.l === 'OBJ' && !e.N[f.n].person, say(e, f, r, p) {
      const same = e.objV.get(f.v + '|' + f.g).filter(h => h.n !== f.n && !e.N[h.n].person && h.F.startsWith(f.g) && e.N[h.n].topic === e.N[f.n].topic && e.N[h.n].pl === e.N[f.n].pl); if (!same.length) return null
      const h = pick(r, same), [a, b] = e.link(f); return [`${ES.prefiero[p]} ${e.inf(a, p)} en vez de ${e.es(h.n)}`, `${FR.prefiero[p]} ${e.infFr(b, p)} plutôt que ${e.fr(h.n).d}`] } },
  { id: 'buy-to', g: 'para + infinitivo + pronombre', rel: 'link', ok: (e, f) => f.l === 'OBJ' && GET.includes(e.V[f.v].es) && !e.N[f.n].person, say(e, f, r, p) {
      const next = e.objN.get(f.n).filter(h => !AFTER.has(e.V[h.v].es) && h.F === h.g + ' ' + e.fr(f.n).d && !/se$/.test(e.V[h.v].es) && !/^(se |s’)/.test(h.g)); if (!next.length) return null
      const h = pick(r, next), [a, b] = e.link(f); return [`${ES.quiero[p]} ${a} para ${e.V[h.v].es}${e.proEs(f.n)}`, `${FR.quiero[p]} ${b} pour ${o(e.proFr(f.n), h.g)}`] } },
  { id: 'errand', g: 'imperfecto + pretérito, cadena de 3 hechos', rel: 'need', ok: (e, f) => e.shopN.has(f.n), say(e, f, r, p) { const [a, b] = e.act(f.act), s = pick(r, e.shopN.get(f.n));
      return [`${ES.queria[p]} ${e.inf(a, p)}, pero no ${ES.tenia[p]} ${e.es(f.n)}, así que ${ES.fui2[p]} a ${e.es(s.at)} para comprar${e.proEs(f.n)}`, `${FR.queria[p]} ${e.infFr(b, p)}, mais ${FR.tenia[p]} ${e.fr(f.n).d}, alors ${FR.fui[p]} ${e.fr(s.at).a} pour ${o(e.proFr(f.n), 'acheter')}`] } },
]
export function make(e, c, f, r, p = 0) {
  if (c.ok && !c.ok(e, f)) return null
  const s = c.say(e, f, r, p); if (!s || s.some(x => /undefined|null/.test(x))) return null
  const end = x => /[?]$/.test(x) ? x : x + '.'
  return { es: cap(end(contract(s[0]))), fr: cap(end(s[1])), c: c.id, g: c.g, fact: f }
}
export function forWord(e, isWord, r, per = 1) {                       // sentences that really use one vocabulary entry
  const out = []; for (const c of CONSTRUCTIONS) { const pool = (e.ix[c.rel] ?? []).filter(f => isWord(f) && (!c.ok || c.ok(e, f))); let k = 0
    for (let t = 0; t < 12 && k < per && pool.length; t++) { const s = make(e, c, pick(r, pool), r, Math.floor(r() * 4)); if (s) { out.push(s); k++ } } } return out
}
