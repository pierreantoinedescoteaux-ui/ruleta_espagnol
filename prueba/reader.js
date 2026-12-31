import { synonyms } from './synonyms.js';
// Reads one reply to one known question. A pattern must explain every word.
// Anything else is "unsure": no credit and no mistake recorded.
// Each skill gets: ok, miss, other (said another valid way) or nothing.
export const clean = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();

const opening = /^(?:pues|bueno|claro|ay|ah|mira|yo|a mi|la verdad|es que|porque|creo que|entonces|hola|camila|andres|muchas gracias|gracias|ya se|vengo mucho|voy(?= si )|ya me las probe|ella esta(?= bien)|si(?! (?:manana |hace |llueve|llover|llueva|va |hay )))\s+/;
const closing = /\s+(?:camila|andres|claro|gracias|la verdad)$/;
function trim(s) {
  for (let before; before !== s;) { before = s; s = s.replace(opening, '').replace(closing, ''); }
  return s;
}

// ---- reusable pieces. Each keeps the wrong forms a learner may produce.
const PUT = '(?<put>me voy a poner|voy a ponerme|me voy a ponerme|me pondre|me pondria|me pongo|me quiero poner|quiero ponerme|pienso ponerme|(?:te |se |le )?voy a poner(?:se|te)?|quiero poner|pondre|pongo|me voy poner|voy ponerme|voy a llevar|voy a usar|voy a vestir|llevare|usare|llevo|uso|quiero llevar|quiero usar)';
const putOK = /^(me voy a poner|voy a ponerme|me pondre|me pondria|me pongo|me quiero poner|quiero ponerme|pienso ponerme)$/;
const putOther = /llev|us(?:ar|are|o)$|vestir/;
const LIKE = n => `(?<like${n}>(?:me |las |los |la |les |se )?(?:gust(?:an|a|o|as)|encant(?:an|a|o)))`;
const FIT = '(?<fit>(?:me |las |los |la |se |yo )?qued(?:an|a|o|as))';
const WELL = '(?: (?:muy|super|re|bastante|tan))?(?: (?:bien|perfecto|perfectas?|perfectos|genial|lindas?|bonitas?|mejor)| super)';
const BUY = n => `(?<buy${n}>compre|compro|compraba|compraste|compramos|comprado|comprar|he comprado|he compre|compree|comprei)`;
const art = '(?<art>las|los|la|el|mis|mi|unas|unos|una|un)';
const color = (n, stem) => `(?<col${n}>${stem}(?:as|os|a|o))`;

function grade(rules, groups) {
  const skills = {}, fixes = {};
  for (const rule of rules) {
    const [skill, name, ok, right, other] = rule;
    const said = Object.entries(groups).find(([k, v]) => v !== undefined && k.replace(/\d$/, '') === name)?.[1];
    if (said === undefined) continue;
    const value = ok.test(said) ? 'ok' : other?.test(said) ? 'other' : 'miss';
    skills[skill] = value;
    if (value === 'miss') fixes[skill] = [said, right];
  }
  return { skills, fixes };
}

// turn: {forms:[regex source], rules, other:{skill:[regex]}, notes, parts}
export function read(turn, text) {
  const r = judge(turn, text);
  return r.status === 'read' ? { ...r, errors: errors(turn, r) } : r;
}
function judge(turn, text) {
  const all = clean(text);
  if (!all) return { status: 'empty' };
  const body = trim(all);
  for (const source of turn.forms) {
    const m = new RegExp(`^(?:${source})$`).exec(body);
    if (!m) continue;
    const g = m.groups ?? {};
    const result = { status: 'read', ...grade(turn.rules, g), notes: [], missing: [], also: [] };
    for (const [name, ok, right, why] of turn.notes ?? []) {
      const said = Object.entries(g).find(([k, v]) => v !== undefined && k.replace(/\d$/, '') === name)?.[1];
      if (said !== undefined && !ok.test(said)) result.also.push([said.replace(/ ?manana ?/, ''), right, why]);
    }
    for (const [name, ...label] of turn.parts ?? [])
      if (!Object.entries(g).some(([k, v]) => k.replace(/\d$/, '') === name && v !== undefined)) result.missing.push(label);
    accents(text, result);
    return result;
  }
  for (const [source, skills] of turn.other ?? []) {
    if (!new RegExp(`^(?:${source})$`).test(body)) continue;
    return { status: 'read', skills: Object.fromEntries(skills.map(k => [k, 'other'])), fixes: {}, notes: [], missing: [], also: [] };
  }
  const parts = bySkill(turn, body, all);
  if (parts) accents(text, parts);
  return parts ?? { status: 'unsure', negative: negative.test(body), skills: {}, fixes: {}, notes: [], missing: [] };
}

