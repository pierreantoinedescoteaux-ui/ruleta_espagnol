// The wall is a view of the same skill IDs used by Roulette and topic practice.
// Moving a verb between a family and its own card never changes stored scores.
import { toolsFor } from './choices.js';
import { memorySnapshot } from './memory.js';
import { TENSES } from './verbs.js';
import { multiSelect } from './verb-filters.js';

const label=c=>c.irregular?c.inf:'-'+c.ending.toUpperCase();
const tenseName=c=>({pret:'Passé terminé'}[c.tense] || TENSES[c.tense].fr.replace(/^./,s=>s.toUpperCase()));
const due=c=>c.people.some(p=>p.due);
const priority=c=>c.weak || c.repair?0:due(c)?1:c.seen && !c.ready?2:!c.seen?3:c.score<100?4:5;
const order=(a,b)=>priority(a)-priority(b) || a.score-b.score;
const byTense=(a,b)=>Object.keys(TENSES).indexOf(a.tense)-Object.keys(TENSES).indexOf(b.tense);

export function wallGroups(board,known=new Set(),suggested=[],reviewShare=25) {
  const families=new Map(), variants=new Map();
  for (const cell of board.values()) {
    const map=cell.irregular?variants:families;
    const id=cell.irregular?cell.inf:cell.ending;
    if (!map.has(id)) map.set(id,{id,label:label(cell),cells:[],exceptions:[]});
    map.get(id).cells.push(cell);
  }
  const active=[], unseen=[];
  for (const card of variants.values()) {
    const [first]=card.cells;
    if (card.cells.length===1 && first.total<=2) {
      families.get(first.ending).exceptions.push(first);
    } else {
      const visible=known.has(card.id) || card.cells.some(c=>c.seen);
      (visible?active:unseen).push(card);
    }
  }
  // A successful learner should still see a new path when one remains.
  const regular=[...families.values()];
  const next=[...board.values()].filter(c=>!c.skipIntro).sort((a,b)=>order(a,b) || a.irregular-b.irregular || byTense(a,b));
  const chosen=suggested.map(id=>board.get(id)).filter(c=>c && !c.skipIntro && !c.ready);
  const fresh=next.find(c=>!c.seen);
  if(fresh && !chosen.length && (reviewShare===0 || reviewShare===10))chosen.push(fresh);
  const suggestions=[...new Set([...chosen,...next])].slice(0,3);
  if (fresh && chosen.length<3 && suggestions.every(c=>c.seen)) suggestions[2]=fresh;
  return {regular,active,unseen,suggestions};
}

function node(tag,cls,text) {
  const el=document.createElement(tag);
  if (cls) el.className=cls;
  if (text!=null) el.textContent=text;
  return el;
}
function button(cls,text,click) {
  const el=node('button',cls,text);
  el.type='button';
  el.onclick=click;
  return el;
}

// Each arc is one separately learnable tense. A verb-specific ring only
// covers its exceptions. Repeating a regular form cannot fill an exception.
function ring(card) {
  const arc=360/card.cells.length, stops=[];
  const el=node('span','verb-ring');
  card.cells.forEach(({score,weak},i)=>{
    const start=i*arc, end=start+arc-5, filled=start+(arc-5)*score/100;
    const color=score===100?'#007568':weak?'#ba2852':'#e79406';
    stops.push(color+' '+start+'deg '+filled+'deg','#e7dacf '+filled+'deg '+end+'deg',
      'transparent '+end+'deg '+(start+arc)+'deg');
  });
  el.style.background='conic-gradient('+stops.join(',')+')';
  el.append(node('b',null,card.label));
  return el;
}

