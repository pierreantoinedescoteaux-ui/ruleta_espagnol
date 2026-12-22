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
const summaries={
  pattern:'types',tense:'temps',flowTense:'temps',flowInf:'verbes',
  'regular-tense':'temps','tense-pick':'temps','set-pick':'objectifs',
  'words-scope':'collections','words-band':'états','words-pos':'types','words-theme':'thèmes',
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

function valid(values,options) {
  const input=Array.isArray(values) ? values : [values];
  return options.filter(v=>v && input.includes(v));
}

// The native field remains the single-value interface for saved routes and
// change events. Direct entry opens the checklist without an extra menu.
export function multiSelect(field,initial,onChange,doc=field.ownerDocument,{direct=false,required=false}={}) {
  const expand=doc.createElement('option');
  expand.value='__more__';
  expand.textContent='＋ Plusieurs…';
  const summary=doc.createElement('option');
  summary.value='__mix__';
  summary.hidden=true;
  const key=field.dataset.verbFilter || field.name || field.className || field.id;
  const title=field.getAttribute('aria-label') || field.closest('label')?.firstChild.textContent || 'Sélection';
  const button=direct && doc.createElement('button');
  if(button){
    field.hidden=true;
    button.type='button';
    button.className='verb-select';
    button.dataset.for=key;
    button.setAttribute('aria-haspopup','dialog');
    if(field.title)button.setAttribute('aria-description',field.title);
    button.onclick=edit;
    field.after(button);
  }
  let options,allowed,chosen=[];
  const values=()=>chosen.slice();
  function display(){
    const unit=summaries[key] || 'choix';
    summary.textContent=key==='ending' ? chosen.map(v=>v.slice(1)).join('·') : chosen.length+' '+unit;
    field.value=chosen.length>1 ? summary.value : chosen[0] || '';
    if(!button)return;
    const labels=options.filter(o=>chosen.includes(o.value)).map(o=>o.textContent);
    const text=chosen.length>1 ? summary.textContent : labels[0] ||
      Array.from(field.children).find(o=>!o.value)?.textContent || 'Tous';
    button.textContent=text;
    button.setAttribute('aria-label',title+' · '+(labels.join(', ') || text));
    button.dataset.active=String(!!chosen.length);
    button.disabled=field.disabled || !allowed.length;
  }
  // A related filter can rebuild the native choices while this menu is
  // closed. Keep only available selections, without firing another change.
  function refresh(next=chosen){
    options=Array.from(field.children).filter(o=>o.value && o!==summary && o!==expand);
    allowed=options.filter(o=>!o.disabled).map(o=>o.value);
    chosen=valid(next,allowed);
    if(required && !chosen.length && allowed.length)chosen=[allowed[0]];
    if(!direct && options.length>1)field.append(expand);
    field.append(summary);
    display();
  }
  function change(next) {
    if((required && !next.length) || chosen.join('|')===next.join('|'))return display();
    chosen=next;
    display();
    onChange?.(values());
  }
  function edit() {
    const panel=doc.createElement('dialog');
    panel.className='verb-choice';
    const heading=doc.createElement('h2');
    heading.textContent=title;
    panel.setAttribute('aria-label',title);
    const close=doc.createElement('button');
    close.type='button';
    close.textContent='×';
    close.className='cancel';
    close.setAttribute('aria-label','Annuler');
    close.onclick=()=>panel.close();
    panel.append(close,heading);
    const picks=doc.createElement('div');
    picks.className='verb-options';
    panel.append(picks);
    const actions=doc.createElement('div');
    const clear=doc.createElement('button'), apply=doc.createElement('button');
    const boxes=[];
    const selected=()=>boxes.filter(box=>box.checked).map(box=>box.value);
    const update=()=>{apply.disabled=required && !selected().length};
    for (const option of options) {
      const label=doc.createElement('label');
      const box=doc.createElement('input');
      box.type='checkbox';
      box.value=option.value;
      box.dataset.option=option.value;
      box.checked=chosen.includes(option.value);
      box.disabled=option.disabled;
      box.onchange=update;
      boxes.push(box);
      label.append(box,option.textContent);
      picks.append(label);
    }
    clear.className='clear';
    clear.type='button';
    clear.textContent='Effacer';
    clear.onclick=()=>{
      for (const box of boxes)box.checked=false;
      update();
    };
    apply.className='apply';
    apply.type='button';
    apply.textContent='Valider';
    apply.onclick=()=>{
      panel.close();
      change(selected());
    };
    update();
    actions.append(clear,apply);
    panel.append(actions);
    panel.onclose=()=>panel.remove();
    doc.body.append(panel);
    panel.showModal();
  }
  field.onchange=()=>{
    if (field.value===expand.value) {
      display();
      edit();
    } else if (field.value!==summary.value) change(valid(field.value,allowed));
  };
  refresh(initial);
  return {values,refresh,button};
}

export function mountVerbFilters(host,items,onChange,initial={}) {
  const options=Object.entries(fields);
  const current=Object.fromEntries(options.map(([key,[,choices]])=>[
    key,valid(initial?.[key+'s'] ?? initial?.[key],choices.map(([v])=>v))
  ]));
  const values=key=>current[key].slice();
  // Keep single-value deep links compatible. Never expose a mutable array
  // from the picker to the navigation history.
  const state=()=>{
    const result={};
    for (const [key,list] of Object.entries(current)) {
      result[key]=list[0] || '';
      if (list.length>1) result[key+'s']=values(key);
    }
    return result;
  };
  const active=()=>Object.values(current).some(list=>list.length);
  const filter=(list=items)=>active() ? list.filter(item=>matches(item,current)) : list;
  const tenseFor=item=>current.tense.length ? matchingTenses(describe(item),current)[0] || '' : '';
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
    multiSelect(field,current[key],next=>{
      current[key]=next;
      onChange?.(state());
    },doc,{direct:true});
  }
  host.append(row);
  return api;
}