// ---- second reading, when no whole-sentence pattern fits. It judges each verb
// and colour on its own, so one broken verb never hides the others.
// unread: a word stands where the verb should be, and it is not one we know.
const negative = /\b(no|nunca|tampoco|sin)\b/;
const someoneElse = /\b(?:ella|camila|andres|tu|usted|(?:mi|tu) (?:mama|amiga|amigo|hermana|hermano)) (?:se|va|le|lo|la|las|tiene|quiere)\b/;
const helper = /^(?:yo|me|te|se|las|los|la|lo|le|les|voy|va|vas|van|vamos|ir|a|he|ha|han|has|tengo|quiero|pienso|estoy|fui)$/;
const small = /^(?:y|e|si|que|porque|por|pues|ya|es|muy|mas|mucho|muchisimo|muchos|muchas|tan|super|re|bastante|bien|tambien|entonces|manana|ayer|cuando|de|en|para|con|el|mi|mis|un|una|unas|unos|dos|estas|esas|ellas|ella|ellos|ay|claro)$/;
const heads = {
  ponerse: /^(?:pon|pus|pued?ner|lle?v(?!i)|us(?:ar|o|e|a)|vestir|vist[oe]$)/, gustar: /^(?:gust|encant|prefier|prefer)/, quedar: /^qued/,
  pasado: /^(?:compr|habl)/, provocar: /^provoc/,
};
// Another verb with the same meaning. The form still has to fit: me fascinan, not me fascina.
const slip = (a, b) => {                          // one letter off, long words only
  if (a === b) return 0;
  if (b.length < 6 || Math.abs(a.length - b.length) > 1) return 9;
  let i = 0; while (a[i] === b[i]) i++;
  return [[1, 1], [1, 0], [0, 1]].some(([x, y]) => a.slice(i + x) === b.slice(i + y)) ? 1 : 9;
};
function synonym(skill, turn, t) {
  const slot = skill === 'pasado' ? (/habl/i.test(turn.model) ? 'hablar' : 'comprar') : skill;
  let best = null;
  for (const [inf, v] of Object.entries(synonyms)) {
    if (v.slot !== slot) continue;
    const forms = [[inf, 'inf', 0], [`${inf}me`, 'inf', 0], ...['pres', 'pret', 'impf', 'fut', 'cond'].flatMap(k => v[k].map((f, i) => [clean(f), k, i]))];
    for (const [form, tense, person] of forms) { const d = slip(t, form); if (d < (best?.d ?? 9)) best = { d, inf, tense, person, v }; }
  }
  return best;
}
// What that verb should look like here, and whether it does.
function fitting(skill, { d, inf, tense, person, v }, said, right) {
  if (v.kind === 'thing') {
    const who = /n$/.test(right) ? 4 : 2;
    return { good: d === 0 && person === who && ['pres', 'pret', 'impf'].includes(tense) && /^me /.test(said), right: `me ${v.pres[who]}` };
  }
  if (skill === 'pasado') return { good: d === 0 && tense === 'pret' && person === 0, right: v.pret[0] };
  if (skill === 'gustar') return { good: d === 0 && tense === 'pres' && person === 0, right: v.pres[0] };
  const plan = tense === 'inf' ? /\bvoy a (?:me )?\S+$/.test(said) : ['pres', 'fut', 'cond'].includes(tense) && person === 0 && !/voy/.test(said);
  return { good: d === 0 && plan, right: ['usar', 'llevar'].includes(inf) ? `voy a ${inf}` : `me voy a ${inf}` };
}
const near = { ponerse: /^(?:botas|guantes|chaqueta|gafas|lentes)$/, gustar: /^(?:mas|porque|jugos|canciones|rojas)$/, quedar: /^bien$/, pasado: /^ayer$/, provocar: /^empanadas$/ };
const goodPut = new RegExp(`^(?:${PUT}|(?:pienso|quiero|voy a) (?:llevar|usar)|ponerme)$`);
const weather = /^(?:ll[ou]+[ev]|lluv)/;
const stem = w => w.replace(/(?:as|os|es|a|o|s)$/, '');

