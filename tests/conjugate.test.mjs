// Run: node tests/conjugate.test.mjs
import { VERBS } from '../js/verbs.js';
import { conjugate, explain } from '../js/conjugate.js';
const expect = {
  'tener|pres': 'tengo tienes tiene tenemos tienen', 'tener|pret': 'tuve tuviste tuvo tuvimos tuvieron', 'tener|fut': 'tendré tendrás tendrá tendremos tendrán',
  'hacer|pret': 'hice hiciste hizo hicimos hicieron', 'pedir|pret': 'pedí pediste pidió pedimos pidieron', 'dormir|pres': 'duermo duermes duerme dormimos duermen',
  'dormir|pret': 'dormí dormiste durmió dormimos durmieron', 'buscar|pret': 'busqué buscaste buscó buscamos buscaron', 'empezar|pret': 'empecé empezaste empezó empezamos empezaron',
  'jugar|pres': 'juego juegas juega jugamos juegan', 'decir|pret': 'dije dijiste dijo dijimos dijeron', 'traer|pret': 'traje trajiste trajo trajimos trajeron',
  'leer|pret': 'leí leíste leyó leímos leyeron', 'oír|fut': 'oiré oirás oirá oiremos oirán', 'seguir|pres': 'sigo sigues sigue seguimos siguen',
  'conocer|pres': 'conozco conoces conoce conocemos conocen', 'ir|pret': 'fui fuiste fue fuimos fueron', 'comer|irA': 'voy a comer vas a comer va a comer vamos a comer van a comer',
  'hablar|pret': 'hablé hablaste habló hablamos hablaron', 'vivir|fut': 'viviré vivirás vivirá viviremos vivirán', 'almorzar|pret': 'almorcé almorzaste almorzó almorzamos almorzaron',
};
let fail = 0;
for (const [k, want] of Object.entries(expect)) {
  const [inf, t] = k.split('|');
  const got = conjugate(VERBS.find((v) => v.inf === inf), t).join(' ');
  if (got !== want) { fail++; console.log('FAIL', k, '\n  got ', got, '\n  want', want); }
}
for (const v of VERBS) for (const t of ['pres', 'pret', 'fut', 'irA']) for (let f = 0; f < 5; f++) if (!explain(v, t, f).title) { fail++; console.log('no explain', v.inf, t, f); }
console.log(fail ? `${fail} failure(s)` : `All good (${Object.keys(expect).length} checks, ${VERBS.length} verbs).`);
process.exit(fail ? 1 : 0);
