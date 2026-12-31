import assert from 'node:assert/strict';
import { read, fills, split, joined, kept, readBoxes } from '../prueba/reader.js';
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
plan|rojas botas las poner voy|ponerse=miss color=ok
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
when|Los compré ayer|pasado=ok ~las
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
whole|Si lloverá mañana, me voy a poner las botas rojas que compré ayer porque me gustan más que las negras|ponerse=ok color=ok pasado=ok gustar=ok ~si llueve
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
gloves|Me voy a quitar los guantes negros|ponerse=unread color=ok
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
  const said = [...r.notes, ...(r.also ?? []).flat()].join(' ');
  const goal = facts.split(' ').sort().join(' ');
  if (got !== goal || (note && !said.includes(note)) || (!note && said)) { bad++; console.log(`${id} | ${text}\n   want ${want}\n   got  ${got} ${said}`); }
}
assert.equal(bad, 0, `${bad} of ${cases.length} replies misread`);

// Broken verbs, reported 31 Dec 2026: the reply must be read, and each wrong or
// missing verb named. G rows are correct Spanish and may never be called wrong.
const broken = `
plan|me voy poner las botas rojas
plan|yo voy poner las botas rojas
plan|me va a poner las botas rojas
plan|me voy a pongo las botas rojas
plan|voy a metir las botas rojas
plan|las botas rojas me voy a poner
plan|me poner las botas rojas
plan|me las botas rojas
why|me gusto mas las rojas
why|me gustar mas las rojas
why|las rojas me gustar mas
why|me mas las rojas
why|porque las rojas me plaisen mas
fit|si y me quedar muy bien
fit|si me quede muy bien
fit|si y me muy bien
fit|si, me van quedar bien
when|las compro ayer
when|las compré a ayer
when|las he comprar ayer
when|las ayer
when|yo comprar las ayer
whole|si llover mañana voy a poner las botas rojas que comprar ayer porque me gusta mas que las negras
whole|si llueve mañana me voy a poner las botas rojas que ayer porque me mas que las negras
whole|si llueve mañana me pongo las botas rojas que he comprado ayer porque me gusto mas que las negras
whole|si va llover mañana me voy a poner las botas rojas que yo compre ayer porque me gustan mas que las negras
whole|si llueva mañana voy a llevar las botas rojas que compro ayer porque ellas me gusta mas que las negras
whole|si mañana llueve voy poner las botas rojas que yo comprar ayer por que me gustan mas que los negros
whole|si llueve mañana voy a metir las botas rojas que tengo comprado ayer porque me gusta mas que las negras
juice|me gusto mucho los jugos de mango
juice|yo gustar los jugos de mango
juice|porque me los jugos de mango mucho
jacket|si la compro ayer y me quede muy bien
jacket|si la ayer y me muy bien
jacket|si la comprar ayer y me quedar muy bien
gloves|voy poner los guantes negros
gloves|me poner los guantes negros
gloves|me voy a los guantes negros`.trim().split('\n');
const fresh = `
B|plan|ponerse|si, yo pongo las botas rojas
B|plan|ponerse|me voy a ponerme las botas rojas
B|plan|ponerse color|manana voy a poner las botas roja
B|plan|ponerse|yo ir a poner las botas rojas
B|plan|ponerse|voy a mettre las botas rojas
B|why|gustar|yo gusta mas las rojas
B|why|gustar|las rojas gustan me mas
B|why|gustar|porque me gustas mas las botas rojas
B|why|gustar|me gustado mas las rojas
B|fit|quedar|si, ellas me queda bien
B|fit|quedar|si quedar bien
B|fit|quedar|si y yo quedo bien
B|when|pasado|yo las compra ayer
B|when|pasado|yo he compré las botas ayer
B|when|pasado|estoy comprado las ayer
B|whole|ponerse gustar|si llueve mañana, yo voy a poner las botas rojas que compré ayer porque yo gusto mas que las negras
B|whole|pasado gustar|si llueve me voy a poner las botas rojas que yo he comprar ayer porque ellas me gustar mas que las negras
B|whole|ponerse pasado|si llueve mañana me voy poner las botas rojas que compra ayer porque me gustan más que las negras
B|whole|ponerse gustar|mañana voy poner las botas rojas que compré ayer si llueve porque me gusta mas
B|whole|gustar|Si llueve mañana voy a ponerme las botas rojas que compré ayer porque les gusta mas que las negras
B|juice|gustar|porque yo gusto los jugos de mango
B|juice|gustar|me encantar los jugos de mango
B|jacket|pasado quedar|si, yo la compra ayer y ella me quedo muy bien
B|jacket|quedar|si la compré ayer y me quedar bien
B|gloves|ponerse color|yo poner los guantes negro
B|x-whole|ponerse gustar|si hace frio voy a poner la chaqueta negra que compré ayer porque me gustan mas que la azul
B|x-whole|pasado ponerse|si hace frio yo poner la chaqueta negra que comprar ayer porque me gusta mas que la azul
B|crave|provocar|me provocar dos empanadas
B|crave|provocar|yo provoca dos empanadas
G|plan||tengo que ponerme las botas rojas
G|plan||creo que me voy a poner mis botas rojas nuevas
G|plan||debo ponerme las botas rojas
G|plan||me gustaría ponerme las botas rojas
G|plan||lo mejor es ponerme las botas rojas
G|plan||voy a salir con las botas rojas
G|plan||llevaré puestas las botas rojas
G|why||es que las rojas me gustan mucho más
G|why||me parecen más bonitas las rojas
G|why||me gustaron más las rojas
G|fit||sí, me quedaron muy bien
G|fit||sí, me quedan de maravilla
G|fit||claro, y me quedan perfecto
G|when||las compré ayer por la tarde con mi mamá
G|when||me las compré ayer
G|when||las había comprado ayer
G|when||fui a comprarlas ayer
G|whole||si llueve mañana me pondré las botas rojas que me compré ayer porque me gustan mucho más que las negras
G|whole||mañana, si llueve, voy a llevar las botas rojas de ayer porque prefiero esas a las negras
G|whole||dile que si llueve me voy a poner las botas rojas que compré ayer porque me gustan más que las negras
G|juice||porque aquí los jugos de mango me encantan
G|juice||me gustan muchísimo los jugos de mango que hacen aquí
G|jacket||sí, me la compré ayer y me queda súper bien
G|jacket||sí, la compré ayer y creo que me queda muy bien
G|gloves||me voy a poner estos guantes negros
G|gloves||voy a ponerme mis guantes negros
G|crave||me provocan dos empanadas de carne
G|crave||me provocan muchísimo dos empanadas
B|plan|ponerse|mañana me voy ponerme las botas rojas
B|plan|ponerse|me pone las botas rojas
B|plan|ponerse|voy a me poner las botas rojas
B|why|gustar|las rojas me gusta
B|why|gustar|las botas rojas son me gusta mas
B|fit|quedar|sí las botas me va quedar muy bien
B|fit|quedar|si me quedas bien
B|when|pasado|las botas compro ayer
B|when|pasado|ayer yo comprado las botas
B|whole|ponerse pasado gustar|si llueve yo voy poner las botas rojas que yo compro ayer porque me gusto mas que las negras
B|whole|pasado gustar|mi va a llover mañana entonces me pongo las botas rojas que compra ayer porque me gusta mas que las negras
B|whole|ponerse gustar|si hay lluvia mañana, voy a pone las botas rojas que compré ayer, porque las rojas me gusta mas que las negras
B|whole|ponerse pasado|cuando llueve mañana me voy a pongo mis botas rojas comprado ayer porque me gustan mas
B|juice|gustar|si, vengo mucho porque me gusta mucho los jugos de mango
B|jacket|pasado quedar|es nueva, yo la comprado ayer y la chaqueta me quedo bien
B|gloves|ponerse|entonces voy a poner mis guantes negros
B|x-whole|ponerse pasado gustar|sí vengo, si hace frio voy poner la chaqueta negra que compro ayer porque me gustan mas que la azul
G|plan||sí, ya sé, me voy a poner las botas rojas
G|plan||pienso llevar mis botas rojas
G|why||porque las rojas son mucho más lindas
G|why||me gustan más porque son rojas
G|fit||sí, ayer, y me quedan muy bien
G|when||las compré ayer en una tienda del centro
G|whole||si llueve, voy a ponerme las botas rojas, las que compré ayer, porque me gustan más que las negras
G|juice||porque me encantan sus jugos de mango
G|jacket||sí, es nueva, la compré ayer. ¡Me queda muy bien!
G|gloves||pues ponerme los guantes negros`.trim().split('\n');
for (const row of broken) { const [id, text] = row.split('|'); assert.equal(read(all[id], text).status, 'read', row); }
for (const row of fresh) {
  const [kind, id, want, text] = row.split('|'), r = read(all[id], text);
  const named = Object.keys(r.fixes).sort().join(' ');
  if (kind === 'B') assert.equal(named, want.split(' ').sort().join(' '), row);
  else assert(!Object.values(r.skills).includes('miss') && !r.also?.length, row);
}
const rain = read(all.whole, broken.find(r => r.includes('si llover')).split('|')[1]);
assert.deepEqual(rain.also.map(a => a.slice(0, 2)), [['si llover', 'si llueve']]);
assert.deepEqual(rain.fixes, { ponerse: ['voy a poner', 'me voy a poner'], pasado: ['comprar', 'compré'], gustar: ['me gusta', 'me gustan'] });
// What the screen lists: every mistake once, the small missing word included.
const list = (id, text) => read(all[id], text).errors.map(e => `${e[0]}>${e[1]}`).join(' ');
assert.equal(list('when', 'compriaste ayer'), '>las compriaste>compré');
assert.equal(list('when', 'los compriaste ayer'), 'los>las compriaste>compré');
assert.equal(list('when', 'compré ayer'), '>las');
assert.equal(list('when', 'compriaste las botas ayer'), 'compriaste>compré');
assert.equal(list('when', 'las compré ayer'), '');
assert.equal(list('plan', 'voy poner los botas roja'), 'voy poner>me voy a poner los>las roja>rojas');
assert.equal(list('jacket', 'si compro ayer y me queda bien'), '>la compro>compré');
assert.equal(list('whole', 'si llueve me voy a poner las botas rojas'), '>que compré ayer >porque me gustan más');
assert.deepEqual(proof(all.plan, read(all.plan, 'debo ponerme las botas rojas'), null), { color: 'solo' });

