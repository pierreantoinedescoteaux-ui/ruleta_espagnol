import { handoff, notebookQueue, reviewAdditions } from './notebook-exchange.js';
// One key per report. A second tab saving a different report can't replace
// the whole log. Keep feedback out of the learner's progress and backups.
const prefix = 'ruleta.feedback.v1:';
const label = {up:'Utile',down:'Problème'};
const compact = text => text?.replace(/\s+/g,' ').trim().slice(0,180) || '';

export function readReports(storage) {
  const reports = [];
  for (let i=0; i<storage.length; i++) {
    const key = storage.key(i);
    if (!key?.startsWith(prefix)) continue;
    let r;
    try { r = JSON.parse(storage.getItem(key)); }
    catch (err) { if (err instanceof SyntaxError) continue; throw err; }
    if (!r || ![r.id,r.date,r.screen,r.prompt,r.version,r.note].every(v=>typeof v==='string') ||
        key !== prefix+r.id || !['up','down'].includes(r.rating) ||
        !Number.isFinite(Date.parse(r.date))) continue;
    reports.push(r);
  }
  return reports.sort((a,b)=>b.date.localeCompare(a.date));
}

export function saveReport(storage, report) {
  storage.setItem(prefix+report.id, JSON.stringify(report));
}

// Attach identifiers to the currently mounted surface, never a global
// "last visited" route. Replacing the tags also clears the previous turn.
const activities=new WeakMap();
export function tagFeedback(surface, ids) {
  activities.set(surface,ids);
}
export function reference(ids) {
  return Object.entries(ids)
    .filter(([,v])=>(typeof v==='string' || typeof v==='number') &&
      /^[\p{L}0-9_.|:-]{1,96}$/u.test(String(v)) && !String(v).startsWith('mine:'))
    .map(([key,v])=>key+'='+v).join(' ');
}
const locator=r=>typeof r.ref==='string'?r.ref:'';
const title = r => label[r.rating]+' · '+r.screen;
export function reportText(reports) {
  return reports.map(r=>[title(r),r.version+' · '+r.date+' · #'+r.id,
    locator(r), r.prompt && 'Exercice — '+r.prompt, r.note].filter(Boolean).join('\n')).join('\n\n────────\n\n');
}

const views = {home:'Accueil',play:'Roulette',done:'Bilan',errors:'Erreurs',map:'Carte',
  town:'Ville',contexts:'Situations',lexicon:'Lexique',settings:'Réglages',search:'Recherche'};
const tasks = {words:'Mots',recall:'De mémoire',full:'Phrase entière',gap:'À trous',talk:'Dialogue'};

// Capture only the activity and its cue, before pausing a timed exercise.
// Never copy the whole page, text fields, dictation, or the learner's reply.
function context(owner) {
  const root = owner.closest('dialog,.view') || document.querySelector('.view:not([hidden])') || owner;
  const text = selector => compact(root?.querySelector(selector)?.innerText);
  const screen = views[root?.id.slice(2)] || compact(root?.getAttribute('aria-label')) ||
    text('header strong,header h2,form[method=dialog] h2,#cafe-title') || 'Ruleta';
  const info=activities.get(root) || {};
  const page=root?.id || [...(root?.classList || [])].find(c=>c!=='lex-quiz' && c!=='free-book')
    || root?.classList[0] || 'app';
  const task=root?.querySelector('[data-task]')?.dataset.task;
  const has=selector=>!!root?.querySelector(selector);
  const phase=has('.dialogue-prep')?'preparation':has('.pass-preview,.study-ready')?'intro'
    :has('.quiz-panel,.exchange-feedback,#reveal:not([hidden])')?'correction'
    :has('.exchange-input,.quiz-choices,.free-say,#ask:not([hidden])')?'question':undefined;
  const section=[...root.querySelectorAll('.prefs[data-group]:not([hidden])')].map(el=>el.dataset.group).join('|');
  const ref=reference({page,section,topic:root?.dataset.place,
    mode:task || root?.querySelector('[data-mode][aria-pressed=true]')?.dataset.mode,
    ...info,tense:info.tense || root?.dataset.tense,
    turn:root?.querySelector('[data-turn]')?.dataset.turn || info.turn,phase});
  const prompt = root?.id==='v-play'
    ? ['#r-verb b','#r-tense b','#r-subj b'].map(text).filter(Boolean).join(' · ')
    : text('.exchange-current .exchange-prompt') || text('.exchange-goal') || text('.dialogue .line,.cafe-line') ||
      text('.rule-question,.free-round section h2,.lex-quiz h2,.recall h2,.ctx-prompt h2') || text('.quiz-label:not(.scene-title)');
  return {ref,screen:[screen,tasks[task],text('.scene-title')].filter(Boolean).join(' · '),
    prompt, version:compact(document.querySelector('.release')?.textContent)};
}

