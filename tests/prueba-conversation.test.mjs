import assert from 'node:assert/strict';
import { read, fills } from '../prueba/reader.js';
import { store, cafe, drills } from '../prueba/scenes.js';
import { proof, turnsFor, detour, status, weak } from '../prueba/path.js';

const all = Object.fromEntries([...store.turns, ...cafe.turns, ...Object.values(cafe.extra), cafe.whole, cafe.last].map(t => [t.id, t]));
// id | reply | expected: skill=value..., or unsure. "~text" asks for a note.
const cases = `
plan|Me voy a poner las botas rojas|ponerse=ok color=ok
plan|voy a ponerme mis botas rojas mañana|ponerse=ok color=ok
plan|Sí, me pondré las botas rojas.|ponerse=ok color=ok
plan|Si llueve, me voy a poner las botas rojas|ponerse=ok color=ok
plan|Voy a poner las botas rojas|ponerse=miss color=ok
plan|me voy a poner las botas rojos|ponerse=ok color=miss
plan|voy a poner los botas rojo|ponerse=miss color=miss ~las botas
plan|Voy a llevar las botas rojas|ponerse=other color=ok
plan|Las botas rojas|ponerse=other
plan|No me voy a poner las botas rojas|unsure
plan|Me voy a poner las botas negras|unsure
plan|Me voy a poner un vestido|unsure
plan|Camila se va a poner las botas rojas|unsure
plan|rojas botas las poner voy|unsure
why|Me gustan más las rojas|gustar=ok color=ok
why|Las rojas me gustan más|gustar=ok color=ok
why|Porque me gustan más que las negras|gustar=ok
why|Me gustan más|gustar=ok
why|A mí me encantan las rojas|gustar=ok color=ok
why|me gusta más las rojas|gustar=miss color=ok
why|Me gusta mas las rojos|gustar=miss color=miss ~más
why|yo gusto más las rojas|gustar=miss color=ok
why|gustan más las rojas|gustar=miss color=ok
why|Prefiero las rojas|gustar=other
why|Son más bonitas|gustar=other
why|No me gustan las rojas|unsure
why|Me gustan más las negras|unsure
fit|Sí, y me quedan muy bien|quedar=ok
fit|Sí, me quedan perfectas|quedar=ok
fit|Sí, me queda muy bien|quedar=miss
fit|Me van muy bien|quedar=other
fit|No me quedan bien|unsure
when|Las compré ayer|pasado=ok
when|Ayer las compré|pasado=ok
when|las compre ayer|pasado=ok ~compré
when|Compré las botas ayer|pasado=ok
when|Los compré ayer|pasado=ok ~las compré
when|Las he comprado ayer|pasado=miss
when|las compró ayer|pasado=miss
when|Ayer|pasado=other
when|Las compré hoy|unsure
whole|Si mañana llueve, me voy a poner las botas rojas que compré ayer porque me gustan más que las negras.|ponerse=ok color=ok pasado=ok gustar=ok
whole|Si llueve mañana, voy a ponerme las botas rojas que compré ayer, porque me gustan más que las negras|ponerse=ok color=ok pasado=ok gustar=ok
whole|Me voy a poner las botas rojas que compré ayer si llueve porque me gustan más que las negras|ponerse=ok color=ok pasado=ok gustar=ok
whole|Mañana si llueve me voy a poner las botas rojas que compré ayer porque las prefiero|ponerse=ok color=ok pasado=ok
whole|si mañana llueve voy a poner las botas rojos que compré ayer porque me gusta más que las negras|ponerse=miss color=miss pasado=ok gustar=miss
whole|Si llueve me voy a poner las botas rojas|ponerse=ok color=ok
whole|Si lloverá mañana, me voy a poner las botas rojas que compré ayer porque me gustan más que las negras|ponerse=ok color=ok pasado=ok gustar=ok ~Après si
juice|Me gustan mucho los jugos de mango|gustar=ok
juice|Porque me encantan los jugos de mango|gustar=ok
juice|Los jugos de mango me gustan mucho|gustar=ok
juice|me gusta mucho los jugos de mango|gustar=miss
juice|Me gusta mucho el jugo de mango|gustar=other
juice|Me gustan mucho las empanadas|unsure
jacket|Sí, la compré ayer y me queda muy bien|pasado=ok quedar=ok
jacket|Sí, la compré ayer. Me queda super bien.|pasado=ok quedar=ok
jacket|sí la compré ayer y me quedan muy bien|pasado=ok quedar=miss
jacket|Sí, la compré ayer|pasado=ok
gloves|Me voy a poner los guantes negros|ponerse=ok color=ok
gloves|voy a poner los guantes negras|ponerse=miss color=miss
gloves|Me voy a quitar los guantes negros|unsure
x-gustar|Sí, me gustan mucho estas canciones|gustar=ok
x-gustar|si, me gusta mucho estas canciones|gustar=miss
x-ponerse|Entonces me voy a poner las gafas|ponerse=ok
x-ponerse|Entonces voy a poner mis gafas de sol|ponerse=miss
x-quedar|Sí, y también me quedan bien|quedar=ok
x-quedar|Sí, me quedan bien también|quedar=ok
x-color|Unas flores blancas|color=ok
x-color|flores blancos|color=miss
x-pasado|Bien. Hablé con ella ayer.|pasado=ok
x-pasado|Está bien, ayer hablé con ella|pasado=ok
x-pasado|bien, he hablado con ella ayer|pasado=miss
x-whole|Sí. Si hace frío, me voy a poner la chaqueta negra que compré ayer porque me gusta más que la azul.|ponerse=ok color=ok pasado=ok gustar=ok
x-whole|Sí, si hace frío me voy a poner la chaqueta negra que compré ayer porque me gustan más que la azul|ponerse=ok color=ok pasado=ok gustar=miss
crave|Me provocan dos empanadas|provocar=ok
crave|me provoca dos empanadas|provocar=miss
crave|Quiero dos empanadas, por favor|provocar=other
crave|Tengo ganas de comer dos empanadas|provocar=other`.trim().split('\n');
let bad = 0;
for (const row of cases) {
  const [id, text, want] = row.split('|'), [facts, note] = want.split(' ~');
  const r = read(all[id], text);
  const got = r.status === 'unsure' ? 'unsure' : Object.entries(r.skills).map(([k, v]) => `${k}=${v}`).sort().join(' ');
  const goal = facts.split(' ').sort().join(' ');
  if (got !== goal || (note && !r.notes.join(' ').includes(note)) || (!note && r.notes.length)) { bad++; console.log(`${id} | ${text}\n   want ${want}\n   got  ${got} ${r.notes.join(' ')}`); }
}
assert.equal(bad, 0, `${bad} of ${cases.length} replies misread`);

