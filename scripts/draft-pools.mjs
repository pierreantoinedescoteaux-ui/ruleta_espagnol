// Editor-only compatibility rules. A broad tag such as Gym selects topics,
// never a sentence slot. Review every new category with both replies.
import { uniqueCards } from '../js/catalog.js';
import { metadata } from '../js/taxonomy.js';
import { keyFor } from '../js/stars.js';
import { packs } from '../js/free-data.js';

const catalog = new Map(uniqueCards.map(item => [keyFor(item), item]));
const templates = [
  {
    family:'Sport et santé', categories:['Matériel', 'Équipement'], aim:'Demander de l’aide pour retrouver un objet',
    accepts:({es})=>/^(el|la|los|las) /.test(es),
    lines:[
      {es:'¿Me ayudas a encontrar @?', fr:'Tu m’aides à trouver @ ?',
        reply:'Claro, vamos a buscar juntos.', replyFr:'Bien sûr, on va chercher ensemble.'},
      {es:'Yo también # @.', fr:'Moi aussi, je cherche @.', inf:'buscar', tense:'pres', person:0,
        reply:'Preguntemos en la recepción.', replyFr:'Demandons à l’accueil.'},
    ],
  },
  {
    family:'Sport et santé', categories:['Jambes et pieds', 'Haut du corps'], aim:'Signaler une douleur',
    accepts:({es,fr})=>/^(el|la) /.test(es) && /^(le |la |l’)/.test(fr),
    // Preserve the dictionary headwords when the sentence needs à + article.
    pair:({es,fr})=>[fr.startsWith('le ') ? 'au '+fr.slice(3) : 'à '+fr, es, es, fr],
    lines:[
      {es:'Me duele @ desde ayer.', fr:'J’ai mal @ depuis hier.',
        reply:'¿Quieres descansar?', replyFr:'Tu veux te reposer ?'},
      {es:'Hoy no # entrenar porque me duele @.', fr:'Aujourd’hui, je ne peux pas m’entraîner parce que j’ai mal @.',
        inf:'poder', tense:'pres', person:0, reply:'De acuerdo, cuídate.', replyFr:'D’accord, prends soin de toi.'},
    ],
  },
];

export function proposeGroups(cards) {
  // Only a direct hit on a known sense can trigger a pool. Read values back
  // from the local catalog, never from dictionary leads or pasted metadata.
  const hits = new Set(cards.filter(c => c.direct && catalog.get(c.id)?.es === c.es &&
    catalog.get(c.id)?.fr === c.fr).map(c => c.id));
  const groups = [], pools = [], used = new Set();
  function add(group, source, ids) {
    if (ids.length < 4 || !ids.some(id => hits.has(id)) || ids.some(id => used.has(id))) return;
    if (groups.some(g => g.aim === group.aim)) return;
    groups.push(structuredClone(group));
    pools.push({aim:group.aim, source, matched:ids.filter(id=>hits.has(id)), related:ids.filter(id=>!hits.has(id))});
    for (const id of ids) used.add(id);
  }
  for (const rule of templates) {
    const eligible = uniqueCards.filter(item => {
      const data = metadata(item);
      return data.family === rule.family && rule.categories.includes(data.category) &&
        data.pos === 'Nom' && rule.accepts(item);
    });
    // Count one communicative aim even when several categories share a model.
    const categories = new Set(eligible.filter(item => hits.has(keyFor(item))).map(item => metadata(item).category));
    const members = eligible.filter(item => categories.has(metadata(item).category));
    const words = members.map(item => rule.pair ? rule.pair(item) : [item.fr, item.es]);
    add({aim:rule.aim, pos:'Nom', words, lines:rule.lines}, [...categories].join(' · '), members.map(keyFor));
  }
  // Existing packs already specify interchangeable words and their contextual
  // forms. Reuse the whole group with its own lines and replies, never a subset.
  for (const pack of packs) for (const group of pack.groups) {
    const ids = group.words.map(([fr, es, head=es, gloss=fr]) => keyFor({es:head, fr:gloss}));
    if (ids.every(id => catalog.has(id))) add(group, pack.id, ids);
  }
  return {groups, pools, uncovered:[...hits].filter(id => !used.has(id))};
}