function element(tag,text,cls) {
  const node = document.createElement(tag);
  if (text) node.textContent=text;
  if (cls) node.className=cls;
  return node;
}
function button(text,action,cls) {
  const node=element('button',text,cls);
  node.type='button';
  node.onclick=action;
  return node;
}
function count() {
  try { return String(readReports(localStorage).length); }
  catch { return '–'; }
}
function refreshCount() {
  const n=count();
  for (const node of document.querySelectorAll('.feedback-count')) node.textContent=n;
}
function sheet(heading) {
  const box=element('dialog','','feedback-dialog');
  box.setAttribute('aria-label',heading);
  const bar=element('div','','feedback-bar');
  const close=button('×',()=>box.close());
  close.setAttribute('aria-label','Fermer');
  bar.append(element('strong',heading),close);
  box.append(bar);
  box.onclose=()=>box.remove();
  document.body.append(box);
  return box;
}
function selectable(container,value) {
  let field=container.querySelector('.feedback-copy');
  if (!field) {
    field=element('textarea','','feedback-copy');
    field.readOnly=true;
    field.setAttribute('aria-label','Texte à copier');
    container.append(field);
  }
  field.value=value;
  field.focus();
  field.select();
}

function locationDetails(report) {
  const details=element('details','','feedback-meta');
  details.append(element('summary','Repères · #'+report.id),element('code',locator(report)));
  return details;
}

function edit(report,done,fresh=false) {
  const box=sheet(label[report.rating]);
  const body=element('div','','feedback-body');
  const note=element('textarea');
  note.placeholder='Un détail à ajouter ? (facultatif)';
  note.setAttribute('aria-label','Note facultative');
  note.rows=4;
  note.maxLength=4000;
  note.value=report.note;
  const status=element('small');
  status.setAttribute('role','status');
  const actions=element('div','','feedback-actions');
  const remove=button('Supprimer',()=>{
    if (remove.textContent!=='Confirmer') {
      remove.textContent='Confirmer';
      return;
    }
    try { localStorage.removeItem(prefix+report.id); }
    catch { status.textContent='Suppression impossible.'; return; }
    refreshCount();
    box.close();
  });
  const finish=button('Terminé',()=>box.close(),'feedback-main');
  const copy=button('Copier',()=>selectable(body,reportText([report])));
  actions.append(remove,copy,finish);
  body.append(element('strong',report.screen));
  if (report.prompt) body.append(element('p',report.prompt));
  body.append(note,status,actions,locationDetails(report));
  box.append(body);
  box.addEventListener('close',done,{once:true});
  function persist() {
    report.note=note.value;
    remove.textContent='Supprimer';
    try {
      saveReport(localStorage,report);
      copy.hidden=true;
      status.textContent='Enregistré sur cet appareil';
    } catch {
      copy.hidden=false;
      status.textContent='Non enregistré. Copie ce retour avant de fermer.';
    }
  }
  note.oninput=persist;
  copy.hidden=true;
  status.textContent='Enregistré sur cet appareil';
  if (fresh) { persist(); refreshCount(); }
  box.showModal();
}

