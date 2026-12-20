import { search } from './search-index.js';
import { readPlace } from './lesson.js';
import { verbButton } from './verb-sheet.js';
import { openGate } from './map.js';
import { openDrill } from './drill.js';

const icons = {
  venue:'path', section:'books', topic:'notebook', collection:'heart', card:'translate',
  unit:'compass', page:'map-trifold', verb:'clock-countdown', drill:'pencil', mode:'chats', roulette:'shuffle',
};
const venues = { cafe:'coffee', bus:'bus', gym:'barbell', salsa:'music-notes' };
const suggested = ['gym','expressions','conjugaison','body parts','café','running','irréguliers','salsa'];
const batch = 12;
const layers = ['verb','unit','drill'];

// Store navigation only in session history. The search does not send a query
// to a server or include it in the URL, progress record or backup.
export function setupSearch({st,route,startCourse,startDrill,startFree}) {
  const root = document.getElementById('v-search');
  const input = document.getElementById('global-query');
  const content = document.getElementById('search-content');
  const resultsBack = document.getElementById('results-back');
  const back = () => history.back();
  const patch = data => history.replaceState({...history.state,...data},'');
  const page = (hash, state) => {history.pushState(state,'',hash); route()};
  const rows = () => input.value.trim() ? search(input.value) : suggested.map(q=>search(q)[0]);
  let modal;
  resultsBack.onclick = back;
  document.getElementById('search-back').onclick = () => {
    if (history.state?.origin) back();
    else location.hash = '#accueil';
  };
  for (const link of document.querySelectorAll('a[href="#recherche"]')) {
    link.onclick = e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      if (root.hidden) {
        const state = {origin:location.hash || '#accueil'};
        if (state.origin.startsWith('#situations/')) state.originId=history.state?.venueId;
        const lex = document.getElementById('lex-query');
        const lexicon = state.origin==='#lexique' && lex ? {...history.state?.lexicon,query:lex.value,scroll:scrollY} : undefined;
        if (lexicon) state.query=lexicon.query;
        patch({returnScroll:scrollY,draft:state.originId,lexicon});
        page('#recherche',state);
      }
      input.focus({preventScroll:true});
    };
  }

  function showLayer(hit) {
    if (hit.kind==='verb') verbButton(hit.inf,{tense:hit.tense,person:hit.person}).click();
    else if (hit.kind==='drill') openDrill(st,startDrill,hit);
    else openGate(st,startCourse,hit.unit,hit.round ?? 0);
    const current = modal = document.querySelector('dialog[open]');
    current.addEventListener('close',()=>{
      if (modal!==current) return;
      modal = null;
      if (!root.hidden && history.state?.layer!=null) history.back();
    },{once:true});
  }

  function choose(hit, i) {
    input.blur();
    patch({resultScroll:scrollY,selected:i});
    if (layers.includes(hit.kind)) {
      history.pushState({...history.state,layer:i},'');
      return showLayer(hit);
    }
    const state = {fromSearch:true};
    switch (hit.kind) {
      case 'page': return page(hit.hash,state);
      case 'venue': return page('#situations/'+hit.slug,{...state,round:hit.round});
      case 'mode': {
        const {slug}=readPlace(st.settings,st.settings.lastPlace);
        return page('#situations/'+(hit.slug || slug),{...state,mode:hit.mode});
      }
      case 'roulette': return startFree();
      case 'section': case 'topic': case 'card': case 'collection': {
        const {section,group,item,collection}=hit;
        return page('#lexique',{...state,lexicon:{section,group,item,collection}});
      }
      default: throw new Error('Destination inconnue');
    }
  }

  function draw() {
    const hits = rows();
    const browsing = !input.value.trim();
    const limit = history.state?.limit || batch;
    content.replaceChildren();
    const title = document.createElement('h1');
    title.textContent = browsing ? 'À explorer' : hits.length ? hits.length+' résultat'+(hits.length>1?'s':'') : 'Aucun résultat';
    title.setAttribute('role','status');
    content.append(title);
    if (!hits.length) {
      const hint = document.createElement('p');
      hint.textContent='Essaie un mot plus court ou un autre terme. Par exemple « gym », « cuerpo » ou « je voudrais ».';
      content.append(hint);
    }
    hits.slice(0,limit).forEach((hit,i)=>{
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className='find-result';
      btn.dataset.kind=hit.kind;
      const icon = hit.icon || (hit.kind==='venue' && venues[hit.slug]) || icons[hit.kind];
      btn.innerHTML='<span><svg aria-hidden="true"><use href="assets/symbols.svg#'+icon+'"/></svg></span><span><b></b><small></small></span><span aria-hidden="true">›</span>';
      btn.querySelector('b').textContent=hit.title;
      btn.querySelector('small').textContent=hit.subtitle;
      if (layers.includes(hit.kind)) btn.setAttribute('aria-haspopup','dialog');
      btn.onclick=()=>choose(hit,i);
      content.append(btn);
    });
    if (hits.length>limit) {
      const more = document.createElement('button');
      more.textContent='Voir plus';
      more.className='find-more';
      more.onclick=()=>{
        patch({limit:limit+batch});
        draw();
        content.querySelectorAll('.find-result')[limit].focus({preventScroll:true});
      };
      content.append(more);
    }
  }
  input.oninput=()=>{
    patch({query:input.value,limit:batch,resultScroll:0,selected:null});
    draw();
    window.scrollTo(0,0);
  };
  input.form.onsubmit=e=>{
    e.preventDefault();
    if (input.value.trim()) content.querySelector('.find-result')?.click();
  };
  root.onkeydown=e=>{
    if (e.key!=='Escape' || modal) return;
    e.preventDefault();
    if (input.value) {input.value=''; input.oninput(); input.focus()}
    else document.getElementById('search-back').click();
  };
  function restore(){
    const {query,selected,resultScroll,layer}=history.state || {};
    input.value=query || '';
    draw();
    window.scrollTo(0,resultScroll || 0);
    content.querySelectorAll('.find-result')[selected]?.focus({preventScroll:true});
    const hit = layer!=null && rows()[layer];
    if (hit && layers.includes(hit.kind)) showLayer(hit);
  }
  window.addEventListener('popstate',()=>{
    if (root.hidden || location.hash!=='#recherche') return;
    if (modal) {
      modal.close();
      modal=null;
    }
    restore();
  });
  return view=>{
    resultsBack.hidden = !history.state?.fromSearch || ['contexts','lexicon'].includes(view);
    if (view==='search') restore();
    else if (history.state?.returnScroll!=null) window.scrollTo(0,history.state.returnScroll);
  };
}
