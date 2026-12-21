// Private vocabulary is an overlay. Keep the shipped catalog and its indices immutable.
const fields = {es:140, fr:140, pos:30, category:48, en:400, tags:400, example:400,
  translation:400, tip:400, note:2000, sourceWord:140};
export const classes = ['Nom','Verbe','Expression','Adjectif','Adverbe','Pronom','Préposition','Conjonction','Numéral'];
const text = (s,length) => typeof s==='string' && s.length<=length;
const identity = s=>s.trim().normalize().toLowerCase().replace(/\s+/g,' ');
const fold = s=>identity(s).normalize('NFD').replace(/n\u0303/g,'ñ').replace(/\p{M}/gu,'');
const lookupText = s=>fold(s).replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const hasWord = s=>/[\p{L}\p{N}]/u.test(s);
const validCard = card => card && typeof card.id==='string' && /^mine-[a-z0-9-]{6,64}$/.test(card.id) &&
  Object.entries(fields).every(([k,max])=>text(card[k],max)) && classes.includes(card.pos) &&
  hasWord(card.es) && hasWord(card.fr) && !!card.category.trim() &&
  Object.keys(card).every(k=>k==='id' || Object.hasOwn(fields,k));

export function validNotebook(book) {
  return !!book && Array.isArray(book.cards) && book.cards.every(validCard) &&
    new Set(book.cards.map(c=>c.id)).size===book.cards.length &&
    !!book.notes && typeof book.notes==='object' && !Array.isArray(book.notes) &&
    Object.values(book.notes).every(n=>text(n,2000));
}

// Preserve accents (sí/si, hablo/habló) and ñ. The dictionary usually omits
// articles, so suggest nearby entries without blocking a different wording.
const headword = value => identity(value).replace(/^(?:el|la|los|las|un|una|unos|unas) /, '');
export function wordMatches(draft, existing, cards) {
  const es = identity(draft.es);
  if (!hasWord(es)) return [];
  const fr = identity(draft.fr);
  const bare = headword(es);
  const matches = [];
  for (const item of cards) {
    if (existing && (item === existing || (existing.id && item.id === existing.id))) continue;
    const same = identity(item.es) === es;
    if (!same && headword(item.es) !== bare) continue;
    const exact = same && identity(item.fr) === fr;
    // If an update added this exact sense, its earlier personal copy must
    // remain editable. A new duplicate or a changed pair still gets checked.
    if (exact && existing?.id?.startsWith('mine-') && !item.id?.startsWith('mine-') &&
        identity(existing.es) === es && identity(existing.fr) === fr) continue;
    matches.push({ item, exact, same });
  }
  return matches.sort((a,b) => Number(b.exact) - Number(a.exact) || Number(b.same) - Number(a.same));
}

export function createCard(draft, existing, cards) {
  const id = existing?.id || 'mine-'+(globalThis.crypto?.randomUUID?.() ||
    Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));
  const card = {id};
  for (const k of Object.keys(fields)) card[k] = (draft[k] || '').trim();
  card.sourceWord = (draft.source ?? existing?.sourceWord ?? '').trim();
  card.category ||= 'À classer';
  card.category = cards.find(c=>c.category && fold(c.category)===fold(card.category))?.category || card.category;
  if (!validCard(card)) throw new Error('Vérifie le mot, sa traduction et la longueur des champs.');
  if (wordMatches(card,existing,cards)[0]?.exact) {
    throw new Error('Cette fiche existe déjà. Ouvre-la pour y ajouter une note.');
  }
  return card;
}

export function personalGroups(cards) {
  const groups = new Map();
  for (const card of cards) {
    const id = 'mine:' + fold(card.category);
    if (!groups.has(id)) groups.set(id,{id,title:card.category,items:[],intro:'Mon carnet'});
    groups.get(id).items.push(card);
  }
  return [...groups.values()];
}

export function personalResults(cards, query, results) {
  const q = lookupText(query);
  if (!q || !cards.length) return results;
  const hits = [];
  for (const group of personalGroups(cards)) {
    const label = lookupText(group.title);
    const matches = group.items.filter(card=>[card.es,card.fr,card.en].some(s=>lookupText(s)===q));
    const tags = group.items.some(card=>card.tags.split(',').some(tag=>lookupText(tag)===q));
    const exact = matches.length || label===q;
    if (!exact && !tags && !label.startsWith(q)) continue;
    const n = group.items.length;
    hits.push({kind:'collection', collection:group.id, title:group.title, icon:'notebook',
      subtitle:'Mon carnet · '+n+(n===1?' fiche':' fiches'), priority:exact?1:0,
      cardId:matches.length===1 ? matches[0].id : undefined});
  }
  if (!hits.length) return results;
  hits.sort((a,b)=>b.priority-a.priority);
  // Keep general destinations available even with many personal categories.
  const first = hits[0].priority || !results.length ? 0 : 1;
  return [...results.slice(0,first), ...hits.slice(0,2), ...results.slice(first)].slice(0,4);
}