function bySkill(turn, body, all) {
  if (negative.test(body) || someoneElse.test(all)) return null;
  if (!turn.whole) body = body.replace(/ que (?:las |los |la )?negr(?:as|os|a|o)$/, '');
  const w = body.split(' '), model = clean(turn.model).split(' ');
  const verbs = turn.rules.map(r => heads[r[0]]).filter(Boolean);
  const same = Object.fromEntries(turn.rules.filter(r => heads[r[0]]).map(([k]) => [k, w.map(t => small.test(t) || helper.test(t) ? null : synonym(k, turn, t))]));
  const isVerb = t => verbs.some(h => h.test(t)) || Object.values(same).some(list => list[w.indexOf(t)]);
  const anchors = model.filter(t => (!small.test(t) || t === 'ayer') && !helper.test(t) && !isVerb(t) && !weather.test(t)).map(stem);
  const known = t => small.test(t) || helper.test(t) || isVerb(t) || weather.test(t) || /^(?:frio|hace|haga|hacer|hacia)$/.test(t) || anchors.includes(stem(t)) || /^(?:botas|rojas|chaqueta|sol|genial|perfecto|perfectas|aqui|noche|tienda|centro)$/.test(t);
  const strange = w.map((t, i) => known(t) ? -1 : i).filter(i => i >= 0);
  const found = anchors.filter(a => w.some(t => stem(t) === a)).length;
  // Something else was said, or too little of this sentence is here.
  if (strange.length > Math.max(1, w.length / 5) || (anchors.length && found < (turn.whole ? anchors.length / 2 : strange.length ? anchors.length : 0))) return null;
  if (w.length < 2) return null;

  const out = { status: 'read', loose: true, skills: {}, fixes: {}, notes: [], missing: [], also: [] };
  for (const [skill, , ok, right0, other] of turn.rules) {
    if (skill === 'color') {
      const c = w.find(t => stem(t) === stem(right0));
      if (c) { out.skills.color = c === right0 ? 'ok' : 'miss'; if (c !== right0) out.fixes.color = [c, right0]; }
      continue;
    }
    const twin = same[skill].findIndex(Boolean);
    const at = twin >= 0 ? twin : w.findIndex(t => heads[skill].test(t)), mark = w.findIndex(t => near[skill].test(t));
    const around = i => { let a = i, b = i; while (a && helper.test(w[a - 1])) a--; while (b + 1 < w.length && (heads[skill].test(w[b + 1]) || /^(?:voy|me)$/.test(w[b + 1]))) b++; return [a, b]; };
    let said = '', value = 'miss', right = right0;
    if (at >= 0) {
      const [a, b] = around(at);
      said = w.slice(a, b + 1).join(' ').replace(/^(?:yo |las |los |la |lo )+/, '');
      if (skill === 'pasado') said = said.replace(/^(?:me |le |les )/, '');
      if (/encant/.test(said)) right = right.replace('gust', 'encant');
      if (twin >= 0) {
        const fit = fitting(skill, same[skill][twin], said, right0);
        if (fit.good || (skill === 'ponerse' && goodPut.test(said))) value = 'other'; else right = fit.right;
        if (value === 'miss' && strange.includes(a - 1)) value = 'unread';
      } else if (ok.test(said)) value = 'ok';
      else if (skill === 'ponerse' ? (other.test(said) || said === 'ponerme' && !w.includes('yo') && !strange.includes(at - 1) && !/^(?:que|es)$/.test(w[at - 1])) && goodPut.test(said) : /^(?:prefiero|me (?:gust|encant|qued)a(?:ro|ba)n)$/.test(said) && (said === 'prefiero' || /n$/.test(right))) value = 'other';
      // "debo ponerme", "había comprado": maybe right, so never call it wrong.
      else if (strange.includes(a - 1) || (skill === 'ponerse' && a && /^(?:que|es)$/.test(w[a - 1])) || /^fui a |comprar(?:las|la)$/.test(said)) { value = 'unread'; said = `${w[a - 1]} ${said}`; }
    } else {
      if (mark < 0 || /\bde ayer\b/.test(body) && skill === 'pasado') continue;                      // that part of the message is absent
      const odd = strange.find(i => Math.abs(i - mark) <= 3);
      const aux = w.findIndex(t => t === 'voy');
      if (skill === 'gustar' && w.includes('quiero')) { value = 'unread'; said = 'quiero'; }
      else if (odd !== undefined) { const [a] = around(odd); value = 'unread'; said = w.slice(a, odd + 1).join(' '); }
      else if (skill === 'ponerse' && aux >= 0) { const [a] = around(aux); said = w.slice(a, aux + (w[aux + 1] === 'a' ? 2 : 1)).join(' '); }
    }
    out.skills[skill] = value;
    if (value === 'miss' || value === 'unread') out.fixes[skill] = [said, right];
  }
  const rain = w.findIndex(t => weather.test(t));
  if (rain >= 0 && turn.whole && !/^(?:llueve|lluvia)$/.test(w[rain]) && !/va a llover/.test(body)) out.also.push([/va|si/.test(w[rain - 1] ?? '') ? `${w[rain - 1] === 'va' ? 'si va' : 'si'} ${w[rain]}` : w[rain], 'si llueve', 'Après si : le présent.']);
  const bought = w.findIndex((t, i) => heads.pasado.test(t) || same.pasado?.[i]);
  // The small word: wrong article before the noun, wrong pronoun before the verb.
  for (const [name, ok, right, why] of turn.notes ?? []) {
    const at = name === 'art' ? w.findIndex(t => /^(?:botas|guantes|jugos|chaqueta)$/.test(t)) : name === 'obj' ? bought : -1;
    let i = at - 1;
    while (name === 'obj' && /^(?:he|ha|has|voy|a)$/.test(w[i])) i--;
    if (i >= 0 && /^(?:las|los|la|lo|el|les|le|un|una|unos|unas)$/.test(w[i]) && !ok.test(w[i])) out.also.push([w[i], right, why]);
  }
  const verbsSeen = Object.keys(out.skills).filter(k => k !== 'color');
  if (!verbsSeen.length && !turn.rules.every(r => r[0] === 'color')) return null;
  for (const [name, ...label] of turn.parts ?? []) {
    const has = { cond: /\bsi\b|cuando/, rel: /compr|ayer/, why: /porque|por que|ya que|pues/, obj: null, and: /qued|bien|sient|sirv|perfect/ }[name];
    if (name === 'obj' ? !objectSaid(w, bought) : has && !has.test(body)) out.missing.push(label);
  }
  return out;
}