// Every model must pass its own turn with nothing left out.
for (const t of Object.values(all)) {
  const r = read(t, t.model);
  assert.equal(r.status, 'read', t.id);
  for (const k of t.tests) assert.equal(r.skills[k], 'ok', `${t.id} ${k}`);
  assert.deepEqual([r.errors, r.notes], [[], []], t.id);
}
// Another verb, same meaning. fine: never called wrong (boxes are allowed).
// err: the mistake is named. trap: another meaning must reach the boxes.
const meant = `
fine|plan|voy a calzarme las botas rojas
fine|plan|usaría las botas rojas
fine|plan|mañana me visto con las botas rojas
fine|plan|mis botas rojas, obvio
fine|plan|me voy a colocar las botas rojas
fine|why|adoro las rojas
fine|why|amo más las rojas
fine|why|las rojas me fascinan
err|why|las rojas me fascina
fine|why|porque las rojas son más alegres
fine|fit|me sirven perfecto
fine|fit|me sientan genial
fine|fit|sí y son muy cómodas
fine|when|las adquirí ayer
fine|when|las conseguí ayer en el centro
err|when|las consigue ayer
fine|when|ayer fui a la tienda y las compré
err|when|las compriaste ayer noche
fine|juice|adoro los jugos de mango de aquí
fine|juice|los jugos de mango me fascinan
fine|juice|porque tienen jugos de mango muy ricos
fine|juice|aquí hacen buenos jugos de mango
fine|jacket|sí, la conseguí ayer y me sienta muy bien
fine|gloves|voy a calzarme los guantes negros
fine|x-pasado|bien, charlé con ella ayer
fine|x-pasado|bien, conversé con ella ayer
trap|jacket|sí, me la regalaron ayer
trap|gloves|voy a buscar mis guantes negros
trap|gloves|me voy a quitar los guantes negros
trap|plan|voy a lavar las botas rojas
trap|why|odio las rojas
trap|when|las vendí ayer
trap|when|las perdí ayer
trap|x-pasado|bien, la llamé ayer
trap|juice|detesto los jugos de mango
trap|plan|voy a comprar las botas rojas
fine|plan|quiero usar las botas rojas
fine|plan|calzaré las botas rojas
err|plan|voy calzar las botas rojas
err|plan|me voy a visto las botas rojas
fine|plan|me pondría las botas rojas
fine|why|es que adoro las botas rojas
fine|why|me atraen más las rojas
err|why|me atrae más las rojas
err|why|yo adorar las rojas
fine|why|me interesan más las rojas
err|why|prefiere las rojas
fine|why|quiero más las rojas
fine|fit|sí, y me sirven muy bien
err|fit|sí, me sirve muy bien
err|fit|sí y me sienta genial
fine|when|las obtuve ayer
err|when|las adquirió ayer
fine|whole|si llueve mañana usaré las botas rojas que conseguí ayer porque me fascinan más que las negras
err|whole|si llueve mañana usaré las botas rojas que consiguió ayer porque me fascina más que las negras
fine|whole|mañana si llueve voy a usar las botas rojas que adquirí ayer porque las adoro
fine|juice|me agradan mucho los jugos de mango
err|juice|me fascina los jugos de mango
fine|jacket|sí, la adquirí ayer y me sirve perfecto
err|jacket|sí, la conseguí ayer y me sientan muy bien
fine|gloves|voy a colocarme los guantes negros
fine|gloves|usaré mis guantes negros
fine|x-pasado|muy bien, ayer charlé con ella
err|x-pasado|bien, charlo con ella ayer
trap|plan|voy a vender las botas rojas
trap|plan|voy a buscar las botas rojas
trap|why|me aburren las rojas
trap|why|me molestan las rojas
trap|when|las devolví ayer
trap|when|las encontré ayer
trap|gloves|voy a guardar los guantes negros
trap|gloves|me voy a comprar los guantes negros
trap|juice|me enferman los jugos de mango
trap|x-pasado|bien, peleé con ella ayer
trap|x-pasado|bien, comí con ella ayer`.trim().split('\n');
for (const row of meant) {
  const [kind, id, text] = row.split('|'), r = read(all[id], text), values = Object.values(r.skills);
  const boxes = r.status === 'unsure' || values.includes('unread');
  if (kind === 'fine') assert(boxes || !r.errors.length, row);
  else if (kind === 'err') assert(r.errors.length && !boxes, row);
  else assert(boxes, row);
}
assert.equal(list('why', 'las rojas me fascina'), 'me fascina>me fascinan');
assert.equal(list('when', 'las consiguió ayer'), 'consiguio>conseguí');

