// Reads a reply. A few approved replies say it with another structure and are
// listed with the question. Everything else goes to the two-way matcher.
import { match, boxSlots, box } from './match.js';
export const clean = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();

const opening = /^(?:pues|bueno|claro|ay|ah|mira|yo|a mi|la verdad|es que|porque|creo que|entonces|hola|camila|andres|muchas gracias|gracias|ya se|vengo mucho|voy(?= si )|ya me las probe|ella esta(?= bien)|si(?! (?:manana |hace |llueve|llover|llueva|va |hay )))\s+/;
const closing = /\s+(?:camila|andres|claro|gracias|la verdad)$/;
function trim(s) {
  for (let before; before !== s;) { before = s; s = s.replace(opening, '').replace(closing, ''); }
  return s;
}

export function read(turn, text) {
  const all = clean(text);
  if (!all) return { status: 'empty' };
  for (const [source, skills] of turn.other ?? [])
    if (new RegExp(`^(?:${source})$`).test(trim(all))) return { ...none('read'), skills: Object.fromEntries(skills.map(k => [k, 'other'])) };
  const r = match(turn, text);
  if (!r) return none('unsure');
  accents(text, r);
  return r;
}
const none = status => ({ status, skills: {}, fixes: {}, errors: [], checks: [], notes: [] });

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
export function readBoxes(turn, values) {
  const r = none('read');
  boxSlots(turn).forEach((slot, i) => {
    const raw = (values[i] ?? '').trim(), { value, right, why } = box(slot, raw);
    if (slot.skill) r.skills[slot.skill] = value;
    if (value !== 'miss') return;
    if (slot.skill) r.fixes[slot.skill] = [raw, right];
    r.errors.push([raw, right, why]);
  });
  accents(values.join(' '), r);
  return r;
}

// The gap of a short detour. Accents and capitals are ignored here too.
export const fills = (drill, text) => {
  const said = clean(text), full = clean(drill.es.replace('___', drill.answer));
  return [drill.answer, ...(drill.also ?? [])].some(a => clean(a) === said) || said === full;
};
