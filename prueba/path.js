// What to ask next, and what each reply proves. Pure functions over a log,
// so a reload replays the same history and nothing is counted twice.
import { store, cafe, drills } from './scenes.js';
export const order = ['gustar', 'ponerse', 'quedar', 'pasado', 'color'];

// solo: found alone. model: shown earlier the same day, or said by the partner. help: hint or answer
// opened. after: right, but corrected earlier the same day. other: a valid
// way round it. miss: tried, wrong form.
export function proof(turn, result, help, log = [], day) {
  const out = {};
  for (const [skill, value] of Object.entries(result.skills)) {
    if (value === 'check') continue;              // not understood: no evidence
    if (value === 'miss' || value === 'other') out[skill] = value;
    else out[skill] = help ? 'help' : turn.taught?.includes(skill) || !turn.tests.includes(skill) ? 'model' :
      log.some(e => e.day === day && ['miss', 'help'].includes(e.proof?.[skill])) ? 'after' : 'solo';
  }
  return out;
}

export function status(log, skill, day) {
  const rows = log.filter(e => e.proof?.[skill] && (day === undefined || e.day === day)).map(e => e.proof[skill]);
  return rows.at(-1);
}
export const weak = log => order.filter(k => log.some(e => e.day === 1 && ['miss', 'help'].includes(e.proof?.[k])));

export function turnsFor(day, log) {
  if (day === 1) return store.turns;
  const extra = weak(log).slice(0, 2).map(k => cafe.extra[k]);
  return [...cafe.turns, ...(extra.length ? extra : [cafe.whole])];
}

export function detour(result, help, turn, day) {
  const missed = [...order, 'provocar'].filter(k => result.skills[k] === 'miss');
  const skill = missed[0] ?? (help === 'answer' ? turn.tests[0] : undefined);
  const drill = skill && drills[skill][day === 1 ? 0 : 1];
  return drill ? { skill, ...drill } : null;
}