// Boxes. The right answers rebuild the model; any other text is still judged.
for (const t of Object.values(all)) {
  const answers = split(t).filter(b => b.answer).map(b => b.answer), good = readBoxes(t, answers);
  assert.equal(joined(t, answers), t.model); assert.deepEqual([good.errors, good.notes], [[], []], t.id);
  for (const k of t.tests) assert.equal(good.skills[k], 'ok', `${t.id} ${k}`);
  const junk = readBoxes(t, answers.map(() => 'xx')), blank = readBoxes(t, ['']);
  assert.equal(junk.errors.length, answers.length); assert.equal(blank.errors.length, answers.length);
  assert(t.tests.every(k => junk.skills[k] === 'miss'));
}
const boxed = (id, ...v) => readBoxes(all[id], v).errors.map(e => `${e[0]}>${e[1]}`).join(' ');
assert.equal(boxed('when', '', 'compriaste'), '>las compriaste>compré');
assert.equal(boxed('when', 'las', 'compre'), '');
assert.equal(boxed('plan', 'voy poner', 'negras'), 'voy poner>me voy a poner negras>rojas');
assert.equal(boxed('plan', 'me pondré', 'ROJAS '), '');
assert.equal(readBoxes(all.plan, ['voy a llevar', 'rojas']).skills.ponerse, 'other');
assert.equal(boxed('whole', 'llover', 'me voy a poner', 'rojas', 'compré', 'me gusta', 'negras'), 'llover>llueve me gusta>me gustan');
// A half-understood reply fills its boxes with the learner's own words.
assert.deepEqual(kept(all.plan, read(all.plan, 'voy a metir las botas rojo')), ['', 'rojo']);
assert.deepEqual(kept(all.plan, read(all.plan, 'No me voy a poner las botas rojas')), ['', '']);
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
console.log(`${cases.length + broken.length + fresh.length + meant.length} replies read as expected`);