// Every model must pass its own turn with nothing left out.
for (const t of Object.values(all)) {
  const r = read(t, t.model);
  assert.equal(r.status, 'read', t.id);
  for (const k of t.tests) assert.equal(r.skills[k], 'ok', `${t.id} ${k}`);
  assert.deepEqual([r.missing, r.notes], [[], []], t.id);
}
for (const pair of Object.values(drills)) for (const d of pair) if (d) {
  assert(fills(d, d.answer) && fills(d, d.es.replace('___', d.answer)));
  assert(!fills(d, 'gusta') && !fills(d, ''));
}

// Credit. Help and a same-day model never count as found alone.
const why = all.why, ok = read(why, why.model), miss = read(why, 'me gusta más las rojas');
assert.deepEqual(proof(why, ok, null), { gustar: 'solo', color: 'solo' });
assert.deepEqual(proof(why, ok, 'hint'), { gustar: 'help', color: 'help' });
assert.deepEqual(proof(all.fit, read(all.fit, all.fit.model), null), { quedar: 'model' });
assert.deepEqual(proof(why, miss, null), { gustar: 'miss', color: 'solo' });
assert.equal(detour(miss, null, why, 1).es, 'Me ___ estos libros.');
assert.equal(detour(ok, null, why, 1), null);

// The café depends on the shop.
const log = r => [{ day: 1, proof: proof(why, r, null) }];
assert.deepEqual(turnsFor(8, log(ok)).map(t => t.id), ['juice', 'jacket', 'gloves', 'x-whole']);
assert.deepEqual(turnsFor(8, log(miss)).map(t => t.id), ['juice', 'jacket', 'gloves', 'x-gustar']);
const healed = [...log(miss), { day: 1, proof: { gustar: 'solo' } }];
assert.equal(status(healed, 'gustar', 1), 'solo');
// Being corrected today makes a later success today weaker evidence. Next week resets it.
assert.deepEqual(weak(healed), ['gustar']);
assert.equal(proof(why, ok, null, log(miss), 1).gustar, 'after');
assert.equal(proof(all.juice, read(all.juice, all.juice.model), null, log(miss), 8).gustar, 'solo');
console.log(`${cases.length} replies read as expected`);
