import { openSounds } from './pronunciation.js';
import { libraryResults } from './library.js';
import { suggestions } from './search-index.js';
import { readPlace, venueArt } from './lesson.js';
import { verbButton } from './verb-sheet.js';
import { openGate, landmark } from './map.js';
import { openDrill } from './drill.js';

const icons = {
  session:'path',path:'path',rules:'lightbulb',mywords:'book-open',memory:'arrow-counter-clockwise',sounds:'speaker-high',free:'chats',venue:'path', section:'books', topic:'notebook', collection:'heart',
  unit:'compass', page:'map-trifold', verb:'clock-countdown', drill:'pencil', mode:'chats', roulette:'shuffle',
};
const suggested = ['émotions','gym','conjugaison','grammaire'].map(q=>suggestions(q)[0]);
const layers = ['meeting','session','path','rules','sounds','verb','unit','drill'];

// Store navigation only in session history. The search does not send a query
// to a server or include it in the URL, progress record or backup.
export function setupSearch({st,route,tools,startMeeting,startSession,startPath,startRules,startCourse,startDrill,startFree,startPhrases,startMemory,startWords,startTopic}) {
  const root = document.getElementById('v-search');
  const input = document.getElementById('global-query');
  const content = document.getElementById('search-content');
  const resultsBack = document.getElementById('results-back');
  const back = () => history.back();
  const patch = data => history.replaceState({...history.state,...data},'');
  const page = (hash, state) => {history.pushState(state,'',hash); route()};
  const rows = () => input.value.trim() ? libraryResults(st.notebook.cards,input.value,suggestions(input.value,st.notebook.cards)) : suggested;
  let modal;
  resultsBack.onclick = back;
  document.getElementById('search-back').onclick = () => {
    if (history.state?.origin) back();
    else location.hash = '#accueil';
  };
  // Keep one shortcut and one history handler as views replace their headers.
  const link = document.getElementById('app-search');
  const worldBar = link.parentElement;
  const docks = {contexts:'.contexts header', map:'.atlas > div',
    settings:'#v-settings .view-heading', errors:'#v-errors .view-heading'};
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

  function showLayer(hit) {
    if(hit.kind==='meeting')startMeeting();
    else if(hit.kind==='session') startSession(hit.id,hit.stage);
    else if(hit.kind==='path') startPath();
    else if (hit.kind==='rules') startRules(hit.lesson,hit.mode);
    else if (hit.kind==='sounds') openSounds();
    else if (hit.kind==='verb') verbButton(hit.inf,{card:hit.card,tense:hit.tense,person:hit.person}).click();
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
    if(hit.topicId)return startTopic(hit.topicId,hit.view);
    if (layers.includes(hit.kind)) {
      history.pushState({...history.state,layer:i},'');
      return showLayer(hit);
    }
    const state = {fromSearch:true};
    switch (hit.kind) {
      case 'tool': return tools[hit.id]();
      case 'page':
        if(hit.offline){
          document.getElementById('offline-kit').open=true;
          if(/micro|dict[eé]|voi[xce]|speech/i.test(input.value))
            document.getElementById('device-speech').open=true;
        }
        return page(hit.hash,state);
      case 'venue': return page('#situations/'+hit.slug,{...state,round:hit.round});
      case 'mode': {
        const {slug}=readPlace(st.settings,st.settings.lastPlace);
        return page('#situations/'+(hit.slug || slug),{...state,mode:hit.mode});
      }
      case 'free': return startPhrases(hit.pack,hit.mode);
      case 'mywords': return startWords();
      case 'memory': return startMemory();
      case 'roulette': return startFree();
      case 'section': case 'topic': case 'collection': {
        const {section,group,item,collection,pos,cardId,query}=hit;
        return page('#lexique',{...state,lexicon:{section,group,item,collection,pos,cardId,query}});
      }
      default: throw new Error('Destination inconnue');
    }
  }

  function draw() {
    const hits = rows();
    const browsing = !input.value.trim();
    content.replaceChildren();
    const title = document.createElement('h1');
    title.textContent = browsing ? 'À explorer' : hits.length ? hits.length+' résultat'+(hits.length>1?'s':'') : 'Aucun résultat';
    title.setAttribute('role','status');
    content.append(title);
    if (!hits.length) {
      const hint = document.createElement('p');
      hint.textContent='Essaie « émotions », « corps » ou « danse ».';
      const link = document.createElement('button');
      link.className='find-lexicon';
      link.textContent='Lexique';
      link.onclick=()=>page('#lexique',{fromSearch:true,lexicon:{query:input.value}});
      const add = document.createElement('button');
      add.className='find-lexicon';
      add.textContent='＋ Fiche';
      add.onclick=()=>{
        page('#lexique',{fromSearch:true,lexicon:{query:input.value}});
        document.querySelector('#v-lexicon .add-word').click();
      };
      content.append(hint,link,add);
    }
    hits.forEach((hit,i)=>{
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className='find-result';
      btn.dataset.kind=hit.kind;
      const icon = hit.icon || icons[hit.kind];
      btn.innerHTML='<span><svg aria-hidden="true"><use href="assets/symbols.svg#'+icon+'"/></svg></span><span><b></b><small></small></span><span aria-hidden="true">›</span>';
      if (hit.kind==='venue' || hit.kind==='unit' || hit.kind==='session') {
        const image = new Image(46,46);
        image.alt = '';
        image.src = hit.kind==='session' ? 'assets/topics/'+hit.art+'.webp' : hit.kind==='unit' ? landmark(hit.unit) : venueArt(hit.slug);
        btn.firstElementChild.replaceChildren(image);
      }
      btn.querySelector('b').textContent=hit.title;
      btn.querySelector('small').textContent=hit.subtitle;
      if (hit.kind==='tool' || hit.topicId || layers.includes(hit.kind) || hit.kind==='memory' || hit.kind==='mywords') btn.setAttribute('aria-haspopup','dialog');
      btn.onclick=()=>choose(hit,i);
      content.append(btn);
    });
  }
  input.oninput=()=>{
    patch({query:input.value,resultScroll:0,selected:null});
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
    const dock = docks[view] ? document.querySelector(docks[view]) : worldBar;
    if (link.parentElement !== dock) dock.append(link);
    resultsBack.hidden = !history.state?.fromSearch || ['contexts','lexicon'].includes(view);
    if (view==='search') restore();
    else if (history.state?.returnScroll!=null) window.scrollTo(0,history.state.returnScroll);
  };
}