let privateBook;
export function connectNotebook(st,persist){
  privateBook={
    read:()=>st.notebook,
    apply(file){
      const previous=st.notebook;
      const result=reviewAdditions(previous,file);
      if(!result.changes.length)return false;
      st.notebook=result.updated;
      if(!persist({staged:true})){
        st.notebook=previous;
        return false;
      }
      document.dispatchEvent(new Event('wordschange'));
      document.dispatchEvent(new Event('inventorychange'));
      return true;
    }
  };
}
function notebookPanel(body,visible,render){
  if(!privateBook)return;
  const additions=notebookQueue(privateBook.read(),{includeComplete:true});
  if(!additions.length)return;
  const pending=additions.filter(item=>item.missing.length);
  const section=element('details','','feedback-carnet');
  const title=element('summary','Retours + mes ajouts · '+additions.length);
  const info=element('p','Inclus dans le fichier JSON · les retours affichés et les fiches choisies, sans tes notes personnelles ni tes scores.');
  const labels={pos:'nature',fr:'traduction',en:'anglais',tags:'mots-clés',category:'catégorie',
    gender:'genre',example:'exemple',translation:'traduction de l’exemple'};
  const list=element('ul');
  for(const item of pending)list.append(element('li',item.current.es+' · '+item.missing.map(field=>labels[field]).join(', ')));
  const status=element('p');
  status.setAttribute('role','status');
  function download(includeComplete){
    const file=handoff(privateBook.read(),visible(),{includeComplete});
    const blob=new Blob([JSON.stringify(file,null,2)],{type:'application/json'});
    const a=element('a');
    a.download='ruleta-carnet-'+new Date().toISOString().slice(0,10)+'.json';
    a.href=URL.createObjectURL(blob);
    section.append(a);
    a.click();
    a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }
  const input=element('input');
  input.type='file'; input.accept='.json,application/json'; input.hidden=true;
  const load=button('Importer les compléments',()=>input.click());
  const preview=element('div');
  input.onchange=async()=>{
    const [file]=input.files;
    if(!file)return;
    input.value='';
    preview.replaceChildren();
    status.textContent='';
    try{
      const data=JSON.parse(await file.text());
      const {changes,skipped}=reviewAdditions(privateBook.read(),data);
      status.textContent=changes.length ? 'À vérifier · '+changes.length : 'Aucun complément applicable.';
      if(skipped)status.textContent+=' Fiches modifiées ou absentes · '+skipped;
      if(!changes.length)return;
      for(const change of changes){
        const row=element('p');
        row.append(element('strong',change.es));
        for(const [key,value] of Object.entries(change.fill))
          row.append(element('br'),document.createTextNode(labels[key]+' · '+value));
        preview.append(row);
      }
      preview.append(button('Appliquer · '+changes.length,()=>{
        try{
          if(!privateBook.apply(data))throw new Error();
          render();
          const saved=element('p','Fiches complétées · '+changes.length);
          saved.setAttribute('role','status');
          body.prepend(saved);
          body.closest('dialog').scrollTop=0;
        }catch{status.textContent='Aucune modification enregistrée. Vérifie tes ajouts et le stockage.'}
      },'feedback-main'));
    }catch{status.textContent='Fichier non reconnu ou incompatible. Tes ajouts restent intacts.'}
  };
  section.append(title,info);
  if(pending.length)section.append(list,button('Retours + fiches à compléter · '+pending.length,()=>download(false),'feedback-main'));
  if(pending.length<additions.length)section.append(button('Retours + tous mes ajouts · '+additions.length,()=>download(true),
    pending.length?'feedback-all':'feedback-main feedback-all'));
  section.append(load,input,status,preview);
  body.append(section);
}