const objectSaid = (w, verb) => {                 // las compré, las he comprado, comprarlas, compré las botas
  let i = verb - 1; while (/^(?:he|ha|has|voy|a)$/.test(w[i])) i--;
  return verb < 0 || /^(?:las|los|la|lo|les|le)$/.test(w[i] ?? '') || /(?:las|los|la|lo)$/.test(w[verb].slice(5)) || /^(?:las|los|la|lo)$/.test(w[verb + 1] ?? '') || w.some(t => /^(?:botas|chaqueta)$/.test(t));
};

// One flat list for the screen, in the order of the sentence.
function errors(turn, r) {
  const model = clean(turn.model).split(' '), list = [];
  for (const [skill, [said, right]] of Object.entries(r.fixes)) if (r.skills[skill] === 'miss') list.push([said, right, reason(skill, said, right)]);
  for (const row of r.also) list.push(row);
  for (const [right, why] of r.missing) list.push(['', right, why]);
  const place = ([, right]) => { const i = model.indexOf(clean(right).split(' ').at(-1)); return i < 0 ? 99 : i; };
  return list.sort((a, b) => place(a) - place(b));
}
function reason(skill, said, right) {
  const many = /n$/.test(right);
  if (!said) return 'Il manque le verbe.';
  if (skill === 'ponerse') return !/\bme\b|rme$/.test(said) ? 'Sur soi : me.' : 'voy a + infinitif';
  if (skill === 'pasado') return `Moi, hier : ${right}.`;
  if (skill === 'color') return 'Comme le nom.';
  if (said.split(' ').at(-1) === right.split(' ').at(-1)) return 'À moi : me.';
  return many ? 'Plusieurs choses : -n.' : 'Une seule chose : sans -n.';
}

