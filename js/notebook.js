import { extraWords } from './word-senses.js';
// Private vocabulary is an overlay. Keep the shipped catalog and its indices immutable.
import { uniqueCards } from './catalog.js';
import { metadata } from './taxonomy.js';
import { keyFor } from './stars.js';

const fields = {es:140, fr:140, pos:30, category:48, en:400, tags:400, example:400,
  translation:400, tip:400, note:2000, sourceWord:140};
export const classes = ['Nom','Verbe','Expression','Adjectif','Adverbe','Pronom','Préposition','Conjonction','Numéral'];
const text = (s,length) => typeof s==='string' && s.length<=length;
const identity = s=>s.trim().normalize().toLowerCase().replace(/\s+/g,' ');
const fold = s=>identity(s).normalize('NFD').replace(/n\u0303/g,'ñ').replace(/\p{M}/gu,'');
const lookupText = s=>fold(s).replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const hasWord = s=>/[\p{L}\p{N}]/u.test(s);
const headword = value => identity(value).replace(/^(?:el|la|los|las|un|una|unos|unas) /, '');
const french = value => identity(value).replace(/^(?:(?:le|la|les|un|une|des) |l[’'])/, '');

// Reuse only an unambiguous bilingual equivalent, with accents intact.
// Dictionary nouns often omit the articles shown on a reviewed card.
let candidates;
export function catalogSense(card) {
  if(!card.es || !card.fr)return;
  if(!candidates){
    candidates=new Map();
    for(const item of [...uniqueCards,...extraWords]){
      const key=headword(item.es);
      if(!candidates.has(key))candidates.set(key,[]);
      candidates.get(key).push(item);
    }
  }
  const matches=(candidates.get(headword(card.es)) || []).filter(c=>{
    if(card.pos && card.pos!==metadata(c).pos)return false;
    if(identity(c.es)===identity(card.es) && identity(c.fr)===identity(card.fr))return true;
    return metadata(c).pos==='Nom' && headword(c.es)===headword(card.es) &&
      french(c.fr)===french(card.fr) && (headword(card.es)===identity(card.es) || identity(c.es)===identity(card.es));
  });
  if(matches.length===1)return matches[0];
}

function withIdentity(card,existing){
  // An old standalone personal card may already have its own history.
  if(existing?.fr && !existing.catalogKey)return card;
  const match=catalogSense(card);
  if(match)return {...card,catalogKey:keyFor(match)};
  if(!card.catalogKey)return card;
  const result={...card};
  delete result.catalogKey;
  return result;
}

const isLinked = card => {
  const match=catalogSense(card);
  return !!match && keyFor(match)===card.catalogKey;
};
const validCard = (card,draft=false,restoring=false) => card && typeof card.id==='string' && /^mine-[a-z0-9-]{6,64}$/.test(card.id) &&
  Object.entries(fields).every(([k,max])=>text(card[k],max)) && (!card.pos || classes.includes(card.pos)) &&
  hasWord(card.es) && (draft ? card.fr==='' : hasWord(card.fr)) && !!card.category.trim() &&
  (!Object.hasOwn(card,'gender') || card.gender==='' || (card.pos==='Nom' && ['f','m'].includes(card.gender))) &&
  (!Object.hasOwn(card,'catalogKey') || !draft && text(card.catalogKey,1000) && (restoring || isLinked(card))) &&
  Object.keys(card).every(k=>['id','gender','catalogKey'].includes(k) || Object.hasOwn(fields,k));

function validBook(book,restoring=false) {
  if(!book || !Array.isArray(book.cards) || !book.cards.every(c=>validCard(c,false,restoring)))return false;
  const drafts=book.drafts===undefined?[]:book.drafts;
  return Array.isArray(drafts) && drafts.every(c=>validCard(c,true)) &&
    (restoring || new Set(book.cards.map(keyFor)).size===book.cards.length) &&
    new Set([...book.cards,...drafts].map(c=>c.id)).size===book.cards.length+drafts.length &&
    !!book.notes && typeof book.notes==='object' && !Array.isArray(book.notes) &&
    Object.values(book.notes).every(n=>text(n,2000));
}

export function validNotebook(book) {
  return validBook(book);
}

// A catalogue revision can retire a sense. Never redirect a stale link or
// reject a learner's whole notebook because of a former catalogue key.
export function restoreNotebook(book) {
  if(!validBook(book,true))return;
  const cards=book.cards.map(card=>{
    if(!card.catalogKey || isLinked(card))return card;
    const {catalogKey,...privateCard}=card;
    return privateCard;
  });
  if(new Set(cards.map(keyFor)).size===cards.length)return {...book,cards};
}

// Keep unfinished sheets completely outside every exercise and review pool.
export function updateNotebook(book, cards) {
  const previous=new Map(book.cards.map(c=>[c.id,c]));
  const next={...book,cards:[],drafts:[]};
  for(const card of cards){
    if(card.fr==='')next.drafts.push(card);
    else next.cards.push(withIdentity(card,previous.get(card.id)));
  }
  if(!next.drafts.length)delete next.drafts;
  return next;
}

export function metadataGaps(card) {
  const keys=['fr','pos','category','example','translation','en','tags'];
  if(card.pos==='Nom')keys.push('gender');
  return keys.filter(k=>!card[k]?.trim() || (k==='category' && fold(card.category)==='a classer'));
}

// Older backups use « À classer » as a required category placeholder.
// It remains a metadata gap on export, never a lesson or a theme.
export const assignedCategory=name=>name && fold(name)!=='a classer' ? name : '';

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
    const exact = same && identity(item.fr) === fr &&
      (!draft.pos || !item.pos || item.pos===draft.pos);
    // If an update added this exact sense, its earlier personal copy must
    // remain editable. A new duplicate or a changed pair still gets checked.
    if (exact && existing?.id?.startsWith('mine-') && !item.id?.startsWith('mine-') &&
        identity(existing.es) === es && identity(existing.fr) === fr) continue;
    matches.push({ item, exact, same });
  }
  return matches.sort((a,b) => Number(b.exact) - Number(a.exact) || Number(b.same) - Number(a.same));
}

export function createCard(draft, existing, cards, {allowDraft=false,allowCatalog=false}={}) {
  const id = existing?.id || 'mine-'+(globalThis.crypto?.randomUUID?.() ||
    Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));
  const card = {id};
  for (const k of Object.keys(fields)) card[k] = (draft[k] || '').trim();
  card.sourceWord = (draft.source ?? existing?.sourceWord ?? '').trim();
  card.category ||= 'À classer';
  card.category = cards.find(c=>c.category && fold(c.category)===fold(card.category))?.category || card.category;
  if (card.pos==='Nom' && draft.gender) card.gender=draft.gender;
  if (!validCard(card,allowDraft && card.fr==='')) throw new Error('Vérifie le mot, sa traduction et la longueur des champs.');
  const next=withIdentity(card,existing);
  const duplicate=wordMatches(card,existing,cards).some(({item,exact})=>
    item.id?.startsWith('mine-') ? exact || keyFor(item)===keyFor(next) :
      exact && !(allowCatalog && next.catalogKey===keyFor(item)));
  if (duplicate) {
    throw new Error('Cette fiche existe déjà. Ouvre-la pour y ajouter une note.');
  }
  return next;
}

export function personalUnit(cards) {
  if(cards.length)return {id:'mine:',title:'Mes ajouts',items:cards,intro:'Mes fiches personnelles'};
}

export function personalGroups(cards) {
  const groups = new Map();
  for (const card of cards) {
    const id = 'mine:' + fold(card.category);
    if (!groups.has(id)) groups.set(id,{id,title:assignedCategory(card.category) || 'Mes ajouts',items:[],intro:'Mes ajouts'});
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
      subtitle:'Mes ajouts · '+n+(n===1?' fiche':' fiches'), priority:exact?1:0,
      cardId:matches.length===1 ? matches[0].id : undefined});
  }
  if (!hits.length) return results;
  hits.sort((a,b)=>b.priority-a.priority);
  // Keep general destinations available even with many personal categories.
  const first = hits[0].priority || !results.length ? 0 : 1;
  return [...results.slice(0,first), ...hits.slice(0,2), ...results.slice(first)].slice(0,4);
}
