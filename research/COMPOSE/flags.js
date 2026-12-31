// Isolated offline demo. Mirror Mes retours fields without touching real learner storage.
const reportKey='ruleta.compose.flag-demo.v1';
const reportVersion='COMPOSE-230fc70';
const warning=()=>$('#save-warning').textContent='Stockage indisponible. Exporte tes retours avant de fermer.';
let flags=[], writable=true;
try {
  const rows=JSON.parse(localStorage.getItem(reportKey)||'[]');
  if(!Array.isArray(rows)||!rows.every(r=>r && typeof r.id==='string' && typeof r.prompt==='string'))throw Error();
  flags=rows;
}catch{ writable=false; warning(); }
function renderReports(){
  const list=$('#reports');
  list.replaceChildren();
  $('#report-count').textContent=flags.length;
  $('#export-reports').disabled=!flags.length;
  for(const item of flags){
    const p=document.createElement('p');
    p.textContent=item.prompt;
    const remove=document.createElement('button');
    remove.textContent='Retirer';
    remove.onclick=()=>{flags=flags.filter(r=>r.id!==item.id);saveFlags()};
    list.append(p,remove);
  }
  for(const button of document.querySelectorAll('.report')){
    const selected=flags.some(r=>r.ref===button.dataset.ref);
    const label=selected?'Retirer le signalement':'Signaler cette phrase';
    button.setAttribute('aria-pressed',String(selected));
    button.setAttribute('aria-label',label);
    button.title=label;
    button.querySelector('path').setAttribute('fill',selected?'currentColor':'none');
  }
}
function saveFlags(){
  if(writable){
    try{localStorage.setItem(reportKey,JSON.stringify(flags))}
    catch{writable=false;warning()}
  }
  renderReports();
}
$('#export-reports').onclick=()=>{
  const link=document.createElement('a');
  link.download='Ruleta-retours-atelier.json';
  link.href=URL.createObjectURL(new Blob([JSON.stringify(flags,null,2)],{type:'application/json'}));
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),5000);
};
function markExamples(card,kind,t,examples){
  function attach(parent,ref,context,lines){
    const prompt=lines.filter(Boolean).join(' · ');
    const button=document.createElement('button');
    button.type='button';
    button.className='report';
    button.dataset.ref=ref;
    button.innerHTML='<svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V4c4-4 9 4 15 0v10c-6 4-11-4-15 0" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
    button.onclick=()=>{
      const old=flags.find(r=>r.ref===ref);
      if(old)flags=flags.filter(r=>r!==old);
      else flags.unshift({id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),
        date:new Date().toISOString(),rating:'down',screen:'Atelier · '+context,version:reportVersion,
        ref,prompt,note:'À vérifier',source:lines.filter(Boolean),
        model:t ? sentence(t.models[0]) : undefined});
      saveFlags();
    };
    parent.prepend(button);
  }
  if(kind==='teach'){
    card.querySelectorAll('.box').forEach((box,i)=>attach(box,'intro='+state.position+' example='+i,card.querySelector('h1').textContent,examples[i]));
  }else if(t){
    // Explicitly allow only generated course strings. Never read drafts or typed replies.
    const lines=[kind==='reply'?t.opening:'',sentence(t.fr)];
    if(kind==='gap')lines.push(sentence(t.contrast.gap));
    const model=card.querySelector('.box b[lang="es"]');
    if(model)lines.push(model.textContent);
    attach(card,'task='+t.id+' skill='+t.skill+' mode='+kind,t.context,lines);
  }
  renderReports();
}
