function add(parent, tag, cls, text='') {
  const el=document.createElement(tag);
  el.className=cls;
  el.textContent=text;
  parent.append(el);
  return el;
}

function button(parent, name, label, action, symbol) {
  const el=add(parent,'button','lobby-'+name,label);
  el.type='button';
  el.onclick=()=>action();
  if (symbol) {
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    const use=document.createElementNS(svg.namespaceURI,'use');
    use.setAttribute('href','assets/symbols.svg#'+symbol);
    svg.setAttribute('aria-hidden','true');
    svg.append(use);
    el.prepend(svg);
  }
  return el;
}

function tally(row, count, total) {
  const cell=add(row,'td','');
  add(cell,'b','',count);
  add(cell,'span','',' / '+total);
  const track=add(cell,'div','lobby-track');
  track.style.setProperty('--portion',count/total*100+'%');
}

// The overview includes extra cards. Each numbered medal counts only
// the non-overlapping tier shown by that filter in the subject book.
const names=['Tous niveaux','Bronze','Argent','Or'];
export function progressRows(groups,tier=0) {
  const visible=tier ? groups.filter(g=>g.level===tier) : groups;
  return [['verbs','Verbes'],['words','Mots'],['scenarios','Dialogues']].map(([type,label])=>{
    const items=visible.flatMap(group=>group[type]);
    return {type,label,total:items.length,seen:items.filter(item=>item.seen || item.mastered).length,
      mastered:items.filter(item=>item.mastered).length};
  });
}

export function mountLobby(body,{level,tier=0,groups,resume,start,openBook,openModes,openScenarios,chooseLevel}) {
  const lobby=add(body,'div','topic-lobby');
  const main=add(lobby,'div','lobby-main');
  const practice=button(main,'start',resume,start);
  add(practice,'small','lobby-active',tier ? names[tier] : 'Libre');
  main.setAttribute('role','group');
  main.setAttribute('aria-label','Pratique');
  const modes=button(main,'modes','',openModes,'gear-six');
  modes.title='Séance sur mesure';
  modes.setAttribute('aria-label',modes.title);
  modes.setAttribute('aria-haspopup','dialog');
  const options=add(lobby,'div','lobby-options');
  button(options,'review','Réviser',()=>start('review'),'arrow-counter-clockwise');
  if(openScenarios)button(options,'talk','Dialogues',openScenarios,'chats');

  const levels=add(lobby,'div','lobby-levels');
  levels.setAttribute('role','group');
  levels.setAttribute('aria-label','Niveau de pratique et progression');
  function choose(n) {
    if(n===tier)return;
    chooseLevel(n);
    // Switching redraws the lobby. Keep keyboard focus on the new filter.
    const selected=body.querySelector('.lobby-levels [aria-pressed=true]');
    selected?.focus({preventScroll:true});
  }
  const all=button(levels,'all','Tous',()=>choose(0));
  all.setAttribute('aria-label','Progression tous niveaux');
  all.setAttribute('aria-pressed',String(!tier));
  for (const {level:n} of groups.filter(g=>g.level)) {
    const select=button(levels,'level','',()=>choose(n));
    select.dataset.level=n;
    select.setAttribute('aria-label','Niveau '+n+' · '+names[n]);
    select.setAttribute('aria-pressed',String(tier===n));
    if(level===n)select.setAttribute('aria-current','step');
    const medal=document.createElement('b');
    medal.textContent=n;
    medal.title=names[n];
    select.prepend(medal);
    add(select,'span','',names[n]);
  }

  const table=add(lobby,'table','lobby-progress');
  table.setAttribute('aria-label','Progression · '+names[tier]);
  const headings=table.createTHead().insertRow();
  for(const text of ['','Vus','Solides'])add(headings,'th','',text).scope='col';
  const book=button(headings.cells[0],'book','Carnet',()=>openBook('',tier),'book-open');
  book.title=tier?'Carnet · '+names[tier]:'Tout le vocabulaire';
  book.setAttribute('aria-label',tier ? book.title : 'Carnet · '+book.title);
  book.setAttribute('aria-haspopup','dialog');
  const stats=table.createTBody();
  for(const {type,label,total,seen,mastered} of progressRows(groups,tier)) {
    if(!total)continue;
    const row=stats.insertRow();
    const heading=add(row,'th','');
    heading.scope='row';
    const link=button(heading,'type',label,()=>openBook(type,tier));
    link.dataset.type=type;
    link.setAttribute('aria-label',label+' du carnet · '+names[tier]);
    link.setAttribute('aria-haspopup','dialog');
    row.onclick=event=>{if(!link.contains(event.target))link.click()};
    tally(row,seen,total);
    tally(row,mastered,total);
  }

  if(!stats.rows.length){
    lobby.append(book);
    table.remove();
    add(lobby,'small','lobby-none','Aucune nouvelle fiche à ce niveau. Tu peux réviser les niveaux précédents.');
  }
}