// A missing written accent never costs a success. Show it once.
function accents(text, result) {
  const raw = text.toLowerCase().normalize('NFC');
  for (const [plain, right] of [['compre', 'compré'], ['hable', 'hablé'], ['camine', 'caminé'], ['pondre', 'pondré'], ['mas', 'más']])
    if (new RegExp(`(^|[^a-zà-ü])${plain}(?![a-zà-ü])`).test(raw)) result.notes.push(right);
}

// Boxes: '{skill:answer|french}' inside the sentence. The structure is given,
// so every box can be judged. A box without a skill earns no evidence.
export const split = turn => turn.boxes.split(/(\{[^}]+\})/).filter(Boolean).map(bit => {
  const m = /^\{(\w*):([^|]+)\|(.+)\}$/.exec(bit);
  return m ? { skill: m[1], answer: m[2], fr: m[3] } : bit;
});
export const joined = (turn, values) => { let i = 0; return split(turn).map(b => typeof b === 'string' ? b : values[i++]?.trim() || '…').join(''); };
// What a free reply already said, put back in its boxes as written. Only the
// part that was not understood stays empty.
export const kept = (turn, r) => split(turn).filter(b => b.answer).map(b =>
  r.skills[b.skill] === 'ok' ? b.answer : r.skills[b.skill] === 'miss' ? r.fixes[b.skill][0] : '');
export function readBoxes(turn, values) {
  const r = { status: 'read', skills: {}, fixes: {}, notes: [], missing: [], also: [], errors: [] };
  split(turn).filter(b => b.answer).forEach((b, i) => {
    const raw = (values[i] ?? '').trim(), said = clean(raw), rule = turn.rules.find(x => x[0] === b.skill);
    const right = clean(b.answer);
    const value = said === right || (b.skill && b.skill !== 'color' && rule[2].test(said)) ? 'ok'
      : b.skill === 'ponerse' && putOther.test(said) && goodPut.test(said) ? 'other' : 'miss';
    if (b.skill) r.skills[b.skill] = value;
    if (value !== 'miss') return;
    const answer = /encant/.test(said) ? b.answer.replace('gust', 'encant') : b.answer;
    const shown = i && /^[A-Z]/.test(answer) ? answer : answer[0].toLowerCase() + answer.slice(1);
    if (b.skill) r.fixes[b.skill] = [raw, shown];
    r.errors.push([raw, shown, !raw ? '' : b.skill ? reason(b.skill, said, clean(answer) === 'compre' || clean(answer) === 'hable' ? shown : clean(answer)) : /^llueve|^hace/.test(right) ? 'Après si : le présent.' : '']);
  });
  accents(values.join(' '), r);
  return r;
}

// The gap of a short detour. Accents and capitals are ignored here too.
export const fills = (drill, text) => {
  const said = clean(text), full = clean(drill.es.replace('___', drill.answer));
  return [drill.answer, ...(drill.also ?? [])].some(a => clean(a) === said) || said === full;
};

export const piece = { PUT, putOK, putOther, LIKE, FIT, WELL, BUY, art, color };