function historySheet() {
  const box=sheet('Mes retours');
  const body=element('div','','feedback-body');
  box.append(body);
  let query='';
  function render() {
    body.replaceChildren(element('small','Sur cet appareil uniquement. Aucun envoi automatique. Les retours restent séparés de ta sauvegarde.'));
    let reports;
    try { reports=readReports(localStorage); }
    catch { body.append(element('p','Stockage inaccessible.')); return; }
    if (!reports.length) {
      notebookPanel(body,()=>[],render);
      body.append(element('p','Aucun retour. Touche un pouce dans l’aide ou les réglages.'));
      return;
    }
    let visible=reports;
    const filename='ruleta-retours-'+new Date().toISOString().slice(0,10)+'.txt';
    const file=()=>new File([reportText(visible)],filename,{type:'text/plain'});
    const actions=element('div','','feedback-actions');
    const status=element('small');
    status.setAttribute('role','status');
    actions.append(button('Télécharger',()=>{
      const a=element('a');
      a.download=filename;
      a.href=URL.createObjectURL(file());
      body.append(a);
      a.click();
      a.remove();
      setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    },'feedback-main'),button('Copier',async()=>{
      const text=reportText(visible);
      try { await navigator.clipboard.writeText(text); status.textContent='Retours copiés'; }
      catch { selectable(actions,text); }
    }));
    if (navigator.share && navigator.canShare?.({files:[file()]})) actions.append(button('Partager',async()=>{
      try { await navigator.share({files:[file()]}); }
      catch (err) { if (err.name!=='AbortError') status.textContent='Utilise Télécharger ou Copier.'; }
    }));
    const filter=element('input');
    filter.type='search';
    filter.placeholder='Mot, thème ou identifiant';
    filter.setAttribute('aria-label','Rechercher un retour');
    filter.value=query;
    const empty=element('small','Aucun résultat');
    const list=element('div','','feedback-list');
    body.append(filter,actions,status,empty);
    notebookPanel(body,()=>visible,render);
    body.append(list);
    const normalize=value=>value.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
    const rows=reports.map(report=>{
      const row=button('',()=>edit(report,render),'feedback-row');
      row.append(element('strong',title(report)),element('small',new Date(report.date).toLocaleString('fr-FR')+' · '+report.version));
      if (report.prompt) row.append(element('span',report.prompt));
      if (report.note) row.append(element('span',report.note));
      row.append(element('small','#'+report.id));
      list.append(row);
      return {row,report,text:normalize(reportText([report]))};
    });
    filter.oninput=()=>{
      query=filter.value;
      const terms=normalize(query).trim().split(/\s+/);
      for (const {row,text} of rows) row.hidden=!terms.every(term=>text.includes(term));
      visible=rows.filter(({row})=>!row.hidden).map(({report})=>report);
      status.textContent='';
      actions.querySelector('.feedback-copy')?.remove();
      empty.hidden=!!visible.length;
      actions.hidden=!visible.length;
      actions.firstChild.textContent=query.trim()?'Télécharger · '+visible.length:'Télécharger';
    };
    filter.oninput();
  }
  render();
  box.showModal();
}

export function feedbackTools(owner) {
  const captured=owner.id==='v-settings'?null:context(owner);
  const row=element('div','','feedback-tools');
  const list=button('Mes retours ',historySheet);
  list.append(element('span',count(),'feedback-count'));
  row.append(list);
  for (const rating of ['up','down']) {
    const thumb=button(rating==='up'?'👍':'👎',()=>{
      const parent=row.closest('dialog');
      const id=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9);
      edit({...(captured || context(owner)),id,date:new Date().toISOString(),rating,note:''},()=>parent?.close(),true);
    });
    thumb.dataset.rating=rating;
    thumb.title=rating==='up'?'Utile':'Signaler un problème';
    thumb.setAttribute('aria-label',thumb.title);
    row.append(thumb);
  }
  return row;
}