export function showWall(host,st,board,{title,study,compose,suggested,startRegular,startVerb,review,preferred,next,playRegular,editStart}) {
  const known=new Set(memorySnapshot(st).verbs);
  const {regular,active,unseen,suggestions}=wallGroups(board,known,suggested,st.settings.reviewShare);
  function header(name,back) {
    host.replaceChildren();
    title(name,back);
  }
  function lesson(c,back){
    study([c],label(c),back);
  }
  let selected=[next?.regular || preferred];
  function regularTools(back,card,sharedTools) {
    const area=node('div','regular-tools');
    const pick=node('select','regular-tense');
    pick.setAttribute('aria-label','Choisir un ou plusieurs temps');
    for(const cell of regular[0].cells){
      const option=node('option',null,tenseName(cell));
      option.value=cell.tense;
      pick.append(option);
    }
    const tests=node('details','placement-options');
    const actions=node('div','regular-actions');
    tests.append(node('summary',null,'Test de niveau'),
      node('p','test-note','Les 3 familles · 15 formes. Passe à la suite avec 14 bonnes réponses sans aide.'),actions);
    const primary=!card && next?.regular;
    const together=button(primary?'verb-continue':'play-regular','Pratiquer les 3 familles',()=>playRegular(selected));
    const launch=card?button('play-regular selected-family','Pratiquer '+card.label,()=>playRegular(selected,card.id)):together;
    const scope=node('span','selected-times');
    launch.append(scope);
    function render(){
      const cells=regular[0].cells.filter(c=>selected.includes(c.tense));
      scope.textContent=cells.length<=2?cells.map(tenseName).join(' · '):cells.length+' temps';
      // The accessible picker name retains the complete list of selections.
      picker.button.textContent='Choisir les temps';
      actions.replaceChildren();
      for(const cell of cells){
        const {tense}=cell;
        const test=button('verb-assessment','Tester · '+tenseName(cell),()=>startRegular(tense,back,true));
        test.dataset.assess=tense;
        actions.append(test);
      }
    }
    const extra=sharedTools || toolsFor('Comparer et tester','regular-options');
    area.append(launch,pick);
    if(card){
      together.className='compare-regular';
      extra.append(together);
    }
    extra.append(button('all-regular','Voir le tableau',()=>startRegular(selected,back)),tests);
    host.append(area);
    if(!sharedTools)host.append(extra);
    const picker=multiSelect(pick,selected,next=>{selected=next;render()},document,{direct:true,required:true});
    render();
  }
  function tileGrid(cards,muted=false) {
    const grid=node('div','verb-tiles'+(muted?' dormant':''));
    for(const card of cards) {
      const b=button('verb-tile',null,()=>detail(card));
      const completed=card.cells.filter(c=>c.score===100).length;
      b.dataset.group=card.id;
      b.setAttribute('aria-label',card.label+' · '+completed+' temps maîtrisés sur '+card.cells.length);
      b.append(ring(card));
      grid.append(b);
    }
    return grid;
  }
  function row(c,back,isException=false) {
    const b=button('tense-row',null,()=>lesson(c,back));
    b.dataset.openSkill=c.id;
    b.append(node('b',null,(isException?c.inf+' · ':'')+tenseName(c)));
    const bar=node('span','tense-meter');
    bar.style.setProperty('--filled',c.score+'%');
    if(c.skipIntro && !c.seen)b.append(node('span','known-label','Familier'));
    else b.append(bar,node('span','row-score',c.score+' %'));
    b.append(node('span','arrow','›'));
    return b;
  }
  function detail(card) {
    header(card.label,home);
    const here=()=>detail(card);
    const {cells,exceptions}=card;
    const [first]=cells;
    const fresh=cells.find(c=>!c.seen && !c.skipIntro);
    const studied=cells.filter(c=>c.seen).sort(order);
    const actions=node('div','verb-actions');
    if (fresh) actions.append(button('learn-next','Apprendre · '+tenseName(fresh),()=>lesson(fresh,here)));
    if (studied.length) actions.append(button('review-next','Réviser les temps étudiés',()=>study(studied,card.label,here)));
    if (first.irregular) host.append(node('p','verb-meaning',first.card.fr));
    else regularTools(here,card);
    if(actions.childElementCount)host.append(actions);
    host.append(node('h3',null,'Progression par temps'));
    for (const c of cells) host.append(row(c,here));
    if (exceptions.length) {
      host.append(node('h3',null,'Exceptions'));
      for (const c of exceptions) host.append(row(c,here,true));
    }
    if (first.irregular) {
      const group=regular.find(g=>g.id===first.ending);
      for(const {tense} of group.cells.filter(c=>['pres','pret','irA'].includes(c.tense))){
        if(cells.some(c=>c.tense===tense))continue;
        const c=group.cells.find(c=>c.tense===tense);
        host.append(button('other-forms',tenseName(c)+' · '+group.label+'  ›',()=>startVerb(first.inf,tense,here)));
      }
      host.append(button('other-forms','Formes régulières · '+group.label+'  ›',()=>detail(group)));
    }
  }
  function home() {
    header('Verbes');
    const custom=toolsFor('Tableau, niveau et options','verb-custom regular-options');
    if(next?.regular)regularTools(home,null,custom);
    else if(next){
      const resume=button('verb-continue',next.label,next.run);
      resume.append(node('span',null,next.detail));
      host.append(resume);
    }
    const options=node('div','verb-tools');
    if(review)options.append(button('all-review','Réviser mes conjugaisons',review));
    options.append(button('verb-meaning-play','Sens des verbes',()=>{
      host.closest('dialog')?.close();
      document.dispatchEvent(new Event('verbvocabulary'));
    }));
    options.append(button('verb-rounds','Rondes  ›',()=>document.dispatchEvent(new Event('verbrounds'))));
    const choices=node('div','verb-suggestions');
    for (const c of suggestions) {
      const b=button('verb-next-step',null,()=>lesson(c,home));
      b.dataset.openSkill=c.id;
      b.append(node('span',c.seen?'review':'learn',c.seen?'Réviser':'Apprendre'),
        node('b',null,label(c)+' · '+tenseName(c)),node('span','arrow','›'));
      choices.append(b);
    }
    host.append(options,node('h3',null,'Verbes réguliers'),tileGrid(regular));
    if(!next?.regular)regularTools(home,null,custom);
    host.append(node('h3',null,'Verbes irréguliers'));
    if(active.length)host.append(tileGrid(active.slice(0,6)));
    if(active.length>6){
      const others=toolsFor('Autres irréguliers · '+(active.length-6),'verb-rest');
      others.append(tileGrid(active.slice(6)));
      host.append(others);
    }
    if (unseen.length) {
      const more=node('details','other-verbs');
      more.append(node('summary',null,'À découvrir · '+unseen.length),tileGrid(unseen,true));
      host.append(more);
    }
    const marks=[...board.values()].filter(c=>c.familiar).length;
    custom.append(button('verb-start','Indiquer mes acquis'+(marks?' · '+marks:'')+'  ›',editStart),
      button('compose','Choisir mes verbes et mes temps  ›',()=>compose(home)),
      button('open-uses','Verbes en contexte  ›',()=>import("./independent-ui.js").then(m=>m.openObjectives(st,true))));
    if(suggestions.length){
      const ideas=node('details','verb-ideas');
      ideas.append(node('summary',null,'Autres séances conseillées'),choices);
      custom.append(ideas);
    }
    host.insertBefore(custom,options.nextSibling);
  }
  home();
}
