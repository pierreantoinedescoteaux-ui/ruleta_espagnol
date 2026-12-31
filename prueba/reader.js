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
const PUT = '(?<put>me voy a poner|voy a ponerme|me voy a ponerme|me pondre|me pongo|me quiero poner|quiero ponerme|pienso ponerme|(?:te |se |le )?voy a poner(?:se|te)?|quiero poner|pondre|pongo|me voy poner|voy ponerme|voy a llevar|voy a usar|voy a vestir|llevare|usare|llevo|uso|quiero llevar|quiero usar)';
const putOK = /^(me voy a poner|voy a ponerme|me pondre|me pongo|me quiero poner|quiero ponerme|pienso ponerme)$/;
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
  const all = clean(text);
  if (!all) return { status: 'empty' };
  const body = trim(all);
  for (const source of turn.forms) {
    const m = new RegExp(`^(?:${source})$`).exec(body);
    if (!m) continue;
    const g = m.groups ?? {};
    const result = { status: 'read', ...grade(turn.rules, g), notes: [], missing: [] };
    for (const [name, ok, note] of turn.notes ?? []) {
      const said = Object.entries(g).find(([k, v]) => v !== undefined && k.replace(/\d$/, '') === name)?.[1];
      if (said !== undefined && !ok.test(said)) result.notes.push(note);
    }
    for (const [name, label] of turn.parts ?? [])
      if (!Object.entries(g).some(([k, v]) => k.replace(/\d$/, '') === name && v !== undefined)) result.missing.push(label);
    accents(text, result);
    return result;
  }
  for (const [source, skills] of turn.other ?? []) {
    if (!new RegExp(`^(?:${source})$`).test(body)) continue;
    return { status: 'read', skills: Object.fromEntries(skills.map(k => [k, 'other'])), fixes: {}, notes: [], missing: [] };
  }
  return { status: 'unsure', negative: /\b(no|nunca|tampoco)\b/.test(body), skills: {}, fixes: {}, notes: [], missing: [] };
}

// A missing written accent never costs a success. Show it once.
function accents(text, result) {
  const raw = text.toLowerCase().normalize('NFC');
  for (const [plain, right] of [['compre', 'compré'], ['hable', 'hablé'], ['camine', 'caminé'], ['pondre', 'pondré'], ['mas', 'más']])
    if (new RegExp(`(^|[^a-zà-ü])${plain}(?![a-zà-ü])`).test(raw)) result.notes.push(`Avec l’accent : ${right}.`);
}

// The gap of a short detour. Accents and capitals are ignored here too.
export const fills = (drill, text) => {
  const said = clean(text), full = clean(drill.es.replace('___', drill.answer));
  return [drill.answer, ...(drill.also ?? [])].some(a => clean(a) === said) || said === full;
};

export const piece = { PUT, putOK, putOther, LIKE, FIT, WELL, BUY, art, color };
