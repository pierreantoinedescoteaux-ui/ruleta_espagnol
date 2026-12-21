import { metadata } from './taxonomy.js';
import { verbPage } from './verb-sheet.js';
import { TENSES } from './verbs.js';

// In « voy a comer » the verb being studied stays in the infinitive.
const tenses = Object.keys(TENSES).filter(tense=>tense!=='irA');
const names = {pres:'Présent', pret:'Passé', fut:'Futur simple', cond:'Conditionnel'};
const fields = {
  ending: ['Terminaison du verbe', [['','Famille'],...['-AR','-ER','-IR'].map(s=>[s,s])]],
  pattern: ['Régularité du verbe', [['','Régularité'],['regular','Réguliers'],['irregular','Irréguliers']]],
  tense: ['Temps de référence', [['','Tous temps'],...tenses.map(t=>[t,names[t] || TENSES[t].fr])]],
};
const sheets = new Map();

function describe(item) {
  const inf = (item.es ?? item.inf ?? '').trim().toLowerCase();
  if (!inf || (item.pos && item.pos!=='Verbe')) return null;
  if (!item.inf && !item.pos && metadata({es:inf}).pos!=='Verbe') return null;
  if (sheets.has(inf)) return sheets.get(inf);
  let page;
  try {
    page = verbPage(inf);
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;
    // A labelled infinitive such as « asistir a » has a recognizable ending,
    // even when its table is unavailable. Its regularity remains unknown.
    const ending = inf.match(/^\p{L}*([aeií]r)(?:se)?(?: |$)/u)?.[1];
    return ending ? {ending:'-'+ending.replace('í','i').toUpperCase()} : null;
  }
  const irregular = new Set(tenses.filter(t=>(t==='pres'?page:verbPage(inf,t)).pattern==='Irrégulier'));
  const data = {ending:page.group, irregular};
  sheets.set(inf,data);
  return data;
}

function matches(item,{ending,pattern,tense}) {
  const data = describe(item);
  if (!data || (ending && data.ending!==ending)) return false;
  if (!data.irregular) return !pattern && !tense;
  if (!pattern) return true;
  const irregular = tense ? data.irregular.has(tense) : data.irregular.size>0;
  return pattern===(irregular ? 'irregular' : 'regular');
}

export function mountVerbFilters(host,items,onChange,initial={}) {
  const options = Object.entries(fields);
  const current = Object.fromEntries(options.map(([key,[,choices]])=>[
    key, choices.some(([v])=>v===initial?.[key]) ? initial[key] : '',
  ]));
  const state = ()=>({...current});
  const active = ()=>Object.values(current).some(Boolean);
  const filter = (list=items)=>active() ? list.filter(item=>matches(item,current)) : list;
  const api = {filter,active,state};

  // Keep the unfiltered list available when a combination has no results.
  if (!host || (!active() && !items.some(describe))) return api;
  const doc = host.ownerDocument;
  const row = doc.createElement('div');
  row.className = 'verb-filters';
  row.setAttribute('role','group');
  row.setAttribute('aria-label','Filtrer les verbes');
  const known = items.some(item=>describe(item)?.irregular);
  for (const [key,[label,choices]] of options) {
    const field = doc.createElement('select');
    field.dataset.verbFilter = key;
    field.setAttribute('aria-label',label);
    for (const [value,text] of choices) {
      const option = doc.createElement('option');
      option.value = value;
      option.textContent = text;
      field.append(option);
    }
    field.value = current[key];
    field.disabled = !known && key!=='ending' && !current[key];
    if (key==='tense') {
      field.title = 'Tous temps · un seul temps irrégulier suffit. Le futur proche garde l’infinitif.';
      field.setAttribute('aria-description',field.title);
    }
    field.onchange = ()=>{
      if (current[key]===field.value) return;
      current[key] = field.value;
      onChange?.(state());
    };
    row.append(field);
  }
  host.append(row);
  return api;
}
