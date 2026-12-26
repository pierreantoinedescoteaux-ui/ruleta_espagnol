import { multiSelect, valid } from './filter-menu.js';
export { multiSelect } from './filter-menu.js';
import { metadata } from './taxonomy.js';
import { verbPage } from './verb-sheet.js';
import { TENSES } from './verbs.js';

// In « voy a comer » the verb being studied stays in the infinitive.
const tenses = Object.keys(TENSES).filter(tense=>tense!=='irA');
const names = {pres:'Présent', pret:'Passé', impf:'Imparfait', fut:'Futur simple', cond:'Conditionnel'};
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

// Union within a facet, intersection across facets. With no tense chosen,
// keep the original "irregular in at least one tense" classification.
function matchingTenses(data,{tense,pattern}) {
  if (!pattern.length || !data?.irregular) return tense;
  return tense.filter(t=>pattern.includes(data.irregular.has(t) ? 'irregular' : 'regular'));
}

function matches(item,current) {
  const {ending,pattern,tense}=current;
  const data=describe(item);
  if (!data || (ending.length && !ending.includes(data.ending))) return false;
  if (!data.irregular) return !pattern.length && !tense.length;
  if (tense.length) return matchingTenses(data,current).length>0;
  return !pattern.length || pattern.includes(data.irregular.size ? 'irregular' : 'regular');
}

export function mountVerbFilters(host,items,onChange,initial={}) {
  const options=Object.entries(fields);
  const current=Object.fromEntries(options.map(([key,[,choices]])=>[
    key,valid(initial?.[key+'s'] ?? initial?.[key],choices.map(([v])=>v))
  ]));
  const excluded=Object.fromEntries(options.map(([key,[,choices]])=>[
    key,valid(initial?.exclude?.[key],choices.map(([v])=>v))
  ]));
  // A verb has one ending and one pattern per tense. Compile exclusions into
  // allowed values so exercise lines and conjugation tables agree with the list.
  function effective(){
    const result={};
    for(const [key,[,choices]] of options){
      const include=current[key], skip=excluded[key];
      const values=include.length || !skip.length ? include : choices.map(([v])=>v).filter(Boolean);
      result[key]=values.filter(v=>!skip.includes(v));
      if(skip.length && !result[key].length)return null;
    }
    return result;
  }
  const values=key=>effective()?.[key].slice() || [];
  // Keep single-value deep links compatible. Never expose a mutable array
  // from the picker to the navigation history.
  const state=()=>{
    const result={};
    for (const [key,list] of Object.entries(current)) {
      result[key]=list[0] || '';
      if (list.length>1) result[key+'s']=list.slice();
      if(excluded[key].length)(result.exclude??={})[key]=excluded[key].slice();
    }
    return result;
  };
  const active=()=>options.some(([key])=>current[key].length || excluded[key].length);
  const filter=(list=items)=>{
    if(!active())return list;
    const use=effective();
    return use ? list.filter(item=>matches(item,use)) : [];
  };
  const tenseFor=item=>{
    const use=effective();
    return use?.tense.length ? matchingTenses(describe(item),use)[0] || '' : '';
  };
  const api={filter,active,state,values,tenseFor};

  if (!host || (!active() && !items.some(describe))) return api;
  const doc=host.ownerDocument;
  const row=doc.createElement('div');
  row.className='verb-filters';
  row.setAttribute('role','group');
  row.setAttribute('aria-label','Filtrer les verbes');
  const known=items.some(item=>describe(item)?.irregular);
  for (const [key,[label,choices]] of options) {
    const field=doc.createElement('select');
    field.dataset.verbFilter=key;
    field.setAttribute('aria-label',label);
    for (const [value,text] of choices) {
      const option=doc.createElement('option');
      option.value=value;
      option.textContent=text;
      field.append(option);
    }
    field.disabled=!known && key!=='ending' && !current[key].length;
    if (key==='tense') {
      field.title='Tous temps · un seul temps irrégulier suffit. Le futur proche garde l’infinitif.';
      field.setAttribute('aria-description',field.title);
    }
    row.append(field);
    multiSelect(field,current[key],(next,skip)=>{
      current[key]=next;
      excluded[key]=skip;
      onChange?.(state());
    },doc,{direct:true,tri:true,excluded:excluded[key]});
  }
  host.append(row);
  return api;
}
